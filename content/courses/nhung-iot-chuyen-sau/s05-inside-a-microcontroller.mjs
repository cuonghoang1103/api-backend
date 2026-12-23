/**
 * nhung-iot-chuyen-sau — Chapter 5 — Inside a microcontroller / Chương 5 — Bên trong vi điều khiển
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T13:51. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Inside a microcontroller|||Chương 5 — Bên trong vi điều khiển",
  description: "CPU, bộ nhớ, ngoại vi, thanh ghi và đường đi của chương trình vào chip.",
  lessons: [
    {
      title: "5.1 — Anatomy of an MCU: core, Flash, SRAM, peripherals, clock|||5.1 — Giải phẫu vi điều khiển: lõi, Flash, SRAM, ngoại vi, xung nhịp",
      slug: "emb-5-1-cau-truc-mcu",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở nắp vi điều khiển ATmega328P: lõi CPU, kiến trúc Harvard, Flash/SRAM/EEPROM, bus nội bộ, ngoại vi chạy song song, xung nhịp và thạch anh, kèm 6 demo C chạy thật và sketch Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Anatomy of a microcontroller</span>
<h2>A microcontroller is a whole small computer on one chip: a compute core, a Flash store for the program, an SRAM store for variables, peripherals that run on their own, all talking over buses and all moving to one clock beat</h2>
<p class="lead">In IOT102 you learned that the ATmega328 has “32 KB Flash, 2 KB SRAM, 16 MHz”. This lesson asks the next question: <em>why is it organised that way</em>? Why do the program and the variables live in two separate stores (the Harvard architecture), how does the CPU “call” each block (the internal bus), why can a peripheral work while the CPU stays free, and what is the clock whose small errors break a serial port. You get six C programs that really run on your machine, three sketches for Wokwi, and the Patriot missile case that shows how a tiny clock error becomes a disaster.</p>

<h3>0. Why we need it: knowing the blocks of the chip is how you understand why bugs happen</h3>
<p><strong>Everyday picture.</strong> Imagine a <em>small kitchen</em> packed into a box. The <strong>cook</strong> is the CPU (Central Processing Unit): it can only do one step at a time, exactly as told. The <strong>recipe book</strong> is Flash (memory that holds the program and keeps it when power is off). The <strong>kitchen counter</strong> is SRAM (Static RAM, the working memory: ingredients being prepared, cleared when the shift ends). The <strong>note board on the wall</strong> is EEPROM (a small memory for settings that survives power-off). The <strong>rice cooker, blender and microwave</strong> are the peripherals: press a button and they run by themselves while the cook does something else. The <strong>corridors and conveyor belts</strong> are the bus (the data paths inside the chip). And the <strong>drum beat</strong> is the clock: everyone takes one step exactly when the drum sounds.</p>
<p>You meet these blocks in very familiar places:</p>
<ul>
<li><strong>The IOT102 lab at school.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Already covered in IOT102 2.2</a> (the three memories, 16 MHz) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">2.1</a> (pins and sketch structure). There you received the numbers; here you see <em>why</em> they exist and what happens when you hit the ceiling.</li>
<li><strong>A group project.</strong> A board that “reboots itself”, prints garbage or hangs for no visible reason: most of the time that is a full SRAM or a wrong clock. If you know which store sits where, you narrow the cause down many times faster.</li>
<li><strong>Borrowing a KIT from the library / an OJT job.</strong> The first thing a firmware engineer (someone who writes the software that runs inside a chip) does with an unfamiliar chip is open the datasheet (the maker's specification document) and read the <em>block diagram</em>. This lesson teaches you to read exactly that diagram.</li>
<li><strong>Moving from Node.js to chips.</strong> On your VPS the operating system does everything for you. Inside a microcontroller there is usually <em>no operating system</em>: you work directly with the blocks in this lesson.</li>
</ul>
<p>Order of the lesson: (1) the map of the whole chip, (2) the CPU core, (3) the Harvard architecture, (4) the three memories, (5) the internal bus, (6) how one instruction travels through the blocks, (7) integrated peripherals, (8) the clock and the crystal, (9) firmware code, then the simulator, how companies work, and interview questions. The blocks are taught <em>at map level</em>; lesson 5.2 goes into individual registers, and 5.4–5.5 explain how a program gets into the chip and how it starts.</p>
<div class="callout warn"><p><strong>Safety.</strong> Everything you practise in this lesson runs on a computer and in a browser, so nothing here is dangerous. If you own a real kit: (1) an ATmega328P pin only tolerates voltages from −0.5 V to VCC + 0.5 V (datasheet, Absolute Maximum Ratings), so never feed a pin a voltage higher than the supply; (2) static electricity can damage chip pins, so touch a grounded metal object before handling a board; (3) never wire a motor or relay straight to a microcontroller pin (see lesson 3.4); (4) 220 V mains is not something to touch without someone guiding you, and this lesson does not need it.</p></div>

<h3>1. The map of the whole chip: what you see when you open the lid</h3>
<p>Here is the block diagram of the ATmega328P, simplified, following the Microchip/Atmel datasheet (document 7810). Read it top to bottom: the lower you go, the closer you get to the outside world.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CPU core</span><span class="lz-v">32 general-purpose 8-bit registers, the ALU for calculations, the program counter PC (the number of the instruction being run), the instruction decoder. This is the “cook”.</span></div>
<div class="lz-layer"><span class="lz-k">Program memory: Flash</span><span class="lz-v">32 KB holding the compiled code. Connected to the CPU by a <em>separate</em> bus (Harvard).</span></div>
<div class="lz-layer"><span class="lz-k">Data memory: SRAM + EEPROM</span><span class="lz-v">2 KB SRAM for variables while running, 1 KB EEPROM for settings. Connected to the CPU through the data bus.</span></div>
<div class="lz-layer"><span class="lz-k">Internal bus</span><span class="lz-v">The path that carries address + data + control; the address decoder chooses which block answers.</span></div>
<div class="lz-layer"><span class="lz-k">Peripherals</span><span class="lz-v">I/O ports (B, C, D), 3 timers, USART (serial port), SPI, TWI (I2C), 10-bit ADC, watchdog, analog comparator, external interrupts.</span></div>
<div class="lz-layer"><span class="lz-k">Clock, reset, power</span><span class="lz-v">The oscillator (internal RC or external crystal), the reset circuit, the supply-monitoring circuit. They feed rhythm and power to every layer above.</span></div>
</div>
<p>The picture above is a cutaway of a DIP chip (two rows of through-hole pins) like the ATmega328P on the UNO: in the middle is a small piece of silicon (the die) holding every block just listed, hair-thin wires run from the die to each pin, and a plastic body encloses it all. If you have no picture, just remember: <strong>every block sits on the same piece of silicon</strong>, and each metal pin outside is a wire to some block inside (from lesson 0.1 you already know how that silicon piece is made).</p>
<p><strong>Compared with the computer you are using now (and your Node.js VPS):</strong></p>
<table>
<thead><tr><th>Item</th><th>Computer / VPS</th><th>Microcontroller (MCU)</th></tr></thead>
<tbody>
<tr><td>Where the program lives</td><td>On a disk, loaded into RAM before it runs</td><td>In on-chip Flash; the CPU fetches instructions straight from there</td></tr>
<tr><td>Working memory</td><td>Separate, very large RAM</td><td>SRAM on the chip itself, small (ATmega328P: 2 KB)</td></tr>
<tr><td>Operating system</td><td>Yes (Linux…)</td><td>Usually none; or only a tiny RTOS core (see lesson 11.x)</td></tr>
<tr><td>Number of chips</td><td>CPU, RAM, network card… are separate chips</td><td>Almost everything inside one chip</td></tr>
<tr><td>Clock</td><td>GHz</td><td>A few MHz to a few hundred MHz (UNO: 16 MHz; ESP32: up to 240 MHz)</td></tr>
</tbody>
</table>
<p>Why put it all on one chip? Fewer parts, a smaller and cheaper board, less power, and signals travel short distances so they are fast and have less noise. The price: small memory and fixed peripherals; you can only use what the maker integrated. A different family, the <em>application processor</em> (MPU, for example on a Raspberry Pi), needs separate RAM and storage to run Linux; that is the subject of lesson 17.2.</p>

<h3>2. The CPU core: a cook who does exactly one step at a time</h3>
<p>Every program ends up as a sequence of <em>machine instructions</em> sitting in Flash. The CPU repeats four steps, each taking a few clock cycles:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Fetch</span><span class="lz-d">The PC (Program Counter) holds the address of the next instruction; the CPU reads that instruction from Flash.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Decode</span><span class="lz-d">The decoder reads the opcode and knows what to do: add, jump, read memory…</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Execute</span><span class="lz-d">The ALU (Arithmetic Logic Unit) does the calculation on registers, or the CPU reads/writes a memory cell.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Advance the PC</span><span class="lz-d">The PC points to the next instruction (or jumps elsewhere for a branch). Back to step 1.</span></div>
</div>
<p><strong>General-purpose registers</strong> are “memory cells” inside the CPU itself, the fastest to access. AVR has 32 of them, each 8 bits wide. An “8-bit CPU” means each instruction handles <em>8 bits at a time</em>: adding two 16-bit numbers takes two instructions (one adds the low bytes, one adds the high bytes plus the carry). That is why big arithmetic is “slow” on an 8-bit chip, as IOT102 2.2 said. According to the datasheet, most AVR instructions finish in <em>one clock cycle</em>, because AVR fetches the next instruction while it executes the current one (a two-stage pipeline). The syntax of this lesson: three C snippets you will meet right below.</p>
<div class="callout ok"><p><strong>Three C snippets used in this lesson (2–3 lines each).</strong> <code>enum</code>/<code>struct</code>: <code>enum</code> gives names to numbers (LDI = 0, LD = 1…), <code>struct</code> bundles a few values into one “slip”. A <strong>pointer</strong> is a variable that holds the <em>address</em> of a memory cell; <code>*p</code> means “whatever sits at address p”. <strong>Bit operators</strong>: <code>1 &lt;&lt; 5</code> is the number 1 shifted left 5 places = 32 (0x20, only bit 5 set); <code>a | b</code> is bit-by-bit OR, <code>a &amp; b</code> is bit-by-bit AND. Lesson 5.3 teaches bits properly.</p></div>
<pre><code class="language-c">typedef enum { LDI, LD, ADD, DEC, BRNE, ST } Op;   // enum: a list of instruction names, each one is a number
typedef struct { Op op; int a; } Ins;               // struct: bundles two values into one "instruction slip"

Ins prog[] = { { LDI, 0 }, { LD, 0 }, { ADD, 0 } };  // an array of instruction slips
Ins ins = prog[1];                                   // ins.op == LD
uint8_t *p = &amp;prog_data[0];                          // pointer: p holds the ADDRESS of element 0
*p = 5;                                              // write 5 where p points</code></pre>
<p>(The snippet above only illustrates the syntax; the real program is demo 01 below.) Seeing the CPU work beat by beat is the key to the next two ideas: why there are two memories (section 3) and why the clock matters (section 8).</p>

<h3>3. The Harvard architecture: two counters instead of one</h3>
<p><strong>Analogy.</strong> A restaurant with <em>a single counter</em> that hands out both recipes and ingredients: the cook queues twice for every dish. A restaurant with <em>two counters</em> (one for recipes, one for ingredients) gets both at the same time. One shared counter is the <strong>von Neumann</strong> architecture (the “stored program in shared memory” idea from the 1945 EDVAC report; the computer on your desk looks like this at programming level). Two separate counters are the <strong>Harvard</strong> architecture, named after the Harvard Mark I machine (early 1940s), where instructions and data were kept in different places. AVR is Harvard: program memory (Flash) and data memory (SRAM) have <em>their own buses</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">von Neumann</span><span class="lz-t">1 store + 1 bus</span><span class="lz-d">Instructions and data share one road. You can fetch an instruction or access data, not both at once.</span></div>
<div class="lz-step"><span class="lz-k">Harvard</span><span class="lz-t">2 stores + 2 buses</span><span class="lz-d">The program bus joins the CPU to Flash; the data bus joins it to SRAM. The next instruction and the data are accessed in the same cycle.</span></div>
<div class="lz-step"><span class="lz-k">The cost</span><span class="lz-t">Two address spaces</span><span class="lz-d">The number 0x0004 in Flash and 0x0004 in SRAM are two different cells. A pointer must “know” which store it points into.</span></div>
</div>
<p><strong>See the benefit.</strong> Demo 01 is a <em>toy model</em> (not a measurement of a real chip): the same program that adds the numbers of an array runs through a small instruction interpreter. Assumptions: every bus transaction costs 1 cycle; every instruction needs 1 fetch; <code>LD</code> and <code>ST</code> need one extra data access. The one-bus machine must queue for both; the two-bus machine only pays for the fetches.</p>
<pre><code class="language-c">long fetches = 0, data_accesses = 0;
// ... inside the loop that runs each instruction
fetches++;                                   // every instruction needs one fetch
case LD: r = array[i++]; data_accesses++; pc++; break;   // LD reads data once more

long one_bus = fetches + data_accesses;      // 1 bus: fetch and data queue up
long two_bus = fetches;                      // 2 buses: in parallel, only fetches count</code></pre>
<div class="callout ok"><p>This is an excerpt of <code>01-harvard.c</code>; run the whole file in “Run it step by step”. Below is the real output.</p></div>
<div class="out">== Mo hinh do choi: cong 8 roi 64 so, tren may 1 bus va 2 bus ==
n =  8 | tong =   36 | lenh chay =  35 | lay lenh =  35 | truy cap du lieu =   9
        1 bus (von Neumann):  44 chu ky | 2 bus (Harvard):  35 chu ky | chenh = 9 chu ky
n = 64 | tong = 2080 | lenh chay = 259 | lay lenh = 259 | truy cap du lieu =  65
        1 bus (von Neumann): 324 chu ky | 2 bus (Harvard): 259 chu ky | chenh = 65 chu ky</div>
<p>Reading the result: adding 8 numbers gives 36 (1+2+…+8, correct) using 35 instructions. The two-bus machine takes 35 cycles; the one-bus machine takes 44 because 9 data accesses must queue. With 64 numbers: 259 versus 324. The model gives formulas: one bus costs <code>5n + 4</code> cycles, two buses cost <code>4n + 3</code>. The main idea shows through: the more a program reads and writes data, the more two buses help. A real chip is more complicated (pipelines, multi-cycle instructions), but the spirit is the same.</p>
<p><strong>The price of Harvard, seen with your own eyes.</strong> Demo 02 simulates two arrays, one as Flash and one as SRAM, and reads the same address 0x0004 from both:</p>
<pre><code class="language-c">static uint8_t flash_mem[32768];   // program memory (model)
static uint8_t sram_mem[2304];     // data space 0x0000..0x08FF (model)

unsigned a = 0x0004;
printf("flash[0x%04X] = 0x%02X | sram[0x%04X] = 0x%02X&#92;n",
       a, flash_mem[a], a, sram_mem[a]);   // same number 4, two different stores</code></pre>
<div class="out">== 3. Cung dia chi, hai bo nho khac nhau (he qua cua Harvard) ==
doc dia chi 0x0004 o Flash = 0xC4 | doc dia chi 0x0004 o SRAM = 0x14
=&gt; trinh bien dich can biet 'con tro nay tro vao Flash hay SRAM' (vi du PROGMEM tren AVR)</div>
<p>The same number 4, two different values. The consequence for an Arduino writer: a string literal such as <code>"Hello"</code> is by default <em>copied from Flash into SRAM</em> when the chip starts so the CPU can read it with an SRAM read instruction; to keep it in Flash and save SRAM you must mark it <code>PROGMEM</code> or use <code>F("…")</code>, and read it back with the special function <code>pgm_read_byte</code> (reading it straight with <code>*p</code> returns garbage because that reads SRAM at the same number).</p>
<p><strong>What about modern chips?</strong> Most ARM Cortex-M chips (STM32 and relatives) and the ESP32 are <em>modified Harvard</em>: inside there are several buses for instructions and data to reach high speed, but from the programmer's side there is usually <em>one</em> shared address space, so pointers are less awkward than on AVR. The point to remember: “Harvard” is a <em>design spirit</em> (separate the paths of instructions and data for speed), not a rigid mould.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “a pointer is a pointer, I'll just read it”.</strong> On AVR a <code>const char *</code> pointing to a string in Flash looks exactly like one pointing into SRAM, but reading it with <code>*p</code> fetches the byte from SRAM at the same number. Symptom: the string prints as garbage or odd characters, with no compile error. <strong>How to avoid it:</strong> for data kept in Flash always use <code>PROGMEM</code> + <code>pgm_read_byte</code> (or <code>F()</code> for printed strings); on ESP32/STM32 you do not need it, but you should know why it exists.</p></div>

<h3>4. The three memories: recipe book, counter and note board</h3>
<p>A microcontroller has <em>several kinds</em> of memory because no single kind is cheap, fast, non-volatile and rewritable forever at once. The table gives the ATmega328P numbers (Microchip/Atmel datasheet 7810):</p>
<table>
<thead><tr><th>Memory</th><th>Size</th><th>When power is lost</th><th>Used for</th><th>Write limit</th></tr></thead>
<tbody>
<tr><td>Flash</td><td>32 KB</td><td>Kept</td><td>The program (and constants)</td><td>Datasheet: 10,000 write/erase cycles; written in pages</td></tr>
<tr><td>SRAM</td><td>2 KB</td><td>Lost completely</td><td>Variables, stack, buffers</td><td>No limit</td></tr>
<tr><td>EEPROM</td><td>1 KB</td><td>Kept</td><td>Settings, calibration</td><td>Datasheet: 100,000 write/erase cycles</td></tr>
</tbody>
</table>
<p><strong>Inside the chip.</strong> One SRAM bit is held by <em>two NOT gates feeding each other in a loop</em> (see lesson 3.5): it keeps its value as long as power lasts, usually costing about six transistors per bit, so SRAM takes a lot of area and comes in small sizes, but it reads and writes fast and never “wears out”. One Flash/EEPROM bit is <em>a transistor with a “floating gate”</em>: a conductive layer fully wrapped in insulator, where electric charge is “trapped” for years even with the power off. Writing or erasing means forcing charge through the insulating layer; doing it many times slowly damages the insulator, which is why the number of cycles is limited. For the manufacturing process see lesson 0.1; what we need here is the consequence.</p>
<p><strong>Consequence 1 — SRAM is small, and text strings eat it easily.</strong> Demo 02 computes an example under the <em>assumption</em> that you have 10 strings of 40 bytes each to print on Serial:</p>
<div class="out">== 4. Bai toan SRAM: chuoi van ban nam o dau? ==
gia dinh 10 chuoi x 40 byte = 400 byte; SRAM co 2048 byte =&gt; chiem 19.5%
neu giu chuoi o Flash (macro F() cua Arduino) thi SRAM giu nguyen</div>
<p>Nearly a fifth of SRAM is taken by text before you declare a single variable. Lesson 6.3 teaches the full treatment (stack, heap, <code>String</code>, <code>PROGMEM</code>).</p>
<p><strong>Consequence 2 — writable memory has a lifespan.</strong> If you write the same EEPROM cell steadily, using the datasheet's 100,000 cycles:</p>
<div class="out">== 5. Do ben ghi (theo datasheet: EEPROM 100000 lan ghi/xoa) ==
ghi cung 1 o moi 1 giay =&gt; het do ben sau 27.8 gio = 1.2 ngay
ghi cung 1 o moi 1 phut =&gt; het do ben sau 1666.7 gio = 69.4 ngay
ghi cung 1 o moi 1 gio  =&gt; het do ben sau 100000.0 gio = 4166.7 ngay</div>
<p>Writing every second reaches the limit in less than two days. So you write only when the value <em>really changes</em>, and you never put an EEPROM write in a <code>loop()</code> that runs continuously. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Already covered in IOT102 9.1</a> (how to use EEPROM); here you see <em>why</em> to be frugal.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing EEPROM or Flash inside the main loop.</strong> One line <code>EEPROM.write(0, x)</code> inside a <code>loop()</code> that runs thousands of times per second will “wear out” that cell, and the symptom arrives weeks later: stored values become random while the code is still correct. <strong>How to avoid it:</strong> write only when the value changes (use <code>EEPROM.update</code> or compare first), batch several changes into one write, and spread the writes over several cells if you must write often.</p></div>
<p>A glance at other chips: the ESP32 has 520 KB of SRAM (per the maker, Espressif), and its program normally sits in Flash <em>outside</em> the chip, reached through a cache area; the STM32 has Flash and SRAM on the chip with sizes depending on the series. A selection rule: <em>how much Flash for code and how much SRAM for variables</em> are the first two numbers to check when choosing a chip.</p>

<h3>5. The internal bus: a street with house numbers</h3>
<p><strong>Analogy.</strong> The bus is the shared road. The <em>address</em> is the house number (the CPU says “I want house 0x0100”), the <em>data</em> is the truck carrying goods in or out, and the <em>control signals</em> are the direction and the traffic light (read or write). A circuit called the <strong>address decoder</strong> looks at the house number and switches on the right house: numbers that belong to SRAM are answered by SRAM, numbers that belong to peripherals are answered by the peripheral.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The CPU puts an address on the address bus</div><div class="lz-nsub">With a control signal “read” or “write”; for a write it also puts the data on the data bus.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The address decoder selects one block</div><div class="lz-nsub">The range 0x0100 to 0x08FF belongs to SRAM; 0x0020 to 0x00FF belongs to peripheral registers.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The selected block answers</div><div class="lz-nsub">Read: the block puts data on the bus. Write: the block takes the data from the bus and stores it in the addressed cell.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The transaction ends</div><div class="lz-nsub">The bus is free for the next call (each one costs at least one clock cycle).</div></div></div>
</div>
<p>The ATmega328P data address map, computed by demo 02 from the datasheet:</p>
<div class="out">== 1. Khong gian DU LIEU cua ATmega328P ==
0x0000..0x001F     32 byte  32 thanh ghi chung R0..R31
0x0020..0x005F     64 byte  64 thanh ghi I/O
0x0060..0x00FF    160 byte  160 thanh ghi I/O mo rong
0x0100..0x08FF   2048 byte  SRAM trong (2 KB)
Tong cong: 2304 byte = 0x0900 (dia chi cuoi 0x08FF)</div>
<p>What do you see? The house numbers run continuously from 0x0000 to 0x08FF: the first three zones are <em>registers</em> (of the CPU and of the peripherals), only the last zone is real SRAM. A 16-bit pointer can call 65,536 addresses, but the chip only uses the first 2,304. The Flash has its own space: 16,384 16-bit “words” (32,768 bytes in total), so the program counter needs 14 bits to number each word.</p>
<div class="out">== 2. Khong gian CHUONG TRINH (Flash) ==
so tu (16 bit) = 16384, moi tu 2 byte =&gt; 32768 byte
bo dem chuong trinh (PC) can 14 bit de danh dia chi du 16384 tu</div>
<p>Demo 03 builds a miniature decoder, then has the CPU “write” and “read” a few addresses:</p>
<pre><code class="language-c">static const char *block_name(unsigned a) {
  if (a &lt;= 0x001F) return "general registers R0..R31";
  if (a &lt;= 0x005F) return "I/O registers (peripherals)";
  if (a &lt;= 0x00FF) return "extended I/O registers (peripherals)";
  if (a &lt;= 0x08FF) return "SRAM";
  return "NOTHING (empty address)";
}</code></pre>
<div class="out">== Bo giai ma dia chi: cung mot kieu 'ghi dia chi', ket qua khac nhau theo khoi ==
GHI  0x0100 &lt;= 0x7A  -&gt; SRAM
DOC  0x0100 =&gt; 0x7A   -&gt; SRAM
GHI  0x0025 &lt;= 0x20  -&gt; thanh ghi I/O (ngoai vi)
      PORTB = 0b00100000 =&gt; chan PB5 (chan so 13 tren UNO) = HIGH
GHI  0x0025 &lt;= 0x00  -&gt; thanh ghi I/O (ngoai vi)
      PORTB = 0b00000000 =&gt; chan PB5 (chan so 13 tren UNO) = LOW
GHI  0x0900 &lt;= 0xFF  -&gt; KHONG CO GI (dia chi trong)
tong so giao dich bus: 5</div>
<p>Notice the write to address 0x0025: it does <em>not</em> store data in SRAM, it goes to the PORTB register of the port B peripheral, and bit 5 (value 0x20) being 1 drives pin PB5 (pin 13 on the UNO, wired to the on-board LED) HIGH. With the same “write to an address” operation, the peripheral becomes part of the address map. This idea is called <strong>memory-mapped I/O</strong>, the subject of lesson 5.2. (Note: on a real chip, for PB5 to put out a voltage you must also make the pin an output in the DDRB register; the demo skips that step for brevity.) Address 0x0900 belongs to no block, so nobody answers: on the model it is “nothing”; on a real chip this is often the source of stray-write bugs from a wrong pointer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing the “internal bus” with a “communication bus”.</strong> The internal bus (this lesson) lives <em>inside</em> the chip, 8 or 16 bits wide in parallel, and you never touch it with a wire. The “bus” in UART, I2C, SPI, CAN (chapter 10) is a wire <em>outside the chip</em> joining chips together, one bit after another. The same word “bus”, two different things: confusing them means misunderstanding both.</p></div>
<h3>6. Inside the chip: from <code>digitalWrite(13, HIGH)</code> to the LED's light</h3>
<p>Putting the pieces together: which blocks does one familiar line from IOT102 4.1 pass through? (Register details are in 5.2; this is only the route.)</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The PC points into Flash</div><div class="lz-nsub">The CPU fetches the next instruction from program memory over the program bus.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Decode a “write” instruction</div><div class="lz-nsub">In reality it is an instruction that stores a register at the address of PORTB.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The CPU puts address + data on the data bus</div><div class="lz-nsub">The decoder recognises an address belonging to port B.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The PORTB register (a group of 1-bit “latches”) changes value</div><div class="lz-nsub">Bit 5 goes from 0 to 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The output buffer turns on the MOSFET on the VCC side</div><div class="lz-nsub">Two MOSFETs (lessons 3.4, 3.5) inside the pin: one joins the pin to VCC, one joins it to ground. Bit = 1 connects to VCC.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Pin PB5 carries about 5 V; current flows through the resistor and the LED</div><div class="lz-nsub">The LED lights (remember the current-limiting resistor, lesson 2.4).</div></div></div>
</div>
<p>That is the whole “magic” of blinking an LED: a chain of simple blocks wired together, nothing mysterious. Arduino's <code>digitalWrite</code> does a few extra checks first, so it is slower than writing the register directly; the concrete comparison is in lesson 6.2.</p>

<h3>7. Integrated peripherals: the self-running machines in the kitchen</h3>
<p>A peripheral is a hardware block that specialises in one job, has its own control registers, and <em>runs by itself to the clock without the CPU watching</em>. You give the order once and it works alone. The ATmega328P (datasheet) has:</p>
<table>
<thead><tr><th>Peripheral</th><th>What it does by itself</th><th>Learn in</th></tr></thead>
<tbody>
<tr><td>I/O ports (Port B, C, D)</td><td>Hold the HIGH/LOW level of pins; pins are shared with other functions</td><td>7.1</td></tr>
<tr><td>Timer/Counter (0, 1, 2)</td><td>Count pulses, generate PWM, measure time</td><td>7.2</td></tr>
<tr><td>Interrupts</td><td>Tell the CPU “something happened” when a pin changes or a timer finishes</td><td>7.3</td></tr>
<tr><td>Watchdog timer</td><td>Resets the chip if the program hangs</td><td>7.4</td></tr>
<tr><td>10-bit ADC</td><td>Turns a voltage into a number</td><td>8.1</td></tr>
<tr><td>USART (UART)</td><td>Sends/receives bits one after another</td><td>10.1</td></tr>
<tr><td>TWI (I2C), SPI</td><td>Talk to other chips over 2 or 4 wires</td><td>10.2, 10.3</td></tr>
</tbody>
</table>
<p>One easily missed detail: a pin can do <em>several jobs</em> depending on configuration. For example PB6 and PB7 of the ATmega328P are also the pins XTAL1/XTAL2 for attaching a crystal (see section 8): using an external crystal costs you two ordinary I/O pins. That is why chip pins are always “expensive”.</p>
<p><strong>See peripherals working in parallel.</strong> Demo 04 simulates the UART transmitter cycle by cycle. Assumptions: 16 MHz, 9600 baud (bits per second), each byte is 10 bits (1 start bit, 8 data bits, 1 stop bit). The CPU only has to write the byte into the data register UDR and go do something else; the UART block shifts the bits out to the TX pin by itself. Method A is the CPU timing every bit itself (like a software serial library), so it can do nothing else.</p>
<pre><code class="language-c">typedef struct { int udr_full; uint8_t udr; int sending; long remaining; int sent; } Uart;

static void uart_tick(Uart *u) {            // every clock cycle: the UART runs by itself, no CPU needed
  if (!u-&gt;sending &amp;&amp; u-&gt;udr_full) { u-&gt;sending = 1; u-&gt;remaining = (long)CYCLES_PER_BYTE; u-&gt;udr_full = 0; }
  if (u-&gt;sending &amp;&amp; --u-&gt;remaining == 0) { u-&gt;sending = 0; u-&gt;sent++; }
}</code></pre>
<div class="out">== Ngoai vi UART tu chay song song voi CPU ==
UBRR = 103 | 1 bit = 1664 chu ky | 1 byte (10 bit) = 16640 chu ky = 1.040 ms

Cach A (CPU tu dieu khien tung bit): 99840 chu ky, CPU ranh = 0 chu ky
Cach B (dung ngoai vi UART): 99840 chu ky, CPU ghi UDR = 12 chu ky, CPU ranh = 99834 chu ky
=&gt; CPU ranh 99.99% thoi gian de doc cam bien, tinh toan...
so byte da gui = 6 (6 ky tu: HELLO + xuong dong)</div>
<p>Sending six characters (HELLO and the newline) takes almost 100,000 cycles (about 6 ms). With the UART peripheral the CPU only spends 12 cycles writing, and for nearly all the rest it is free to read sensors or compute. That is the whole value of a peripheral: <em>dedicated hardware does the long job, the CPU only gives orders</em>. The model is simplified (a UDR write counts as 2 cycles, the receive buffer is ignored) and only aims to show the ratio.</p>
<div class="note-ct"><p><strong>Link to your Node.js.</strong> Writing UDR and going off to do other work is like <code>socket.write()</code> in Node.js: the call returns at once and the operating system kernel does the real sending. The “UDR empty” flag (UDRE) is like the <code>drain</code> event on a stream: stop writing when the buffer is full. It is the same idea (separate “giving the order” from “waiting for completion”), only in a different place.</p></div>
<p>To free the CPU even more, stronger chips add a DMA block (Direct Memory Access) that moves whole arrays of data without the CPU; see lesson 12.4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>delay()</code> to wait for a peripheral.</strong> Many sketches wait with <code>delay(100)</code> while a peripheral (UART, ADC, timer) works alone: the CPU wastes all that time, and if a new event arrives in between (a button, incoming data) it is missed. <strong>How to avoid it:</strong> read the peripheral's status flag, or use an interrupt (lesson 7.3) so the peripheral “knocks on the door” when it is done.</p></div>

<h3>8. The clock and the crystal: the drum beat for the whole chip</h3>
<p><strong>Analogy.</strong> A rowing crew needs someone to beat the drum: each beat is one stroke of the oars. The clock is a steady train of electric pulses; each cycle is one beat for the CPU and the peripherals. A frequency of 16 MHz means 16 million beats per second, each lasting 1/16,000,000 s = 62.5 ns (nanoseconds, billionths of a second). Most AVR instructions take one beat, so the UNO runs about 16 million simple instructions per second (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a>). A higher frequency is faster, but a CMOS chip (lesson 3.5) uses more power as frequency rises, and the datasheet also limits the maximum frequency by supply voltage: at a low supply voltage the chip cannot keep up with a fast beat.</p>
<h4>8.1 Clock sources</h4>
<table>
<thead><tr><th>Source</th><th>What it is</th><th>Accuracy</th><th>Trade-off</th></tr></thead>
<tbody>
<tr><td>Internal RC</td><td>A resistor–capacitor circuit inside the chip; frequency follows the RC time constant</td><td>Lower; changes with temperature and voltage</td><td>Free, no pins used, starts quickly</td></tr>
<tr><td>Ceramic resonator</td><td>A ceramic part that vibrates at a fixed frequency, often with built-in capacitors</td><td>Better than RC, worse than a crystal</td><td>Cheap, compact; common on low-cost boards</td></tr>
<tr><td>Crystal</td><td>A quartz slice vibrating at a very stable frequency</td><td>High, very stable</td><td>Extra part, two pins, two capacitors</td></tr>
<tr><td>External clock</td><td>Another circuit feeds pulses into the XTAL1 pin</td><td>Depends on the source</td><td>Used when several chips share one clock</td></tr>
<tr><td>PLL (phase-locked loop)</td><td>A circuit that <em>multiplies</em> a slow source up to a high frequency</td><td>Follows its source</td><td>Common on ESP32 and STM32; the ATmega328P has no PLL</td></tr>
</tbody>
</table>
<p>The UNO R3 uses a 16 MHz external clock from a resonant part (a crystal or a ceramic resonator; see the schematic on docs.arduino.cc). Interesting fact: a brand-new ATmega328P by default runs from the internal 8 MHz RC <em>divided by 8</em>, that is 1 MHz (the datasheet states this default configuration), and the choice can be changed through fuses (the chip's persistent configuration bits).</p>
<h4>8.2 The crystal: why it is so steady</h4>
<p><strong>Analogy.</strong> A swing has its own natural rhythm: push at that rhythm and it climbs high, push off-rhythm and it does not. A quartz slice is an “electric swing”: cut precisely, it has an extremely stable natural vibration frequency. Quartz has the <em>piezoelectric effect</em>: apply a voltage and it deforms, squeeze it and it generates a voltage. The outside circuit only has to “push on rhythm” to keep it vibrating steadily.</p>
<p>Inside the chip the pushing circuit is an amplifying NOT gate connected between the pins XTAL1 and XTAL2; the crystal sits between those two pins, and <em>two small capacitors</em> (around a few tens of picofarads; the exact value is in the crystal's datasheet) join each pin to ground to keep the oscillator stable. Block diagram (this kind of oscillator is called a Pierce oscillator; you only need to remember the name):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Inside the chip</span><span class="lz-t">Inverting amplifier</span><span class="lz-d">A CMOS NOT gate with feedback, connected between XTAL1 (input) and XTAL2 (output).</span></div>
<div class="lz-step"><span class="lz-k">Outside the chip</span><span class="lz-t">Crystal + 2 capacitors</span><span class="lz-d">The crystal joins XTAL1–XTAL2; each capacitor joins one pin to ground. They set the frequency and stability.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">A steady square wave</span><span class="lz-d">After the oscillator, dividers feed the beat to the CPU and the peripherals.</span></div>
</div>
<h4>8.3 What breaks when the clock is off: seen with the serial port</h4>
<p>A UART has <em>no clock wire</em>: sender and receiver only agree beforehand on a speed (baud), and each counts beats with its own clock. When the clocks disagree, the receiver samples a little late each time. The datasheet gives the formula: in normal mode <code>BAUD = F / (16 × (UBRR + 1))</code> (UBRR is a register that chooses the speed), and in U2X mode 16 becomes 8. Demo 05 computes the error from this formula:</p>
<pre><code class="language-c">// BAUD = F / (16 * (UBRR + 1)) — normal mode; U2X: use 8 instead of 16
double ubrr   = floor(f / (divisor * target) - 1.0 + 0.5);   // rounded
double actual = f / (divisor * (ubrr + 1.0));
double err    = 100.0 * (actual - target) / target;            // error in %</code></pre>
<div class="out">== 1. Sai so baud theo xung nhip (datasheet ATmega328P, muc 'Asynchronous operational range') ==
f =  16.0 MHz | muc tieu   9600 | U2X=0  | UBRR = 103 | baud thuc =    9615.4 | sai so =  +0.16%
f =   8.0 MHz | muc tieu   9600 | U2X=0  | UBRR =  51 | baud thuc =    9615.4 | sai so =  +0.16%
f =   1.0 MHz | muc tieu   9600 | U2X=0  | UBRR =   6 | baud thuc =    8928.6 | sai so =  -6.99%
f =  16.0 MHz | muc tieu 115200 | U2X=0  | UBRR =   8 | baud thuc =  111111.1 | sai so =  -3.55%
f =  16.0 MHz | muc tieu 115200 | U2X=1  | UBRR =  16 | baud thuc =  117647.1 | sai so =  +2.12%
f =   8.0 MHz | muc tieu 115200 | U2X=0  | UBRR =   3 | baud thuc =  125000.0 | sai so =  +8.51%
f =   1.0 MHz | muc tieu 115200 | U2X=1  | UBRR =   0 | baud thuc =  125000.0 | sai so =  +8.51%</div>
<p>Reading the result: 9600 baud at 16 MHz or 8 MHz gives a small error (about 0.16%). But at 1 MHz (the clock of a fresh chip), UBRR = 6 and the real baud is 8928.6, off by −6.99%. 115200 baud at 16 MHz is off by −3.55% in normal mode and +2.12% with U2X: the same speed, two configurations, two different errors, and <em>choosing the smaller error</em> is the firmware writer's job. These numbers match the table in the datasheet.</p>
<p>So how far off before a frame breaks? Demo 05 also runs a model: the receiver catches the falling edge of the start bit and then samples each bit in the <em>middle</em> of the bit by <em>its own</em> beat; the frame has 10 bits, and the stop bit is sampled at 9.5 bits.</p>
<pre><code class="language-c">// Receiving a frame: the receiver samples in the MIDDLE of each bit using ITS OWN clock
double rx_bit_time = 1.0 / (1.0 + e);               // e &gt; 0: the receiver runs faster
for (int i = 1; i &lt;= 8; i++) {
  double t = (i + 0.5) * rx_bit_time;               // sampling time of data bit i
  int idx = (int)floor(t);                          // the transmitter's real bit at that moment
  int v = (idx &gt;= 10) ? 1 : tx_bit[idx];            // after the frame the line idles at 1
  if (v) received |= (uint8_t)(1u &lt;&lt; (i - 1));
}</code></pre>
<div class="out">== 2. Mo hinh: thu lech nhip so voi phat bao nhieu thi khung 10 bit hong (byte 0x55) ==
lech  -8% -&gt; HONG
lech  -7% -&gt; HONG
lech  -6% -&gt; HONG
lech  -5% -&gt; dung
lech  -4% -&gt; dung
lech  -3% -&gt; dung
lech  -2% -&gt; dung
lech  -1% -&gt; dung
lech  +0% -&gt; dung
lech  +1% -&gt; dung
lech  +2% -&gt; dung
lech  +3% -&gt; dung
lech  +4% -&gt; dung
lech  +5% -&gt; dung
lech  +6% -&gt; HONG
lech  +7% -&gt; HONG
lech  +8% -&gt; HONG
gioi han ly thuyet cua mo hinh: lay mau bit stop o 9.5 bit =&gt; 0.5/9.5 = 5.26%</div>
<p>In the model the frame only fails beyond about 5–6%: sampling the stop bit at 9.5 bits, an offset of 0.5 bit is 0.5/9.5 = 5.26%, the theoretical limit. A real chip leaves much more margin (noise, distorted edges, and the errors of <em>both</em> ends adding up), so people keep the total error far below the theoretical limit. Lesson: running a UART from the internal RC can be “partly right”: good one moment, broken the next depending on temperature.</p>
<h4>8.4 A small clock error, accumulated into a large one</h4>
<p>Small clock errors add up over time. Demo 06 (part 1) computes the drift per day <em>from assumed accuracies</em> (they are not the specification of any particular chip): a crystal assumed at 20 ppm (parts per million), a ceramic resonator assumed at 0.5%, an RC assumed at 1%.</p>
<div class="out">== 1. Troi dong ho moi ngay theo do chinh xac GIA DINH ==
thach anh,  gia dinh 20 ppm        =&gt; lech toi da      1.7 giay/ngay (=   0.03 phut)
cong huong gom, gia dinh 0.5%      =&gt; lech toi da    432.0 giay/ngay (=   7.20 phut)
RC trong chip, gia dinh 1%         =&gt; lech toi da    864.0 giay/ngay (=  14.40 phut)</div>
<p>The crystal drifts about 1.7 seconds a day, the ceramic resonator up to 7 minutes, the RC up to 14 minutes. That is why a real-time clock (RTC) uses a small 32,768 Hz crystal: 32,768 = 2^15, so halving fifteen times gives exactly 1 Hz.</p>
<div class="callout danger"><p><strong>A real case: the Patriot missile, Dhahran, 25 February 1991.</strong> According to the GAO (US Government Accountability Office) report <em>IMTEC-92-26</em>, the Patriot air-defence system had been running continuously for about 100 hours; it counted time in 0.1-second ticks and stored 0.1 in a fixed-point number of limited length, so the value was <em>truncated</em> (not rounded). The error per tick is tiny but it accumulated to about 0.34 seconds, enough for the system to look in the wrong place for the fast-moving Scud missile, so it was not intercepted; 28 American soldiers died. <strong>Lesson:</strong> keep time in firmware as an integer number of ticks and convert to seconds only at the end; and devices that run for long periods need their time re-synchronised regularly.</p></div>
<p>Demo 06 (parts 2 and 3) reproduces exactly that calculation (under the assumptions above) and the way to avoid it:</p>
<pre><code class="language-c">double scale     = (double)(1u &lt;&lt; 23);              // 2^23: keep only 23 bits after the point
double truncated = floor(0.1 * scale) / scale;      // 0.1 after truncation
double err_per_tick = 0.1 - truncated;              // error per 0.1-second tick</code></pre>
<div class="out">== 2. Patriot: cat 0,1 giay o 23 bit sau dau phay roi cong don moi 0,1 giay ==
0,1 luu duoc = 0.099999904633 | sai moi tick = 9.537e-08 giay
sau 100 gio (3600000 tick) =&gt; dong ho lech 0.343 giay

== 3. Cach tranh: dem so nguyen tick ==
so tick nguyen = 3600000 | doi ra giay o cuoi = 360000.0 giay (sai so cong don = 0)</div>
<p>With only 23 bits after the point, 0.1 is stored as 0.0999999046…; each tick is short by about 0.000000095 seconds, and after 100 hours (3.6 million ticks) the clock is off by 0.343 seconds, matching the figure in the report. Counting the integer 3,600,000 ticks has no error at all. Arduino's <code>millis()</code> also counts integer milliseconds (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>), for exactly this reason.</p>
<h4>8.5 Change the clock: everything derived from it changes too</h4>
<p>UART speed, the duration of <code>delay()</code>, PWM frequency, timer steps: all are divisions of the clock. Change the clock without recalculating and everything drifts with it. On chips with many clocks such as the STM32, people draw a whole <em>clock tree</em>: one source (internal RC or external crystal), multiplied by a PLL, then divided down to each peripheral; lesson 12.3 teaches it in detail. Remember two ideas: the clock source sets the accuracy, and everything “in time” derives from it.</p>
<div class="callout danger"><p><strong>Be careful with fuses on a real kit.</strong> On the ATmega328P the clock source is selected by fuses. If you set the fuse to choose an external crystal but the circuit has none, the chip goes “silent” and no longer accepts ISP programming; the rescue is to feed an external clock into the XTAL1 pin. If you do not fully understand it, do not touch the fuses; a simulator does not have this problem.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing the clock and forgetting everything computed from it.</strong> You build a circuit with a “bare” ATmega328P chip (no UNO board) running the default 1 MHz internal RC, upload a sketch, and the Serial Monitor prints garbage; or you drop from 16 MHz to 8 MHz to save power and <code>delay(1000)</code> becomes 2 seconds because a library still believes the old <code>F_CPU</code>. <strong>How to avoid it:</strong> declare the correct <code>F_CPU</code> (the real frequency) in the configuration, recompute the baud with the formula as in demo 05, and test with an oscilloscope or by counting blinks in one minute.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing every “16 MHz” chip is the same.</strong> “16 MHz” is a <em>nominal</em> number; the real accuracy depends on the clock source (crystal or RC), temperature and voltage. Two boards with the same name can drift by minutes per day differently. <strong>How to avoid it:</strong> for anything needing correct time (a clock, fast UART, USB, Wi-Fi) choose a crystal source, and re-synchronise time against a reference (for example NTP over the network).</p></div>

<h3>9. Firmware code: three sketches that “ask” the chip about itself</h3>
<p>Sketch 1 runs on an Arduino UNO (Wokwi): it asks the compiler for the chip's limits and reads a string stored in Flash. Syntax notes: <code>volatile</code> tells the compiler “this variable may change outside your sight, do not optimise reads away”; <code>&amp;counter</code> is the address of the variable; <code>(char)pgm_read_byte(&amp;msg[0])</code> reads one byte from Flash.</p>
<pre><code class="language-cpp">#include &lt;avr/pgmspace.h&gt;

const char msg[] PROGMEM = "Chuoi nay nam o Flash";   // PROGMEM: keep it in Flash
volatile int counter = 42;                             // a normal variable: lives in SRAM

void setup() {
  Serial.begin(9600);
  Serial.print(F("F_CPU    = "));   Serial.println(F_CPU);
  Serial.print(F("FLASHEND = 0x")); Serial.println(FLASHEND, HEX);
  Serial.print(F("RAMEND   = 0x")); Serial.println(RAMEND, HEX);
  Serial.print(F("E2END    = 0x")); Serial.println(E2END, HEX);
  Serial.print(F("&amp;counter = 0x")); Serial.println((unsigned int)&amp;counter, HEX);
  Serial.print(F("msg[0]   = "));   Serial.println((char)pgm_read_byte(&amp;msg[0]));
}

void loop() {}</code></pre>
<p>(This part runs on Wokwi/a real board, see 🔌; the logic matches demo 02.) Sketch 2 runs on an ESP32: the same idea, asking the chip to describe itself.</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(115200);
  Serial.printf("Model     : %s&#92;n", ESP.getChipModel());
  Serial.printf("Cores     : %d&#92;n", ESP.getChipCores());
  Serial.printf("CPU clock : %u MHz&#92;n", ESP.getCpuFreqMHz());
  Serial.printf("Flash     : %u bytes&#92;n", ESP.getFlashChipSize());
  Serial.printf("Heap (RAM): %u bytes&#92;n", ESP.getHeapSize());
}

void loop() {}</code></pre>
<p>(This part runs on Wokwi/a real board, see 🔌.) Sketch 3 uses the UART peripheral <em>through registers</em> like demo 04: write UBRR0 to choose the speed, turn on the transmitter with bit TXEN0, then write UDR0. Registers and the operators <code>1 &lt;&lt; …</code>, <code>|</code>, <code>&amp;</code> are explained properly in lessons 5.2 and 5.3; here you only need to see that they correspond to the demo's model.</p>
<pre><code class="language-cpp">void setup() {
  UBRR0  = 103;                            // 16 MHz, 9600 baud, U2X0 = 0 (see demo 05)
  UCSR0B = (1 &lt;&lt; TXEN0);                   // enable the transmitter
  UCSR0C = (1 &lt;&lt; UCSZ01) | (1 &lt;&lt; UCSZ00);  // 8 data bits, no parity, 1 stop
}

void loop() {
  const char *p = "HELLO&#92;n";
  while (*p) {
    while (!(UCSR0A &amp; (1 &lt;&lt; UDRE0))) {}    // wait until UDR is empty
    UDR0 = *p++;                            // write 1 byte, the CPU is free at once
  }
  delay(1000);
}</code></pre>
<p>(This part runs on Wokwi/a real board, see 🔌; the logic matches demo 04. The expression <code>*p++</code> means read the character p points to, then move the pointer to the next character.)</p>

<h3>🔌 Try it in a simulator</h3>
<p>No login needed: Wokwi runs a new project right in the browser (saving or sharing needs an account). Use Tinkercad when you want to stay close to the school lab.</p>
<p><strong>(a) Wokwi — Arduino UNO, “ask the chip about itself” (sketch 1).</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. You only need the board, no external wires:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Arduino Uno</td><td>(virtual USB)</td><td>⇒ nothing else; use Wokwi's Serial Monitor window</td></tr>
</tbody>
</table>
<p>Paste sketch 1 (section 9) and press Start. <strong>You will see</strong> these lines: <code>F_CPU = 16000000</code>, <code>FLASHEND = 0x7FFF</code> (32 KB of Flash, last byte address), <code>RAMEND = 0x8FF</code> (matches the map in section 5), <code>E2END = 0x3FF</code> (1 KB of EEPROM); the <code>&amp;counter</code> line is an SRAM address between 0x100 and 0x8FF (the exact number is chosen by the compiler); and the last line <code>msg[0] = C</code>. Try changing <code>pgm_read_byte(&amp;msg[0])</code> to read <code>msg[0]</code> directly: <strong>you will no longer see</strong> the right letter <code>C</code>, because the CPU now reads SRAM at that number instead of Flash: exactly the trap of section 3. Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>) can also run a Serial Monitor; if it does not support one of the macros, use Wokwi.</p>
<p><strong>(b) Wokwi — UART through registers (sketch 3).</strong> In the same Arduino UNO project, paste sketch 3. <strong>You will see</strong> the line <code>HELLO</code> in the Serial Monitor, repeating every second. Change <code>UBRR0 = 103</code> to <code>UBRR0 = 51</code> (the correct value for 8 MHz). On a 16 MHz UNO the real baud becomes about 19,231 (by the formula in section 8.3), so a real board wired to a computer waiting for 9600 baud would print garbage. Wokwi may still show <code>HELLO</code> because it receives the byte straight from the simulated UART block: that is exactly the point, simulation does not catch a clock error, which is why you need the calculation in demo 05.</p>
<p><strong>(c) Wokwi — ESP32 (sketch 2).</strong> Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, paste sketch 2, press Start. <strong>You will see</strong> five lines: the model name, the number of cores, the CPU clock (MHz), the Flash and the heap (bytes). Copy these numbers into a table next to the ATmega328P (Flash 32 KB, SRAM 2 KB, 16 MHz): the memory differs by hundreds of times. Numbers in the simulator may differ from a real board; what matters is the <em>order of magnitude</em>.</p>
<p><strong>(d) Falstad — why the internal RC is less accurate.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Draw a square-wave source joined through a 10 kΩ resistor to a 100 nF capacitor to ground; move the mouse over the node between resistor and capacitor to see the graph. <strong>You will see</strong> the capacitor voltage charging along a curve (not a straight line), with a characteristic time R × C = 10,000 Ω × 0.0000001 F = 0.001 s (1 ms). Change the resistor to 11 kΩ (10% off): the time changes in exactly that proportion. The chip's internal RC oscillator works on this idea, which is why its frequency shifts with component tolerance, temperature and voltage.</p>
<div class="callout warn"><p><strong>Limits of simulation.</strong> Wokwi simulates the logic and the registers accurately, but its clock is “ideal” (it does not drift), so it cannot show you the error of a real crystal or RC; the calculations in demos 05 and 06 take its place. Electrical noise, static and over-voltage are also absent from the simulator.</p></div>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>). From the project root, compile and run one demo:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-5-1-cau-truc-mcu/01-harvard chay/emb-5-1-cau-truc-mcu/01-harvard.c -lm
./chay/emb-5-1-cau-truc-mcu/01-harvard</code></pre>
<p>Do the same with <code>02-bo-nho-avr</code>, <code>03-bus-giai-ma</code>, <code>04-ngoai-vi-uart</code>, <code>05-baud-sai-so</code>, <code>06-troi-dong-ho</code> (change the file name). The results must match the output blocks above, because there is no randomness. Try “what if…”: in <code>01-harvard.c</code> change the number of elements; in <code>02-bo-nho-avr.c</code> change <code>n_strings</code>; in <code>05-baud-sai-so.c</code> add a <code>baud_error</code> line with another frequency or baud; in <code>06-troi-dong-ho.c</code> change <code>hours</code>.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Choosing a microcontroller.</strong> Firmware and hardware people build a table together: how much Flash for the code (plus headroom for later updates), how much SRAM, which peripherals (UART, I2C, how many ADC channels), voltage, current draw, operating environment, and the <em>supply chain</em>: after the 2020–2023 chip shortage many companies avoid depending on one single part number and prefer designs that can switch to a pin-compatible chip. The starting point is always the block diagram in the datasheet.</li>
<li><strong>Reading a datasheet methodically.</strong> The first page (features + block diagram), the memory map, the register tables, the electrical characteristics. Lesson 2.5 taught how to read one; new engineers are often told “read the clock section and rewrite it in your own words” to understand the chip.</li>
<li><strong>A memory budget.</strong> Every build prints the Flash and RAM used; the team sets a threshold (for example, do not exceed most of the capacity) and checks it automatically in CI (the system that runs checks on every code push); lesson 5.4 teaches reading these numbers. Safety-minded coding standards such as MISRA C (a rule set for writing C in safety-critical systems, widely used in cars) also restrict dynamic allocation for memory reasons.</li>
<li><strong>Choosing and checking the clock.</strong> During bring-up (the first power-on of a new board), the first job is to check that the clock is running (oscilloscope, lesson 10.4), because a chip with no beat “does nothing at all”. For a product that needs accurate time (USB, a clock, Wi-Fi), the design picks a crystal and checks the error across the operating temperature range.</li>
<li><strong>At learning level:</strong> make a “chip card” for your group project: chip name, Flash, SRAM, frequency, clock source, peripherals used, maximum current; write the source (datasheet page) for each number.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>“How is the Harvard architecture different from von Neumann? Which is AVR?”</strong> — Harvard separates the memory and bus for instructions from those for data so an instruction fetch and a data access can happen together; von Neumann shares them. AVR is Harvard (program Flash and data SRAM are two address spaces), so reading constants in Flash needs <code>PROGMEM</code>. Add that Cortex-M chips and the ESP32 are usually “modified Harvard”: several buses inside but one address space from the programmer's view.</li>
<li><strong>“When do you use an external crystal instead of the chip's internal RC?”</strong> — When frequency accuracy matters: fast UART, USB, a real-time clock, Wi-Fi/Bluetooth. The internal RC is cheap and saves pins, but its error is larger and changes with temperature and voltage. A good answer gives an example: the ATmega328P's default 1 MHz makes 9600 baud off by almost 7%.</li>
<li><strong>“How do Flash, SRAM and EEPROM differ, and what bugs are common?”</strong> — Flash holds the program, survives power-off, is written in pages and has a write-cycle limit; SRAM is fast and has no write limit but is lost at power-off and is very small on an MCU; EEPROM holds settings, can be written byte by byte, but also has a write-cycle limit. Common bugs: running out of SRAM (stack meets heap), writing EEPROM in a loop.</li>
<li><strong>“Why do peripherals matter? What is the CPU free to do?”</strong> — Peripherals do long jobs (UART transmit, timer counting, ADC conversion) in hardware in parallel with the CPU; the CPU only gives orders and receives an interrupt when done. That makes the program responsive and saves power (the CPU can sleep while it waits).</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li><strong>Same course:</strong> the next lesson is <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers and memory-mapped I/O</a> (going deeper into section 5), then <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Binary, hex and bit masks</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Timers</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3 The clock tree</a> continue sections 7 and 8.</li>
<li><strong>Computer architecture (CEA201):</strong> the <a href="/courses/computer-organization-and-architecture">CEA201 course</a> teaches the instruction cycle, von Neumann and memory in general terms; this lesson is the “AVR edition” of those ideas.</li>
<li><strong>C programming (PRF192):</strong> the <a href="/courses/programming-fundamentals">PRF192 course</a> teaches pointers, arrays and <code>struct</code> used in the demos.</li>
<li><strong>Node.js:</strong> the “give the order and go do other work” model is like the event loop in the <a href="/courses/nodejs">Node.js course</a>.</li>
<li><strong>Debugging:</strong> when a board “goes crazy”, <a href="/courses/debug-co-phuong-phap">methodical debugging</a> teaches how to narrow down the cause.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>chay/emb-5-1-cau-truc-mcu/01-harvard.c</code>. <em>Before running</em>, change <code>chay(8, array)</code> to <code>chay(16, array)</code>, compute by hand with <code>5n + 4</code> and <code>4n + 3</code> for n = 16 (expected result: 84 and 67), then run to check.</li>
<li>In <code>02-bo-nho-avr.c</code>, change <code>n_strings</code> from 10 to 25. Compute by hand the percentage of SRAM taken (1000/2048 is about 48.8%), then run and compare.</li>
<li>In <code>05-baud-sai-so.c</code>, add <code>baud_error(16e6, 57600, 0);</code> to <code>main</code>. Predict the sign and size of the error (UBRR = 16, about +2.12%), then run.</li>
<li>In <code>06-troi-dong-ho.c</code>, change <code>hours</code> from 100.0 to 8.0 and explain why the drift shrinks in exactly that proportion (about 0.027 s).</li>
<li>On Wokwi, run sketch 1 and copy the 5 values (F_CPU, FLASHEND, RAMEND, E2END, <code>msg[0]</code>) into your own table; connect each value to a row of the memory table in section 4.</li>
</ol><p><strong>Done when:</strong> the four hand calculations match the program output (84/67; about 48.8%; about +2.12%; about 0.027 s) and the Wokwi Serial Monitor shows <code>RAMEND = 0x8FF</code> together with <code>msg[0] = C</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MCU (Microcontroller Unit)</span><span class="v">A chip holding a CPU, memory and peripherals, enough to run a control program on its own.</span></div>
<div class="kv"><span class="k">Harvard (Harvard architecture)</span><span class="v">Separate memory and bus for program and data, accessed in parallel.</span></div>
<div class="kv"><span class="k">Flash / SRAM / EEPROM</span><span class="v">The store for the program (kept at power-off) / the store for running variables (lost at power-off) / a small store for settings (kept at power-off).</span></div>
<div class="kv"><span class="k">Bus (internal data path)</span><span class="v">The shared wires carrying address, data and control among the CPU, memory and peripherals.</span></div>
<div class="kv"><span class="k">Peripheral</span><span class="v">A hardware block specialised in one job, running by itself to the clock; the CPU only gives orders.</span></div>
<div class="kv"><span class="k">Clock</span><span class="v">A steady train of pulses acting as the “drum beat” for the CPU and peripherals; all timing derives from it.</span></div>
<div class="kv"><span class="k">Crystal</span><span class="v">A quartz slice vibrating at a very stable frequency through the piezoelectric effect; an accurate clock source.</span></div>
<div class="kv"><span class="k">Baud (bits per second on a serial line)</span><span class="v">The number of bits sent per second on a UART; it comes from dividing the clock, so it inherits the clock's error.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A microcontroller has a CPU core, memory (Flash, SRAM, EEPROM), a bus, peripherals and a clock circuit, all on one piece of silicon.</li>
<li>AVR is a Harvard architecture: program and data live in two separate stores, so the “same address” can be two different cells (PROGMEM).</li>
<li>Flash holds the program, SRAM holds variables (lost at power-off), EEPROM holds settings; writable memory has a limited number of write cycles.</li>
<li>The internal bus carries address, data and control; the address decoder picks the answering block, so peripherals also sit in the address map.</li>
<li>Peripherals run in parallel with the CPU: after the order is given the CPU is free for other work or for sleep.</li>
<li>The clock sets time accuracy and baud; small errors accumulate into large ones (Patriot 1991), so count integer ticks and choose a crystal when accuracy matters.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip/Atmel 7810)</span><span class="lc-sub">The source of every number in this lesson: block diagram, memory map, baud formula, absolute maximum ratings. Read “AVR CPU Core” and “System Clock”.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Board specification, pinout and schematic documents (look for the 16 MHz clock source).</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs</span><span class="lc-sub">How to use Wokwi: choosing a board, the Serial Monitor, adding parts for the sketches in this lesson.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Simulate an RC circuit in the browser to see why an RC oscillator is less accurate than a crystal.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP32 datasheet (Espressif)</span><span class="lc-sub">Compare the memory, clock and peripherals of the ESP32 with the ATmega328P.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Giải phẫu vi điều khiển</span>
<h2>Vi điều khiển là cả một máy tính thu nhỏ trên một con chip: lõi tính toán, kho Flash giữ chương trình, kho SRAM giữ biến, các ngoại vi tự chạy song song, tất cả nói chuyện qua bus và cùng nhảy theo một nhịp xung</h2>
<p class="lead">Ở IOT102 bạn đã biết ATmega328 có “32 KB Flash, 2 KB SRAM, 16 MHz”. Bài này hỏi tiếp câu <em>vì sao nó được tổ chức như vậy</em>: vì sao chương trình và biến nằm ở hai kho riêng (kiến trúc Harvard), CPU “gọi” từng khối bằng cách nào (bus nội bộ), vì sao ngoại vi làm việc mà CPU vẫn rảnh, và xung nhịp là gì mà sai một chút lại làm cổng nối tiếp hỏng. Có sáu chương trình C chạy thật trên máy bạn, ba sketch chạy trên Wokwi, và một vụ tên lửa Patriot để thấy đồng hồ sai nhỏ thành tai nạn lớn.</p>

<h3>0. Vì sao cần: biết chip có những khối nào thì mới hiểu vì sao lỗi lại xảy ra</h3>
<p><strong>Liên tưởng đời thường.</strong> Hình dung một <em>gian bếp nhỏ</em> nằm gọn trong một chiếc hộp. <strong>Đầu bếp</strong> là CPU (Central Processing Unit, bộ xử lý trung tâm): chỉ biết làm đúng từng bước. <strong>Cuốn sổ công thức</strong> là Flash (bộ nhớ giữ chương trình, tắt điện vẫn còn). <strong>Mặt bàn bếp</strong> là SRAM (Static RAM, bộ nhớ làm việc: nguyên liệu đang chế biến, hết giờ là dọn sạch). <strong>Tấm bảng ghi chú dán tường</strong> là EEPROM (bộ nhớ nhỏ giữ thiết lập, tắt điện vẫn còn). <strong>Nồi cơm điện, máy xay, lò vi sóng</strong> là các ngoại vi (peripherals): bấm nút xong chúng tự chạy, đầu bếp đi làm việc khác. <strong>Hành lang và băng chuyền</strong> là bus (đường truyền dữ liệu bên trong chip). Còn <strong>tiếng trống giữ nhịp</strong> là xung nhịp (clock): mọi người làm một bước đúng lúc trống đánh.</p>
<p>Bạn gặp những khối này ở những chỗ rất quen:</p>
<ul>
<li><strong>Lab IOT102 ở trường.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Đã học ở IOT102 2.2</a> (ba loại bộ nhớ, 16 MHz) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">2.1</a> (chân và cấu trúc sketch). Ở đó bạn nhận con số; ở đây bạn xem <em>vì sao</em> con số ấy tồn tại và hậu quả khi đụng trần.</li>
<li><strong>Đồ án nhóm.</strong> Board “tự khởi động lại”, in ra ký tự rác, treo vô cớ: phần lớn là hết SRAM hoặc sai nhịp xung. Hiểu chip có kho nào, ở đâu, thì bạn khoanh vùng lỗi nhanh gấp nhiều lần.</li>
<li><strong>Mượn KIT ở thư viện / đi làm OJT.</strong> Việc đầu tiên của kỹ sư firmware (phần mềm chạy trong chip) khi nhận một chip lạ là mở datasheet (tài liệu đặc tả của hãng chip) và đọc <em>sơ đồ khối</em> (block diagram). Bài này dạy bạn đọc đúng cái sơ đồ đó.</li>
<li><strong>Chuyển từ Node.js sang chip.</strong> Trên VPS của bạn, hệ điều hành lo hết. Trong vi điều khiển thường <em>không có hệ điều hành</em>: bạn trực tiếp làm việc với các khối trong bài này.</li>
</ul>
<p>Thứ tự bài: (1) bản đồ toàn chip, (2) lõi CPU, (3) kiến trúc Harvard, (4) ba loại bộ nhớ, (5) bus nội bộ, (6) một lệnh đi qua những khối nào, (7) ngoại vi tích hợp, (8) xung nhịp và thạch anh, (9) mã firmware, mô phỏng, cách làm ở công ty và câu hỏi phỏng vấn. Các khối được dạy <em>ở mức bản đồ</em>; bài 5.2 mới đi vào từng thanh ghi, 5.4–5.5 nói chương trình vào chip rồi khởi động ra sao.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thực hành của bài chạy trên máy tính và trình duyệt, không có gì nguy hiểm. Nếu bạn có kit thật: (1) chân ATmega328P chỉ chịu điện áp trong khoảng −0,5 V đến VCC + 0,5 V (datasheet, mục Absolute Maximum Ratings), tức là đừng đưa điện áp cao hơn nguồn vào chân; (2) tĩnh điện có thể làm hỏng chân chip, hãy chạm vào vật kim loại nối đất trước khi cầm board; (3) không nối thẳng động cơ hay relay vào chân vi điều khiển (xem bài 3.4); (4) điện lưới 220 V không tự đụng khi chưa có người hướng dẫn, bài này không cần tới nó.</p></div>

<h3>1. Bản đồ toàn chip: mở nắp ra thì thấy gì</h3>
<p>Đây là sơ đồ khối của ATmega328P, rút gọn, theo datasheet Microchip/Atmel (tài liệu 7810). Đọc từ trên xuống: càng xuống dưới càng gần “thế giới bên ngoài”.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lõi CPU (core)</span><span class="lz-v">32 thanh ghi chung 8 bit, bộ tính toán ALU, bộ đếm chương trình PC (số thứ tự lệnh đang chạy), bộ giải mã lệnh. Đây là “đầu bếp”.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ nhớ chương trình: Flash</span><span class="lz-v">32 KB, giữ mã đã biên dịch. Nối với CPU bằng một bus <em>riêng</em> (Harvard).</span></div>
<div class="lz-layer"><span class="lz-k">Bộ nhớ dữ liệu: SRAM + EEPROM</span><span class="lz-v">SRAM 2 KB cho biến khi chạy, EEPROM 1 KB giữ thiết lập. Nối với CPU qua bus dữ liệu.</span></div>
<div class="lz-layer"><span class="lz-k">Bus nội bộ</span><span class="lz-v">Đường truyền địa chỉ + dữ liệu + điều khiển; bộ giải mã địa chỉ chọn khối nào trả lời.</span></div>
<div class="lz-layer"><span class="lz-k">Ngoại vi (peripherals)</span><span class="lz-v">Cổng I/O (port B, C, D), 3 timer, USART (cổng nối tiếp), SPI, TWI (I2C), ADC 10 bit, watchdog, bộ so sánh tương tự, ngắt ngoài.</span></div>
<div class="lz-layer"><span class="lz-k">Xung nhịp, reset, nguồn</span><span class="lz-v">Bộ dao động (RC trong hoặc thạch anh ngoài), mạch reset, mạch giám sát nguồn. Cấp nhịp và nguồn cho tất cả tầng trên.</span></div>
</div>
<p>Ảnh trên là mặt cắt một con chip dạng DIP (hai hàng chân cắm) như ATmega328P trên UNO: ở giữa là miếng silic nhỏ (die) chứa mọi khối vừa kể, những sợi dây rất mảnh hàn từ die ra từng chân, bên ngoài là vỏ nhựa. Khi bạn không có ảnh, chỉ cần nhớ: <strong>mọi khối nằm trên cùng một miếng silic</strong>, và mỗi chân kim loại bên ngoài là một sợi dây nối ra một khối nào đó bên trong (từ bài 0.1 bạn đã biết miếng silic ấy được làm ra thế nào).</p>
<p><strong>So với máy tính bạn đang dùng (và VPS Node.js của bạn):</strong></p>
<table>
<thead><tr><th>Việc</th><th>Máy tính / VPS</th><th>Vi điều khiển (MCU)</th></tr></thead>
<tbody>
<tr><td>Chương trình nằm ở</td><td>Ổ đĩa, nạp vào RAM rồi mới chạy</td><td>Flash trong chip, CPU lấy lệnh ngay từ đó</td></tr>
<tr><td>Bộ nhớ làm việc</td><td>RAM rời, rất lớn</td><td>SRAM ngay trên chip, nhỏ (ATmega328P: 2 KB)</td></tr>
<tr><td>Hệ điều hành</td><td>Có (Linux…)</td><td>Thường không có; hoặc chỉ một lõi RTOS rất nhỏ (xem bài 11.x)</td></tr>
<tr><td>Số chip</td><td>CPU, RAM, card mạng… là các chip riêng</td><td>Gần như tất cả trong một chip</td></tr>
<tr><td>Nhịp xung</td><td>Hàng GHz</td><td>Vài MHz tới vài trăm MHz (UNO: 16 MHz; ESP32: tới 240 MHz)</td></tr>
</tbody>
</table>
<p>Vì sao ghép tất cả vào một chip? Ít linh kiện, mạch nhỏ, rẻ, ít tốn điện, và tín hiệu đi quãng đường ngắn nên nhanh và ít nhiễu. Cái giá phải trả: bộ nhớ nhỏ và ngoại vi cố định, bạn chỉ dùng được những gì hãng đã tích hợp. Một họ chip khác, <em>bộ vi xử lý ứng dụng</em> (MPU, ví dụ trên Raspberry Pi), cần RAM và bộ nhớ rời để chạy Linux; đó là chuyện của bài 17.2.</p>

<h3>2. Lõi CPU: đầu bếp chỉ biết làm đúng từng bước</h3>
<p>Mọi chương trình cuối cùng là một dãy <em>lệnh máy</em> (machine instruction) nằm trong Flash. CPU lặp đi lặp lại bốn bước, mỗi bước nằm trong một vài chu kỳ xung nhịp:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy lệnh (fetch)</span><span class="lz-d">PC (Program Counter, bộ đếm chương trình) chứa địa chỉ lệnh kế; CPU đọc lệnh đó từ Flash.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giải mã (decode)</span><span class="lz-d">Bộ giải mã đọc mã lệnh và biết cần làm gì: cộng, nhảy, đọc bộ nhớ…</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thực thi (execute)</span><span class="lz-d">ALU (Arithmetic Logic Unit, khối tính toán) làm phép tính trên các thanh ghi, hoặc CPU đọc/ghi một ô nhớ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tăng PC</span><span class="lz-d">PC trỏ sang lệnh kế tiếp (hoặc nhảy tới nơi khác nếu là lệnh rẽ nhánh). Quay lại bước 1.</span></div>
</div>
<p><strong>Thanh ghi chung</strong> (general-purpose register) là những “ô nhớ” nằm ngay trong CPU, truy cập nhanh nhất. AVR có 32 cái, mỗi cái 8 bit. “CPU 8 bit” nghĩa là mỗi lệnh xử lý <em>8 bit một lần</em>: cộng hai số 16 bit phải dùng hai lệnh (một lệnh cộng byte thấp, một lệnh cộng byte cao kèm bit nhớ). Đó là lý do phép toán lớn trên chip 8 bit “chậm”, như IOT102 2.2 đã nói. Theo datasheet, phần lớn lệnh AVR chạy xong trong <em>một chu kỳ xung nhịp</em>, nhờ AVR vừa thực thi lệnh này vừa lấy sẵn lệnh kế (đường ống hai tầng, “pipelining”). Cú pháp của bài: ba mẩu C bạn sẽ gặp ngay dưới đây.</p>
<div class="callout ok"><p><strong>Ba mẩu C dùng trong bài (2–3 dòng mỗi mẩu).</strong> <code>enum</code>/<code>struct</code>: <code>enum</code> đặt tên cho các số (LDI = 0, LD = 1…), <code>struct</code> gói vài giá trị thành một “phiếu”. <strong>Con trỏ</strong> (pointer): biến chứa <em>địa chỉ</em> của một ô nhớ; <code>*p</code> là “cái nằm tại địa chỉ p”. <strong>Toán tử bit</strong>: <code>1 &lt;&lt; 5</code> là số 1 dịch trái 5 vị trí = 32 (0x20, chỉ bit số 5 bằng 1); <code>a | b</code> là OR từng bit, <code>a &amp; b</code> là AND từng bit. Bài 5.3 dạy kỹ phần bit.</p></div>
<pre><code class="language-c">typedef enum { LDI, LD, ADD, DEC, BRNE, ST } Op;   // enum: danh sách tên lệnh, mỗi tên là một số
typedef struct { Op op; int a; } Ins;               // struct: gói hai giá trị thành một "phiếu lệnh"

Ins prog[] = { { LDI, 0 }, { LD, 0 }, { ADD, 0 } };  // mảng các phiếu lệnh
Ins ins = prog[1];                                   // ins.op == LD
uint8_t *p = &amp;prog_data[0];                          // con trỏ: p chứa ĐỊA CHỈ của phần tử 0
*p = 5;                                              // ghi 5 vào chỗ p đang trỏ tới</code></pre>
<p>(Đoạn trên minh hoạ cú pháp; chương trình thật ở demo 01 bên dưới.) Cách bạn nhìn ra CPU làm việc theo từng nhịp này là chìa khoá để hiểu hai điều tiếp theo: vì sao có hai kho nhớ (mục 3) và vì sao nhịp xung quan trọng (mục 8).</p>

<h3>3. Kiến trúc Harvard: hai quầy phục vụ thay vì một</h3>
<p><strong>Liên tưởng.</strong> Một nhà hàng có <em>một quầy duy nhất</em> vừa phát sổ công thức, vừa phát nguyên liệu: đầu bếp phải xếp hàng hai lần mỗi món. Nhà hàng có <em>hai quầy</em> (một quầy sổ công thức, một quầy nguyên liệu) thì lấy cả hai cùng lúc. Một quầy chung là kiến trúc <strong>von Neumann</strong> (ý tưởng “chương trình lưu trong bộ nhớ chung” từ báo cáo về máy EDVAC năm 1945, máy tính trên bàn bạn dùng kiểu này ở mức lập trình). Hai quầy riêng là kiến trúc <strong>Harvard</strong>, đặt tên theo máy Harvard Mark I (đầu thập niên 1940), nơi lệnh và dữ liệu nằm ở hai chỗ khác nhau. AVR là Harvard: bộ nhớ chương trình (Flash) và bộ nhớ dữ liệu (SRAM) có <em>bus riêng</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">von Neumann</span><span class="lz-t">1 kho + 1 bus</span><span class="lz-d">Lệnh và dữ liệu đi chung một đường. Lấy lệnh xong mới đọc được dữ liệu, hoặc ngược lại.</span></div>
<div class="lz-step"><span class="lz-k">Harvard</span><span class="lz-t">2 kho + 2 bus</span><span class="lz-d">Bus chương trình nối CPU với Flash; bus dữ liệu nối CPU với SRAM. Lấy lệnh kế và đọc dữ liệu cùng một chu kỳ.</span></div>
<div class="lz-step"><span class="lz-k">Cái giá</span><span class="lz-t">Hai không gian địa chỉ</span><span class="lz-d">Số 0x0004 ở Flash và số 0x0004 ở SRAM là hai ô khác nhau. Con trỏ phải “biết” nó trỏ vào kho nào.</span></div>
</div>
<p><strong>Thử cho thấy lợi ích.</strong> Demo 01 là một <em>mô hình đồ chơi</em> (không phải đo chip thật): cùng một chương trình cộng các số trong mảng, chạy qua một bộ diễn dịch lệnh nhỏ. Giả định: mỗi giao dịch bus tốn 1 chu kỳ; mỗi lệnh cần 1 lần lấy lệnh; lệnh <code>LD</code> và <code>ST</code> cần thêm 1 lần truy cập dữ liệu. Máy một bus phải xếp hàng cả hai; máy hai bus chỉ tốn bằng số lần lấy lệnh.</p>
<pre><code class="language-c">long fetches = 0, data_accesses = 0;
// ... trong vòng chạy từng lệnh
fetches++;                                   // lệnh nào cũng cần 1 lần lấy lệnh
case LD: r = array[i++]; data_accesses++; pc++; break;   // LD đọc dữ liệu thêm 1 lần

long one_bus = fetches + data_accesses;      // 1 bus: lấy lệnh và dữ liệu xếp hàng
long two_bus = fetches;                      // 2 bus: chạy song song, chỉ tính lấy lệnh</code></pre>
<div class="callout ok"><p>Đây là mã trích từ <code>01-harvard.c</code>; chạy file đầy đủ ở mục “Chạy thử từng bước”. Dưới đây là output thật.</p></div>
<div class="out">== Mo hinh do choi: cong 8 roi 64 so, tren may 1 bus va 2 bus ==
n =  8 | tong =   36 | lenh chay =  35 | lay lenh =  35 | truy cap du lieu =   9
        1 bus (von Neumann):  44 chu ky | 2 bus (Harvard):  35 chu ky | chenh = 9 chu ky
n = 64 | tong = 2080 | lenh chay = 259 | lay lenh = 259 | truy cap du lieu =  65
        1 bus (von Neumann): 324 chu ky | 2 bus (Harvard): 259 chu ky | chenh = 65 chu ky</div>
<p>Đọc kết quả: cộng 8 số cho tổng 36 (1+2+…+8, đúng), dùng 35 lệnh. Máy hai bus tốn 35 chu kỳ; máy một bus tốn 44, vì có 9 lần truy cập dữ liệu phải xếp hàng. Với 64 số: 259 so với 324. Công thức rút ra từ mô hình: một bus tốn <code>5n + 4</code> chu kỳ, hai bus tốn <code>4n + 3</code>. Thấy được ý chính: chương trình càng đọc/ghi dữ liệu nhiều, hai bus càng được lợi. Chip thật phức tạp hơn (đường ống, lệnh nhiều chu kỳ), nhưng tinh thần là vậy.</p>
<p><strong>Cái giá của Harvard, thấy tận mắt.</strong> Demo 02 giả lập hai mảng, một là Flash, một là SRAM, và đọc cùng địa chỉ 0x0004 ở cả hai:</p>
<pre><code class="language-c">static uint8_t flash_mem[32768];   // bộ nhớ chương trình (mô hình)
static uint8_t sram_mem[2304];     // không gian dữ liệu 0x0000..0x08FF (mô hình)

unsigned a = 0x0004;
printf("flash[0x%04X] = 0x%02X | sram[0x%04X] = 0x%02X&#92;n",
       a, flash_mem[a], a, sram_mem[a]);   // cùng số 4, hai kho khác nhau</code></pre>
<div class="out">== 3. Cung dia chi, hai bo nho khac nhau (he qua cua Harvard) ==
doc dia chi 0x0004 o Flash = 0xC4 | doc dia chi 0x0004 o SRAM = 0x14
=&gt; trinh bien dich can biet 'con tro nay tro vao Flash hay SRAM' (vi du PROGMEM tren AVR)</div>
<p>Cùng con số 4, hai giá trị khác nhau. Hệ quả cho người viết Arduino: chuỗi hằng như <code>"Hello"</code> mặc định bị <em>chép từ Flash vào SRAM</em> khi chip khởi động để CPU đọc được bằng lệnh đọc SRAM; muốn để nó ở Flash cho đỡ tốn SRAM bạn phải đánh dấu <code>PROGMEM</code> hoặc dùng <code>F("…")</code>, và đọc ra bằng hàm đặc biệt <code>pgm_read_byte</code> (đọc thẳng bằng <code>*p</code> sẽ ra giá trị rác vì nó đọc SRAM tại cùng số).</p>
<p><strong>Chip hiện đại thì sao?</strong> Phần lớn chip ARM Cortex-M (STM32 và họ hàng) và ESP32 là kiểu <em>Harvard cải tiến</em>: bên trong có nhiều bus riêng cho lệnh và dữ liệu để tốc độ cao, nhưng nhìn từ phía lập trình thì thường là <em>một</em> không gian địa chỉ chung, nên con trỏ đỡ rắc rối hơn AVR. Điểm cần nhớ: “Harvard” là một <em>tinh thần thiết kế</em> (tách đường đi của lệnh và dữ liệu cho nhanh), không phải một khuôn cứng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “con trỏ là con trỏ, tôi cứ đọc là xong”.</strong> Trên AVR, một con trỏ <code>const char *</code> trỏ vào chuỗi trong Flash trông y hệt con trỏ trỏ vào SRAM, nhưng đọc bằng <code>*p</code> sẽ lấy byte ở SRAM tại cùng số. Triệu chứng: chuỗi in ra rác hoặc ký tự lạ, không báo lỗi biên dịch. <strong>Cách tránh:</strong> với dữ liệu để ở Flash, luôn dùng <code>PROGMEM</code> + <code>pgm_read_byte</code> (hoặc <code>F()</code> cho chuỗi in); ở ESP32/STM32 thì không cần, nhưng bạn nên biết lý do tồn tại của nó.</p></div>

<h3>4. Ba loại bộ nhớ: sổ công thức, mặt bàn và bảng ghi chú</h3>
<p>Một vi điều khiển có <em>nhiều loại</em> bộ nhớ vì không loại nào vừa rẻ, vừa nhanh, vừa không mất điện, vừa ghi vô hạn lần. Bảng dưới là con số của ATmega328P (datasheet Microchip/Atmel 7810):</p>
<table>
<thead><tr><th>Bộ nhớ</th><th>Dung lượng</th><th>Mất điện thì sao</th><th>Dùng làm gì</th><th>Giới hạn ghi</th></tr></thead>
<tbody>
<tr><td>Flash</td><td>32 KB</td><td>Còn</td><td>Chương trình (và hằng số)</td><td>Datasheet ghi 10.000 lần ghi/xoá; ghi theo trang</td></tr>
<tr><td>SRAM</td><td>2 KB</td><td>Mất sạch</td><td>Biến, stack, bộ đệm</td><td>Không giới hạn</td></tr>
<tr><td>EEPROM</td><td>1 KB</td><td>Còn</td><td>Thiết lập, hiệu chuẩn</td><td>Datasheet ghi 100.000 lần ghi/xoá</td></tr>
</tbody>
</table>
<p><strong>Bên trong chip.</strong> Một bit SRAM được giữ bởi một <em>vòng hai cổng NOT quay vào nhau</em> (xem bài 3.5): nó tự giữ giá trị chừng nào còn điện, thường cần khoảng sáu transistor cho một bit, nên SRAM tốn diện tích và chỉ có dung lượng nhỏ, nhưng đọc/ghi nhanh và không bao giờ “mòn”. Một bit Flash/EEPROM là <em>một transistor có “cổng nổi”</em> (floating gate): một lớp dẫn điện bị bao kín bởi chất cách điện, điện tích bị “nhốt” ở đó nhiều năm kể cả khi tắt nguồn. Ghi hay xoá nghĩa là ép điện tích xuyên qua lớp cách điện; làm nhiều lần thì lớp cách điện hao dần, nên có giới hạn số lần. Chi tiết quy trình chế tạo xem lại bài 0.1; chỗ ta cần là hệ quả.</p>
<p><strong>Hệ quả 1 — SRAM nhỏ, chuỗi văn bản dễ ngốn mất.</strong> Demo 02 tính một ví dụ với <em>giả định</em> bạn có 10 chuỗi, mỗi chuỗi 40 byte để in ra Serial:</p>
<div class="out">== 4. Bai toan SRAM: chuoi van ban nam o dau? ==
gia dinh 10 chuoi x 40 byte = 400 byte; SRAM co 2048 byte =&gt; chiem 19.5%
neu giu chuoi o Flash (macro F() cua Arduino) thi SRAM giu nguyen</div>
<p>Gần một phần năm SRAM bị chuỗi chữ chiếm trước khi bạn khai báo biến nào. Bài 6.3 dạy cách xử lý đầy đủ (stack, heap, <code>String</code>, <code>PROGMEM</code>).</p>
<p><strong>Hệ quả 2 — bộ nhớ ghi được có tuổi thọ.</strong> Nếu bạn ghi cùng một ô EEPROM đều đặn, tính theo mức 100.000 lần của datasheet:</p>
<div class="out">== 5. Do ben ghi (theo datasheet: EEPROM 100000 lan ghi/xoa) ==
ghi cung 1 o moi 1 giay =&gt; het do ben sau 27.8 gio = 1.2 ngay
ghi cung 1 o moi 1 phut =&gt; het do ben sau 1666.7 gio = 69.4 ngay
ghi cung 1 o moi 1 gio  =&gt; het do ben sau 100000.0 gio = 4166.7 ngay</div>
<p>Ghi mỗi giây thì chưa đầy hai ngày đã chạm giới hạn. Vì thế bạn chỉ ghi khi giá trị <em>thật sự thay đổi</em>, và không bao giờ đặt lệnh ghi EEPROM trong <code>loop()</code> chạy liên tục. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Đã học ở IOT102 9.1</a> (cách dùng EEPROM); ở đây bạn thấy <em>vì sao</em> phải dè sẻn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi EEPROM hoặc Flash trong vòng lặp chính.</strong> Một dòng <code>EEPROM.write(0, x)</code> trong <code>loop()</code> chạy hàng nghìn lần mỗi giây sẽ làm “mòn” ô nhớ đó, và triệu chứng đến vài tuần sau: giá trị lưu lung tung, mà code vẫn đúng. <strong>Cách tránh:</strong> chỉ ghi khi giá trị đổi (dùng <code>EEPROM.update</code> hoặc tự so sánh trước), gom nhiều lần đổi thành một lần ghi, và chia đều chỗ ghi sang nhiều ô nếu phải ghi thường xuyên.</p></div>
<p>Sơ lược các chip khác: ESP32 có 520 KB SRAM (theo nhà sản xuất Espressif), còn chương trình thường nằm ở Flash <em>ngoài</em> chip qua một vùng đệm; STM32 có Flash và SRAM trong chip với dung lượng tuỳ dòng. Quy tắc chọn: <em>bạn cần bao nhiêu Flash cho mã, bao nhiêu SRAM cho biến</em> là hai con số đầu tiên cần xem khi chọn chip.</p>

<h3>5. Bus nội bộ: đường phố có số nhà</h3>
<p><strong>Liên tưởng.</strong> Bus là con đường chung. <em>Địa chỉ</em> là số nhà (CPU gọi “tôi muốn nhà số 0x0100”), <em>dữ liệu</em> là xe chở hàng đi hoặc về, <em>tín hiệu điều khiển</em> là hướng đi và đèn giao thông (đọc hay ghi). Một mạch tên <strong>bộ giải mã địa chỉ</strong> (address decoder) nhìn số nhà và bật đúng căn nhà: số nào thuộc SRAM thì SRAM trả lời, số nào thuộc ngoại vi thì ngoại vi trả lời.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CPU đặt địa chỉ lên bus địa chỉ</div><div class="lz-nsub">Kèm tín hiệu điều khiển “đọc” hay “ghi”; nếu ghi thì đặt cả dữ liệu lên bus dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bộ giải mã địa chỉ chọn một khối</div><div class="lz-nsub">Dải 0x0100 đến 0x08FF thuộc SRAM; dải 0x0020 đến 0x00FF thuộc các thanh ghi ngoại vi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khối được chọn trả lời</div><div class="lz-nsub">Đọc: khối đưa dữ liệu lên bus. Ghi: khối nhận dữ liệu từ bus và cất vào ô được chỉ định.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giao dịch kết thúc</div><div class="lz-nsub">Bus rảnh cho lần gọi tiếp theo (mỗi lần tốn ít nhất một chu kỳ xung nhịp).</div></div></div>
</div>
<p>Bản đồ địa chỉ dữ liệu của ATmega328P, tính bằng demo 02 theo datasheet:</p>
<div class="out">== 1. Khong gian DU LIEU cua ATmega328P ==
0x0000..0x001F     32 byte  32 thanh ghi chung R0..R31
0x0020..0x005F     64 byte  64 thanh ghi I/O
0x0060..0x00FF    160 byte  160 thanh ghi I/O mo rong
0x0100..0x08FF   2048 byte  SRAM trong (2 KB)
Tong cong: 2304 byte = 0x0900 (dia chi cuoi 0x08FF)</div>
<p>Thấy gì? Dãy số nhà chạy liền từ 0x0000 tới 0x08FF: ba vùng đầu là <em>thanh ghi</em> (của CPU và của ngoại vi), vùng cuối mới là SRAM thật. Một con trỏ 16 bit gọi được 65.536 địa chỉ, nhưng chip chỉ dùng 2.304 địa chỉ đầu. Phần Flash có một không gian riêng: 16.384 “từ” 16 bit (tổng 32.768 byte), nên bộ đếm chương trình cần 14 bit để đánh dấu từng từ.</p>
<div class="out">== 2. Khong gian CHUONG TRINH (Flash) ==
so tu (16 bit) = 16384, moi tu 2 byte =&gt; 32768 byte
bo dem chuong trinh (PC) can 14 bit de danh dia chi du 16384 tu</div>
<p>Demo 03 làm một bộ giải mã thu nhỏ, rồi cho CPU “ghi” và “đọc” vài địa chỉ:</p>
<pre><code class="language-c">static const char *block_name(unsigned a) {
  if (a &lt;= 0x001F) return "general registers R0..R31";
  if (a &lt;= 0x005F) return "I/O registers (peripherals)";
  if (a &lt;= 0x00FF) return "extended I/O registers (peripherals)";
  if (a &lt;= 0x08FF) return "SRAM";
  return "NOTHING (empty address)";
}</code></pre>
<div class="out">== Bo giai ma dia chi: cung mot kieu 'ghi dia chi', ket qua khac nhau theo khoi ==
GHI  0x0100 &lt;= 0x7A  -&gt; SRAM
DOC  0x0100 =&gt; 0x7A   -&gt; SRAM
GHI  0x0025 &lt;= 0x20  -&gt; thanh ghi I/O (ngoai vi)
      PORTB = 0b00100000 =&gt; chan PB5 (chan so 13 tren UNO) = HIGH
GHI  0x0025 &lt;= 0x00  -&gt; thanh ghi I/O (ngoai vi)
      PORTB = 0b00000000 =&gt; chan PB5 (chan so 13 tren UNO) = LOW
GHI  0x0900 &lt;= 0xFF  -&gt; KHONG CO GI (dia chi trong)
tong so giao dich bus: 5
</div>
<p>Chú ý dòng ghi vào địa chỉ 0x0025: nó <em>không</em> cất dữ liệu vào SRAM mà đi tới thanh ghi PORTB của ngoại vi cổng B, và bit 5 (giá trị 0x20) bằng 1 làm chân PB5 (chân 13 trên UNO, nối LED có sẵn) lên HIGH. Cùng một thao tác “ghi địa chỉ”, ngoại vi trở thành một phần của bản đồ địa chỉ. Ý này gọi là <strong>vào/ra ánh xạ bộ nhớ</strong> (memory-mapped I/O), là nội dung của bài 5.2. (Lưu ý: trên chip thật, muốn chân PB5 xuất ra điện áp bạn còn phải đặt chân đó làm ngõ ra trong thanh ghi DDRB; demo bỏ qua bước này cho gọn.) Địa chỉ 0x0900 không thuộc khối nào nên không ai trả lời: trên mô hình là “không có gì”; trên chip thật đây thường là nguồn của các lỗi ghi lạc địa chỉ do con trỏ sai.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm “bus nội bộ” với “bus truyền thông”.</strong> Bus nội bộ (bài này) nằm <em>bên trong</em> chip, rộng 8 hoặc 16 bit song song, bạn không bao giờ chạm tới nó bằng dây. “Bus” trong UART, I2C, SPI, CAN (chương 10) là đường dây <em>bên ngoài chip</em> nối các chip với nhau, từng bit nối tiếp. Cùng chữ “bus”, hai chuyện khác nhau: nhầm là hiểu sai cả hai.</p></div>
<h3>6. Bên trong chip: từ <code>digitalWrite(13, HIGH)</code> tới ánh sáng LED</h3>
<p>Ghép các mảnh lại: một dòng quen thuộc ở IOT102 4.1 đi qua những khối nào? (Chi tiết thanh ghi ở 5.2; đây chỉ là đường đi.)</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PC trỏ vào Flash</div><div class="lz-nsub">CPU lấy lệnh kế từ bộ nhớ chương trình qua bus chương trình.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giải mã lệnh “ghi”</div><div class="lz-nsub">Thực chất là lệnh lưu một thanh ghi vào địa chỉ của PORTB.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CPU đặt địa chỉ + dữ liệu lên bus dữ liệu</div><div class="lz-nsub">Bộ giải mã nhận ra địa chỉ thuộc cổng B.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thanh ghi PORTB (một nhóm “chốt” 1 bit) đổi giá trị</div><div class="lz-nsub">Bit 5 từ 0 thành 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bộ đệm ngõ ra bật MOSFET phía VCC</div><div class="lz-nsub">Hai MOSFET (bài 3.4, 3.5) trong chân: một nối chân lên VCC, một nối xuống đất. Bit = 1 thì nối lên VCC.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Chân PB5 có khoảng 5 V; dòng chảy qua điện trở và LED</div><div class="lz-nsub">LED sáng (nhớ điện trở hạn dòng, bài 2.4).</div></div></div>
</div>
<p>Đây là toàn bộ “phép màu” của nhấp nháy LED: một chuỗi khối đơn giản nối với nhau, không có gì huyền bí. Hàm <code>digitalWrite</code> của Arduino làm thêm vài bước kiểm tra trước, nên chậm hơn ghi thẳng thanh ghi; so sánh cụ thể ở bài 6.2.</p>

<h3>7. Ngoại vi tích hợp: những cái máy tự chạy trong bếp</h3>
<p>Ngoại vi (peripheral) là những khối phần cứng chuyên làm một việc, có thanh ghi điều khiển riêng, và <em>tự chạy theo xung nhịp mà không cần CPU nhìn chừng</em>. Bạn ra lệnh một lần, chúng làm một mình. ATmega328P (datasheet) có:</p>
<table>
<thead><tr><th>Ngoại vi</th><th>Việc nó làm một mình</th><th>Học ở</th></tr></thead>
<tbody>
<tr><td>Cổng I/O (Port B, C, D)</td><td>Giữ mức HIGH/LOW của chân; chân dùng chung với chức năng khác</td><td>7.1</td></tr>
<tr><td>Timer/Counter (0, 1, 2)</td><td>Đếm xung, tạo PWM, đo thời gian</td><td>7.2</td></tr>
<tr><td>Ngắt (interrupt)</td><td>Báo CPU “có việc” khi chân đổi mức hoặc timer đếm xong</td><td>7.3</td></tr>
<tr><td>Watchdog timer</td><td>Tự reset chip nếu chương trình treo</td><td>7.4</td></tr>
<tr><td>ADC 10 bit</td><td>Đổi điện áp thành số</td><td>8.1</td></tr>
<tr><td>USART (UART)</td><td>Gửi/nhận từng bit nối tiếp</td><td>10.1</td></tr>
<tr><td>TWI (I2C), SPI</td><td>Nói chuyện với chip khác qua 2 hoặc 4 dây</td><td>10.2, 10.3</td></tr>
</tbody>
</table>
<p>Một chi tiết hay bị bỏ qua: một chân có thể làm <em>nhiều việc</em> tuỳ cấu hình. Ví dụ PB6 và PB7 của ATmega328P cũng là hai chân XTAL1/XTAL2 để gắn thạch anh (xem mục 8): dùng thạch anh ngoài thì mất hai chân vào/ra thường. Đó là lý do chân chip luôn “đắt”.</p>
<p><strong>Thấy ngoại vi làm việc song song.</strong> Demo 04 mô phỏng bộ phát UART theo từng chu kỳ xung nhịp. Giả định 16 MHz, 9600 baud (số bit mỗi giây), mỗi byte gồm 10 bit (1 bit start, 8 bit dữ liệu, 1 bit stop). CPU chỉ cần ghi byte vào thanh ghi dữ liệu UDR rồi đi làm việc khác; khối UART tự dịch từng bit ra chân TX. Cách A là CPU tự “bấm giờ” từng bit (như thư viện phần mềm phát nối tiếp) nên không làm gì khác được.</p>
<pre><code class="language-c">typedef struct { int udr_full; uint8_t udr; int sending; long remaining; int sent; } Uart;

static void uart_tick(Uart *u) {            // mỗi chu kỳ xung: UART tự chạy, không cần CPU
  if (!u-&gt;sending &amp;&amp; u-&gt;udr_full) { u-&gt;sending = 1; u-&gt;remaining = (long)CYCLES_PER_BYTE; u-&gt;udr_full = 0; }
  if (u-&gt;sending &amp;&amp; --u-&gt;remaining == 0) { u-&gt;sending = 0; u-&gt;sent++; }
}</code></pre>
<div class="out">== Ngoai vi UART tu chay song song voi CPU ==
UBRR = 103 | 1 bit = 1664 chu ky | 1 byte (10 bit) = 16640 chu ky = 1.040 ms

Cach A (CPU tu dieu khien tung bit): 99840 chu ky, CPU ranh = 0 chu ky
Cach B (dung ngoai vi UART): 99840 chu ky, CPU ghi UDR = 12 chu ky, CPU ranh = 99834 chu ky
=&gt; CPU ranh 99.99% thoi gian de doc cam bien, tinh toan...
so byte da gui = 6 (6 ky tu: HELLO + xuong dong)</div>
<p>Gửi sáu ký tự (HELLO và ký tự xuống dòng) mất gần 100.000 chu kỳ (khoảng 6 ms). Với ngoại vi UART, CPU chỉ ghi 12 chu kỳ, phần còn lại, gần như toàn bộ thời gian, CPU rảnh để đọc cảm biến hay tính toán. Đó là cả giá trị của ngoại vi: <em>phần cứng chuyên dụng làm công việc dài, CPU chỉ ra lệnh</em>. Mô hình này đơn giản hoá (ghi UDR coi là 2 chu kỳ, bỏ qua bộ đệm nhận), chỉ nhằm cho thấy tỉ lệ.</p>
<div class="note-ct"><p><strong>Liên hệ Node.js của bạn.</strong> Ghi UDR rồi đi làm việc khác giống <code>socket.write()</code> trong Node.js: lời gọi trả về ngay, nhân hệ điều hành lo gửi thật. Cờ “UDR trống” (UDRE) giống tín hiệu <code>drain</code> ở stream: đừng ghi nữa khi bộ đệm đầy. Cùng một ý tưởng (tách việc “ra lệnh” khỏi việc “chờ xong”), chỉ khác nơi nó diễn ra.</p></div>
<p>Muốn gửi tin sớm hơn nữa mà CPU càng rảnh, chip mạnh hơn dùng thêm khối DMA (Direct Memory Access, truy cập bộ nhớ trực tiếp) để chuyển cả mảng dữ liệu không qua CPU, xem bài 12.4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>delay()</code> để chờ ngoại vi.</strong> Nhiều sketch đứng chờ bằng <code>delay(100)</code> trong khi ngoại vi (UART, ADC, timer) làm việc một mình: CPU bị phí hết thời gian đó, và nếu giữa chừng có sự kiện mới (nút bấm, dữ liệu đến) thì bị lỡ. <strong>Cách tránh:</strong> đọc cờ trạng thái của ngoại vi, hoặc dùng ngắt (bài 7.3) để ngoại vi “gõ cửa” khi xong.</p></div>

<h3>8. Xung nhịp và thạch anh: nhịp trống cho cả chip</h3>
<p><strong>Liên tưởng.</strong> Đội chèo thuyền cần một người đánh trống: mỗi nhịp trống là một mái chèo. Xung nhịp (clock) là dãy xung điện đều đặn; mỗi chu kỳ là một nhịp cho CPU và các ngoại vi. Tần số 16 MHz nghĩa là 16 triệu nhịp mỗi giây, mỗi nhịp dài 1/16.000.000 giây = 62,5 ns (nano giây, một phần tỉ giây). Hầu hết lệnh AVR mất một nhịp, nên UNO chạy cỡ 16 triệu lệnh đơn giản mỗi giây (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a>). Tăng tần số thì nhanh hơn, nhưng chip CMOS (bài 3.5) tiêu thụ điện tăng theo tần số, và datasheet còn giới hạn tần số tối đa theo điện áp nguồn: nguồn thấp thì chip không theo kịp nhịp cao.</p>
<h4>8.1 Các nguồn xung nhịp</h4>
<table>
<thead><tr><th>Nguồn</th><th>Là gì</th><th>Chính xác</th><th>Đánh đổi</th></tr></thead>
<tbody>
<tr><td>RC trong chip</td><td>Mạch điện trở–tụ trong chip, tần số theo hằng số thời gian RC</td><td>Thấp hơn; đổi theo nhiệt độ và điện áp</td><td>Miễn phí, không tốn chân, khởi động nhanh</td></tr>
<tr><td>Bộ cộng hưởng gốm (ceramic resonator)</td><td>Linh kiện gốm rung ở tần số cố định, thường có sẵn tụ</td><td>Khá hơn RC, thua thạch anh</td><td>Rẻ, gọn; hay thấy trên board giá rẻ</td></tr>
<tr><td>Thạch anh (crystal)</td><td>Lát thạch anh rung ở tần số rất ổn định</td><td>Cao, rất ổn định</td><td>Thêm linh kiện, hai chân, hai tụ</td></tr>
<tr><td>Xung ngoài (external clock)</td><td>Một mạch khác đưa xung vào chân XTAL1</td><td>Tuỳ nguồn</td><td>Dùng khi nhiều chip chung một nhịp</td></tr>
<tr><td>PLL (vòng khoá pha)</td><td>Mạch <em>nhân</em> tần số từ một nguồn chậm lên rất cao</td><td>Theo nguồn gốc</td><td>Phổ biến ở ESP32 và STM32; ATmega328P không có PLL</td></tr>
</tbody>
</table>
<p>UNO R3 dùng xung ngoài 16 MHz từ một linh kiện cộng hưởng (thạch anh hoặc bộ cộng hưởng gốm, xem sơ đồ nguyên lý trên docs.arduino.cc). Điều thú vị: con chip ATmega328P mới xuất xưởng, mặc định chạy bằng RC trong 8 MHz <em>chia 8</em>, tức là 1 MHz (datasheet nói rõ về cấu hình mặc định này), và cấu hình tuỳ ý qua fuse (các bit cấu hình bền vững của chip).</p>
<h4>8.2 Thạch anh: vì sao nó đều như vậy</h4>
<p><strong>Liên tưởng.</strong> Xích đu có một nhịp dao động riêng: bạn đẩy đúng nhịp ấy thì nó lên rất cao, đẩy sai nhịp thì không được. Lát thạch anh là “xích đu điện”: cắt chính xác thì nó có tần số rung riêng cực ổn định. Thạch anh có <em>hiệu ứng áp điện</em>: đặt điện áp thì nó biến dạng, bị bóp thì nó sinh ra điện áp. Mạch ngoài chỉ cần “đẩy đúng nhịp” để nó rung đều.</p>
<p>Trong chip, mạch đẩy là một cổng NOT khuếch đại nối giữa hai chân XTAL1 và XTAL2; thạch anh nằm giữa hai chân đó, và <em>hai tụ nhỏ</em> (cỡ vài chục picofarad, giá trị cụ thể tra datasheet của thạch anh) nối mỗi chân xuống đất để mạch dao động ổn định. Sơ đồ khối (cách mạch dao động kiểu này gọi là Pierce, bạn chỉ cần nhớ tên):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trong chip</span><span class="lz-t">Bộ khuếch đại đảo</span><span class="lz-d">Một cổng NOT (CMOS) có hồi tiếp, nối giữa XTAL1 (vào) và XTAL2 (ra).</span></div>
<div class="lz-step"><span class="lz-k">Ngoài chip</span><span class="lz-t">Thạch anh + 2 tụ</span><span class="lz-d">Thạch anh nối XTAL1–XTAL2; mỗi tụ nối một chân xuống đất. Chúng quyết định tần số và độ ổn định.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Sóng vuông đều</span><span class="lz-d">Sau bộ tạo xung, mạch chia và cấp nhịp cho CPU và ngoại vi.</span></div>
</div>
<h4>8.3 Sai nhịp thì hỏng gì: tận mắt với cổng nối tiếp</h4>
<p>Cổng UART <em>không có dây xung nhịp</em>: bên gửi và bên nhận chỉ thoả thuận trước tốc độ (baud), mỗi bên tự đếm nhịp bằng xung nhịp của mình. Khi sai nhịp, bên nhận lấy mẫu lệch dần. Datasheet cho công thức: chế độ thường <code>BAUD = F / (16 × (UBRR + 1))</code> (UBRR là một thanh ghi chọn tốc độ), chế độ U2X thay 16 bằng 8. Demo 05 tính sai số theo công thức này:</p>
<pre><code class="language-c">// BAUD = F / (16 * (UBRR + 1))   — chế độ thường; U2X: thay 16 bằng 8
double ubrr   = floor(f / (divisor * target) - 1.0 + 0.5);   // làm tròn
double actual = f / (divisor * (ubrr + 1.0));
double err    = 100.0 * (actual - target) / target;            // sai số %</code></pre>
<div class="out">== 1. Sai so baud theo xung nhip (datasheet ATmega328P, muc 'Asynchronous operational range') ==
f =  16.0 MHz | muc tieu   9600 | U2X=0  | UBRR = 103 | baud thuc =    9615.4 | sai so =  +0.16%
f =   8.0 MHz | muc tieu   9600 | U2X=0  | UBRR =  51 | baud thuc =    9615.4 | sai so =  +0.16%
f =   1.0 MHz | muc tieu   9600 | U2X=0  | UBRR =   6 | baud thuc =    8928.6 | sai so =  -6.99%
f =  16.0 MHz | muc tieu 115200 | U2X=0  | UBRR =   8 | baud thuc =  111111.1 | sai so =  -3.55%
f =  16.0 MHz | muc tieu 115200 | U2X=1  | UBRR =  16 | baud thuc =  117647.1 | sai so =  +2.12%
f =   8.0 MHz | muc tieu 115200 | U2X=0  | UBRR =   3 | baud thuc =  125000.0 | sai so =  +8.51%
f =   1.0 MHz | muc tieu 115200 | U2X=1  | UBRR =   0 | baud thuc =  125000.0 | sai so =  +8.51%</div>
<p>Đọc kết quả: 9600 baud ở 16 MHz hay 8 MHz đều ra sai số nhỏ (khoảng 0,16%). Nhưng ở 1 MHz (nhịp mặc định của chip mới), UBRR = 6 và baud thực là 8928,6, lệch −6,99%. 115200 baud ở 16 MHz với chế độ thường lệch −3,55%, với U2X lệch +2,12%: cùng một tốc độ, hai cách cấu hình cho hai mức sai số khác nhau, và <em>chọn cách sai số nhỏ nhất</em> là việc của người viết firmware. Những con số này khớp bảng trong datasheet.</p>
<p>Vậy lệch bao nhiêu thì khung bị hỏng? Demo 05 còn chạy một mô hình: bên nhận bắt cạnh xuống của bit start rồi lấy mẫu mỗi bit ở <em>giữa</em> bit theo nhịp <em>của nó</em>; khung 10 bit, bit stop được lấy mẫu ở 9,5 bit.</p>
<pre><code class="language-c">// Nhận một khung: bên nhận lấy mẫu ở GIỮA mỗi bit theo nhịp của CHÍNH NÓ
double rx_bit_time = 1.0 / (1.0 + e);               // e &gt; 0: bên nhận chạy nhanh hơn
for (int i = 1; i &lt;= 8; i++) {
  double t = (i + 0.5) * rx_bit_time;               // thời điểm lấy mẫu bit dữ liệu thứ i
  int idx = (int)floor(t);                          // bit thật của bên phát tại thời điểm đó
  int v = (idx &gt;= 10) ? 1 : tx_bit[idx];            // hết khung thì đường dây nghỉ ở mức 1
  if (v) received |= (uint8_t)(1u &lt;&lt; (i - 1));
}</code></pre>
<div class="out">== 2. Mo hinh: thu lech nhip so voi phat bao nhieu thi khung 10 bit hong (byte 0x55) ==
lech  -8% -&gt; HONG
lech  -7% -&gt; HONG
lech  -6% -&gt; HONG
lech  -5% -&gt; dung
lech  -4% -&gt; dung
lech  -3% -&gt; dung
lech  -2% -&gt; dung
lech  -1% -&gt; dung
lech  +0% -&gt; dung
lech  +1% -&gt; dung
lech  +2% -&gt; dung
lech  +3% -&gt; dung
lech  +4% -&gt; dung
lech  +5% -&gt; dung
lech  +6% -&gt; HONG
lech  +7% -&gt; HONG
lech  +8% -&gt; HONG
gioi han ly thuyet cua mo hinh: lay mau bit stop o 9.5 bit =&gt; 0.5/9.5 = 5.26%</div>
<p>Trong mô hình, khung chỉ hỏng khi lệch quá khoảng 5–6%: lấy mẫu bit stop ở 9,5 bit thì lệch 0,5 bit tức là 0,5/9,5 = 5,26% là giới hạn lý thuyết. Chip thật thì chừa nhiều hơn rất nhiều (nhiễu, méo cạnh xung, sai số của <em>cả hai</em> đầu cộng lại), nên người ta giữ sai số tổng thấp hơn giới hạn lý thuyết khá xa. Bài học: chạy UART trên RC trong có thể “đúng một phần”: lúc tốt lúc hỏng tuỳ nhiệt độ.</p>
<h4>8.4 Đồng hồ sai nhỏ, cộng dồn thành lớn</h4>
<p>Sai số xung nhịp nhỏ rồi cộng dồn theo thời gian. Demo 06 (phần 1) tính trôi mỗi ngày <em>theo độ chính xác giả định</em> (không phải thông số của chip nào): thạch anh giả định 20 ppm (phần triệu), bộ cộng hưởng gốm giả định 0,5%, RC giả định 1%.</p>
<div class="out">== 1. Troi dong ho moi ngay theo do chinh xac GIA DINH ==
thach anh,  gia dinh 20 ppm        =&gt; lech toi da      1.7 giay/ngay (=   0.03 phut)
cong huong gom, gia dinh 0.5%      =&gt; lech toi da    432.0 giay/ngay (=   7.20 phut)
RC trong chip, gia dinh 1%         =&gt; lech toi da    864.0 giay/ngay (=  14.40 phut)</div>
<p>Thạch anh trôi khoảng 1,7 giây mỗi ngày, bộ cộng hưởng gốm tới 7 phút, RC tới 14 phút. Vì vậy đồng hồ thời gian thực (RTC) dùng thạch anh nhỏ 32.768 Hz: 32.768 = 2^15 nên chia đôi 15 lần ra đúng 1 Hz.</p>
<div class="callout danger"><p><strong>Vụ thật: tên lửa Patriot, Dhahran, 25/2/1991.</strong> Theo báo cáo GAO (Văn phòng Kiểm toán Chính phủ Mỹ) <em>IMTEC-92-26</em>, hệ thống phòng không Patriot đã chạy liên tục khoảng 100 giờ; nó đếm thời gian theo từng nhịp 0,1 giây và lưu 0,1 trong số cố định có độ dài hữu hạn nên bị <em>cắt</em> (không làm tròn). Sai số mỗi nhịp rất nhỏ nhưng cộng dồn thành khoảng 0,34 giây, đủ để hệ thống tìm sai vị trí tên lửa Scud đang bay nhanh, nên không chặn được; 28 lính Mỹ thiệt mạng. <strong>Bài học:</strong> thời gian trong firmware nên đếm bằng số nguyên các nhịp, chỉ đổi sang giây ở lúc cuối; và thiết bị chạy lâu ngày cần được đồng bộ lại thời gian định kỳ.</p></div>
<p>Demo 06 (phần 2 và 3) tái hiện đúng phép tính (với giả định mô tả ở trên) và cách tránh:</p>
<pre><code class="language-c">double scale     = (double)(1u &lt;&lt; 23);              // 2^23: chỉ giữ 23 bit sau dấu phẩy
double truncated = floor(0.1 * scale) / scale;      // 0,1 sau khi bị cắt
double err_per_tick = 0.1 - truncated;              // sai số mỗi nhịp 0,1 giây</code></pre>
<div class="out">== 2. Patriot: cat 0,1 giay o 23 bit sau dau phay roi cong don moi 0,1 giay ==
0,1 luu duoc = 0.099999904633 | sai moi tick = 9.537e-08 giay
sau 100 gio (3600000 tick) =&gt; dong ho lech 0.343 giay

== 3. Cach tranh: dem so nguyen tick ==
so tick nguyen = 3600000 | doi ra giay o cuoi = 360000.0 giay (sai so cong don = 0)</div>
<p>Số 0,1 chỉ giữ được 23 bit sau dấu phẩy thì còn 0,0999999046…; mỗi nhịp thiếu khoảng 0,000000095 giây, sau 100 giờ (3,6 triệu nhịp) lệch 0,343 giây, khớp con số báo cáo. Còn đếm số nguyên 3.600.000 nhịp thì không sai gì cả. Hàm <code>millis()</code> của Arduino cũng đếm số nguyên mili giây (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>), chính vì lý do này.</p>
<h4>8.5 Đổi xung nhịp: mọi thứ tính theo nó đều đổi theo</h4>
<p>Tốc độ UART, thời gian của <code>delay()</code>, tần số PWM, bước đếm của timer: tất cả đều là phép chia từ xung nhịp. Đổi xung nhịp mà không tính lại là mọi thứ lệch theo. Với chip nhiều xung nhịp như STM32, người ta vẽ cả một <em>cây xung nhịp</em> (clock tree): một nguồn (RC trong hoặc thạch anh ngoài), qua PLL nhân lên, rồi qua bộ chia đưa tới từng ngoại vi; bài 12.3 dạy chi tiết. Hãy nhớ hai ý: nguồn nhịp quyết định độ chính xác, và mọi thứ “theo thời gian” suy ra từ nó.</p>
<div class="callout danger"><p><strong>Cẩn thận fuse khi dùng kit thật.</strong> Trên ATmega328P, chọn nguồn xung nhịp bằng fuse. Nếu bạn đặt fuse chọn thạch anh ngoài mà trên mạch không có, chip sẽ “im lặng” và không nhận lệnh nạp qua ISP nữa; cách cứu là đưa một xung nhịp ngoài vào chân XTAL1. Nếu chưa hiểu rõ, đừng sửa fuse; mô phỏng thì không bị lỗi này.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi xung nhịp mà quên mọi thứ tính theo nó.</strong> Lắp mạch dùng chip ATmega328P “trần” (không có board UNO) chạy RC trong 1 MHz mặc định, nạp sketch nhưng Serial Monitor in rác; hoặc đổi từ 16 MHz xuống 8 MHz để tiết kiệm điện mà <code>delay(1000)</code> thành 2 giây nếu thư viện còn tin <code>F_CPU</code> cũ. <strong>Cách tránh:</strong> khai báo đúng <code>F_CPU</code> (tần số thật) trong cấu hình, tính lại baud bằng công thức như demo 05, và đo thử bằng máy hiện sóng hoặc đếm số lần nháy trong một phút.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin mọi chip “16 MHz” như nhau.</strong> “16 MHz” là con số <em>danh định</em>; độ chính xác thực tế phụ thuộc nguồn nhịp (thạch anh hay RC), nhiệt độ và điện áp. Hai board cùng tên có thể trôi khác nhau hàng phút mỗi ngày. <strong>Cách tránh:</strong> với việc cần thời gian đúng (đồng hồ, UART tốc độ cao, USB, Wi-Fi) chọn nguồn thạch anh, và đồng bộ lại thời gian với một nguồn chuẩn (ví dụ NTP qua mạng).</p></div>

<h3>9. Mã firmware: ba sketch để “hỏi” chip về chính nó</h3>
<p>Sketch 1 chạy trên Arduino UNO (Wokwi): hỏi trình biên dịch các giới hạn của chip, và đọc một chuỗi nằm ở Flash. Giải thích cú pháp: <code>volatile</code> báo trình biên dịch “biến này có thể đổi ngoài tầm nhìn của bạn, đừng tự ý bỏ qua”; <code>&amp;counter</code> là địa chỉ của biến; <code>(char)pgm_read_byte(&amp;msg[0])</code> đọc một byte từ Flash.</p>
<pre><code class="language-cpp">#include &lt;avr/pgmspace.h&gt;

const char msg[] PROGMEM = "Chuoi nay nam o Flash";   // PROGMEM: giữ ở Flash
volatile int counter = 42;                             // biến thường: nằm ở SRAM

void setup() {
  Serial.begin(9600);
  Serial.print(F("F_CPU    = "));   Serial.println(F_CPU);
  Serial.print(F("FLASHEND = 0x")); Serial.println(FLASHEND, HEX);
  Serial.print(F("RAMEND   = 0x")); Serial.println(RAMEND, HEX);
  Serial.print(F("E2END    = 0x")); Serial.println(E2END, HEX);
  Serial.print(F("&amp;counter = 0x")); Serial.println((unsigned int)&amp;counter, HEX);
  Serial.print(F("msg[0]   = "));   Serial.println((char)pgm_read_byte(&amp;msg[0]));
}

void loop() {}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật, xem 🔌; logic giống demo 02.) Sketch 2 chạy trên ESP32: cùng ý tưởng, hỏi chip tự nói về mình.</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(115200);
  Serial.printf("Model     : %s&#92;n", ESP.getChipModel());
  Serial.printf("Cores     : %d&#92;n", ESP.getChipCores());
  Serial.printf("CPU clock : %u MHz&#92;n", ESP.getCpuFreqMHz());
  Serial.printf("Flash     : %u bytes&#92;n", ESP.getFlashChipSize());
  Serial.printf("Heap (RAM): %u bytes&#92;n", ESP.getHeapSize());
}

void loop() {}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật, xem 🔌.) Sketch 3 dùng ngoại vi UART <em>bằng thanh ghi</em> như demo 04: ghi UBRR0 để chọn tốc độ, bật bộ phát bằng bit TXEN0, rồi ghi UDR0. Thanh ghi và các toán tử <code>1 &lt;&lt; …</code>, <code>|</code>, <code>&amp;</code> được giải thích kỹ ở bài 5.2 và 5.3; ở đây bạn chỉ cần thấy chúng tương ứng với mô hình của demo.</p>
<pre><code class="language-cpp">void setup() {
  UBRR0  = 103;                            // 16 MHz, 9600 baud, U2X0 = 0 (xem demo 05)
  UCSR0B = (1 &lt;&lt; TXEN0);                   // bật bộ phát
  UCSR0C = (1 &lt;&lt; UCSZ01) | (1 &lt;&lt; UCSZ00);  // 8 bit dữ liệu, không parity, 1 stop
}

void loop() {
  const char *p = "HELLO&#92;n";
  while (*p) {
    while (!(UCSR0A &amp; (1 &lt;&lt; UDRE0))) {}    // chờ UDR trống
    UDR0 = *p++;                            // ghi 1 byte, CPU rảnh ngay
  }
  delay(1000);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật, xem 🔌; logic giống demo 04. Dòng <code>*p++</code> nghĩa là đọc ký tự đang trỏ rồi dịch con trỏ sang ký tự kế.)</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần đăng nhập: Wokwi chạy dự án mới ngay trên trình duyệt (lưu hay chia sẻ mới cần tài khoản). Phần nào có Tinkercad thì dùng khi bạn muốn bám lab trường.</p>
<p><strong>(a) Wokwi — Arduino UNO, “hỏi chip về chính nó” (sketch 1).</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Chỉ cần board, không cần dây ngoài:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>Arduino Uno</td><td>(USB ảo)</td><td>⇒ không nối gì thêm; dùng cửa sổ Serial Monitor của Wokwi</td></tr>
</tbody>
</table>
<p>Dán sketch 1 (mục 9), bấm Start. <strong>Bạn sẽ thấy</strong> các dòng: <code>F_CPU = 16000000</code>, <code>FLASHEND = 0x7FFF</code> (32 KB Flash, địa chỉ byte cuối), <code>RAMEND = 0x8FF</code> (khớp bản đồ ở mục 5), <code>E2END = 0x3FF</code> (1 KB EEPROM); dòng <code>&amp;counter</code> là một địa chỉ SRAM trong khoảng 0x100 tới 0x8FF (số cụ thể do trình biên dịch chọn); dòng cuối <code>msg[0] = C</code>. Thử sửa <code>pgm_read_byte(&amp;msg[0])</code> thành đọc thẳng <code>msg[0]</code>: <strong>bạn sẽ không còn thấy</strong> chữ <code>C</code> đúng nữa, vì lúc đó CPU đọc SRAM tại địa chỉ số đó chứ không phải Flash: đúng cái bẫy ở mục 3. Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>) cũng chạy được Serial Monitor; nếu nó không hỗ trợ một macro nào đó, hãy dùng Wokwi.</p>
<p><strong>(b) Wokwi — UART bằng thanh ghi (sketch 3).</strong> Cùng dự án Arduino UNO, dán sketch 3. <strong>Bạn sẽ thấy</strong> dòng <code>HELLO</code> hiện trong Serial Monitor, lặp lại mỗi giây. Đổi <code>UBRR0 = 103</code> thành <code>UBRR0 = 51</code> (giá trị đúng cho 8 MHz). Trên UNO 16 MHz, baud thật thành khoảng 19.231 (tính theo công thức mục 8.3), nên board thật nối với máy đang đợi 9600 baud sẽ in ra rác. Wokwi có thể vẫn hiện <code>HELLO</code> vì nó nhận byte thẳng từ khối UART mô phỏng: chính chỗ này cho thấy mô phỏng không bắt được lỗi nhịp, và vì sao bạn cần phép tính ở demo 05.</p>
<p><strong>(c) Wokwi — ESP32 (sketch 2).</strong> Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, dán sketch 2, Start. <strong>Bạn sẽ thấy</strong> năm dòng: tên model, số lõi, xung CPU (MHz), Flash và heap (byte). Hãy ghi các số này vào bảng so với ATmega328P (Flash 32 KB, SRAM 2 KB, 16 MHz): chênh nhau hàng trăm lần ở bộ nhớ. Số trong mô phỏng có thể khác board thật, cái cần xem là <em>bậc độ lớn</em>.</p>
<p><strong>(d) Falstad — vì sao RC trong chip kém chính xác.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Vẽ nguồn sóng vuông nối qua điện trở 10 kΩ rồi tụ 100 nF xuống đất; đưa chuột lên điểm giữa điện trở và tụ để xem đồ thị. <strong>Bạn sẽ thấy</strong> điện áp tụ nạp lên theo đường cong (không phải đường thẳng), thời gian đặc trưng R × C = 10.000 Ω × 0,0000001 F = 0,001 giây (1 ms). Đổi điện trở thành 11 kΩ (lệch 10%): thời gian đổi theo đúng tỉ lệ đó. Bộ dao động RC trong chip hoạt động nhờ ý này, vì vậy tần số của nó lệch theo sai số của điện trở/tụ, nhiệt độ và điện áp.</p>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi mô phỏng chính xác logic và các thanh ghi, nhưng xung nhịp “lý tưởng” (không trôi), nên nó không cho bạn thấy sai số thạch anh hay RC thật; những phép tính ở demo 05 và 06 chính là thứ thay thế. Nhiễu điện, tĩnh điện và quá áp cũng không có trong mô phỏng.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>). Từ thư mục gốc dự án, biên dịch và chạy một demo:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-5-1-cau-truc-mcu/01-harvard chay/emb-5-1-cau-truc-mcu/01-harvard.c -lm
./chay/emb-5-1-cau-truc-mcu/01-harvard</code></pre>
<p>Làm tương tự với <code>02-bo-nho-avr</code>, <code>03-bus-giai-ma</code>, <code>04-ngoai-vi-uart</code>, <code>05-baud-sai-so</code>, <code>06-troi-dong-ho</code> (đổi tên tệp). Kết quả phải khớp các khối output ở trên, vì không có số ngẫu nhiên. Thử “nếu… thì sao”: trong <code>01-harvard.c</code> đổi số phần tử; trong <code>02-bo-nho-avr.c</code> đổi <code>n_strings</code>; trong <code>05-baud-sai-so.c</code> thêm một dòng <code>baud_error</code> với tần số hoặc baud khác; trong <code>06-troi-dong-ho.c</code> đổi <code>hours</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chọn vi điều khiển.</strong> Nhóm firmware và phần cứng cùng lập bảng: cần bao nhiêu Flash cho mã (cộng dự phòng cho bản cập nhật sau), bao nhiêu SRAM, ngoại vi nào (UART, I2C, ADC bao nhiêu kênh), điện áp, dòng tiêu thụ, môi trường làm việc, và <em>chuỗi cung ứng</em>: sau đợt thiếu chip 2020–2023 nhiều công ty tránh chỉ dựa vào một mã chip duy nhất, ưu tiên thiết kế có thể thay bằng chip tương thích chân. Điểm bắt đầu bao giờ cũng là sơ đồ khối trong datasheet.</li>
<li><strong>Đọc datasheet có phương pháp.</strong> Trang đầu (tính năng + block diagram), bản đồ bộ nhớ (memory map), bảng thanh ghi, đặc tính điện (electrical characteristics). Bài 2.5 đã dạy cách đọc; kỹ sư mới thường được giao “đọc phần clock và viết lại bằng lời của mình” để hiểu chip.</li>
<li><strong>Ngân sách bộ nhớ.</strong> Mỗi bản dựng (build) đều in kích thước Flash và RAM dùng; nhóm đặt ngưỡng (ví dụ không vượt phần lớn dung lượng) và có kiểm tra tự động trong CI (hệ thống chạy kiểm tra mỗi lần đẩy mã); bài 5.4 dạy đọc số này. Chuẩn lập trình an toàn như MISRA C (bộ quy tắc viết C cho hệ thống an toàn, dùng nhiều ở ô tô) cũng hạn chế dùng cấp phát động vì lý do bộ nhớ.</li>
<li><strong>Chọn và kiểm xung nhịp.</strong> Khi bật mạch (bring-up), việc đầu tiên là kiểm tra xung nhịp có chạy không (máy hiện sóng, bài 10.4), vì chip không có nhịp thì “không làm gì cả”. Với sản phẩm cần thời gian chính xác (cổng USB, đồng hồ, Wi-Fi), thiết kế chọn thạch anh và kiểm sai số trong dải nhiệt độ hoạt động.</li>
<li><strong>Ở mức học:</strong> làm một bảng “thẻ chip” cho đồ án nhóm: tên chip, Flash, SRAM, tần số, nguồn xung nhịp, các ngoại vi dùng, dòng tối đa; ghi nguồn (trang datasheet) cho từng số.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“Kiến trúc Harvard khác von Neumann thế nào? AVR là loại nào?”</strong> — Harvard tách bộ nhớ và bus của lệnh với của dữ liệu để lấy lệnh và truy cập dữ liệu cùng lúc; von Neumann dùng chung. AVR là Harvard (Flash chương trình và SRAM dữ liệu là hai không gian địa chỉ), nên cần <code>PROGMEM</code> khi đọc hằng ở Flash. Nói thêm: chip Cortex-M và ESP32 thường là “Harvard cải tiến”: nhiều bus bên trong nhưng một không gian địa chỉ nhìn từ phía lập trình.</li>
<li><strong>“Khi nào dùng thạch anh ngoài thay vì RC trong chip?”</strong> — Khi cần độ chính xác tần số: UART tốc độ cao, USB, đồng hồ thời gian, Wi-Fi/Bluetooth. RC trong rẻ, tiết kiệm chân nhưng sai số lớn hơn và đổi theo nhiệt độ, điện áp. Trả lời tốt thì nêu ví dụ: 1 MHz mặc định của ATmega328P làm baud 9600 lệch gần 7%.</li>
<li><strong>“Flash, SRAM, EEPROM khác nhau thế nào và lỗi nào hay gặp?”</strong> — Flash giữ chương trình, tắt điện còn, ghi theo trang và có giới hạn lần ghi; SRAM nhanh, không giới hạn lần ghi nhưng mất khi tắt điện và rất nhỏ trên MCU; EEPROM giữ thiết lập, ghi được từng byte nhưng có giới hạn lần ghi. Lỗi hay gặp: hết SRAM (stack đụng heap), ghi EEPROM trong vòng lặp.</li>
<li><strong>“Vì sao ngoại vi quan trọng? CPU rảnh để làm gì?”</strong> — Ngoại vi làm việc dài (gửi UART, đếm timer, đổi ADC) bằng phần cứng song song với CPU; CPU chỉ ra lệnh và nhận ngắt khi xong. Nhờ vậy chương trình phản ứng nhanh và tiết kiệm điện (CPU có thể ngủ trong lúc chờ).</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li><strong>Cùng khoá:</strong> bài sau là <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi và vào/ra ánh xạ bộ nhớ</a> (đi sâu mục 5), rồi <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Nhị phân, hex và mặt nạ bit</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Timer</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3 Cây xung nhịp</a> nối tiếp mục 7 và 8.</li>
<li><strong>Kiến trúc máy tính (CEA201):</strong> <a href="/courses/computer-organization-and-architecture">khoá CEA201</a> dạy chu trình lệnh, von Neumann và bộ nhớ ở mức tổng quát; bài này là “bản AVR” của những khái niệm đó.</li>
<li><strong>Lập trình C (PRF192):</strong> <a href="/courses/programming-fundamentals">khoá PRF192</a> dạy con trỏ, mảng, <code>struct</code> dùng trong các demo.</li>
<li><strong>Node.js:</strong> mô hình “ra lệnh rồi đi làm việc khác” giống event loop trong <a href="/courses/nodejs">khoá Node.js</a>.</li>
<li><strong>Gỡ lỗi:</strong> khi board “phát điên”, <a href="/courses/debug-co-phuong-phap">gỡ lỗi có phương pháp</a> dạy cách khoanh vùng nguyên nhân.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>chay/emb-5-1-cau-truc-mcu/01-harvard.c</code>. <em>Trước khi chạy</em>, sửa <code>chay(8, array)</code> thành <code>chay(16, array)</code>, tính tay theo công thức <code>5n + 4</code> và <code>4n + 3</code> cho n = 16 (kết quả mong đợi: 84 và 67), rồi chạy kiểm.</li>
<li>Trong <code>02-bo-nho-avr.c</code>, đổi <code>n_strings</code> từ 10 sang 25. Tính tay phần trăm SRAM chiếm (1000/2048 là khoảng 48,8%), rồi chạy và đối chiếu.</li>
<li>Trong <code>05-baud-sai-so.c</code>, thêm <code>baud_error(16e6, 57600, 0);</code> vào <code>main</code>. Dự đoán dấu và độ lớn sai số (UBRR = 16, khoảng +2,12%), rồi chạy.</li>
<li>Trong <code>06-troi-dong-ho.c</code>, đổi <code>hours</code> từ 100.0 sang 8.0 và giải thích vì sao độ lệch giảm theo đúng tỉ lệ (khoảng 0,027 giây).</li>
<li>Trên Wokwi, chạy sketch 1 và chép 5 giá trị (F_CPU, FLASHEND, RAMEND, E2END, <code>msg[0]</code>) vào bảng của bạn; nối mỗi giá trị với một dòng trong bảng bộ nhớ ở mục 4.</li>
</ol><p><strong>Đạt khi:</strong> bốn kết quả tính tay khớp output chương trình (84/67; khoảng 48,8%; khoảng +2,12%; khoảng 0,027 s) và Serial Monitor Wokwi hiện <code>RAMEND = 0x8FF</code> cùng <code>msg[0] = C</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MCU (Microcontroller Unit, vi điều khiển)</span><span class="v">Một chip chứa CPU, bộ nhớ và ngoại vi, đủ để chạy chương trình điều khiển độc lập.</span></div>
<div class="kv"><span class="k">Harvard (kiến trúc Harvard)</span><span class="v">Bộ nhớ và bus riêng cho chương trình và dữ liệu, truy cập song song.</span></div>
<div class="kv"><span class="k">Flash / SRAM / EEPROM</span><span class="v">Kho giữ chương trình (còn khi mất điện) / kho biến đang chạy (mất khi mất điện) / kho thiết lập nhỏ (còn khi mất điện).</span></div>
<div class="kv"><span class="k">Bus (đường truyền nội bộ)</span><span class="v">Đường dây chung mang địa chỉ, dữ liệu và điều khiển giữa CPU, bộ nhớ và ngoại vi.</span></div>
<div class="kv"><span class="k">Peripheral (ngoại vi)</span><span class="v">Khối phần cứng chuyên một việc, tự chạy theo xung nhịp, CPU chỉ ra lệnh.</span></div>
<div class="kv"><span class="k">Clock (xung nhịp)</span><span class="v">Dãy xung đều đặn làm “nhịp trống” cho CPU và ngoại vi; mọi thời gian suy ra từ nó.</span></div>
<div class="kv"><span class="k">Crystal (thạch anh)</span><span class="v">Lát thạch anh rung ở tần số rất ổn định nhờ hiệu ứng áp điện; nguồn nhịp chính xác.</span></div>
<div class="kv"><span class="k">Baud (tốc độ truyền, bit mỗi giây)</span><span class="v">Số bit gửi mỗi giây trên UART; sinh ra từ chia xung nhịp nên chịu sai số của nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Vi điều khiển gồm lõi CPU, bộ nhớ (Flash, SRAM, EEPROM), bus, ngoại vi và mạch xung nhịp, tất cả trên một miếng silic.</li>
<li>AVR là kiến trúc Harvard: chương trình và dữ liệu ở hai kho riêng, nên “cùng địa chỉ” có thể là hai ô khác nhau (PROGMEM).</li>
<li>Flash giữ chương trình, SRAM giữ biến (mất điện là mất), EEPROM giữ thiết lập; bộ nhớ ghi được có giới hạn số lần ghi.</li>
<li>Bus nội bộ mang địa chỉ, dữ liệu và điều khiển; bộ giải mã địa chỉ chọn khối trả lời, nên ngoại vi cũng nằm trong bản đồ địa chỉ.</li>
<li>Ngoại vi chạy song song với CPU: ra lệnh xong CPU rảnh để làm việc khác hoặc ngủ.</li>
<li>Xung nhịp quyết định độ chính xác thời gian và baud; sai nhỏ cộng dồn thành lớn (Patriot 1991), nên đếm số nguyên nhịp và chọn thạch anh khi cần chính xác.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip/Atmel 7810)</span><span class="lc-sub">Nguồn của mọi con số trong bài: sơ đồ khối, bản đồ bộ nhớ, công thức baud, giới hạn tuyệt đối. Đọc phần “AVR CPU Core” và “System Clock”.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Thông số board, sơ đồ chân và tài liệu sơ đồ nguyên lý (xem nguồn xung nhịp 16 MHz).</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs</span><span class="lc-sub">Hướng dẫn dùng Wokwi: chọn board, Serial Monitor, thêm linh kiện cho các sketch trong bài.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch RC ngay trên trình duyệt để thấy vì sao dao động RC kém chính xác hơn thạch anh.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Datasheet ESP32 (Espressif)</span><span class="lc-sub">So sánh bộ nhớ, xung nhịp và ngoại vi của ESP32 với ATmega328P.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Registers and memory-mapped I/O|||5.2 — Thanh ghi và vào/ra ánh xạ bộ nhớ",
      slug: "emb-5-2-thanh-ghi",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao điều khiển một chân chỉ là ghi một con số vào một địa chỉ: DDR/PORT/PIN trên AVR, bên trong chip, viết bằng C, lỗi đọc–sửa–ghi và cách đọc bảng thanh ghi trong datasheet.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Registers and memory-mapped I/O</span>
<h2>Controlling a chip pin is just writing a number to an address: every I/O port is three memory cells called DDR, PORT and PIN, every bit in a cell is one pin, and the datasheet is the map that says which cell and which bit does what</h2>
<p class="lead">In IOT102 you called <code>pinMode(13, OUTPUT)</code> and <code>digitalWrite(13, HIGH)</code> and a lamp lit up. This lesson opens those two functions: they really write numbers to a few <em>fixed addresses</em> inside the chip. You will learn how pins are mapped to addresses, the three AVR registers DDR/PORT/PIN, why one wrong character can switch off all the other pins, and how to read a register table in the datasheet to find the right cell yourself. There are nine C programs that really ran on a computer and four sketches for Wokwi, no hardware needed.</p>

<h3>0. Why we need it: the bank of switches on the wall</h3>
<p><strong>Everyday picture.</strong> On the wall of your room there is a <em>bank of switches</em> with eight toggles. Each toggle is wired to a lamp or a fan. You never touch the lamp; you flip the switch, and the matching lamp changes state. In a microcontroller, a <strong>register</strong> is exactly that bank: an 8-bit memory cell, each bit a switch, each switch wired to a pin or to a block of hardware. Your program does one thing: <em>write a number into the right cell</em>, and the hardware does the rest.</p>
<p>The picture above shows a wall panel with eight toggle switches, each wired to a small lamp. If the picture is missing, just imagine it: eight switches in a row, flip one up and its lamp lights, flip it down and it goes dark, and you can flip them one by one or flip the whole row at once. An 8-bit register works exactly like that.</p>
<p>If you come from Node.js there is another way to think of it: <strong>the address is like a URL, and the number you write is like the body of a request</strong>. <code>POST /lamp</code> with the body <code>{"on": true}</code> lights the lamp; on the chip, “write 0x20 to address 0x25” puts pin 13 at 5 V (once DDRB bit 5 = 1, see §4; without that the pin is only a weak pull-up, not a real 5 V output). The difference is that a chip has no network and no JSON: only addresses and a few bits.</p>
<p>You meet this in very familiar places:</p>
<ul>
<li><strong>The IOT102 lab at school.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 4.1</a> (reading and writing digital pins) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">2.1</a> (pins and sketch structure). There <code>digitalWrite</code> was a black-box function; here you look inside the box.</li>
<li><strong>A group project with 8 LEDs.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a> uses a loop that calls <code>digitalWrite</code> eight times. You will see why, for some circuits (for example one that turns a number into a voltage), eight writes in a row produce <em>briefly wrong states</em>, while one write of a whole byte does not (section 8).</li>
<li><strong>Borrowing a KIT from the library, or an internship.</strong> When you get an unfamiliar chip, the first thing you are handed is the datasheet (the manufacturer’s specification document) and the question “how do I turn this pin on?”. The answer is always in the <em>register table</em> (section 9).</li>
<li><strong>Moving from Node.js to chips.</strong> In Node.js, drivers and the operating system hide every detail. A microcontroller usually has no operating system in the way: you write to registers yourself, so understanding registers is understanding the chip.</li>
</ul>
<p>Order of the lesson: (1) what a register is, (2) memory mapping, (3) ports and the pin map, (4) what DDR/PORT/PIN do, (5) what a pin looks like inside the chip, (6) writing it in C, (7) the read-modify-write bug, (8) writing a whole group of pins at once, (9) reading a register table in the datasheet, (10) firmware code, then simulation, how companies do it, and interview questions. The previous lesson (5.1) drew the map of the chip; this one goes into the <em>I/O</em> cells of that map. Bit operators (<code>|</code>, <code>&amp;</code>, <code>~</code>, <code>&lt;&lt;</code>) are taught properly in lesson 5.3; here each one gets 2–3 lines, just enough to use.</p>
<div class="callout warn"><p><strong>Safety.</strong> Every exercise in this lesson runs on a computer and in a browser. If you have a real kit: (1) an ATmega328P pin only tolerates voltages from −0.5 V to VCC + 0.5 V (datasheet, Absolute Maximum Ratings), so never feed a voltage above the supply into a pin; (2) each pin tolerates at most 40 mA (an absolute maximum, not a level to use), so an LED always gets a current-limiting resistor and you never connect a motor or relay straight to a pin (lessons 7.1 and 9.4 show the right way); (3) 220 V mains is not to be touched without someone qualified guiding you, so simulate only or use an isolated relay module; (4) static electricity can damage chip pins, so touch a grounded metal object before handling a board.</p></div>

<h3>1. What a register is: a memory cell where every bit is a switch</h3>
<p>The word “register” is used for two different things, which is easy to confuse. Let us separate them:</p>
<div class="kv-grid">
<div class="kv"><span class="k">General-purpose register (R0–R31)</span><span class="v">32 eight-bit cells inside the CPU core where the CPU keeps the numbers it is calculating with. Lesson 5.1 covered them. You almost never name them in C.</span></div>
<div class="kv"><span class="k">I/O register</span><span class="v">A memory cell inside a peripheral (an I/O port, a timer, the UART…). Writing to it gives the peripheral a command; reading it asks for its status. This is the topic of this lesson.</span></div>
</div>
<p>An AVR I/O register is <strong>8 bits</strong> wide. A bit (binary digit) can only be 0 or 1. Bit 0 is the rightmost bit and bit 7 the leftmost. In binary, <code>0b00100000</code> means only bit 5 is 1; in hexadecimal (hex, base 16) the same number is <code>0x20</code>. Why it is handy: each hex digit is exactly 4 bits, so <code>0x20</code> reads straight off as <code>0010 0000</code>. Lesson 5.3 teaches base conversion in detail.</p>
<p>Three properties make an I/O register different from an ordinary variable:</p>
<ol>
<li><strong>It has a fixed address chosen by the chip maker</strong>, and you cannot pick it. For example the PORTB register of the ATmega328P is always at address <code>0x25</code> (Microchip/Atmel datasheet 7810).</li>
<li><strong>Every bit has its own meaning</strong>, tied to a pin or a function. A normal variable is just a number; a register is a number <em>with side effects</em>.</li>
<li><strong>The value you read back may not be the value you wrote.</strong> Some bits are read-only, and some bits read back the real state of the outside world (section 4). This never happens with a normal variable.</li>
</ol>
<div class="callout ok"><p><strong>Three bits of C you need (2–3 lines each; lessons 6.1 and 5.3 go deeper).</strong> A <strong>pointer</strong> is a variable that holds the <em>address</em> of a memory cell; <code>*p</code> means “the cell at address p”. <code>uint8_t</code> is an unsigned integer of exactly 8 bits (0 to 255). <code>volatile</code> is a note to the compiler (the program that turns C into machine code): “this value may change outside your program, so do not optimize away reads or writes”. Without <code>volatile</code>, the compiler may see two writes in a row to the same address and drop the first one, while for hardware every write is a real action.</p></div>

<h3>2. Memory mapping: one address = one group of pins</h3>
<p><strong>Memory-mapped I/O</strong> means: the CPU uses the <em>same kind of read/write instructions as for memory</em> to talk to peripherals, only with different addresses. Lesson 5.1 gave you the 0x0000–0x08FF map of the ATmega328P; this lesson looks closely at its second part:</p>
<table>
<thead><tr><th>Address range (data space)</th><th>What is there</th><th>How to reach it</th></tr></thead>
<tbody>
<tr><td>0x0000–0x001F</td><td>32 general registers R0–R31</td><td>Used directly by the CPU</td></tr>
<tr><td>0x0020–0x005F</td><td>64 I/O registers (PINB, DDRB, PORTB, …)</td><td>Memory read/write instructions (LD/ST) <em>or</em> the special IN/OUT, SBI/CBI instructions</td></tr>
<tr><td>0x0060–0x00FF</td><td>160 extended I/O registers (UART, timers, ADC…)</td><td>Only memory read/write instructions (LD/ST)</td></tr>
<tr><td>0x0100–0x08FF</td><td>SRAM (your variables)</td><td>Memory read/write instructions</td></tr>
</tbody>
</table>
<p>Source: ATmega328P datasheet (data memory map). AVR also has a second way of numbering the first 64 I/O registers: the <em>I/O address</em>, equal to the data address minus 0x20, used with the IN/OUT instructions (read/write one I/O register) and SBI/CBI (set/clear one bit, only for I/O addresses 0x00–0x1F). PORTB therefore has two addresses: data 0x25, I/O 0x05. When the C compiler sees <code>PORTB |= ...</code> it picks the best instruction itself. What you must remember is that the two numbers are the <em>same cell</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You write one line of C</span><span class="lz-d"><code>PORTB = 0x20;</code> means write the byte 0x20 into the memory cell with address 0x25.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The CPU puts the address on the bus</span><span class="lz-d">The write instruction puts address 0x25 and data 0x20 on the internal bus (lesson 5.1, the bus section).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The address decoder picks a block</span><span class="lz-d">Address 0x25 is not SRAM but port B, so only port B “accepts” the data.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The pin changes level</span><span class="lz-d">Bit 5 of PORTB is 1 (and DDRB bit 5 was already 1), so the output circuit of pin PB5 pushes the pin up to about 5 V. The lamp on pin 13 lights.</span></div>
</div>
<p>From here comes the most important idea of the lesson: <strong>one address controls a whole group of pins.</strong> The byte at 0x25 has 8 bits, so it controls up to 8 pins of port B <em>at the same moment</em>. Writing one byte is one action, not 8 separate actions. Section 8 shows why that matters in practice.</p>
<div class="callout ok"><p><strong>Read this first.</strong> For now just take: <code>|= (1&lt;&lt;5)</code> = turn bit 5 on, <code>&amp;= ~(1&lt;&lt;5)</code> = turn bit 5 off (<code>&lt;&lt;</code> shifts a 1 to bit position 5, <code>~</code> flips all bits). Details are in section 6 and lesson 5.3.</p></div>
<p>Demo 01 below builds a “fake chip” out of a C array: an array of 2304 bytes plays the data space 0x0000–0x08FF, three macros name the cells 0x23, 0x24, 0x25 as <code>PINB</code>, <code>DDRB</code>, <code>PORTB</code>, and a function <code>hw()</code> plays the hardware (after every write it works out what level each pin is at). The C statements in the middle of <code>main</code> are <strong>identical</strong> to real AVR code. It is a toy model, but the register names, the addresses and the rules are real. The code is in <code>chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c</code>.</p>
<div class="out">== Blink chan 13 (PB5) bang thanh ghi gia ==
lenh C                     DDRB      PORTB     PINB       chan 13
(sau reset)                00000000  00000000  00000000   Z = noi, khong ai lai
DDRB |= (1 &lt;&lt; DDB5);       00100000  00000000  00000000   L = 0 V (den tat)
PORTB |= (1 &lt;&lt; PB5);       00100000  00100000  00100000   H = 5 V (den sang)
PORTB &amp;= ~(1 &lt;&lt; PB5);      00100000  00000000  00000000   L = 0 V (den tat)
PINB = (1 &lt;&lt; PINB5);       00100000  00100000  00100000   H = 5 V (den sang)
PINB = (1 &lt;&lt; PINB5);       00100000  00000000  00000000   L = 0 V (den tat)

Dia chi (trong khong gian du lieu): PINB=0x23 DDRB=0x24 PORTB=0x25
kich thuoc khong gian du lieu mo hinh: 2304 byte (0x0000..0x08FF)</div>
<p>Read it line by line. After reset all three registers are 0 and pin 13 is “floating” (Z: nobody drives it, section 4). After <code>DDRB |= (1 &lt;&lt; DDB5)</code> the pin becomes an output and is pulled down to 0 V because PORTB is still 0. <code>PORTB |= (1 &lt;&lt; PB5)</code> raises it to 5 V. <code>PORTB &amp;= ~(1 &lt;&lt; PB5)</code> returns it to 0 V. The two <code>PINB = (1 &lt;&lt; PINB5)</code> lines in a row <em>flip</em> the pin: the ATmega328P allows writing a 1 to a bit of PINx to flip the matching bit of PORTx (datasheet, I/O-Ports chapter, “Toggling the Pin”). The last line proves the three consecutive addresses 0x23, 0x24, 0x25.</p>

<h3>3. Ports and the pin map: three addresses per port</h3>
<p>The ATmega328P divides its I/O pins into three <strong>ports</strong> (groups of up to 8 pins): <strong>port B</strong>, <strong>port C</strong>, <strong>port D</strong>. Every pin is named <code>P</code> + the port letter + the bit number: <code>PB5</code> is bit 5 of port B. Each port has three registers sitting next to each other.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PINx — the lowest address</div><div class="lz-nsub">Port Input Pins: <em>read</em> it to learn the real voltage level on the pins; write a 1 to flip PORTx. PINB 0x23, PINC 0x26, PIND 0x29.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DDRx — the middle address</div><div class="lz-nsub">Data Direction Register: each bit makes the pin an <em>output</em> (1) or an <em>input</em> (0). DDRB 0x24, DDRC 0x27, DDRD 0x2A.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PORTx — the highest address</div><div class="lz-nsub">Port Data Register: for an output, this bit is the level to drive; for an input, this bit switches the pull-up resistor on or off. PORTB 0x25, PORTC 0x28, PORTD 0x2B.</div></div></div>
</div>
<p>Now connect this to the Arduino UNO you use in IOT102. Demo 04 builds the table Arduino pin ⇒ AVR port ⇒ address ⇒ bit mask (a mask is a number with exactly one 1 bit, at the position of that pin). The UNO mapping rules: <code>D0–D7 = PD0–PD7</code>, <code>D8–D13 = PB0–PB5</code>, <code>A0–A5 = PC0–PC5</code>.</p>
<div class="out">== Chan Arduino UNO -&gt; cong AVR (data space) ==
chan  cong  PINx   DDRx   PORTx  mask 
D0    PD0   0x29   0x2A   0x2B   0x01
…
D7    PD7   0x29   0x2A   0x2B   0x80
D8    PB0   0x23   0x24   0x25   0x01
…
D13   PB5   0x23   0x24   0x25   0x20
A0    PC0   0x26   0x27   0x28   0x01
…
A5    PC5   0x26   0x27   0x28   0x20
…
digitalWrite(13, HIGH) tuong duong: *(volatile uint8_t *)0x25 |= 0x20;</div>
<p>The last line is worth remembering: <code>digitalWrite(13, HIGH)</code> ends up equivalent to <code>*(volatile uint8_t *)0x25 |= 0x20</code>: a write to cell 0x25, at the bit with mask 0x20 (bit 5). The Arduino core does a few extra things (looks the pin up in a table, switches off any PWM running on that pin, briefly disables interrupts around the write), so it is slower than writing directly; lesson 6.2 measures that and says when it is worth dropping <code>digitalWrite</code>.</p>
<p>The picture above shows a chip with two rows of legs (DIP) plugged into a breadboard with one LED wired out of one leg. If the picture is missing: each metal leg of the chip is a wire to exactly one bit of a port inside. Physical pin 19 of the DIP-28 ATmega328P is PB5, which is pin number 13 on the UNO; the Arduino name “pin 13” is just a label, and the real name is PB5.</p>
<p>Three more points about this map, because beginners trip here:</p>
<ul>
<li>Only PB0–PB5 of port B reach the UNO headers. PB6 and PB7 are the two crystal pins (XTAL1/XTAL2) of the chip, so bits 6 and 7 of PORTB reach no pin you can plug a wire into (writing them achieves nothing useful, and on another board using the same chip with different crystal pins it would be a different story).</li>
<li>Only PC0–PC5 of port C reach the headers (A0–A5); bit 6 of port C is the RESET pin of the chip.</li>
<li>PD0 and PD1 (D0 and D1) are the RX/TX pins of the serial port wired to USB. If you use <code>Serial</code> and also wire an LED to D0/D1, the LED will blink with the data or the program will fail to upload.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — different ports, but bit 5 looks “the same”.</strong> <code>PORTB |= (1 &lt;&lt; 5)</code> turns on pin 13, while <code>PORTD |= (1 &lt;&lt; 5)</code> turns on pin 5 and <code>PORTC |= (1 &lt;&lt; 5)</code> turns on A5. Copying the wrong port letter is a very hard error to spot because the code still compiles and runs; just a different pin changes. How to avoid it: write the Arduino pin number in a comment right next to it, and use meaningful names (<code>#define LED_PIN PB5</code>).</p></div>

<h3>4. DDR, PORT, PIN: three registers, four states, one pin</h3>
<p>For each pin, three bits (one in DDR, one in PORT, one in PIN) control that pin together. Picture: a power socket with a <strong>direction switch</strong> (DDR: “plug a lamp out” or “plug a sensor in”), an <strong>on/off switch</strong> (PORT) and a <strong>viewing window</strong> to the outside (PIN: you see the real voltage on the pin). The rules, per the datasheet (table “Port Pin Configurations”):</p>
<ul>
<li><strong>DDR = 1</strong>: the pin is an output. PORT = 1 drives the pin high (HIGH), PORT = 0 pulls it low (LOW).</li>
<li><strong>DDR = 0</strong>: the pin is an input. PORT = 0 leaves the pin “floating” (tri-state: high impedance, driving nothing). PORT = 1 <strong>switches on the pull-up resistor</strong> inside the chip, which pulls the pin high weakly. ↪ In lesson 4.4 you learned why a pull-up is needed; here is its real switch.</li>
<li>The PUD bit (Pull-up Disable, in the MCUCR register) set to 1 switches off every pull-up in the chip; by default it is 0.</li>
</ul>
<p>Demo 02 rewrites those rules as a C function <code>pin_state(ddr, port, pud, ext)</code> and tries every combination with the three things that can be connected outside to the pin: nothing, ground (a pressed button), or 5 V. It is a model of the rules, not an electrical simulation.</p>
<div class="out">== Bang chan tri mot chan AVR (PUD = 0 tru khi ghi chu) ==
DDR PORT PUD  chan khong noi gi        chan noi GND (nut nhan)  chan noi 5 V            
0   0    0    Z noi: doc ngau nhien    L                        H                       
0   1    0    H (pull-up keo len)      L (nut keo xuong)        H (pull-up keo len)     
0   1    1    Z noi: doc ngau nhien    L                        H                       
1   0    0    L (ngo ra 0)             L (ngo ra 0)             XUNG DOT (ngan mach)    
1   1    0    H (ngo ra 1)             XUNG DOT (ngan mach)     H (ngo ra 1)            

Cach nho: DDR = huong (1 = ra), PORT = muc ra hoac bat pull-up, PIN = muc that doc duoc.</div>
<p>Reading this table carefully means finishing half the I/O chapter. Three observations:</p>
<ol>
<li><strong>Row 1 (DDR = 0, PORT = 0): floating pin.</strong> Nobody drives the pin, so it reads 0 or 1 depending on noise. This is the “button that jumps by itself” bug you may have met in IOT102. Row 2 fixes it with a pull-up.</li>
<li><strong>Row 2 (DDR = 0, PORT = 1): input with a pull-up.</strong> Button released: the pin goes high. Button pressed: the button connects the pin to GND and beats the weak pull-up, reading 0. This is Arduino’s <code>INPUT_PULLUP</code>, and in reality it is just two register bits: <code>DDR bit = 0</code>, <code>PORT bit = 1</code>.</li>
<li><strong>Rows 4 and 5 with “pin to GND / to 5 V”: conflict.</strong> If the pin is an output driving HIGH while the outside connects it to GND (for example you set DDR = 1 by mistake on a pin wired to a button), the chip’s output circuit pushes current into the line to GND, limited only by itself and the outside circuit. The datasheet gives an absolute maximum of 40 mA per pin; beyond that the pin (and possibly the chip) is damaged. There is no single “DDR first” rule; choose the order so the pin only passes through safe states, never a conflicting one. To get HIGH without a brief LOW glitch, write PORT = 1 first (this only turns the pull-up on) and then DDR = 1. If you set DDR = 1 while PORT is still 0, the pin is driven LOW for a moment. To get LOW, write PORT = 0 first, then DDR = 1. That is also why you always add a series resistor when unsure.</li>
</ol>
<p>A numeric example for the pull-up, with an <strong>assumption</strong> of a 20 kΩ pull-up and a 5 V supply (the datasheet gives the real range; this value is only to show the order of magnitude): when you press the button, the current from 5 V through the pull-up to GND is 5 V ÷ 20 kΩ = 0.25 mA, tiny compared with 40 mA. That number is the last line of demo 03’s output below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading PORT instead of PIN.</strong> <code>PORTD</code> only holds what <em>you wrote</em> (for an input with a pull-up it is the “pull-up on” flag and always reads 1). <code>PIND</code> holds the <em>real</em> voltage level on the pin. Demo 03 simulates 8 samples of a button wired to PD2: counting with <code>PORTD</code> never sees the button pressed, counting with <code>PIND</code> sees all 2 presses.</p></div>
<div class="out">== Doc PORTD hay PIND? (PD2 co pull-up, nut noi GND) ==
DDRD = 0x00 (PD2 la ngo vao), PORTD = 0x04 (pull-up bat)
lan  nut      PORTD bit2   PIND bit2   
0    nha      1            1           
1    nha      1            1           
2    nhan     1            0           
3    nhan     1            0           
4    nhan     1            0           
5    nha      1            1           
6    nhan     1            0           
7    nha      1            1           

Dem so lan nhan bang PORTD: 0 (sai, luon doc 1)
Dem so lan nhan bang PIND : 2 (dung)

Vi du (gia dinh Rpu = 20 kOhm, VCC = 5 V): dong qua pull-up khi nhan = 0.250 mA</div>
<p>This bug is dangerous because it reports nothing: the program runs, the button seems “broken” while the wiring is fine. When code does not react to a button, the first thing to check is whether you are reading <code>PIN</code>.</p>

<h3>5. Inside the chip: what a pin is really made of</h3>
<p>You now know enough to understand the inside drawing of <em>one</em> pin. Every I/O pin has a small group of circuits, repeated identically for each pin:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">The PORT bit (a latch)</span><span class="lz-v">A flip-flop (a latch that remembers exactly 1 bit; lesson 0.2) holds the value you wrote to that bit. It remembers until you write again. That is why after <code>PORTB |= ...</code> the pin keeps its level without the program doing anything more.</span></div>
<div class="lz-layer"><span class="lz-k">The DDR bit (the output enable switch)</span><span class="lz-v">Another flip-flop. When it is 1, it connects the output circuit to the pin. When it is 0, the output circuit is disconnected and the pin is only an input.</span></div>
<div class="lz-layer"><span class="lz-k">The output circuit: two MOSFETs</span><span class="lz-v">Like the CMOS NOT gate of lesson 3.5: a p-channel MOSFET connects the pin to VCC and an n-channel MOSFET connects the pin to GND; only one conducts at a time. It pushes the pin up to VCC (HIGH) or pulls it down to GND (LOW) using the chip’s own supply, so the pin can supply a little current to an LED (limits: see the Safety note).</span></div>
<div class="lz-layer"><span class="lz-k">The pull-up, enabled by DDR = 0 and PORT = 1</span><span class="lz-v">A MOSFET in series with a resistor connects the pin to VCC. It switches on only when the output is off (DDR = 0), PORT = 1 and PUD = 0. The resistor is large, so it is “weak”: a button to GND beats it easily.</span></div>
<div class="lz-layer"><span class="lz-k">The read circuit: a synchronizer, then the PIN bit</span><span class="lz-v">The voltage on the pin passes through a synchronizer (two latches in series driven by the clock) and only then becomes the PIN bit. That way an outside signal, which is not in step with the chip clock, cannot make the CPU read it mid-change; the price is that the PIN bit is <em>late by about one clock cycle</em> (the datasheet has a figure and the exact timing).</span></div>
</div>
<p>Two consequences to remember. First, <code>PORT</code> and <code>DDR</code> are memory (flip-flops) while <code>PIN</code> is not: it reflects the real voltage, so reading <code>PIN</code> twice in a row can give two different results. Second, because PIN is one tick late, if you <em>just wrote</em> a pin and read it straight back through PIN, the first read may still show the old value; the datasheet advises inserting a <code>nop</code> instruction (an instruction that does nothing, costing one tick) between the two actions. With ordinary <code>digitalRead</code> you never meet this because many other instructions sit in between.</p>
<div class="callout ok"><p><strong>The same idea on other chips.</strong> Names change but the trio “direction, output level, input level” stays. STM32 of the F4 family uses <code>MODER</code> (pin mode), <code>ODR</code> (output level), <code>IDR</code> (input level) and adds <code>BSRR</code>: write one bit to set or clear exactly that pin without touching the others. The ESP32 uses <code>GPIO_ENABLE_REG</code> (output enable), <code>GPIO_OUT_REG</code> (output level), <code>GPIO_IN_REG</code> (input level) and the pair <code>GPIO_OUT_W1TS_REG</code>/<code>GPIO_OUT_W1TC_REG</code> (write 1 to set/clear). Different names, same idea; section 7 explains why manufacturers add these “set only” and “clear only” registers.</p></div>

<h3>6. Writing it in C: accessing a fixed address</h3>
<p>How can a C program “write to address 0x25”? With a pointer that has a fixed address. The next lines are the whole secret; the first two use a pointer variable, the last two use a macro (macro, <code>#define</code>: a text-replacement rule applied before compiling) to give that cell a name:</p>
<pre><code class="language-c">volatile uint8_t *p = (volatile uint8_t *)0x25;   // p holds the ADDRESS 0x25 (PORTB)
*p = 0x20;                                        // write 0x20 at that address: pin PB5 goes HIGH

#define PORTB (*(volatile uint8_t *)0x25)         // a name for "the byte at address 0x25"
PORTB = 0x20;                                     // identical to the two lines above</code></pre>
<p>In the real AVR library (<code>&lt;avr/io.h&gt;</code>, part of avr-libc), <code>PORTB</code>, <code>DDRB</code>, <code>PINB</code> are defined almost exactly like this, together with bit names such as <code>PB5</code>, <code>DDB5</code>, <code>PINB5</code> (each equal to 5). An Arduino sketch already has these names available. You do not have to write the macros yourself; you just need to know what they are.</p>
<p>To change <em>one</em> bit without damaging the other seven, people use four operations. One line each; lesson 5.3 gives the details.</p>
<pre><code class="language-c">PORTB |= (1 &lt;&lt; 5);    // set bit 5, keep the other bits
PORTB &amp;= ~(1 &lt;&lt; 5);   // clear bit 5
PORTB ^= (1 &lt;&lt; 5);    // flip bit 5
if (PINB &amp; (1 &lt;&lt; 5)) { }   // is bit 5 currently 1?</code></pre>
<p>Read <code>1 &lt;&lt; 5</code> as “the number 1 shifted left by 5 places”, equal to <code>0b00100000</code>, a mask with only bit 5. <code>|=</code> means “OR, then assign”: every bit that is 1 in the mask is turned on, other bits are unchanged. For <code>&amp;= ~mask</code>: <code>~</code> flips every bit of the mask (to <code>0b11011111</code>), then AND keeps the other bits and clears exactly bit 5. <code>^=</code> (XOR) flips exactly the bits in the mask. Every pin command of a “blink” program done with registers is just these four lines:</p>
<pre><code class="language-c">DDRB  |= (1 &lt;&lt; DDB5);    // make PB5 (pin 13) an output
PORTB |= (1 &lt;&lt; PB5);     // pin 13 goes HIGH
PORTB &amp;= ~(1 &lt;&lt; PB5);    // pin 13 goes LOW
PINB = (1 &lt;&lt; PINB5);     // write 1 to PINB5: flips PORTB5 (an ATmega328P feature)</code></pre>
<p>All four lines already ran in demo 01 above. Note that <code>DDB5</code>, <code>PB5</code> and <code>PINB5</code> are all equal to 5: three names for the same bit number 5, each going with the register it belongs to (DDRB, PORTB, PINB), to make code easier to read.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>=</code> instead of <code>|=</code>.</strong> <code>PORTB = (1 &lt;&lt; 5)</code> writes the whole byte: it turns bit 5 on <em>and clears every other bit</em>, including pins you had already turned on. <code>PORTB |= (1 &lt;&lt; 5)</code> only turns bit 5 on. Demo 08 shows it: PB0 is lit, and then PB5 must be turned on as well.</p></div>
<div class="out">== Dang bat PB0 (chan 8). Bay gio bat them PB5 (chan 13) ==
ban dau (PB0 sang)         PORTB = 0x01 = 0b00000001
PORTB = (1 &lt;&lt; 5);          PORTB = 0x20 = 0b00100000
PORTB |= (1 &lt;&lt; 5);         PORTB = 0x21 = 0b00100001
PORTB &amp;= ~(1 &lt;&lt; 5);        PORTB = 0x01 = 0b00000001
PORTB ^= (1 &lt;&lt; 5);         PORTB = 0x21 = 0b00100001</div>
<p>The second line (assignment) turns PB0 off though you never wrote a command to turn it off. This is the most common beginner error when moving from <code>digitalWrite</code> (which touches only one pin at a time) to registers (which touch a whole port at a time).</p>

<h3>7. Read-modify-write interrupted in the middle: a rare but real bug</h3>
<p>The statement <code>PORTB |= 0x01</code> looks like one instruction, but at machine level it can be <strong>three steps</strong> when the compiler has no SBI instruction to use (SBI only reaches I/O addresses 0x00–0x1F and only with a constant single-bit mask):</p>
<pre><code class="language-c">// PORTB |= 0x01, when the compiler cannot use SBI, becomes three steps
r = PORTB;      // 1. load the byte from the register into the CPU
r |= 0x01;      // 2. change bit 0 on the copy
PORTB = r;      // 3. write the whole byte back</code></pre>
<p>These three steps are called <strong>read-modify-write</strong>. If an interrupt happens <em>between</em> step 1 and step 3 (an ISR, Interrupt Service Routine: a small function that runs when an event happens, lesson 7.3) and the ISR also changes PORTB, then step 3 overwrites the ISR’s result with the old copy. Demo 05 tries every position where an interrupt can slip into one <code>PORTB |= 0x01</code>, while the ISR does <code>PORTB |= 0x02</code>. This is a model of three steps and of one step, not a full AVR simulator.</p>
<div class="out">== PORTB |= 0x01 bi ISR (PORTB |= 0x02) xen vao ==
-- 3 buoc (nap, hoac, ghi) --
ISR truoc buoc 1       -&gt; PORTB = 0x03  dung (ca hai bit)
ISR giua buoc 1 va 2   -&gt; PORTB = 0x01  MAT bit 1 (ISR bi ghi de)
ISR giua buoc 2 va 3   -&gt; PORTB = 0x01  MAT bit 1 (ISR bi ghi de)
ISR sau buoc 3         -&gt; PORTB = 0x03  dung (ca hai bit)
-- 1 lenh (SBI) --
ISR truoc lenh         -&gt; PORTB = 0x03  dung (ca hai bit)
ISR sau lenh           -&gt; PORTB = 0x03  dung (ca hai bit)

Vi tri xen ISR lam mat cap nhat: 2/4 voi 3 buoc, 0/2 voi 1 lenh.</div>
<p>Two of the four positions lose the ISR’s update. With a single instruction (SBI, which nothing can slip into) nothing is ever lost. In other words that instruction is <strong>atomic</strong> (cannot be split). The bug is hard to catch because it is rare and depends on the random moment of the interrupt; a lamp that “sometimes does not switch off” is the familiar symptom.</p>
<p>Ways to prevent it, from easy to hard: (1) for low I/O registers (ports B/C/D) use a one-bit operation with a constant mask so the compiler can choose SBI/CBI; (2) briefly disable interrupts around the dangerous part, and the Arduino core does exactly that in <code>digitalWrite</code> (save the interrupt flag, disable interrupts, write, restore); (3) design the hardware so read-modify-write is not needed: STM32 has <code>BSRR</code> and the ESP32 has the <code>W1TS/W1TC</code> pair (section 5), where one write sets or clears exactly the chosen bits. Lesson 7.3 revisits this with shared variables.</p>
<div class="callout danger"><p><strong>A real case from the same family of bugs: Therac-25 (1985–1987).</strong> The Therac-25 radiation therapy machine caused at least six serious radiation overdoses, including patient deaths. The investigation (Nancy Leveson and Clark Turner, “An Investigation of the Therac-25 Accidents”, IEEE Computer, 1993) found several causes, among them a race condition: shared data modified by two streams of work without coordination. This is <em>not</em> an I/O register bug, but it has the same nature as demo 05: two parties edit one place and one update is lost. Lesson: all data shared with an interrupt or another thread needs a deliberate protection mechanism, not hope that “it will probably work”.</p></div>

<h3>8. Writing a whole group of pins at once: when “at the same time” matters</h3>
<p>Back to the idea from section 2: one byte is one action. Demo 07 shows why that matters. Suppose four pins PB0–PB3 feed a circuit that turns a number into a voltage (a DAC, lesson 8.4) and you must change the number from 7 (<code>0111</code>) to 8 (<code>1000</code>). If you write pin by pin with four instructions in a row (like four <code>digitalWrite</code> calls in order from bit 0 to bit 3), the pins pass through wrong in-between states:</p>
<div class="out">== Doi 4 chan tu 7 (0111) sang 8 (1000) ==
-- Tung chan, tu bit 0 len bit 3 (nhu 4 lan digitalWrite) --
   ban dau                0111  = 7
   ghi chan 0 = 0         0110  = 6
   ghi chan 1 = 0         0100  = 4
   ghi chan 2 = 0         0000  = 0
   ghi chan 3 = 1         1000  = 8
-- Mot lan ghi ca byte: PORT = 0x08 --
   ban dau                0111  = 7
   sau 1 lenh ghi         1000  = 8</div>
<p>The states 6, 4, 0 exist only for a moment (a few microseconds with <code>digitalWrite</code>), but the circuit behind sees the voltage “drop to 0 then jump to 8”. With a stepper motor or a 7-segment decoder, a briefly wrong state is a wrong step or a flicker. A single <code>PORTB = 0x08</code> (if only the 4 low pins are used and the others are unused) takes the group straight from 7 to 8: the bits change on the same instruction beat.</p>
<div class="callout ok"><p><strong>A mask lets you write a whole group without touching other pins.</strong> The formula: <code>PORTB = (PORTB &amp; ~MASK) | (value &amp; MASK)</code>, which clears the bits of the group, then puts the new value only inside the group. Bits outside the mask are unchanged. Sketch 3 below uses the simple form <code>(PORTB &amp; 0xC0) | (1 &lt;&lt; k)</code>: keep the two high bits, change the six low bits.</p></div>
<p>A simpler application is the chaser light (“Knight Rider”). One single byte describes all six lamps, so the effect is just a sequence of numbers; part two of demo 07 prints that sequence:</p>
<div class="out">== Den chay 6 LED tren PB0..PB5 bang PORTB = 1 &lt;&lt; i ==
   PORTB = 0x01  PB5..PB0 = .....#
   PORTB = 0x02  PB5..PB0 = ....#.
   PORTB = 0x04  PB5..PB0 = ...#..
   PORTB = 0x08  PB5..PB0 = ..#...
   PORTB = 0x10  PB5..PB0 = .#....
   PORTB = 0x20  PB5..PB0 = #.....
   PORTB = 0x10  PB5..PB0 = .#....
   PORTB = 0x08  PB5..PB0 = ..#...
   PORTB = 0x04  PB5..PB0 = ...#..
   PORTB = 0x02  PB5..PB0 = ....#.</div>
<p>Compared with the loop in IOT102 4.2, register code is shorter and changes state consistently; the price is that the code is harder to read without comments (lesson 6.2 discusses this trade-off).</p>

<h3>9. Reading a register table in the datasheet</h3>
<p>Everything above comes from one place: the datasheet. ↪ Lesson 2.5 taught you to read a datasheet in general; this is the part about reading the <em>register table</em>. In the ATmega328P datasheet every register has a small block of four rows: <strong>Bit</strong> (bit numbers 7…0), <strong>bit name</strong> (<code>DDB7</code>…<code>DDB0</code>), <strong>Read/Write</strong> (R/W: readable and writable; R: read-only; W: write-only), <strong>Initial Value</strong> (the value after reset, usually 0). Together with the Register Summary table listing every register’s address, you get five steps to look something up:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find the register name</span><span class="lz-d">From the function (“enable a pull-up”, “turn on the UART transmitter”) find the chapter about it, for example I/O-Ports or USART0.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look up the address</span><span class="lz-d">The Register Summary gives the address. A number with parentheses and one without are two kinds of address (I/O and data): read the note on the table to know which is which.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read each bit’s name and meaning</span><span class="lz-d">Every bit has a description: what happens when you write 1, what happens when you write 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check R/W and the initial value</span><span class="lz-d">Writing a read-only bit is pointless; the initial value tells you whether you must write anything or can leave the default.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write the code with bit names</span><span class="lz-d">Compose <code>(1 &lt;&lt; RXEN0) | (1 &lt;&lt; TXEN0)</code> instead of typing <code>0x18</code>; whoever reads it later (including you next week) understands at once.</span></div>
</div>
<p>Try it with two registers. Demo 06 turns the datasheet table into a C data table (an array of structs with bit name, R/W and meaning) and decodes values. First is <code>DDRB</code> with the value 0x21, meaning PB5 and PB0 are outputs:</p>
<div class="out">== Giai ma thanh ghi theo bang trong datasheet ATmega328P ==
-- DDRB  dia chi du lieu 0x24 (dia chi I/O 0x04)  gia tri = 0x21
   bit ten     R/W  gia tri  y nghia
   7   DDB7    R/W  0       PB7: 1 = ngo ra, 0 = ngo vao
   6   DDB6    R/W  0       PB6: 1 = ngo ra, 0 = ngo vao
   5   DDB5    R/W  1       PB5 (chan 13): 1 = ngo ra
   4   DDB4    R/W  0       PB4 (chan 12): 1 = ngo ra
   3   DDB3    R/W  0       PB3 (chan 11): 1 = ngo ra
   2   DDB2    R/W  0       PB2 (chan 10): 1 = ngo ra
   1   DDB1    R/W  0       PB1 (chan 9): 1 = ngo ra
   0   DDB0    R/W  1       PB0 (chan 8): 1 = ngo ra</div>
<p>The second register is <code>UCSR0B</code> (USART Control and Status Register 0 B: the control register of the serial port), at data address 0xC1, <em>beyond</em> the 0x5F region, so only memory read/write instructions work, as in the table of section 2. The value 0x98 is what the Arduino core’s <code>Serial.begin()</code> usually leaves behind: receive interrupt on (RXCIE0), receiver on (RXEN0), transmitter on (TXEN0). The part below also calculates UBRR0, the baud-rate divider register, which lesson 5.1 already calculated once:</p>
<div class="out">-- UCSR0B  dia chi du lieu 0xC1 (ngoai 0x5F: chi LD/ST)  gia tri = 0x98
   bit ten     R/W  gia tri  y nghia
   7   RXCIE0  R/W  1       bat ngat khi nhan xong mot byte
   6   TXCIE0  R/W  0       bat ngat khi gui xong khung
   5   UDRIE0  R/W  0       bat ngat khi bo dem gui trong
   4   RXEN0   R/W  1       bat bo nhan (chan RX)
   3   TXEN0   R/W  1       bat bo gui (chan TX)
   2   UCSZ02  R/W  0       bit cao cua do dai ky tu (cung UCSZ01:0 o UCSR0C)
   1   RXB80   R    0       bit du lieu thu 9 khi nhan (chi doc)
   0   TXB80   R/W  0       bit du lieu thu 9 khi gui

(1 &lt;&lt; DDB5) | (1 &lt;&lt; DDB0) = 0x21; (1 &lt;&lt; RXEN0) | (1 &lt;&lt; TXEN0) = 0x18

UBRR0 cho 9600 baud, F_CPU = 16 MHz (cong thuc datasheet, lay phan nguyen):
  U2X0 = 0: UBRR0 = F_CPU / (16 * baud) - 1 = 103
  U2X0 = 1: UBRR0 = F_CPU / ( 8 * baud) - 1 = 207</div>
<p>Two formulas, two values: the Arduino core may choose either (double-speed mode U2X0 on gives 207), and both give 9600 baud. That is why sketch 4 below prints both U2X0 and UBRR0; if you see 207 then U2X0 = 1, if 103 then U2X0 = 0, and <em>both are correct</em>. When a strange number comes out of a register, the job is to check it against the datasheet, not to guess.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying addresses and bit names from one chip to another.</strong> For example the ATmega328P (UNO) and the ATmega2560 (Mega) are in the same AVR family, but some registers sit at different addresses and on different ports (pin 13 of the Mega is not PB5). “Direct register” code written for the UNO does not automatically work on the Mega, and cannot be used at all on an ESP32 or STM32. How to avoid it: always take names and addresses from the datasheet of the exact chip, and isolate register code in a small layer (HAL, lesson 6.5) so changing chip means changing one place.</p></div>

<h3>10. Firmware code: four sketches to see registers at work</h3>
<p>The four sketches below run on an Arduino UNO (or on Wokwi, section 🔌). They have no “already ran” output here, because they need a board or a simulator; the logic matches the C demos above. Sketch 1 blinks pin 13 with registers and prints the register contents on Serial:</p>
<pre><code class="language-cpp">// Sketch 1: blink pin 13 with registers, print DDRB/PORTB on Serial
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);            // pin 13 (PB5) is an output
  Serial.begin(9600);
  Serial.print("DDRB  = 0b");
  Serial.println(DDRB, BIN);      // print in binary
}

void loop() {
  PORTB ^= (1 &lt;&lt; PB5);            // flip PB5
  Serial.print("PORTB = 0b");
  Serial.println(PORTB, BIN);
  delay(500);
}</code></pre>
<p>(This code runs on Wokwi or a real board, see 🔌; the logic matches demo 01 above.) Sketch 2 reads a button on D2 with a pull-up through registers and compares PORT with PIN right on Serial, which is the goal of demo 03:</p>
<pre><code class="language-cpp">// Sketch 2: button on D2 (PD2) with pull-up, LED on D8 (PB0)
void setup() {
  DDRB |= (1 &lt;&lt; DDB0);            // D8 output (LED)
  DDRD &amp;= ~(1 &lt;&lt; DDD2);           // D2 input (button)
  PORTD |= (1 &lt;&lt; PORTD2);         // DDR = 0, PORT = 1: pull-up on
  Serial.begin(9600);
}

void loop() {
  uint8_t pin  = (PIND  &gt;&gt; PIND2)  &amp; 1;   // the REAL level of the pin
  uint8_t flag = (PORTD &gt;&gt; PORTD2) &amp; 1;   // just the pull-up flag we wrote
  if (pin == 0) PORTB |= (1 &lt;&lt; PB0);      // pressed (0): LED on
  else          PORTB &amp;= ~(1 &lt;&lt; PB0);
  Serial.print("PIND2 = ");  Serial.print(pin);
  Serial.print("  PORTD2 = "); Serial.println(flag);
  delay(300);
}</code></pre>
<p>(This code runs on Wokwi or a real board, see 🔌; the logic matches demos 02 and 03.) Sketch 3 is a six-LED chaser that writes the whole group once per step:</p>
<pre><code class="language-cpp">// Sketch 3: 6-LED chaser on PB0..PB5, one write per step for the whole group
const uint8_t seq[] = {0, 1, 2, 3, 4, 5, 4, 3, 2, 1};

void setup() {
  DDRB |= 0x3F;                   // PB0..PB5 are outputs (0x3F = 0b00111111)
}

void loop() {
  for (uint8_t k = 0; k &lt; sizeof seq; k++) {
    PORTB = (PORTB &amp; 0xC0) | (1 &lt;&lt; seq[k]);   // change only the low 6 bits, keep the top 2
    delay(120);
  }
}</code></pre>
<p>(This code runs on Wokwi or a real board, see 🔌; the logic matches part two of demo 07.) Sketch 4 reads back the UART registers written by <code>Serial.begin</code>, so you can compare with demo 06:</p>
<pre><code class="language-cpp">// Sketch 4: "read" the UART registers that Serial.begin just wrote
void setup() {
  Serial.begin(9600);
  uint8_t b = UCSR0B;             // read before printing, because printing also changes UCSR0B
  uint8_t a = UCSR0A;
  uint16_t ubrr = UBRR0;
  Serial.print("UCSR0B = 0b"); Serial.println(b, BIN);
  Serial.print("U2X0   = ");   Serial.println((a &gt;&gt; U2X0) &amp; 1);
  Serial.print("UBRR0  = ");   Serial.println(ubrr);
}

void loop() {}</code></pre>
<p>(This code runs on Wokwi or a real board, see 🔌; the logic matches demo 06.)</p>
<div class="callout warn"><p><strong>The “bad guy” angle: addresses are also an attack surface.</strong> Because peripherals live in the same address space, a memory bug in firmware (for example a bad pointer or a buffer overflow) can write by mistake to a peripheral’s address and make a pin change level, that is, a physical device run, with nobody pressing anything. In networked firmware, a software flaw can become a physical effect; the 2015 Jeep Cherokee case (Charlie Miller and Chris Valasek controlled the car remotely through the Uconnect infotainment system, and Fiat Chrysler recalled about 1.4 million vehicles) shows that the path from a software flaw to controlling a physical device can be a short chain. Defences at a high level: validate the size of data coming from outside, bound pointers, use a memory protection unit (MPU) on chips that have one, and lock the firmware against being read out (the chip maker’s memory lock feature). Chapter 14 of this course (IoT security and reliability) goes deeper.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>No login needed: Wokwi runs a new project right in the browser (saving or sharing needs an account). All sketches below use an Arduino UNO.</p>
<p><strong>(a) Wokwi — blink with registers (sketch 1).</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. The LED built into the board is wired to pin 13, so no outside wire is needed yet.</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Arduino Uno</td><td>(built-in “L” LED)</td><td>⇒ nothing extra; open Wokwi’s Serial Monitor</td></tr>
</tbody>
</table>
<p>Paste sketch 1 and press Start. <strong>You will see</strong> the LED blink every half second; the Serial Monitor prints <code>DDRB  = 0b100000</code> once (only bit 5, printed without leading zeros), then <code>PORTB = 0b100000</code> and <code>PORTB = 0b0</code> alternating. Try changing the line <code>PORTB ^= (1 &lt;&lt; PB5);</code> to <code>PINB = (1 &lt;&lt; PINB5);</code>. On a real ATmega328P both ways flip the pin; if the simulator behaves differently, that is a limit of the simulation, so note it and compare with the datasheet.</p>
<p><strong>(b) Wokwi — button, pull-up and LED (sketch 2).</strong> In the same project, add a pushbutton and an LED.</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Pushbutton</td><td>one leg</td><td>⇒ UNO pin D2</td></tr>
<tr><td>Pushbutton</td><td>other leg</td><td>⇒ GND</td></tr>
<tr><td>LED</td><td>anode (A)</td><td>⇒ one end of a 220 Ω resistor</td></tr>
<tr><td>220 Ω resistor</td><td>other end</td><td>⇒ pin D8</td></tr>
<tr><td>LED</td><td>cathode (C)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Paste sketch 2 and press Start. <strong>You will see</strong> that with the button released the LED is off and Serial prints <code>PIND2 = 1  PORTD2 = 1</code>. While you hold the button the LED lights and the line changes to <code>PIND2 = 0  PORTD2 = 1</code>. The PORTD2 column never changes while the PIND2 column does, exactly as in demo 03. Try deleting the line <code>PORTD |= (1 &lt;&lt; PORTD2);</code> and run again: pin D2 becomes a floating pin; in the simulator it may read a fixed meaningless value, while in real life it would jump with noise.</p>
<p><strong>(c) Wokwi — six-LED chaser (sketch 3).</strong> Plug six LEDs (each with a 220 Ω series resistor, cathode to GND) into D8–D13:</p>
<table>
<thead><tr><th>LED</th><th>⇒ through 220 Ω to UNO pin</th><th>PORTB bit</th></tr></thead>
<tbody>
<tr><td>LED 1</td><td>⇒ D8</td><td>PB0</td></tr>
<tr><td>LED 2</td><td>⇒ D9</td><td>PB1</td></tr>
<tr><td>LED 3</td><td>⇒ D10</td><td>PB2</td></tr>
<tr><td>LED 4</td><td>⇒ D11</td><td>PB3</td></tr>
<tr><td>LED 5</td><td>⇒ D12</td><td>PB4</td></tr>
<tr><td>LED 6</td><td>⇒ D13</td><td>PB5</td></tr>
</tbody>
</table>
<p>Paste sketch 3 and press Start. <strong>You will see</strong> one lit lamp run from LED 1 to LED 6 and back, about 120 ms per step, like the sequence in the output of demo 07 part two. With 220 Ω resistors, the current per LED in the assumed example of demo 09 (see the “Run it step by step” section) is 13.6 mA per LED, below the 40 mA per-pin limit; with all 6 LEDs lit at once the total would be 82 mA, below the 150 mA group limit. The sketch lights only one LED at a time, so the real current is 13.6 mA.</p>
<p><strong>(d) Wokwi — asking the chip about its UART (sketch 4).</strong> Only the board is needed; open the Serial Monitor. <strong>You will see</strong> three lines: <code>UCSR0B = 0b10011000</code>, <code>U2X0   = 0</code> or <code>1</code>, and <code>UBRR0  = 103</code> or <code>207</code>. Both pairs (U2X0 = 0, UBRR0 = 103) and (U2X0 = 1, UBRR0 = 207) are correct; whichever pair you see, check it against the two formulas in demo 06. The value <code>0b10011000</code> is the 0x98 of section 9.</p>
<p><strong>(e) Falstad — how a pull-up works.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> and draw: a 5 V source, a resistor (set 20 kΩ as an example for the pull-up), the middle point connected to a switch and then to GND. Hover over the middle point to see its voltage. <strong>You will see</strong> that with the switch open the middle point sits at 5 V (the pin reads 1); with the switch closed the middle point is 0 V and the current is 5 V ÷ 20 kΩ = 0.25 mA (matching the last line of demo 03’s output). That is a model of the pull-up inside the chip.</p>
<p><strong>(f) Tinkercad Circuits (if you follow the school lab).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> runs IOT102-style sketches; sketches 1 and 3 work if the simulator supports AVR register access (it simulates the chip, but its support for names like <code>DDRB</code> may differ from Wokwi). If you get compile errors, use Wokwi.</p>
<div class="callout warn"><p><strong>Limits of simulation.</strong> Wokwi simulates register logic correctly, but it does not simulate electrical noise, truly floating pins, excess current (it will not damage your pin when you set DDR wrongly) or the synchronizer delay of PIN. The “conflict” of demo 02 and the “trap” of section 7 are things a simulator struggles to show you; trust the datasheet and the calculation demos.</p></div>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>). From the project root, compile and run demo 01:</p>
<pre><code class="language-bash"># Mac/Linux, from the project root
cc -std=c11 -Wall -O2 -o chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c
./chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia

# Windows (MinGW gcc)
gcc -std=c11 -Wall -O2 -o chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.exe chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c
chay&#92;emb-5-2-thanh-ghi&#92;01-thanh-ghi-gia.exe</code></pre>
<p>Do the same with <code>02-ddr-port-pin</code>, <code>03-port-hay-pin</code>, <code>04-ban-do-chan</code>, <code>05-doc-sua-ghi</code>, <code>06-doc-thanh-ghi</code>, <code>07-ghi-ca-nhom</code>, <code>08-gan-de</code> (change the file name). Demo 09 (<code>09-dong-chan</code>) computes LED current with the assumptions VCC = 5 V and LED forward voltage 2.0 V; this is an <strong>example with assumptions</strong>, not the specification of your LED. Its output:</p>
<div class="out">== Dong qua 1 LED (gia dinh VCC = 5.0 V, Vf = 2.0 V) ==
R (ohm)    I (mA)       6 LED sang cung luc (mA)
150        20.0         120.0         
220        13.6         81.8          
330        9.1          54.5          
470        6.4          38.3          
1000       3.0          18.0          

Gioi han datasheet ATmega328P (muc toi da, khong phai muc nen dung): 40 mA moi chan;
moi nhom chan: tong dong CAP IOH &lt;= 150 mA (LED noi anode vao chan, nhu sketch 3); tong dong HUT IOL &lt;= 100 mA (LED noi tu VCC qua R vao chan).
Vi du R = 150 ohm: moi chan 20.0 mA, 6 chan 120.0 mA =&gt; chua vuot 150 mA IOH (chan cap dong), nhung se vuot 100 mA IOL neu LED noi kieu hut dong; o 20 mA VOH da tut duoi 5 V</div>
<p>The result must match character for character because there are no random numbers. With 220 Ω each LED takes about 13.6 mA, well below the 40 mA per-pin maximum, so it is comfortable. (Note: 20 mA is the test condition of VOL/VOH in the datasheet, not a safety threshold; at 20 mA, VOH already sags below 5 V.) With 150 Ω and six LEDs lit at once the total is 120 mA. In this lesson’s wiring (LED anode on the pin, sketch 3) the pins <strong>source</strong> current, so compare with IOH ≤ 150 mA per group: 120 mA does not exceed it. The 100 mA limit (IOL) applies only when the LED goes from VCC through a resistor into the pin, so the pin <strong>sinks</strong> current; then 120 mA would exceed it. So when many LEDs are lit together you must count the total, not just each pin (lesson 7.1 teaches this properly). Try “what if…”: in <code>01-thanh-ghi-gia.c</code> add the statement <code>DDRB &amp;= ~(1 &lt;&lt; DDB5);</code> followed by <code>step("...")</code> to watch pin 13 go back to “floating” (PORTB is 0 at that point); in <code>07-ghi-ca-nhom.c</code> change the write order to bit 3 first and then down to bit 0 and see how the in-between states change (going from 7 to 8 will pass through 15, 11, 9).</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Read the reference manual before writing code.</strong> Firmware engineers do not guess: they open the datasheet or reference manual (the manufacturer’s longer technical manual) at the chapter of the peripheral they need, read the register table, then write code. At ST it is called the <em>reference manual</em>, at Espressif the <em>Technical Reference Manual</em>. The first thing in a code comment is “which register, which page”.</li>
<li><strong>Use the header files from the vendor; do not type addresses yourself.</strong> Chip makers provide files defining register and bit names (for example <code>avr/io.h</code> for AVR, CMSIS device files for ARM Cortex-M; many IDEs also read SVD description files to show named registers while debugging). Typing <code>*(volatile uint8_t *)0x25</code> inline is a code smell: one wrong digit and it breaks.</li>
<li><strong>MISRA C rules.</strong> The MISRA C standard (a rule set for writing C in safety systems, widely used in automotive) restricts turning integers into pointers; since register access has to do exactly that, teams gather it in <em>one</em> header file and mark it as a deliberate exception instead of scattering it through the code.</li>
<li><strong>Name the bits; no magic numbers.</strong> Code review (a colleague reads the code before it is merged) will block <code>PORTB |= 0x20;</code> with no comment. It accepts <code>PORTB |= (1 &lt;&lt; LED_BIT);</code> with a comment naming the pin and the net in the schematic.</li>
<li><strong>Verify with instruments.</strong> At first power-on (bring-up), people measure the pin with a multimeter or an oscilloscope/logic analyzer (lesson 10.4) to be sure the pin changes level exactly as the register says, and use a debugger to look at the register values directly.</li>
<li><strong>At learner level:</strong> write a “pin card” for your group project: every pin used lists the Arduino pin, the AVR port, the register/bit, the direction (in/out), and which LED/button is wired to it; share it with the whole group.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>“What is memory-mapped I/O? How is it different from port-mapped I/O?”</strong> — Peripherals get addresses in the same address space as memory, so the CPU uses memory read/write instructions to talk to them. Port-mapped uses a separate address space and special instructions (like IN/OUT on x86). AVR has both ways to reach: LD/ST at the data address, IN/OUT at the I/O address. Add: Cortex-M is purely memory-mapped.</li>
<li><strong>“Why must a register be declared <code>volatile</code>?”</strong> — Because its value can change by hardware outside the program, and every write has a real effect. Without <code>volatile</code> the compiler may merge or drop reads/writes, or keep the value in a CPU register instead of reading it again. More in lesson 6.1.</li>
<li><strong>“Read a button on AVR with registers, step by step?”</strong> — Set the DDR bit = 0 (input), PORT = 1 (pull-up on), then read the matching bit of <em>PIN</em> (not PORT); pressing the button pulls the pin to 0. With real names: <code>DDRD &amp;= ~(1&lt;&lt;DDD2); PORTD |= (1&lt;&lt;PORTD2); if (!(PIND &amp; (1&lt;&lt;PIND2)))…</code>.</li>
<li><strong>“Is <code>PORTB |= x</code> safe when interrupts are used?”</strong> — Not always. If it compiles to a single SBI instruction it is atomic; if it becomes three read-modify-write steps and an ISR also changes PORTB, an update can be lost. Fixes: disable interrupts around that part, let only one side (ISR or main) change a given port, or use separate set/clear registers (BSRR on STM32).</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">Lesson 5.1</a> gives the chip map and the bus; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a> teaches binary, hex and the bit operations used here properly; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">lesson 5.4</a> explains how C code becomes machine code that writes to these addresses.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">Lesson 6.1</a> on <code>volatile</code> and fixed-width types; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">lesson 6.2</a> measures register writes against <code>digitalWrite</code> and shows how to write a thin wrapper.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">Lesson 7.1</a> on current limits of pins and pin groups; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a> on interrupts, critical sections and data races like the one in section 7.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">Lesson 2.5</a> (reading datasheets), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> (CMOS gates inside the output circuit), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a> (pull-ups, logic levels).</li>
<li>Further reading: <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization and Architecture</a> (addresses, buses, instruction sets), <a href="/courses/programming-fundamentals">PRF192 Programming Fundamentals in C</a> (pointers, bit operators), <a href="/courses/debug-co-phuong-phap">Methodical debugging</a> (how to find bugs that “only happen sometimes”).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-thanh-ghi-gia.c</code> as in “Run it step by step”. In <code>main</code>, add the statement <code>DDRB |= (1 &lt;&lt; 0);</code> after the line <code>DDRB |= (1 &lt;&lt; DDB5);</code> (with <code>step("DDRB |= (1 &lt;&lt; 0);")</code>), run again and read the DDRB column.</li>
<li>Run <code>04-ban-do-chan.c</code>; find pin A3 and pin D6 in the output, write down the port, the mask and the PORTx address; then write the exact C line equivalent to <code>digitalWrite</code> for those two pins.</li>
<li>Run <code>05-doc-sua-ghi.c</code>. In the function <code>run</code>, find the three branches <code>k == 0</code>, <code>k == 1</code>, <code>else</code> that match the three steps load, or, store; then explain in words (write it as one comment line) why an ISR that runs <em>after step 1</em> loses bit 1.</li>
<li>On Wokwi, build sketch 2 (section 🔌 b), run it, and capture the two Serial lines with the button released and with the button pressed.</li>
<li>On Wokwi, paste sketch 4 and compare the result with the output of demo 06 (section 9).</li>
</ol>
<p><strong>Done when:</strong> (1) the output of step 1 shows DDRB = <code>00100001</code> after the new statement; (2) you wrote <code>PORTC |= 0x08</code> for A3 and <code>PORTD |= 0x40</code> for D6, and you know those two lines are right thanks to the “mask” column of demo 04; (3) the output of step 3 has the last line <code>2/4 voi 3 buoc, 0/2 voi 1 lenh</code> and your explanation says clearly: step 3 writes back the copy <code>reg</code> loaded <em>before</em> the ISR ran, so it overwrites the ISR’s bit; (4) Serial in step 4 shows <code>PIND2 = 1</code> when released and <code>PIND2 = 0</code> when pressed; (5) step 5 prints a UBRR0 matching one of the two formulas in demo 06.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Register</span><span class="v">A small memory cell, usually 8 bits, each bit with its own meaning; an I/O register controls or reports the state of a peripheral.</span></div>
<div class="kv"><span class="k">Memory-mapped I/O</span><span class="v">A peripheral has an address in the same address space as memory, so reading/writing that address controls the peripheral.</span></div>
<div class="kv"><span class="k">DDR (Data Direction Register)</span><span class="v">Each bit makes a pin an output (1) or an input (0).</span></div>
<div class="kv"><span class="k">PORT (Port Data Register)</span><span class="v">Output: the level to drive. Input: pull-up on (1) or off (0).</span></div>
<div class="kv"><span class="k">PIN (Port Input Pins)</span><span class="v">Reads the real voltage level on the pin; writing 1 flips the matching PORT bit (ATmega328P).</span></div>
<div class="kv"><span class="k">Mask</span><span class="v">A number with a 1 exactly at the bit positions you want to touch, for example <code>1 &lt;&lt; 5</code> = 0x20.</span></div>
<div class="kv"><span class="k">Read-modify-write</span><span class="v">Read a register, change one bit on the copy, write it back; an update can be lost if an interrupt slips in between.</span></div>
<div class="kv"><span class="k">Atomic</span><span class="v">An operation that cannot be split or interrupted in the middle; for example the SBI instruction.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An I/O register is an 8-bit memory cell with a fixed address; each bit is a switch wired to a pin or to a function of a peripheral.</li>
<li>Memory-mapped I/O: writing to one address controls a whole group of pins of one port at once; <code>digitalWrite(13, HIGH)</code> really is <code>*(volatile uint8_t *)0x25 |= 0x20</code> on the ATmega328P.</li>
<li>Each AVR port has three consecutive registers PINx, DDRx, PORTx: DDR picks the direction, PORT sets the output level or enables the pull-up, PIN reads the real level (and writing 1 flips PORT).</li>
<li>Reading PORT when you want the pin level is the classic bug; always read PIN. Choose the write order of DDR and PORT so the pin only passes through safe states (pull-up or the correct output level), never a conflict.</li>
<li>Use <code>|=</code>, <code>&amp;= ~</code>, <code>^=</code> to change one bit; using <code>=</code> clears the other bits. Read-modify-write can lose an update when interrupted, so use SBI/CBI, disable interrupts, or separate set/clear registers.</li>
<li>The datasheet is the map: find the register name, address, bit names, R/W and initial value; write code with bit names, and isolate register code because it depends on each chip.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip/Atmel 7810)</span><span class="lc-sub">The source of this lesson: the I/O-Ports chapter (DDRx/PORTx/PINx, the Port Pin Configurations table), USART0, the register summary. Open it and look up PORTB yourself.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Pinout and schematic, to match the Arduino pins with the AVR ports.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs</span><span class="lc-sub">How to build a diagram, add a button and an LED, and open the Serial Monitor for the four sketches of this lesson.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up resistors</span><span class="lc-sub">Explains pull-ups with pictures, next to the truth table in section 4.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build a pull-up and a switch right in the browser and watch the pin voltage.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — GPIO (Espressif)</span><span class="lc-sub">Compare how the ESP32 controls its pins with DDR/PORT/PIN on the AVR.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Thanh ghi và vào/ra ánh xạ bộ nhớ</span>
<h2>Điều khiển một chân của chip chỉ là ghi một con số vào một địa chỉ: mỗi cổng I/O là ba ô nhớ DDR, PORT, PIN, mỗi bit trong ô là một chân, và datasheet là bản đồ nói ô nào, bit nào làm gì</h2>
<p class="lead">Ở IOT102 bạn đã gọi <code>pinMode(13, OUTPUT)</code> và <code>digitalWrite(13, HIGH)</code> mà đèn sáng. Bài này mở nắp hai hàm đó: chúng thực chất ghi những con số vào vài <em>địa chỉ cố định</em> trong chip. Bạn sẽ học cách ánh xạ (map) chân vào địa chỉ, ba thanh ghi DDR/PORT/PIN của AVR, vì sao ghi sai một ký tự làm tắt cả các chân khác, và đọc bảng thanh ghi trong datasheet để tự tìm ra ô cần ghi. Có chín chương trình C chạy thật trên máy tính và bốn sketch chạy trên Wokwi, không cần phần cứng.</p>

<h3>0. Vì sao cần: bảng công tắc trên tường</h3>
<p><strong>Liên tưởng đời thường.</strong> Trên tường phòng bạn có một <em>bảng công tắc</em> với tám cái gạt. Mỗi cái gạt nối với một bóng đèn hoặc quạt. Bạn không chạm vào bóng đèn, bạn chỉ gạt công tắc, và bóng đèn tương ứng đổi trạng thái. Trong vi điều khiển, <strong>thanh ghi</strong> (register) chính là bảng công tắc đó: một ô nhớ 8 bit, mỗi bit là một công tắc, mỗi công tắc nối với một chân hoặc một khối phần cứng. Chương trình của bạn chỉ làm một việc: <em>ghi một con số vào đúng ô</em>, phần cứng lo phần còn lại.</p>
<p>Ảnh trên là một bảng tám công tắc gạt trên tường, mỗi cái nối dây tới một bóng đèn nhỏ. Nếu chưa có ảnh, chỉ cần hình dung: tám công tắc nằm thẳng hàng, gạt lên là đèn của nó sáng, gạt xuống là tắt, và bạn có thể gạt từng cái hoặc gạt cả hàng một lần. Thanh ghi 8 bit hoạt động đúng như vậy.</p>
<p>Với bạn đang học Node.js, có một cách nghĩ khác: <strong>địa chỉ giống URL, con số ghi vào giống phần body của request</strong>. <code>POST /den</code> với body <code>{"bat": true}</code> làm đèn sáng; ở chip, “ghi 0x20 vào địa chỉ 0x25” làm chân 13 lên 5 V (sau khi DDRB bit 5 = 1, xem mục 4; nếu chưa thì chân chỉ bật pull-up yếu, không phải ngõ ra 5 V thật). Khác ở chỗ chip không có mạng và không có JSON: chỉ có địa chỉ và vài bit.</p>
<p>Bạn gặp chuyện này ở những chỗ rất quen:</p>
<ul>
<li><strong>Lab IOT102 ở trường.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 4.1</a> (đọc/ghi chân số) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">2.1</a> (chân và cấu trúc sketch). Ở đó <code>digitalWrite</code> là một hàm hộp đen; ở đây bạn nhìn bên trong hộp.</li>
<li><strong>Đồ án nhóm có 8 LED.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a> dùng vòng lặp gọi <code>digitalWrite</code> tám lần. Bạn sẽ thấy vì sao với một số mạch (ví dụ mạch đổi số thành điện áp) tám lần ghi liên tiếp tạo ra những trạng thái <em>sai thoáng qua</em>, còn một lần ghi cả byte thì không (mục 8).</li>
<li><strong>Mượn KIT ở thư viện, đi làm OJT.</strong> Khi nhận một chip lạ, thứ đầu tiên người ta đưa bạn là datasheet (tài liệu đặc tả của hãng chip) và một câu hỏi “bật chân này lên thế nào”. Câu trả lời luôn nằm trong <em>bảng thanh ghi</em> (mục 9).</li>
<li><strong>Chuyển từ Node.js sang chip.</strong> Trong Node.js, driver và hệ điều hành che mọi chi tiết. Ở vi điều khiển thường không có hệ điều hành che: bạn tự ghi vào thanh ghi, nên hiểu thanh ghi là hiểu chip.</li>
</ul>
<p>Thứ tự bài: (1) thanh ghi là gì, (2) ánh xạ bộ nhớ, (3) cổng và bản đồ chân, (4) DDR/PORT/PIN làm gì, (5) bên trong chip một chân trông thế nào, (6) viết bằng C, (7) lỗi đọc–sửa–ghi, (8) ghi cả nhóm chân một lần, (9) đọc bảng thanh ghi trong datasheet, (10) mã firmware, rồi mô phỏng, cách làm ở công ty và phỏng vấn. Bài trước (5.1) vẽ bản đồ chip; bài này đi vào ô nhớ <em>I/O</em> của bản đồ đó. Phép toán bit (<code>|</code>, <code>&amp;</code>, <code>~</code>, <code>&lt;&lt;</code>) được dạy kỹ ở bài 5.3; ở đây mỗi phép được giải thích 2–3 dòng đủ để dùng.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thực hành của bài chạy trên máy tính và trình duyệt. Nếu bạn có kit thật: (1) chân ATmega328P chỉ chịu điện áp trong khoảng −0,5 V đến VCC + 0,5 V (datasheet, mục Absolute Maximum Ratings), nên không đưa điện áp cao hơn nguồn vào chân; (2) mỗi chân chịu tối đa 40 mA (mức tuyệt đối, không phải mức nên dùng), vì vậy LED luôn có điện trở hạn dòng và không nối thẳng động cơ hay relay vào chân (bài 7.1 và 9.4 dạy cách đúng); (3) điện lưới 220 V không tự đụng khi chưa có người hướng dẫn, chỉ mô phỏng hoặc dùng module relay cách ly; (4) tĩnh điện có thể làm hỏng chân chip, chạm vào vật kim loại nối đất trước khi cầm board.</p></div>

<h3>1. Thanh ghi là gì: một ô nhớ mà mỗi bit là một công tắc</h3>
<p>Chữ “thanh ghi” bị dùng cho hai thứ khác nhau, dễ nhầm. Hãy tách chúng ra:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Thanh ghi chung (general-purpose register, R0–R31)</span><span class="v">32 ô 8 bit nằm trong lõi CPU, nơi CPU giữ số đang tính. Bài 5.1 đã nói. Bạn gần như không bao giờ gọi tên chúng trong C.</span></div>
<div class="kv"><span class="k">Thanh ghi I/O (I/O register)</span><span class="v">Ô nhớ nằm trong một ngoại vi (cổng I/O, timer, UART…). Ghi vào đó là ra lệnh cho ngoại vi; đọc ở đó là hỏi trạng thái. Đây là chủ đề của bài này.</span></div>
</div>
<p>Một thanh ghi I/O của AVR rộng <strong>8 bit</strong>. Bit (binary digit, chữ số nhị phân) chỉ có giá trị 0 hoặc 1. Bit 0 là bit bên phải nhất, bit 7 là bit bên trái nhất. Viết theo nhị phân, <code>0b00100000</code> nghĩa là chỉ bit 5 bằng 1; viết thập lục phân (hex, cơ số 16), cùng số đó là <code>0x20</code>. Vì sao tiện: mỗi chữ số hex bằng đúng 4 bit, nên <code>0x20</code> đọc ra ngay là <code>0010 0000</code>. Bài 5.3 dạy đổi cơ số kỹ hơn.</p>
<p>Ba đặc điểm khiến thanh ghi I/O khác một biến thường:</p>
<ol>
<li><strong>Nó có địa chỉ cố định do hãng chip quyết định</strong>, bạn không chọn được. Ví dụ thanh ghi PORTB của ATmega328P luôn ở địa chỉ <code>0x25</code> (datasheet Microchip/Atmel 7810).</li>
<li><strong>Mỗi bit có nghĩa riêng</strong>, gắn với một chân hoặc một chức năng. Biến thường chỉ là con số; thanh ghi là con số <em>có tác dụng phụ</em>.</li>
<li><strong>Giá trị đọc ra có thể không phải giá trị bạn ghi vào.</strong> Có bit chỉ đọc, có bit đọc ra là trạng thái thật của thế giới bên ngoài (mục 4). Điều này không xảy ra với biến thường.</li>
</ol>
<div class="callout ok"><p><strong>Ba mẩu C cần biết (mỗi mẩu 2–3 dòng, bài 6.1 và 5.3 dạy kỹ).</strong> <strong>Con trỏ</strong> (pointer) là biến chứa <em>địa chỉ</em> của một ô nhớ; <code>*p</code> nghĩa là “ô nằm tại địa chỉ p”. <code>uint8_t</code> là số nguyên không dấu đúng 8 bit (0 đến 255). <code>volatile</code> là lời dặn trình biên dịch (compiler, chương trình dịch C sang mã máy): “giá trị này có thể đổi ngoài chương trình của bạn, đừng tối ưu bỏ bớt lần đọc/ghi”. Nếu thiếu <code>volatile</code>, trình biên dịch có thể thấy bạn ghi hai lần liên tiếp vào cùng một địa chỉ và bỏ lần đầu, trong khi với phần cứng mỗi lần ghi là một hành động thật.</p></div>

<h3>2. Ánh xạ bộ nhớ: một địa chỉ = một nhóm chân</h3>
<p><strong>Vào/ra ánh xạ bộ nhớ</strong> (memory-mapped I/O) nghĩa là: CPU dùng <em>cùng loại lệnh đọc/ghi ô nhớ</em> để nói chuyện với ngoại vi, chỉ khác địa chỉ. Bài 5.1 đã cho bạn bản đồ 0x0000–0x08FF của ATmega328P; bài này nhìn kỹ phần thứ hai của nó:</p>
<table>
<thead><tr><th>Khoảng địa chỉ (data space)</th><th>Chứa gì</th><th>Cách chạm tới</th></tr></thead>
<tbody>
<tr><td>0x0000–0x001F</td><td>32 thanh ghi chung R0–R31</td><td>CPU dùng trực tiếp</td></tr>
<tr><td>0x0020–0x005F</td><td>64 thanh ghi I/O (PINB, DDRB, PORTB, …)</td><td>Lệnh đọc/ghi ô nhớ (LD/ST) <em>hoặc</em> lệnh riêng IN/OUT, SBI/CBI</td></tr>
<tr><td>0x0060–0x00FF</td><td>160 thanh ghi I/O mở rộng (UART, timer, ADC…)</td><td>Chỉ lệnh đọc/ghi ô nhớ (LD/ST)</td></tr>
<tr><td>0x0100–0x08FF</td><td>SRAM (biến của bạn)</td><td>Lệnh đọc/ghi ô nhớ</td></tr>
</tbody>
</table>
<p>Nguồn: datasheet ATmega328P (bản đồ bộ nhớ dữ liệu). AVR còn có một cách đánh địa chỉ thứ hai cho 64 thanh ghi I/O đầu tiên: <em>địa chỉ I/O</em>, bằng địa chỉ dữ liệu trừ 0x20, dùng với lệnh IN/OUT (đọc/ghi một thanh ghi I/O) và SBI/CBI (bật/xoá một bit, chỉ cho địa chỉ I/O 0x00–0x1F). PORTB vì thế có hai địa chỉ: dữ liệu 0x25, I/O 0x05. Khi trình biên dịch C viết <code>PORTB |= ...</code>, nó tự chọn lệnh tốt nhất. Bạn cần nhớ rằng hai số này là <em>cùng một ô</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn viết một dòng C</span><span class="lz-d"><code>PORTB = 0x20;</code> nghĩa là ghi byte 0x20 vào ô nhớ có địa chỉ 0x25.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CPU đặt địa chỉ lên bus</span><span class="lz-d">Lệnh ghi đưa địa chỉ 0x25 và dữ liệu 0x20 lên bus nội bộ (bài 5.1, mục bus).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bộ giải mã địa chỉ chọn khối</span><span class="lz-d">Địa chỉ 0x25 không thuộc SRAM mà thuộc cổng B, nên chỉ cổng B “nhận” dữ liệu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chân đổi mức</span><span class="lz-d">Bit 5 của PORTB bằng 1 (và DDRB bit 5 đã bằng 1 từ trước), nên mạch ngõ ra của chân PB5 đẩy chân lên khoảng 5 V. Đèn nối chân 13 sáng.</span></div>
</div>
<p>Từ đây có ý quan trọng nhất của bài: <strong>một địa chỉ điều khiển cả một nhóm chân.</strong> Byte ở 0x25 có 8 bit nên điều khiển tối đa 8 chân của cổng B <em>cùng một lúc</em>. Ghi một byte là một hành động; nó không phải 8 hành động riêng. Mục 8 sẽ cho thấy vì sao điều này có ý nghĩa thật.</p>
<div class="callout ok"><p><strong>Đọc trước.</strong> Tạm hiểu: <code>|= (1&lt;&lt;5)</code> = bật bit 5, <code>&amp;= ~(1&lt;&lt;5)</code> = tắt bit 5 (<code>&lt;&lt;</code> dịch số 1 tới vị trí bit 5, <code>~</code> đảo mọi bit). Chi tiết ở mục 6 và bài 5.3.</p></div>
<p>Demo 01 dưới đây dựng một “chip giả” bằng mảng C: một mảng 2304 byte đóng vai không gian dữ liệu 0x0000–0x08FF, ba macro đặt tên <code>PINB</code>, <code>DDRB</code>, <code>PORTB</code> cho các ô 0x23, 0x24, 0x25, và hàm <code>hw()</code> đóng vai phần cứng (nó tính xem chân đang ở mức nào sau mỗi lệnh ghi). Các dòng lệnh C ở giữa <code>main</code> <strong>giống hệt</strong> mã AVR thật. Đây là mô hình đồ chơi, nhưng tên thanh ghi, địa chỉ và quy tắc là thật. Mã nằm ở <code>chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c</code>.</p>
<div class="out">== Blink chan 13 (PB5) bang thanh ghi gia ==
lenh C                     DDRB      PORTB     PINB       chan 13
(sau reset)                00000000  00000000  00000000   Z = noi, khong ai lai
DDRB |= (1 &lt;&lt; DDB5);       00100000  00000000  00000000   L = 0 V (den tat)
PORTB |= (1 &lt;&lt; PB5);       00100000  00100000  00100000   H = 5 V (den sang)
PORTB &amp;= ~(1 &lt;&lt; PB5);      00100000  00000000  00000000   L = 0 V (den tat)
PINB = (1 &lt;&lt; PINB5);       00100000  00100000  00100000   H = 5 V (den sang)
PINB = (1 &lt;&lt; PINB5);       00100000  00000000  00000000   L = 0 V (den tat)

Dia chi (trong khong gian du lieu): PINB=0x23 DDRB=0x24 PORTB=0x25
kich thuoc khong gian du lieu mo hinh: 2304 byte (0x0000..0x08FF)</div>
<p>Đọc từng dòng. Sau reset ba thanh ghi đều 0 và chân 13 “nổi” (Z: không ai lái nó, mục 4). Sau <code>DDRB |= (1 &lt;&lt; DDB5)</code> chân thành ngõ ra và bị kéo xuống 0 V vì PORTB còn 0. <code>PORTB |= (1 &lt;&lt; PB5)</code> đưa nó lên 5 V. <code>PORTB &amp;= ~(1 &lt;&lt; PB5)</code> đưa về 0 V. Hai dòng <code>PINB = (1 &lt;&lt; PINB5)</code> liên tiếp <em>đảo</em> chân: ATmega328P cho phép ghi 1 vào bit của PINx để đảo bit tương ứng của PORTx (datasheet, mục I/O-Ports, phần “Toggling the Pin”). Dòng cuối chứng minh ba địa chỉ liên tiếp 0x23, 0x24, 0x25.</p>

<h3>3. Cổng và bản đồ chân: ba địa chỉ cho mỗi cổng</h3>
<p>Chip ATmega328P chia các chân I/O thành ba <strong>cổng</strong> (port, nhóm tối đa 8 chân): <strong>cổng B</strong>, <strong>cổng C</strong>, <strong>cổng D</strong>. Mỗi chân có tên dạng <code>P</code> + chữ cái cổng + số bit: <code>PB5</code> là bit 5 của cổng B. Mỗi cổng có ba thanh ghi nằm liền nhau.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">PINx — địa chỉ thấp nhất</div><div class="lz-nsub">Port Input Pins (các chân vào của cổng): <em>đọc</em> để biết mức điện thật trên chân; ghi 1 để đảo PORTx. PINB 0x23, PINC 0x26, PIND 0x29.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DDRx — địa chỉ giữa</div><div class="lz-nsub">Data Direction Register (thanh ghi hướng dữ liệu): mỗi bit chọn chân là <em>ngõ ra</em> (1) hay <em>ngõ vào</em> (0). DDRB 0x24, DDRC 0x27, DDRD 0x2A.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PORTx — địa chỉ cao nhất</div><div class="lz-nsub">Port Data Register (thanh ghi dữ liệu cổng): với ngõ ra, bit này là mức muốn xuất; với ngõ vào, bit này bật/tắt điện trở kéo lên. PORTB 0x25, PORTC 0x28, PORTD 0x2B.</div></div></div>
</div>
<p>Bây giờ nối với Arduino UNO mà bạn đang dùng ở IOT102. Chương trình demo 04 dựng bảng chân Arduino ⇒ cổng AVR ⇒ địa chỉ ⇒ mặt nạ bit (mask: con số có đúng một bit 1 ở vị trí chân đó). Các quy tắc ánh xạ của UNO: <code>D0–D7 = PD0–PD7</code>, <code>D8–D13 = PB0–PB5</code>, <code>A0–A5 = PC0–PC5</code>.</p>
<div class="out">== Chan Arduino UNO -&gt; cong AVR (data space) ==
chan  cong  PINx   DDRx   PORTx  mask 
D0    PD0   0x29   0x2A   0x2B   0x01
…
D7    PD7   0x29   0x2A   0x2B   0x80
D8    PB0   0x23   0x24   0x25   0x01
…
D13   PB5   0x23   0x24   0x25   0x20
A0    PC0   0x26   0x27   0x28   0x01
…
A5    PC5   0x26   0x27   0x28   0x20
…
digitalWrite(13, HIGH) tuong duong: *(volatile uint8_t *)0x25 |= 0x20;</div>
<p>Dòng cuối là điều đáng nhớ: <code>digitalWrite(13, HIGH)</code> rốt cuộc tương đương với <code>*(volatile uint8_t *)0x25 |= 0x20</code>: ghi vào ô nhớ 0x25, ở bit có mặt nạ 0x20 (bit 5). Lõi Arduino làm thêm vài việc (tra bảng chân, tắt PWM đang chạy trên chân đó, tạm tắt ngắt quanh lần ghi) nên chậm hơn ghi thẳng; bài 6.2 sẽ đo và nói khi nào đáng bỏ <code>digitalWrite</code>.</p>
<p>Ảnh trên là con chip dạng hai hàng chân (DIP) cắm trên breadboard với một đèn LED nối ra từ một chân. Nếu chưa có ảnh: mỗi chân kim loại của chip là một sợi dây nối tới đúng một bit của một cổng bên trong. Chân 19 vật lý của ATmega328P dạng DIP-28 chính là PB5, tức chân số 13 trên UNO; tên “chân 13” của Arduino chỉ là một cái nhãn, còn tên thật là PB5.</p>
<p>Còn ba điểm cần lưu ý trong bản đồ này, vì đây là nơi người mới hay vấp:</p>
<ul>
<li>Cổng B chỉ có PB0–PB5 ra header của UNO. PB6 và PB7 là hai chân nối thạch anh (XTAL1/XTAL2) của chip, nên hai bit 6 và 7 của PORTB không ra chân nào để bạn cắm dây (ghi vào chúng không làm gì có ích, và trên board khác dùng cùng chip nhưng chân thạch anh khác thì lại là chuyện khác).</li>
<li>Cổng C chỉ có PC0–PC5 ra header (A0–A5); bit 6 của cổng C là chân RESET của chip.</li>
<li>PD0 và PD1 (D0 và D1) là chân RX/TX của cổng nối tiếp nối với USB. Nếu dùng <code>Serial</code> mà còn nối LED vào D0/D1, bạn sẽ thấy đèn nhấp nháy theo dữ liệu hoặc không nạp được chương trình.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cổng khác nhau, nhưng bit 5 thì “giống nhau”.</strong> <code>PORTB |= (1 &lt;&lt; 5)</code> bật chân 13, còn <code>PORTD |= (1 &lt;&lt; 5)</code> bật chân 5, <code>PORTC |= (1 &lt;&lt; 5)</code> bật A5. Chép nhầm chữ cái cổng là lỗi rất khó thấy vì mã vẫn biên dịch và chạy, chỉ là một chân khác đổi trạng thái. Cách tránh: viết số chân Arduino trong một bình luận ngay cạnh, và dùng tên có nghĩa (<code>#define LED_PIN PB5</code>).</p></div>

<h3>4. DDR, PORT, PIN: ba thanh ghi, bốn trạng thái, một chân</h3>
<p>Với mỗi chân, ba bit (một bit ở DDR, một ở PORT, một ở PIN) cùng điều khiển chân đó. Liên tưởng: một ổ cắm điện có <strong>công tắc chọn chiều</strong> (DDR: “cắm đèn ra” hay “cắm cảm biến vào”), <strong>công tắc bật/tắt</strong> (PORT) và <strong>cửa sổ nhìn</strong> ra ngoài (PIN: bạn nhìn thấy điện áp thật đang có trên chân). Quy tắc theo datasheet (bảng “Port Pin Configurations”):</p>
<ul>
<li><strong>DDR = 1</strong>: chân là ngõ ra. PORT = 1 đẩy chân lên mức cao (HIGH), PORT = 0 kéo xuống mức thấp (LOW).</li>
<li><strong>DDR = 0</strong>: chân là ngõ vào. PORT = 0 thì chân “thả nổi” (tri-state: trạng thái trở kháng cao, không lái gì). PORT = 1 thì <strong>bật điện trở kéo lên</strong> (pull-up resistor) trong chip, kéo chân về mức cao một cách yếu. ↪ Ở bài 4.4 bạn đã học vì sao cần pull-up; ở đây là công tắc thật của nó.</li>
<li>Bit PUD (Pull-up Disable, trong thanh ghi MCUCR) bằng 1 sẽ tắt mọi pull-up của chip; mặc định bằng 0.</li>
</ul>
<p>Demo 02 viết lại các quy tắc đó thành một hàm C <code>pin_state(ddr, port, pud, ext)</code> rồi thử mọi tổ hợp với ba thứ bên ngoài có thể nối vào chân: không nối gì, nối xuống GND (nút bấm đang nhấn), nối vào 5 V. Đây là mô hình quy tắc, không phải mô phỏng điện.</p>
<div class="out">== Bang chan tri mot chan AVR (PUD = 0 tru khi ghi chu) ==
DDR PORT PUD  chan khong noi gi        chan noi GND (nut nhan)  chan noi 5 V            
0   0    0    Z noi: doc ngau nhien    L                        H                       
0   1    0    H (pull-up keo len)      L (nut keo xuong)        H (pull-up keo len)     
0   1    1    Z noi: doc ngau nhien    L                        H                       
1   0    0    L (ngo ra 0)             L (ngo ra 0)             XUNG DOT (ngan mach)    
1   1    0    H (ngo ra 1)             XUNG DOT (ngan mach)     H (ngo ra 1)            

Cach nho: DDR = huong (1 = ra), PORT = muc ra hoac bat pull-up, PIN = muc that doc duoc.</div>
<p>Đọc bảng này kỹ là đọc xong một nửa chương I/O. Ba nhận xét:</p>
<ol>
<li><strong>Hàng 1 (DDR = 0, PORT = 0): chân nổi.</strong> Không ai lái chân, nên đọc ra 0 hay 1 tuỳ nhiễu. Đây là lỗi “nút bấm tự nhảy” bạn có thể đã gặp ở IOT102. Hàng 2 sửa lỗi đó bằng pull-up.</li>
<li><strong>Hàng 2 (DDR = 0, PORT = 1): ngõ vào có pull-up.</strong> Nút nhả: chân lên cao. Nút nhấn: nút nối chân xuống GND và thắng pull-up yếu, đọc ra 0. Đây là <code>INPUT_PULLUP</code> của Arduino, và thực chất nó chỉ là hai thanh ghi: <code>DDR bit = 0</code>, <code>PORT bit = 1</code>.</li>
<li><strong>Hàng 4 và 5 với “chân nối GND/5 V”: xung đột.</strong> Nếu chân là ngõ ra HIGH mà bên ngoài nối xuống GND (ví dụ bạn đặt nhầm DDR = 1 cho chân đang nối nút), mạch ngõ ra của chip đẩy dòng vào đường nối GND và chỉ bị giới hạn bởi chính nó và mạch ngoài. Datasheet ghi mức tuyệt đối tối đa 40 mA mỗi chân; vượt thì chân (và có thể cả chip) hỏng. Không có quy tắc chung “DDR trước”; hãy chọn thứ tự để chân chỉ đi qua trạng thái an toàn, không bao giờ qua trạng thái xung đột. Để ra HIGH không có xung LOW thoáng qua, ghi PORT = 1 trước (chỉ bật pull-up) rồi mới đặt DDR = 1. Nếu đặt DDR = 1 khi PORT còn 0, chân bị kéo LOW một nhịp. Để ra LOW, ghi PORT = 0 trước rồi mới DDR = 1. Đó cũng là lý do bạn luôn thêm điện trở nối tiếp khi chưa chắc.</li>
</ol>
<p>Một ví dụ số cho pull-up, với <strong>giả định</strong> điện trở kéo 20 kΩ và nguồn 5 V (datasheet có khoảng giá trị thật, trị số ví dụ này chỉ để thấy bậc độ lớn): khi nhấn nút, dòng chảy từ 5 V qua pull-up xuống GND là 5 V ÷ 20 kΩ = 0,25 mA, rất nhỏ so với 40 mA. Con số này ở dòng cuối output của demo 03 bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc PORT thay vì PIN.</strong> <code>PORTD</code> chỉ chứa thứ <em>bạn đã ghi</em> vào (với ngõ vào có pull-up, nó là “cờ bật pull-up” và luôn bằng 1). <code>PIND</code> mới chứa mức điện <em>thật</em> trên chân. Demo 03 mô phỏng 8 lần lấy mẫu nút nối PD2: đếm bằng <code>PORTD</code> không bao giờ thấy nút nhấn, đếm bằng <code>PIND</code> thấy đủ 2 lần nhấn.</p></div>
<div class="out">== Doc PORTD hay PIND? (PD2 co pull-up, nut noi GND) ==
DDRD = 0x00 (PD2 la ngo vao), PORTD = 0x04 (pull-up bat)
lan  nut      PORTD bit2   PIND bit2   
0    nha      1            1           
1    nha      1            1           
2    nhan     1            0           
3    nhan     1            0           
4    nhan     1            0           
5    nha      1            1           
6    nhan     1            0           
7    nha      1            1           

Dem so lan nhan bang PORTD: 0 (sai, luon doc 1)
Dem so lan nhan bang PIND : 2 (dung)

Vi du (gia dinh Rpu = 20 kOhm, VCC = 5 V): dong qua pull-up khi nhan = 0.250 mA</div>
<p>Lỗi này nguy hiểm vì nó không báo gì: chương trình chạy, nút “hỏng” mà dây vẫn đúng. Khi mã không phản ứng với nút, việc đầu tiên là kiểm tra bạn đang đọc <code>PIN</code> chưa.</p>

<h3>5. Bên trong chip: một chân thật sự gồm những gì</h3>
<p>Bạn đã học đủ để hiểu bản vẽ bên trong của <em>một</em> chân. Mỗi chân I/O có một nhóm mạch nhỏ lặp lại giống hệt cho từng chân:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bit PORT (mạch chốt)</span><span class="lz-v">Một flip-flop (mạch chốt, nhớ đúng 1 bit; bài 0.2) giữ giá trị bạn ghi vào bit đó. Nó nhớ cho tới khi bạn ghi lại. Vì thế sau <code>PORTB |= ...</code> chân giữ nguyên mức mà chương trình không phải làm gì nữa.</span></div>
<div class="lz-layer"><span class="lz-k">Bit DDR (công tắc cho phép ngõ ra)</span><span class="lz-v">Một flip-flop khác. Khi bằng 1, nó nối mạch ngõ ra vào chân. Khi bằng 0, mạch ngõ ra bị ngắt, chân chỉ còn là ngõ vào.</span></div>
<div class="lz-layer"><span class="lz-k">Mạch ngõ ra: hai MOSFET</span><span class="lz-v">Giống cổng NOT CMOS ở bài 3.5: một MOSFET kênh p nối chân với VCC, một MOSFET kênh n nối chân với GND; luôn chỉ một cái dẫn. Nó đẩy chân lên VCC (HIGH) hoặc kéo xuống GND (LOW) bằng nguồn của chip, nên chân có thể cấp một ít dòng cho LED (giới hạn: mục An toàn).</span></div>
<div class="lz-layer"><span class="lz-k">Pull-up bật bằng DDR = 0 và PORT = 1</span><span class="lz-v">Một MOSFET nối tiếp với một điện trở nối chân tới VCC. Nó chỉ bật khi ngõ ra tắt (DDR = 0) và PORT = 1, và PUD = 0. Điện trở này lớn nên “yếu”: một nút nối GND thắng nó dễ dàng.</span></div>
<div class="lz-layer"><span class="lz-k">Mạch đọc: bộ đồng bộ rồi bit PIN</span><span class="lz-v">Điện áp trên chân đi qua một mạch đồng bộ (synchronizer, hai mạch chốt nối tiếp ăn nhịp xung) rồi mới thành bit PIN. Nhờ vậy tín hiệu bên ngoài, vốn không ăn nhịp với xung chip, không làm CPU đọc lúc đang đổi mức; cái giá là bit PIN <em>trễ khoảng một chu kỳ xung nhịp</em> (datasheet có hình và công thức chi tiết).</span></div>
</div>
<p>Hai hệ quả bạn nên nhớ. Thứ nhất, <code>PORT</code> và <code>DDR</code> là bộ nhớ (flip-flop), còn <code>PIN</code> không phải bộ nhớ: nó phản ánh điện áp thật, nên đọc <code>PIN</code> hai lần liên tiếp có thể ra hai kết quả khác nhau. Thứ hai, vì PIN trễ một nhịp, sau khi bạn <em>vừa ghi</em> một chân rồi đọc lại ngay bằng PIN, lần đọc đầu có thể vẫn thấy giá trị cũ; datasheet khuyên chèn một lệnh <code>nop</code> (lệnh “không làm gì”, tốn một nhịp) giữa hai việc đó. Với <code>digitalRead</code> bình thường bạn không gặp chuyện này vì có nhiều lệnh khác chen giữa.</p>
<div class="callout ok"><p><strong>Cùng ý tưởng ở chip khác.</strong> Đổi chip thì tên đổi nhưng bộ ba “hướng, mức ra, mức vào” vẫn còn. STM32 họ F4 dùng <code>MODER</code> (chế độ chân), <code>ODR</code> (mức ra), <code>IDR</code> (mức vào) và có thêm <code>BSRR</code>: ghi một bit để bật hoặc xoá đúng chân đó mà không động tới chân khác. ESP32 dùng <code>GPIO_ENABLE_REG</code> (cho phép ngõ ra), <code>GPIO_OUT_REG</code> (mức ra), <code>GPIO_IN_REG</code> (mức vào) và cặp <code>GPIO_OUT_W1TS_REG</code>/<code>GPIO_OUT_W1TC_REG</code> (ghi 1 để bật/xoá). Tên khác, ý như nhau; mục 7 nói vì sao các hãng thêm các thanh ghi “chỉ bật” và “chỉ xoá” này.</p></div>

<h3>6. Viết bằng C: truy cập một địa chỉ cố định</h3>
<p>Làm sao một chương trình C “ghi vào địa chỉ 0x25”? Bằng một con trỏ có địa chỉ cố định. Bốn dòng sau là toàn bộ bí mật; hai dòng đầu dùng biến con trỏ, hai dòng sau dùng macro (macro, <code>#define</code>: quy tắc thay chữ trước khi biên dịch) để đặt tên cho ô nhớ đó:</p>
<pre><code class="language-c">volatile uint8_t *p = (volatile uint8_t *)0x25;   // p chứa ĐỊA CHỈ 0x25 (PORTB)
*p = 0x20;                                        // ghi 0x20 vào địa chỉ đó: chân PB5 lên HIGH

#define PORTB (*(volatile uint8_t *)0x25)         // đặt tên cho "byte nằm ở địa chỉ 0x25"
PORTB = 0x20;                                     // giống hệt hai dòng trên</code></pre>
<p>Trong thư viện AVR thật (<code>&lt;avr/io.h&gt;</code>, một phần avr-libc), <code>PORTB</code>, <code>DDRB</code>, <code>PINB</code> được định nghĩa gần như đúng như thế, cùng các tên bit như <code>PB5</code>, <code>DDB5</code>, <code>PINB5</code> (mỗi tên bằng số 5). Sketch Arduino tự có sẵn các tên này. Bạn không phải tự viết macro, chỉ cần biết chúng là gì.</p>
<p>Để đổi <em>một</em> bit mà không làm hỏng bảy bit kia, người ta dùng bốn thao tác. Mỗi thao tác một dòng; chi tiết dạy ở bài 5.3.</p>
<pre><code class="language-c">PORTB |= (1 &lt;&lt; 5);    // bật bit 5, các bit khác giữ nguyên
PORTB &amp;= ~(1 &lt;&lt; 5);   // tắt bit 5
PORTB ^= (1 &lt;&lt; 5);    // đảo bit 5
if (PINB &amp; (1 &lt;&lt; 5)) { }   // bit 5 đang là 1?</code></pre>
<p>Đọc <code>1 &lt;&lt; 5</code> là “số 1 dịch trái 5 vị trí” bằng <code>0b00100000</code>, tức là mặt nạ chỉ có bit 5. <code>|=</code> là “OR rồi gán”: bit nào trong mặt nạ bằng 1 thì được bật, bit khác không đổi. <code>&amp;= ~mask</code>: <code>~</code> đảo mọi bit của mặt nạ (thành <code>0b11011111</code>), rồi AND giữ nguyên các bit khác và xoá đúng bit 5. <code>^=</code> (XOR) đảo đúng bit trong mặt nạ. Mọi lệnh điều khiển chân của chương trình “blink” bằng thanh ghi chỉ là bốn dòng này:</p>
<pre><code class="language-c">DDRB  |= (1 &lt;&lt; DDB5);    // PB5 (chân 13) làm ngõ ra
PORTB |= (1 &lt;&lt; PB5);     // chân 13 lên HIGH
PORTB &amp;= ~(1 &lt;&lt; PB5);    // chân 13 xuống LOW
PINB = (1 &lt;&lt; PINB5);     // ghi 1 vào PINB5: đảo PORTB5 (tính năng của ATmega328P)</code></pre>
<p>Cả bốn dòng đã chạy trong demo 01 ở trên. Lưu ý <code>DDB5</code>, <code>PB5</code> và <code>PINB5</code> đều bằng 5: ba cái tên cho cùng bit số 5, mỗi tên đi với thanh ghi mà nó thuộc về (DDRB, PORTB, PINB), để mã dễ đọc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>=</code> thay vì <code>|=</code>.</strong> <code>PORTB = (1 &lt;&lt; 5)</code> ghi cả byte: bật bit 5 <em>và xoá mọi bit khác</em>, kể cả các chân bạn đang bật. <code>PORTB |= (1 &lt;&lt; 5)</code> chỉ bật bit 5. Demo 08 cho thấy: đang sáng PB0, rồi cần bật thêm PB5.</p></div>
<div class="out">== Dang bat PB0 (chan 8). Bay gio bat them PB5 (chan 13) ==
ban dau (PB0 sang)         PORTB = 0x01 = 0b00000001
PORTB = (1 &lt;&lt; 5);          PORTB = 0x20 = 0b00100000
PORTB |= (1 &lt;&lt; 5);         PORTB = 0x21 = 0b00100001
PORTB &amp;= ~(1 &lt;&lt; 5);        PORTB = 0x01 = 0b00000001
PORTB ^= (1 &lt;&lt; 5);         PORTB = 0x21 = 0b00100001</div>
<p>Dòng thứ hai (gán) làm PB0 tắt mà bạn không hề viết lệnh tắt nó. Đây là lỗi hay gặp nhất của người mới khi chuyển từ <code>digitalWrite</code> (mỗi lần chỉ đụng một chân) sang thanh ghi (mỗi lần đụng cả cổng).</p>

<h3>7. Đọc–sửa–ghi bị ngắt xen giữa: lỗi hiếm nhưng thật</h3>
<p>Câu <code>PORTB |= 0x01</code> trông là một lệnh, nhưng ở mức máy nó có thể là <strong>ba bước</strong> nếu trình biên dịch không có lệnh SBI để dùng (SBI chỉ chạm được tới địa chỉ I/O 0x00–0x1F và chỉ cho mặt nạ một bit không đổi):</p>
<pre><code class="language-c">// PORTB |= 0x01 mà compiler không dùng được SBI sẽ thành ba bước
r = PORTB;      // 1. nạp byte từ thanh ghi vào CPU
r |= 0x01;      // 2. sửa bit 0 trên bản sao
PORTB = r;      // 3. ghi cả byte trở lại</code></pre>
<p>Ba bước này gọi là <strong>đọc–sửa–ghi</strong> (read-modify-write). Nếu <em>giữa</em> bước 1 và bước 3 một ngắt xảy ra (ISR, Interrupt Service Routine: chương trình con chạy khi có sự kiện, bài 7.3) và ISR cũng sửa PORTB, thì bước 3 ghi đè kết quả của ISR bằng bản sao cũ. Demo 05 thử mọi vị trí xen ngắt vào một lần <code>PORTB |= 0x01</code>, trong lúc ISR làm <code>PORTB |= 0x02</code>. Đây là mô hình ba bước và một bước, không phải trình mô phỏng AVR đầy đủ.</p>
<div class="out">== PORTB |= 0x01 bi ISR (PORTB |= 0x02) xen vao ==
-- 3 buoc (nap, hoac, ghi) --
ISR truoc buoc 1       -&gt; PORTB = 0x03  dung (ca hai bit)
ISR giua buoc 1 va 2   -&gt; PORTB = 0x01  MAT bit 1 (ISR bi ghi de)
ISR giua buoc 2 va 3   -&gt; PORTB = 0x01  MAT bit 1 (ISR bi ghi de)
ISR sau buoc 3         -&gt; PORTB = 0x03  dung (ca hai bit)
-- 1 lenh (SBI) --
ISR truoc lenh         -&gt; PORTB = 0x03  dung (ca hai bit)
ISR sau lenh           -&gt; PORTB = 0x03  dung (ca hai bit)

Vi tri xen ISR lam mat cap nhat: 2/4 voi 3 buoc, 0/2 voi 1 lenh.</div>
<p>Hai trong bốn vị trí làm mất lần cập nhật của ISR. Với một lệnh duy nhất (SBI, không thể chen vào giữa) thì không bao giờ mất. Nói cách khác, lệnh đó <strong>nguyên tử</strong> (atomic: không thể bị chia nhỏ). Lỗi này khó bắt vì nó xảy ra hiếm, ngẫu nhiên theo thời điểm ngắt; một chiếc đèn “thỉnh thoảng không tắt” là dấu hiệu quen thuộc.</p>
<p>Cách phòng, từ dễ tới khó: (1) với thanh ghi I/O thấp (cổng B/C/D) dùng thao tác một bit không đổi để trình biên dịch có thể chọn SBI/CBI; (2) tạm tắt ngắt quanh đoạn nguy hiểm, và lõi Arduino làm đúng như vậy trong <code>digitalWrite</code> (lưu cờ ngắt, tắt ngắt, ghi, khôi phục); (3) thiết kế phần cứng để khỏi phải đọc–sửa–ghi: STM32 có <code>BSRR</code>, ESP32 có cặp <code>W1TS/W1TC</code> (mục 5), ghi một lần là bật hoặc xoá đúng các bit đã chọn. Bài 7.3 dạy lại vấn đề này với biến dùng chung.</p>
<div class="callout danger"><p><strong>Vụ việc thật cùng họ lỗi: Therac-25 (1985–1987).</strong> Máy xạ trị Therac-25 gây ít nhất sáu vụ quá liều bức xạ nghiêm trọng, trong đó có bệnh nhân tử vong. Điều tra (Nancy Leveson và Clark Turner, “An Investigation of the Therac-25 Accidents”, IEEE Computer, 1993) chỉ ra nhiều nguyên nhân, trong đó có lỗi tranh chấp dữ liệu (race condition): dữ liệu dùng chung bị hai luồng công việc sửa không phối hợp. Đây <em>không</em> phải lỗi thanh ghi I/O, nhưng cùng bản chất với demo 05: hai bên sửa một chỗ và bên kia mất cập nhật. Bài học: mọi dữ liệu dùng chung với ngắt hoặc luồng khác cần cơ chế bảo vệ có chủ ý, không trông vào “chắc chạy đúng”.</p></div>

<h3>8. Ghi cả nhóm chân một lần: khi “cùng lúc” có nghĩa</h3>
<p>Quay lại ý ở mục 2: một byte là một hành động. Demo 07 cho thấy điều đó quan trọng. Giả sử bốn chân PB0–PB3 nối vào một mạch đổi số thành điện áp (DAC, mạch đổi số thành điện áp; bài 8.4) và bạn cần đổi con số từ 7 (<code>0111</code>) sang 8 (<code>1000</code>). Nếu ghi từng chân bằng bốn lệnh liên tiếp (như bốn lần <code>digitalWrite</code> theo thứ tự bit 0 đến bit 3), chân sẽ đi qua những trạng thái trung gian sai:</p>
<div class="out">== Doi 4 chan tu 7 (0111) sang 8 (1000) ==
-- Tung chan, tu bit 0 len bit 3 (nhu 4 lan digitalWrite) --
   ban dau                0111  = 7
   ghi chan 0 = 0         0110  = 6
   ghi chan 1 = 0         0100  = 4
   ghi chan 2 = 0         0000  = 0
   ghi chan 3 = 1         1000  = 8
-- Mot lan ghi ca byte: PORT = 0x08 --
   ban dau                0111  = 7
   sau 1 lenh ghi         1000  = 8</div>
<p>Trạng thái 6, 4, 0 chỉ tồn tại thoáng qua (vài micro-giây với <code>digitalWrite</code>), nhưng mạch phía sau thấy điện áp “nhảy xuống 0 rồi nhảy lên 8”. Với động cơ bước hoặc bộ giải mã 7 đoạn, một trạng thái sai thoáng qua là một bước sai hoặc một nhấp nháy. Một lệnh <code>PORTB = 0x08</code> (nếu chỉ dùng 4 chân thấp và các chân khác không dùng) đưa cả nhóm từ 7 thẳng sang 8: các bit đổi cùng một nhịp lệnh.</p>
<div class="callout ok"><p><strong>Mặt nạ cho phép ghi cả nhóm mà không đụng chân khác.</strong> Công thức: <code>PORTB = (PORTB &amp; ~MASK) | (giá_trị &amp; MASK)</code>, nghĩa là xoá các bit trong nhóm, rồi đặt giá trị mới chỉ trong nhóm đó. Nhóm bên ngoài mặt nạ giữ nguyên. Sketch 3 bên dưới dùng dạng đơn giản <code>(PORTB &amp; 0xC0) | (1 &lt;&lt; k)</code>: giữ hai bit cao, đổi sáu bit thấp.</p></div>
<p>Ứng dụng đơn giản hơn là đèn chạy (“Knight Rider”). Một byte duy nhất mô tả cả sáu đèn, nên ghi hiệu ứng thành một dãy số; demo 07 phần hai in dãy đó:</p>
<div class="out">== Den chay 6 LED tren PB0..PB5 bang PORTB = 1 &lt;&lt; i ==
   PORTB = 0x01  PB5..PB0 = .....#
   PORTB = 0x02  PB5..PB0 = ....#.
   PORTB = 0x04  PB5..PB0 = ...#..
   PORTB = 0x08  PB5..PB0 = ..#...
   PORTB = 0x10  PB5..PB0 = .#....
   PORTB = 0x20  PB5..PB0 = #.....
   PORTB = 0x10  PB5..PB0 = .#....
   PORTB = 0x08  PB5..PB0 = ..#...
   PORTB = 0x04  PB5..PB0 = ...#..
   PORTB = 0x02  PB5..PB0 = ....#.</div>
<p>Kết hợp với vòng lặp ở IOT102 4.2, mã thanh ghi ngắn hơn và đổi trạng thái nhất quán; cái giá là mã khó đọc hơn nếu thiếu bình luận (bài 6.2 nói về cân bằng này).</p>

<h3>9. Đọc bảng thanh ghi trong datasheet</h3>
<p>Mọi thứ ở trên đều lấy từ một nơi: datasheet. ↪ Bài 2.5 đã dạy bạn đọc datasheet nói chung; đây là phần đọc <em>bảng thanh ghi</em>. Trong datasheet ATmega328P, mỗi thanh ghi có một khối nhỏ gồm bốn dòng: <strong>Bit</strong> (số bit 7…0), <strong>tên bit</strong> (<code>DDB7</code>…<code>DDB0</code>), <strong>Read/Write</strong> (R/W: đọc và ghi được; R: chỉ đọc; W: chỉ ghi), <strong>Initial Value</strong> (giá trị sau reset, thường 0). Cộng với bảng tóm tắt thanh ghi (Register Summary) liệt kê địa chỉ từng thanh ghi, bạn có năm bước tra:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm tên thanh ghi</span><span class="lz-d">Từ chức năng (“cấp pull-up”, “bật bộ gửi UART”) tìm chương nói về nó, ví dụ chương I/O-Ports hoặc USART0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tra địa chỉ</span><span class="lz-d">Bảng tóm tắt thanh ghi cho địa chỉ. Số có ngoặc và không ngoặc là hai kiểu địa chỉ (I/O và dữ liệu): đọc ghi chú trên bảng để biết số nào là số nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc tên và nghĩa từng bit</span><span class="lz-d">Mỗi bit có một đoạn mô tả: ghi 1 thì chuyện gì, ghi 0 thì chuyện gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xem R/W và giá trị ban đầu</span><span class="lz-d">Bit chỉ đọc thì ghi vào vô nghĩa; giá trị ban đầu cho biết bạn có phải ghi gì hay để mặc định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết bằng tên bit</span><span class="lz-d">Ghép <code>(1 &lt;&lt; RXEN0) | (1 &lt;&lt; TXEN0)</code> thay vì gõ <code>0x18</code>; người đọc sau (và chính bạn tuần sau) hiểu ngay.</span></div>
</div>
<p>Thử với hai thanh ghi. Demo 06 biến bảng datasheet thành bảng dữ liệu C (mảng struct có tên bit, R/W, ý nghĩa) và giải mã giá trị. Đầu tiên là <code>DDRB</code> với giá trị 0x21, tức PB5 và PB0 là ngõ ra:</p>
<div class="out">== Giai ma thanh ghi theo bang trong datasheet ATmega328P ==
-- DDRB  dia chi du lieu 0x24 (dia chi I/O 0x04)  gia tri = 0x21
   bit ten     R/W  gia tri  y nghia
   7   DDB7    R/W  0       PB7: 1 = ngo ra, 0 = ngo vao
   6   DDB6    R/W  0       PB6: 1 = ngo ra, 0 = ngo vao
   5   DDB5    R/W  1       PB5 (chan 13): 1 = ngo ra
   4   DDB4    R/W  0       PB4 (chan 12): 1 = ngo ra
   3   DDB3    R/W  0       PB3 (chan 11): 1 = ngo ra
   2   DDB2    R/W  0       PB2 (chan 10): 1 = ngo ra
   1   DDB1    R/W  0       PB1 (chan 9): 1 = ngo ra
   0   DDB0    R/W  1       PB0 (chan 8): 1 = ngo ra</div>
<p>Thanh ghi thứ hai là <code>UCSR0B</code> (USART Control and Status Register 0 B: thanh ghi điều khiển cổng nối tiếp), nằm ở địa chỉ dữ liệu 0xC1, <em>ngoài</em> vùng 0x5F nên chỉ dùng được lệnh đọc/ghi ô nhớ, đúng như ở bảng mục 2. Giá trị 0x98 là giá trị mà <code>Serial.begin()</code> của lõi Arduino thường để lại: bật ngắt nhận (RXCIE0), bật bộ nhận (RXEN0), bật bộ gửi (TXEN0). Phần dưới còn tính UBRR0, thanh ghi chia tốc độ baud, mà bài 5.1 đã tính một lần:</p>
<div class="out">-- UCSR0B  dia chi du lieu 0xC1 (ngoai 0x5F: chi LD/ST)  gia tri = 0x98
   bit ten     R/W  gia tri  y nghia
   7   RXCIE0  R/W  1       bat ngat khi nhan xong mot byte
   6   TXCIE0  R/W  0       bat ngat khi gui xong khung
   5   UDRIE0  R/W  0       bat ngat khi bo dem gui trong
   4   RXEN0   R/W  1       bat bo nhan (chan RX)
   3   TXEN0   R/W  1       bat bo gui (chan TX)
   2   UCSZ02  R/W  0       bit cao cua do dai ky tu (cung UCSZ01:0 o UCSR0C)
   1   RXB80   R    0       bit du lieu thu 9 khi nhan (chi doc)
   0   TXB80   R/W  0       bit du lieu thu 9 khi gui

(1 &lt;&lt; DDB5) | (1 &lt;&lt; DDB0) = 0x21; (1 &lt;&lt; RXEN0) | (1 &lt;&lt; TXEN0) = 0x18

UBRR0 cho 9600 baud, F_CPU = 16 MHz (cong thuc datasheet, lay phan nguyen):
  U2X0 = 0: UBRR0 = F_CPU / (16 * baud) - 1 = 103
  U2X0 = 1: UBRR0 = F_CPU / ( 8 * baud) - 1 = 207</div>
<p>Hai công thức, hai giá trị: Arduino core có thể chọn một trong hai (chế độ U2X0 bật cho giá trị 207), cả hai đều cho 9600 baud. Vì vậy sketch 4 bên dưới in cả U2X0 lẫn UBRR0; nếu bạn thấy 207 thì U2X0 = 1, nếu 103 thì U2X0 = 0, và <em>cả hai đều đúng</em>. Khi in ra một con số lạ từ thanh ghi, việc cần làm là đối chiếu với datasheet, không phải đoán.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép địa chỉ và tên bit từ chip này sang chip khác.</strong> Ví dụ ATmega328P (UNO) và ATmega2560 (Mega) cùng họ AVR nhưng một số thanh ghi nằm ở địa chỉ khác và cổng khác (chân 13 của Mega không phải PB5). Mã “thanh ghi trực tiếp” viết cho UNO không tự chạy đúng trên Mega, và hoàn toàn không dùng được trên ESP32 hay STM32. Cách tránh: luôn lấy tên và địa chỉ từ datasheet đúng chip, và cô lập mã thanh ghi vào một lớp nhỏ (HAL, bài 6.5) để đổi chip chỉ phải sửa một chỗ.</p></div>

<h3>10. Mã firmware: bốn sketch để thấy thanh ghi hoạt động</h3>
<p>Bốn sketch dưới đây chạy trên Arduino UNO (hoặc Wokwi, mục 🔌). Chúng không có output “đã chạy” ở đây, vì cần board hoặc trình mô phỏng; logic giống các demo C ở trên. Sketch 1 nhấp nháy chân 13 bằng thanh ghi và in nội dung thanh ghi ra Serial:</p>
<pre><code class="language-cpp">// Sketch 1: nhấp nháy chân 13 bằng thanh ghi, in DDRB/PORTB ra Serial
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);            // chân 13 (PB5) là ngõ ra
  Serial.begin(9600);
  Serial.print("DDRB  = 0b");
  Serial.println(DDRB, BIN);      // in nhị phân
}

void loop() {
  PORTB ^= (1 &lt;&lt; PB5);            // đảo PB5
  Serial.print("PORTB = 0b");
  Serial.println(PORTB, BIN);
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật, xem 🔌; logic giống demo 01 ở trên.) Sketch 2 đọc nút ở D2 bằng pull-up qua thanh ghi và so sánh PORT với PIN ngay trên Serial, đúng mục tiêu của demo 03:</p>
<pre><code class="language-cpp">// Sketch 2: nút ở D2 (PD2) có pull-up, LED ở D8 (PB0)
void setup() {
  DDRB |= (1 &lt;&lt; DDB0);            // D8 ngõ ra (LED)
  DDRD &amp;= ~(1 &lt;&lt; DDD2);           // D2 ngõ vào (nút)
  PORTD |= (1 &lt;&lt; PORTD2);         // DDR = 0, PORT = 1: bật pull-up
  Serial.begin(9600);
}

void loop() {
  uint8_t pin  = (PIND  &gt;&gt; PIND2)  &amp; 1;   // mức THẬT của chân
  uint8_t flag = (PORTD &gt;&gt; PORTD2) &amp; 1;   // chỉ là cờ pull-up đã ghi
  if (pin == 0) PORTB |= (1 &lt;&lt; PB0);      // nhấn (0) thì LED sáng
  else          PORTB &amp;= ~(1 &lt;&lt; PB0);
  Serial.print("PIND2 = ");  Serial.print(pin);
  Serial.print("  PORTD2 = "); Serial.println(flag);
  delay(300);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật, xem 🔌; logic giống demo 02 và 03.) Sketch 3 là đèn chạy sáu LED bằng một lần ghi cả nhóm cho mỗi bước:</p>
<pre><code class="language-cpp">// Sketch 3: đèn chạy 6 LED trên PB0..PB5, mỗi lần ghi cả nhóm
const uint8_t seq[] = {0, 1, 2, 3, 4, 5, 4, 3, 2, 1};

void setup() {
  DDRB |= 0x3F;                   // PB0..PB5 là ngõ ra (0x3F = 0b00111111)
}

void loop() {
  for (uint8_t k = 0; k &lt; sizeof seq; k++) {
    PORTB = (PORTB &amp; 0xC0) | (1 &lt;&lt; seq[k]);   // chỉ đổi 6 bit thấp, giữ 2 bit cao
    delay(120);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật, xem 🔌; logic giống demo 07 phần hai.) Sketch 4 đọc lại các thanh ghi UART do <code>Serial.begin</code> ghi, để bạn tự đối chiếu với demo 06:</p>
<pre><code class="language-cpp">// Sketch 4: "đọc" các thanh ghi UART mà Serial.begin vừa ghi
void setup() {
  Serial.begin(9600);
  uint8_t b = UCSR0B;             // đọc trước khi in, vì việc in cũng đổi UCSR0B
  uint8_t a = UCSR0A;
  uint16_t ubrr = UBRR0;
  Serial.print("UCSR0B = 0b"); Serial.println(b, BIN);
  Serial.print("U2X0   = ");   Serial.println((a &gt;&gt; U2X0) &amp; 1);
  Serial.print("UBRR0  = ");   Serial.println(ubrr);
}

void loop() {}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật, xem 🔌; logic giống demo 06.)</p>
<div class="callout warn"><p><strong>Góc “kẻ xấu”: địa chỉ cũng là bề mặt tấn công.</strong> Vì ngoại vi ở trong cùng không gian địa chỉ, một lỗi bộ nhớ trong firmware (ví dụ con trỏ sai hoặc tràn bộ đệm) có thể ghi nhầm vào địa chỉ của ngoại vi và làm một chân đổi mức, tức một thiết bị vật lý chạy, mà không ai bấm gì. Với firmware mạng, lỗi phần mềm có thể thành tác động vật lý; vụ Jeep Cherokee 2015 (Charlie Miller và Chris Valasek điều khiển xe từ xa qua hệ thống giải trí Uconnect, Fiat Chrysler thu hồi khoảng 1,4 triệu xe) cho thấy từ lỗi phần mềm tới điều khiển một thiết bị vật lý có thể là một chuỗi ngắn. Cách phòng ở mức khái quát: kiểm tra kích thước dữ liệu từ ngoài vào, giới hạn con trỏ, dùng bộ bảo vệ bộ nhớ (MPU) ở chip có hỗ trợ, và khoá không cho đọc firmware ra ngoài (tính năng khoá bộ nhớ của hãng chip). Chương 14 của khoá này (Bảo mật và độ tin cậy thiết bị IoT) đi sâu vào việc đó.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần đăng nhập: Wokwi chạy dự án mới ngay trên trình duyệt (lưu hay chia sẻ mới cần tài khoản). Mọi sketch dưới đây dùng Arduino UNO.</p>
<p><strong>(a) Wokwi — nhấp nháy bằng thanh ghi (sketch 1).</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Đèn LED dựng sẵn trên board nối với chân 13, nên chưa cần dây ngoài.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>Arduino Uno</td><td>(LED “L” dựng sẵn)</td><td>⇒ không nối thêm; mở Serial Monitor của Wokwi</td></tr>
</tbody>
</table>
<p>Dán sketch 1, bấm Start. <strong>Bạn sẽ thấy</strong> đèn nhấp nháy mỗi nửa giây; Serial Monitor in <code>DDRB  = 0b100000</code> một lần (chỉ bit 5, in ra không có số 0 đứng đầu), rồi <code>PORTB = 0b100000</code> và <code>PORTB = 0b0</code> xen kẽ. Thử đổi dòng <code>PORTB ^= (1 &lt;&lt; PB5);</code> thành <code>PINB = (1 &lt;&lt; PINB5);</code>. Trên ATmega328P thật, hai cách cùng đảo chân; nếu mô phỏng cư xử khác, đó là giới hạn của mô phỏng và hãy ghi lại để so với datasheet.</p>
<p><strong>(b) Wokwi — nút, pull-up và LED (sketch 2).</strong> Cùng dự án, thêm một nút bấm và một LED.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>Nút bấm (pushbutton)</td><td>một chân</td><td>⇒ chân D2 của UNO</td></tr>
<tr><td>Nút bấm</td><td>chân còn lại</td><td>⇒ GND</td></tr>
<tr><td>LED</td><td>anode (A)</td><td>⇒ một đầu điện trở 220 Ω</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu còn lại</td><td>⇒ chân D8</td></tr>
<tr><td>LED</td><td>cathode (C)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Dán sketch 2, Start. <strong>Bạn sẽ thấy</strong> khi nhả nút: LED tắt và Serial in <code>PIND2 = 1  PORTD2 = 1</code>. Khi giữ nút: LED sáng và dòng đổi thành <code>PIND2 = 0  PORTD2 = 1</code>. Cột PORTD2 không đổi còn cột PIND2 đổi, đúng như demo 03. Thử xoá dòng <code>PORTD |= (1 &lt;&lt; PORTD2);</code> rồi chạy lại: chân D2 thành chân nổi; trong mô phỏng bạn có thể thấy nó đọc ra giá trị cố định không có ý nghĩa, còn ngoài đời nó sẽ nhảy theo nhiễu.</p>
<p><strong>(c) Wokwi — đèn chạy sáu LED (sketch 3).</strong> Cắm sáu LED (mỗi LED một điện trở 220 Ω nối tiếp, cathode xuống GND) vào D8–D13:</p>
<table>
<thead><tr><th>LED</th><th>⇒ qua 220 Ω nối với chân UNO</th><th>Bit của PORTB</th></tr></thead>
<tbody>
<tr><td>LED 1</td><td>⇒ D8</td><td>PB0</td></tr>
<tr><td>LED 2</td><td>⇒ D9</td><td>PB1</td></tr>
<tr><td>LED 3</td><td>⇒ D10</td><td>PB2</td></tr>
<tr><td>LED 4</td><td>⇒ D11</td><td>PB3</td></tr>
<tr><td>LED 5</td><td>⇒ D12</td><td>PB4</td></tr>
<tr><td>LED 6</td><td>⇒ D13</td><td>PB5</td></tr>
</tbody>
</table>
<p>Dán sketch 3, Start. <strong>Bạn sẽ thấy</strong> một đèn sáng chạy từ LED 1 tới LED 6 rồi quay lại, mỗi bước khoảng 120 ms, giống dãy trong output demo 07 phần hai. Với điện trở 220 Ω, dòng mỗi LED trong ví dụ giả định ở demo 09 (xem mục “Chạy thử”) là 13,6 mA mỗi LED, nhỏ hơn 40 mA mỗi chân; nếu cả 6 LED sáng cùng lúc thì tổng 82 mA, dưới 150 mA của nhóm. Sketch chỉ cho một LED sáng mỗi lúc nên thực tế là 13,6 mA.</p>
<p><strong>(d) Wokwi — hỏi chip về UART (sketch 4).</strong> Chỉ cần board, mở Serial Monitor. <strong>Bạn sẽ thấy</strong> ba dòng: <code>UCSR0B = 0b10011000</code>, <code>U2X0   = 0</code> hoặc <code>1</code>, và <code>UBRR0  = 103</code> hoặc <code>207</code>. Hai cặp (U2X0 = 0, UBRR0 = 103) và (U2X0 = 1, UBRR0 = 207) đều đúng; bạn thấy cặp nào thì đối chiếu với hai công thức ở demo 06. Giá trị <code>0b10011000</code> là 0x98 của mục 9.</p>
<p><strong>(e) Falstad — pull-up hoạt động ra sao.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> và vẽ: nguồn 5 V, một điện trở (đặt 20 kΩ làm ví dụ cho pull-up), điểm giữa nối với một công tắc rồi xuống GND. Đưa chuột lên điểm giữa để xem điện áp. <strong>Bạn sẽ thấy</strong> khi công tắc hở, điểm giữa ở 5 V (chân đọc 1); khi công tắc đóng, điểm giữa 0 V và dòng bằng 5 V ÷ 20 kΩ = 0,25 mA (khớp dòng cuối output demo 03). Đây là mô hình của pull-up trong chip.</p>
<p><strong>(f) Tinkercad Circuits (nếu bám lab trường).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> chạy sketch kiểu IOT102; sketch 1 và 3 dùng được nếu trình mô phỏng hỗ trợ truy cập thanh ghi AVR (nó mô phỏng chip, nhưng bản hỗ trợ các tên như <code>DDRB</code> có thể khác Wokwi). Nếu có lỗi biên dịch, dùng Wokwi.</p>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi mô phỏng đúng logic thanh ghi, nhưng nó không mô phỏng nhiễu điện, chân nổi thật, dòng quá mức (nó không làm hỏng chân của bạn khi bạn đặt nhầm DDR) hay độ trễ đồng bộ của PIN. Phần “xung đột” ở demo 02 và “bẫy” ở mục 7 là thứ mô phỏng khó cho bạn thấy; hãy tin vào datasheet và demo tính toán.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>). Đứng ở thư mục gốc dự án, biên dịch và chạy demo 01:</p>
<pre><code class="language-bash"># Mac/Linux, đứng ở thư mục gốc dự án
cc -std=c11 -Wall -O2 -o chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c
./chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia

# Windows (gcc của MinGW)
gcc -std=c11 -Wall -O2 -o chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.exe chay/emb-5-2-thanh-ghi/01-thanh-ghi-gia.c
chay&#92;emb-5-2-thanh-ghi&#92;01-thanh-ghi-gia.exe</code></pre>
<p>Làm tương tự với <code>02-ddr-port-pin</code>, <code>03-port-hay-pin</code>, <code>04-ban-do-chan</code>, <code>05-doc-sua-ghi</code>, <code>06-doc-thanh-ghi</code>, <code>07-ghi-ca-nhom</code>, <code>08-gan-de</code> (đổi tên tệp). Demo 09 (<code>09-dong-chan</code>) tính dòng LED với giả định VCC = 5 V và điện áp thuận LED 2,0 V; đây là <strong>ví dụ với giả định</strong>, không phải thông số của LED của bạn. Output của chúng:</p>
<div class="out">== Dong qua 1 LED (gia dinh VCC = 5.0 V, Vf = 2.0 V) ==
R (ohm)    I (mA)       6 LED sang cung luc (mA)
150        20.0         120.0         
220        13.6         81.8          
330        9.1          54.5          
470        6.4          38.3          
1000       3.0          18.0          

Gioi han datasheet ATmega328P (muc toi da, khong phai muc nen dung): 40 mA moi chan;
moi nhom chan: tong dong CAP IOH &lt;= 150 mA (LED noi anode vao chan, nhu sketch 3); tong dong HUT IOL &lt;= 100 mA (LED noi tu VCC qua R vao chan).
Vi du R = 150 ohm: moi chan 20.0 mA, 6 chan 120.0 mA =&gt; chua vuot 150 mA IOH (chan cap dong), nhung se vuot 100 mA IOL neu LED noi kieu hut dong; o 20 mA VOH da tut duoi 5 V</div>
<p>Kết quả phải khớp từng chữ vì không có số ngẫu nhiên. Với 220 Ω, mỗi LED khoảng 13,6 mA, thấp xa mức tối đa 40 mA mỗi chân nên thoải mái. (Lưu ý: 20 mA là điều kiện thử VOL/VOH trong datasheet, không phải ngưỡng an toàn; ở 20 mA VOH đã tụt dưới 5 V.) Với 150 Ω và sáu LED sáng cùng lúc, tổng 120 mA. Với sơ đồ của bài (anode LED nối vào chân, sketch 3) chân <strong>cấp</strong> dòng, nên so với IOH ≤ 150 mA mỗi nhóm: 120 mA chưa vượt. Giới hạn 100 mA (IOL) chỉ đúng khi LED nối từ VCC qua điện trở vào chân, tức chân <strong>hút</strong> dòng; khi đó 120 mA mới vượt. Vì vậy khi nhiều LED sáng cùng lúc phải tính cả tổng, không chỉ từng chân (bài 7.1 dạy kỹ). Thử “nếu… thì sao”: trong <code>01-thanh-ghi-gia.c</code> thêm lệnh <code>DDRB &amp;= ~(1 &lt;&lt; DDB5);</code> rồi <code>step("...")</code> để xem chân 13 trở lại “nổi” (lúc này PORTB bằng 0); trong <code>07-ghi-ca-nhom.c</code> đổi thứ tự ghi thành bit 3 trước rồi xuống bit 0 và xem các trạng thái trung gian đổi thế nào (từ 7 sang 8 sẽ đi qua 15, 11, 9).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Đọc reference manual trước khi viết mã.</strong> Người làm firmware không đoán: họ mở datasheet hoặc reference manual (tài liệu tham khảo của hãng, dài hơn datasheet) tới chương ngoại vi cần dùng, đọc bảng thanh ghi, rồi viết mã. Ở ST gọi là <em>reference manual</em>, ở Espressif gọi là <em>Technical Reference Manual</em>. Điều đầu tiên trong bình luận mã là “thanh ghi nào, trang nào”.</li>
<li><strong>Dùng tệp header do hãng cấp, không tự gõ địa chỉ.</strong> Hãng chip cấp tệp định nghĩa tên thanh ghi và bit (ví dụ <code>avr/io.h</code> cho AVR, tệp thiết bị CMSIS cho ARM Cortex-M; nhiều IDE đọc cả tệp mô tả SVD để hiện thanh ghi có tên khi gỡ lỗi). Gõ <code>*(volatile uint8_t *)0x25</code> tại chỗ là mùi mã xấu: sai số một chữ số là hỏng.</li>
<li><strong>Quy tắc MISRA C.</strong> Chuẩn MISRA C (bộ quy tắc viết C cho hệ thống an toàn, dùng nhiều ở ô tô) hạn chế việc ép số nguyên thành con trỏ; vì truy cập thanh ghi buộc phải làm điều đó, nhóm thường gom nó vào <em>một</em> tệp header và ghi rõ là ngoại lệ có chủ ý, thay vì để rải rác trong mã.</li>
<li><strong>Đặt tên bit, không đặt số ma thuật.</strong> Review mã (đồng nghiệp đọc mã trước khi gộp) sẽ chặn <code>PORTB |= 0x20;</code> không bình luận. Chấp nhận <code>PORTB |= (1 &lt;&lt; LED_BIT);</code> kèm bình luận chân và tên mạch trong sơ đồ nguyên lý.</li>
<li><strong>Kiểm bằng thiết bị đo.</strong> Khi bật mạch lần đầu (bring-up), người ta đo chân bằng đồng hồ hoặc máy hiện sóng/phân tích logic (bài 10.4) để chắc chân đổi mức đúng như thanh ghi nói, và dùng debugger nhìn trực tiếp giá trị các thanh ghi.</li>
<li><strong>Ở mức học:</strong> viết “thẻ chân” cho đồ án nhóm: mỗi chân dùng ghi chân Arduino, cổng AVR, thanh ghi/bit, chiều (vào/ra), và LED/nút nào nối vào; để cả nhóm dùng chung.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“Memory-mapped I/O là gì? Khác gì với port-mapped I/O?”</strong> — Ngoại vi được gán địa chỉ trong cùng không gian địa chỉ với bộ nhớ, nên CPU dùng lệnh đọc/ghi bộ nhớ để nói chuyện với nó. Port-mapped dùng không gian địa chỉ riêng và lệnh riêng (như IN/OUT của x86). AVR có cả hai cách chạm: LD/ST ở địa chỉ dữ liệu, IN/OUT ở địa chỉ I/O. Nói thêm: Cortex-M thuần ánh xạ bộ nhớ.</li>
<li><strong>“Vì sao thanh ghi phải khai báo <code>volatile</code>?”</strong> — Vì giá trị có thể đổi do phần cứng ngoài chương trình, và mỗi lần ghi có tác dụng thật. Không <code>volatile</code>, trình biên dịch có thể gộp hoặc bỏ lần đọc/ghi, hoặc giữ giá trị trong thanh ghi CPU thay vì đọc lại. Mở rộng ở bài 6.1.</li>
<li><strong>“Đọc một nút bấm trên AVR bằng thanh ghi, từng bước?”</strong> — Đặt bit DDR = 0 (ngõ vào), PORT = 1 (bật pull-up), rồi đọc bit tương ứng của <em>PIN</em> (không phải PORT); nhấn nút kéo chân về 0. Tên thanh ghi thật đi kèm: <code>DDRD &amp;= ~(1&lt;&lt;DDD2); PORTD |= (1&lt;&lt;PORTD2); if (!(PIND &amp; (1&lt;&lt;PIND2)))…</code>.</li>
<li><strong>“<code>PORTB |= x</code> có an toàn khi có ngắt không?”</strong> — Không phải lúc nào. Nếu biên dịch ra một lệnh SBI thì nguyên tử; nếu thành ba bước đọc–sửa–ghi và ISR cũng sửa PORTB thì có thể mất cập nhật. Cách xử lý: tắt ngắt quanh đoạn đó, chỉ cho một bên (ISR hoặc main) sửa một cổng, hoặc dùng thanh ghi bật/xoá riêng (BSRR ở STM32).</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">Bài 5.1</a> cho bản đồ chip và bus; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a> dạy kỹ nhị phân, hex và phép toán bit dùng ở đây; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">bài 5.4</a> nói chương trình C trở thành mã máy ghi vào các địa chỉ này ra sao.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">Bài 6.1</a> về <code>volatile</code> và kiểu cố định độ rộng; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">bài 6.2</a> đo tốc độ ghi thanh ghi so với <code>digitalWrite</code> và cách viết lớp bọc.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">Bài 7.1</a> về giới hạn dòng của chân và nhóm chân; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a> về ngắt, vùng găng và lỗi đua dữ liệu như ở mục 7.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">Bài 2.5</a> (đọc datasheet), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> (cổng CMOS bên trong mạch ngõ ra), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a> (pull-up, mức logic).</li>
<li>Đọc thêm: <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> (địa chỉ, bus, tập lệnh), <a href="/courses/programming-fundamentals">PRF192 Nhập môn lập trình C</a> (con trỏ, toán tử bit), <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> (cách tìm lỗi “thỉnh thoảng mới xảy ra”).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-thanh-ghi-gia.c</code> theo mục “Chạy thử”. Trong <code>main</code>, thêm một lệnh <code>DDRB |= (1 &lt;&lt; 0);</code> sau dòng <code>DDRB |= (1 &lt;&lt; DDB5);</code> (kèm <code>step("DDRB |= (1 &lt;&lt; 0);")</code>), chạy lại và đọc cột DDRB.</li>
<li>Chạy <code>04-ban-do-chan.c</code>; tìm trong output chân A3 và chân D6, ghi ra giấy cổng, mặt nạ, địa chỉ PORTx; rồi viết đúng dòng C tương đương <code>digitalWrite</code> cho hai chân đó.</li>
<li>Chạy <code>05-doc-sua-ghi.c</code>. Trong hàm <code>run</code>, tìm ba nhánh <code>k == 0</code>, <code>k == 1</code>, <code>else</code> ứng với ba bước nạp, hoặc, ghi; rồi giải thích bằng lời (viết vào một dòng bình luận) vì sao ISR chạy <em>sau bước 1</em> làm mất bit 1.</li>
<li>Trên Wokwi, lắp sketch 2 (mục 🔌 b), chạy, và chụp lại hai dòng Serial khi nhả nút và khi nhấn nút.</li>
<li>Trên Wokwi, dán sketch 4 và so kết quả với output demo 06 (mục 9).</li>
</ol>
<p><strong>Đạt khi:</strong> (1) output của bước 1 có DDRB = <code>00100001</code> sau lệnh mới; (2) bạn viết ra <code>PORTC |= 0x08</code> cho A3 và <code>PORTD |= 0x40</code> cho D6, và biết hai dòng đó đúng nhờ cột “mask” của demo 04; (3) output của bước 3 có dòng cuối <code>2/4 voi 3 buoc, 0/2 voi 1 lenh</code> và lời giải thích của bạn nói rõ: bước 3 ghi lại bản sao <code>reg</code> đã nạp <em>trước</em> khi ISR chạy, nên đè mất bit của ISR; (4) Serial ở bước 4 có <code>PIND2 = 1</code> khi nhả và <code>PIND2 = 0</code> khi nhấn; (5) bước 5 in ra UBRR0 khớp một trong hai công thức ở demo 06.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Register (thanh ghi)</span><span class="v">Ô nhớ nhỏ, thường 8 bit, mỗi bit có nghĩa riêng; thanh ghi I/O điều khiển hoặc báo trạng thái một ngoại vi.</span></div>
<div class="kv"><span class="k">Memory-mapped I/O (vào/ra ánh xạ bộ nhớ)</span><span class="v">Ngoại vi có địa chỉ trong cùng không gian địa chỉ với bộ nhớ, nên đọc/ghi địa chỉ đó là điều khiển ngoại vi.</span></div>
<div class="kv"><span class="k">DDR (thanh ghi hướng dữ liệu)</span><span class="v">Mỗi bit chọn chân là ngõ ra (1) hay ngõ vào (0).</span></div>
<div class="kv"><span class="k">PORT (thanh ghi dữ liệu cổng)</span><span class="v">Ngõ ra: mức muốn xuất. Ngõ vào: bật (1) hoặc tắt (0) pull-up.</span></div>
<div class="kv"><span class="k">PIN (thanh ghi chân vào)</span><span class="v">Đọc mức điện thật trên chân; ghi 1 đảo bit PORT tương ứng (ATmega328P).</span></div>
<div class="kv"><span class="k">Mask (mặt nạ bit)</span><span class="v">Số có bit 1 đúng ở các vị trí cần động tới, ví dụ <code>1 &lt;&lt; 5</code> = 0x20.</span></div>
<div class="kv"><span class="k">Read-modify-write (đọc–sửa–ghi)</span><span class="v">Đọc thanh ghi, sửa một bit trên bản sao, ghi lại; có thể mất cập nhật nếu bị ngắt xen giữa.</span></div>
<div class="kv"><span class="k">Atomic (nguyên tử)</span><span class="v">Thao tác không thể bị chia nhỏ hay bị ngắt xen vào giữa; ví dụ lệnh SBI.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thanh ghi I/O là ô nhớ 8 bit có địa chỉ cố định; mỗi bit là một công tắc nối với một chân hoặc một chức năng của ngoại vi.</li>
<li>Vào/ra ánh xạ bộ nhớ: ghi vào một địa chỉ điều khiển cả nhóm chân của một cổng cùng lúc; <code>digitalWrite(13, HIGH)</code> thực chất là <code>*(volatile uint8_t *)0x25 |= 0x20</code> trên ATmega328P.</li>
<li>Mỗi cổng AVR có ba thanh ghi liền nhau PINx, DDRx, PORTx: DDR chọn hướng, PORT đặt mức ra hoặc bật pull-up, PIN đọc mức thật (và ghi 1 để đảo PORT).</li>
<li>Đọc PORT khi muốn biết mức chân là lỗi kinh điển; luôn đọc PIN. Chọn thứ tự ghi DDR và PORT để chân chỉ đi qua trạng thái an toàn (pull-up hoặc đúng mức ngõ ra), không bao giờ qua trạng thái xung đột.</li>
<li>Dùng <code>|=</code>, <code>&amp;= ~</code>, <code>^=</code> để đổi một bit; dùng <code>=</code> sẽ xoá các bit khác. Đọc–sửa–ghi có thể mất cập nhật khi bị ngắt xen, nên cần SBI/CBI, tắt ngắt, hoặc thanh ghi bật/xoá riêng.</li>
<li>Datasheet là bản đồ: tìm tên thanh ghi, địa chỉ, tên bit, R/W, giá trị ban đầu; viết mã bằng tên bit, và cô lập mã thanh ghi vì nó phụ thuộc từng chip.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip/Atmel 7810)</span><span class="lc-sub">Nguồn của bài: chương I/O-Ports (DDRx/PORTx/PINx, bảng Port Pin Configurations), USART0, bảng tóm tắt thanh ghi. Mở và tự tra PORTB.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Sơ đồ chân và tài liệu sơ đồ nguyên lý để đối chiếu chân Arduino với cổng AVR.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs</span><span class="lc-sub">Cách dựng sơ đồ, thêm nút bấm và LED, mở Serial Monitor cho bốn sketch trong bài.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up resistors</span><span class="lc-sub">Giải thích pull-up bằng hình, bổ sung cho bảng chân trị ở mục 4.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng mạch pull-up và công tắc ngay trên trình duyệt để thấy điện áp chân.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — GPIO (Espressif)</span><span class="lc-sub">So sánh cách ESP32 điều khiển chân với DDR/PORT/PIN của AVR.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Binary, hex and bit masks in C|||5.3 — Nhị phân, hex và mặt nạ bit trong C",
      slug: "emb-5-3-nhi-phan-bit",
      type: "LESSON",
      isFreePreview: true,
      description: "Học đổi cơ số, bốn phép bit & | ^ ~ và phép dịch, bốn công thức bật/tắt/đảo/đọc một bit, đọc–ghi trường nhiều bit (ADCSRA, UCSR0C), macro và các cái bẫy của C, bằng demo chạy thật và sketch Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Binary, hex and bit masks in C</span>
<h2>To change exactly one switch in a register without touching the other seven, you need to read binary and hex, know the four bit operators &amp; | ^ ~ and the shifts, and think of a mask as a card with holes punched in it</h2>
<p class="lead">Lesson 5.2 showed that driving a pin is just writing a number to an address. This lesson teaches the missing part: how that number is written (binary, hex), and how to change <em>one bit</em> or <em>a group of bits</em> without breaking the others. You get four formulas for life (set, clear, toggle, read a bit), a way to read and write a multi-bit field (like the divisor of the ADC), the traps in C that make correct-looking code wrong, and you try it all with twelve real programs on your computer plus four sketches in Wokwi, no hardware needed.</p>

<h3>0. Why we need it: flip one switch without touching the other seven</h3>
<p><strong>Everyday picture.</strong> Remember the wall panel with eight switches from lesson 5.2. Now you want to turn on lamp number 5. If you wipe the whole panel and set it again from scratch, the other seven lamps go off, right when someone in the room needs them. What you want is: <em>look at the current state, change exactly one switch, keep everything else</em>. Bit operations do exactly that.</p>
<p>The picture above shows a sheet of cardboard with a few square holes laid over a row of eight switches; only the switches under the holes can be reached. If the picture is missing, imagine it: the card hides seven switches and leaves one hole. You flip the switch under the hole and the hidden ones stay put. In C that card is called a <strong>bit mask</strong>: a number whose 1 bits are the “holes” and whose 0 bits are the “covered” spots.</p>
<p>You meet this in very familiar places:</p>
<ul>
<li><strong>Your IOT102 lab at school.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">Already covered in IOT102 4.2</a>: driving many LEDs with an array and a <code>digitalWrite</code> loop. Here you do the same job with <em>one</em> assignment on a whole byte (section 10).</li>
<li><strong>Reading a sensor.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>: <code>analogRead</code> returns 0–1023. That 10-bit number lives in <em>two</em> 8-bit registers and must be joined (section 8).</li>
<li><strong>Borrowing a KIT from the library, going on OJT.</strong> A datasheet writes everything in hex and bit tables: “bit 7 = ADEN, bits 2..0 = ADPS”. Reading that table is reading the chip.</li>
<li><strong>Moving from Node.js to chips.</strong> You have already met bit operations in file permissions like <code>chmod 755</code> or when packing several flags into one integer. Section 9 shows it is the same technique.</li>
</ul>
<p>Order of the lesson: (1) changing number bases, (2) signed numbers, (3) the four bit operators, (4) shifts, (5) set/clear/toggle/read one bit, (6) multi-bit fields, (7) macros, (8) joining and splitting bytes, (9) bit operations in Node.js, (10) the traps of C, then firmware code, simulation, how it is done at a company, and interview questions. Lesson 5.2 explained <em>why</em> registers exist; this one teaches <em>how to write</em> to them. The next one (5.4) goes on: how your C code becomes machine code and gets loaded into the chip.</p>
<div class="callout warn"><p><strong>Safety.</strong> Everything in this lesson runs on your computer and in the browser. If you have a real kit: (1) writing one wrong bit in a direction register (DDR) can turn a pin that is wired to a button into an output and cause a conflict, so read the register table carefully before writing (lesson 5.2, section 4); (2) LEDs always get a current-limiting resistor, and never wire a motor or a relay straight to a microcontroller pin; (3) 220 V mains is not to be touched without a trained person guiding you, simulate it or use an isolated relay module; (4) static electricity can damage chip pins, so touch a grounded metal object before handling a board.</p></div>

<h3>1. Changing number bases: binary, decimal, hex</h3>
<p>A <strong>bit</strong> (binary digit) is only 0 or 1: switch off or on, low or high voltage. A group of 8 bits is a <strong>byte</strong>. The same number can be written three ways:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Decimal (base 10)</span><span class="v">The way people are used to: 0–9, each place is worth 10 times the place to its right (ones, tens, hundreds…).</span></div>
<div class="kv"><span class="k">Binary (base 2)</span><span class="v">Only 0 and 1, each place is worth 2 times the place to its right: 1, 2, 4, 8, 16, 32, 64, 128. Written in C with the prefix <code>0b</code>.</span></div>
<div class="kv"><span class="k">Hexadecimal (hex, base 16)</span><span class="v">16 symbols: 0–9 then A=10, B=11, C=12, D=13, E=14, F=15. Written in C with the prefix <code>0x</code>.</span></div>
</div>
<p><strong>Binary to decimal</strong>: every 1 bit contributes the value of the place it sits in; add them up. For <code>1011 0101</code> (split in two to read it easily): 128 + 32 + 16 + 4 + 1 = 181. <strong>Decimal to binary</strong>: divide by 2 repeatedly, write down the remainders, then read the remainders <em>from the bottom up</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Divide 37 by 2</span><span class="lz-d">37 = 2 × 18 + <strong>1</strong>. The remainder 1 is bit 0 (the ones place).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Keep dividing the quotient by 2</span><span class="lz-d">18 = 2 × 9 + <strong>0</strong>; 9 = 2 × 4 + <strong>1</strong>; 4 = 2 × 2 + <strong>0</strong>; 2 = 2 × 1 + <strong>0</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stop when the quotient is 0</span><span class="lz-d">1 = 2 × 0 + <strong>1</strong>. Six remainders: 1, 0, 1, 0, 0, 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read them in reverse, bottom to top</span><span class="lz-d">The result is <code>100101</code>, which is 37. Pad zeros on the left to 8 bits: <code>0010 0101</code>.</span></div>
</div>
<p>Demo 01 does exactly that (code in <code>chay/emb-5-3-nhi-phan-bit/01-doi-co-so.c</code>): a table of numbers, the divide-by-2 algorithm for 37, the place-value sum for <code>0xB5</code>, and the table of the 16 hex digits.</p>
<div class="out">== A. Cung mot so, ba cach viet ==
thap-ph  nhi phan    hex   
0        0000 0000   0x00
1        0000 0001   0x01
5        0000 0101   0x05
10       0000 1010   0x0A
15       0000 1111   0x0F
16       0001 0000   0x10
32       0010 0000   0x20
37       0010 0101   0x25
100      0110 0100   0x64
127      0111 1111   0x7F
128      1000 0000   0x80
181      1011 0101   0xB5
255      1111 1111   0xFF</div>
<div class="out">== B. Doi 37 sang nhi phan: chia 2 lay du ==
37 / 2 = 18 du 1
18 / 2 =  9 du 0
 9 / 2 =  4 du 1
 4 / 2 =  2 du 0
 2 / 2 =  1 du 0
 1 / 2 =  0 du 1
doc cac so du tu duoi len: 100101

== C. Doi 0xB5 sang thap phan: cong gia tri vi tri ==
bit 7 = 1  x 128 = 128
bit 6 = 0  x  64 =   0
bit 5 = 1  x  32 =  32
bit 4 = 1  x  16 =  16
bit 3 = 0  x   8 =   0
bit 2 = 1  x   4 =   4
bit 1 = 0  x   2 =   0
bit 0 = 1  x   1 =   1
tong = 181

== D. Hex = moi chu so la dung 4 bit ==
0=0000  1=0001  2=0010  3=0011
4=0100  5=0101  6=0110  7=0111
8=1000  9=1001  A=1010  B=1011
C=1100  D=1101  E=1110  F=1111
0xB5 -&gt; B=1011, 5=0101 -&gt; 1011 0101</div>
<p>Why do embedded people write hex more than binary? The last table shows that <strong>each hex digit is exactly 4 bits</strong> (a <em>nibble</em>, half a byte). A byte is therefore always <em>two</em> hex digits, and you convert back and forth without calculating: <code>0xB5</code> = B (1011) joined with 5 (0101) = <code>1011 0101</code>. That is why datasheets write addresses like <code>0x25</code> and register values like <code>0x87</code>: short, yet you can still see the bits.</p>
<p>Memorize four values as landmarks and derive the rest: <code>0x0F</code> = the low 4 bits set; <code>0xF0</code> = the high 4 bits set; <code>0x80</code> = only bit 7; <code>0xFF</code> = all 8 bits set (255). And remember that n bits hold exactly 2<sup>n</sup> values: 8 bits count from 0 to 255, 10 bits (like the UNO's ADC) from 0 to 1023, 16 bits from 0 to 65535.</p>
<pre><code class="language-c">uint8_t a = 0b00100000;   // binary: only bit 5 is 1
uint8_t b = 0x20;         // hex: the same value
uint8_t c = 32;           // decimal: the same value
// a, b, c are all 32</code></pre>
<div class="callout ok"><p><strong>Three bits of C to know.</strong> <code>0b…</code> is a binary notation that the GCC compiler (the one Arduino uses) understands; the C standard only officially accepts it from C23, so code that must build on any older compiler can use hex. <code>uint8_t</code> is an unsigned integer of exactly 8 bits (0–255), declared in <code>&lt;stdint.h&gt;</code>. A number with the <code>0x</code> or <code>0b</code> prefix is only a way of <em>writing</em>; inside the chip there are only bits.</p></div>

<h3>2. Signed numbers: the same bits, two ways to read them</h3>
<p>A byte can be an <em>unsigned</em> number (0–255) or a <em>signed</em> number (−128 to 127). The chip does not tell them apart; the <em>type of the variable</em> you declare decides how it is read. The most common way to represent negative numbers is <strong>two's complement</strong>: bit 7 is the sign bit, and negating a number = <em>flip all the bits, then add 1</em>. Check: 5 = <code>0000 0101</code>, flipped is <code>1111 1010</code>, add 1 to get <code>1111 1011</code> = 0xFB, read as signed it is −5.</p>
<div class="out">== Cung mot byte, hai cach doc ==
byte   uint8_t    int8_t   
0x00   0          0        
0x01   1          1        
0x7F   127        127      
0x80   128        -128     
0xFB   251        -5       
0xFF   255        -1       

== Bu hai: doi dau = dao het bit roi cong 1 ==
5 = 0x05, ~5 = 0xFA, ~5+1 = 0xFB, doc co dau = -5

== Cong 100 + 100 trong 8 bit ==
uint8_t: 100 + 100 = 200 (that ra la 200)
int8_t : 100 + 100 = -56 (bit 7 bang 1 nen doc thanh am)
(sa + sb) tinh trong int = 200; chi khi ep lai (int8_t) moi ra -56</div>
<p>Two things to remember. First, <code>0xFF</code> is 255 or −1 depending on the type. Second, stored in 8 bits, 100 + 100 does not stay 200 for the signed type: bit 7 turns on and the byte reads as −56. Careful, though: the addition itself is not done in 8 bits. C first promotes both operands to <code>int</code>, so <code>sa + sb</code> is 200; −56 appears only when that result is assigned or cast back into an <code>int8_t</code> (the last line of the demo shows both numbers; the conversion is implementation-defined for a value that does not fit, and on common compilers it simply keeps the low 8 bits). This same promotion to <code>int</code> is trap 1 in section 10. For registers <strong>always use an unsigned type</strong> (<code>uint8_t</code>), because a register is a row of switches, not a signed number. In section 10 you will see that shifting a signed number to the right is even harder to predict.</p>

<h3>3. The four bit operators: &amp;, |, ^, ~</h3>
<p>A bit operation acts on <em>each pair of bits in the same position</em> of two numbers, all at once, with no carry from one bit to the next. The four basic operators follow the truth tables of logic gates:</p>
<div class="kv-grid">
<div class="kv"><span class="k">&amp; (AND)</span><span class="v">The result is 1 only when <em>both</em> bits are 1. Use it to <strong>keep</strong> some bits and clear the rest to 0.</span></div>
<div class="kv"><span class="k">| (OR)</span><span class="v">The result is 1 when <em>at least one</em> bit is 1. Use it to <strong>force</strong> bits to 1.</span></div>
<div class="kv"><span class="k">^ (XOR, exclusive or)</span><span class="v">The result is 1 when the two bits <em>differ</em>. Use it to <strong>flip</strong> bits.</span></div>
<div class="kv"><span class="k">~ (NOT)</span><span class="v">Flips <em>every</em> bit of a number: 0 becomes 1, 1 becomes 0. It takes only one operand.</span></div>
</div>
<p>With the card-with-holes picture: call the row of switches <code>a</code> and the card the mask <code>m</code> (a 1 bit = a hole). <code>a &amp; m</code> means “look only through the holes, treat everything else as 0”. <code>a | m</code> means “turn on every switch under a hole, touch nothing else”. <code>a ^ m</code> means “flip every switch under a hole”. Demo 03 (<code>03-toan-tu-bit.c</code>) prints the truth tables and then tries them on real 8-bit numbers:</p>
<div class="out">== A. Bang chan tri tung bit ==
a b | a&amp;b a|b a^b | ~a
0 0 |  0   0   0  |  1
0 1 |  0   1   1  |  1
1 0 |  0   1   1  |  0
1 1 |  1   1   0  |  0

== B. Tam 8 bit: a = 0xB5, mat na m = 0x0F ==
a          1011 0101  (0xB5)
m          0000 1111  (0x0F)
a &amp; m      0000 0101  (0x05)
a | m      1011 1111  (0xBF)
a ^ m      1011 1010  (0xBA)
~a         0100 1010  (0x4A)

== C. Cung mat na m = 0x24 (bit 5 va bit 2) len a = 0xB5 ==
a          1011 0101  (0xB5)
m          0010 0100  (0x24)
a &amp; m      0010 0100  (0x24)
a | m      1011 0101  (0xB5)
a ^ m      1001 0001  (0x91)</div>
<p>Read the last three blocks carefully. With the mask <code>0x0F</code>, <code>a &amp; m</code> keeps the low nibble <code>0101</code>; <code>a | m</code> forces the low nibble to <code>1111</code>; <code>a ^ m</code> flips the low nibble to <code>1010</code>. With the mask <code>0x24</code> (bit 5 and bit 2): <code>a | m</code> changes nothing because those two bits in <code>a</code> were already 1, while <code>a ^ m</code> flips them to 0, exactly as the truth table says.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your C code</span><span class="lz-v"><code>PORTB |= 0x20;</code> one line, three steps: read, OR, write (lesson 5.2, section 7).</span></div>
<div class="lz-layer"><span class="lz-k">AVR machine code</span><span class="lz-v">The OR instruction (or an instruction that sets a single bit directly, if the register is in the low address area), the AND instruction, the EOR (XOR) instruction, the COM instruction (flip every bit).</span></div>
<div class="lz-layer"><span class="lz-k">ALU (arithmetic-logic unit inside the core)</span><span class="lz-v">Takes two bytes and returns one byte. Its logic part is eight AND/OR/XOR gate sets working in parallel, one per bit, so all 8 bits finish in the same instruction.</span></div>
<div class="lz-layer"><span class="lz-k">CMOS logic gates</span><span class="lz-v">Each gate is built from a few transistors (↪ lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>): AND, OR, XOR are just ways of combining NAND and NOT gates.</span></div>
</div>
<p><strong>Inside the chip.</strong> A bit operation is the cheapest thing a CPU can do: there is no carry rippling from one bit to the next as in addition, so each bit needs only its own gate. That is why every I/O register is handled with bit operations: fast, cheap, and a natural fit for “one switch per bit”. About <code>~</code>, remember: in C, <code>~</code> works on <em>integers wider than 8 bits</em> (section 10), so you usually have to cast the result back to <code>uint8_t</code> as in the code below.</p>
<pre><code class="language-c">uint8_t x = 0xB5;              // 1011 0101
uint8_t y = x &amp; 0x0F;          // keep the low 4 bits: 0000 0101 = 0x05
uint8_t z = x | 0x0F;          // force the low 4 bits to 1: 1011 1111 = 0xBF
uint8_t w = x ^ 0x0F;          // flip the low 4 bits: 1011 1010 = 0xBA
uint8_t n = (uint8_t)~x;       // flip all 8 bits: 0100 1010 = 0x4A</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>&amp;&amp;</code> instead of <code>&amp;</code> (or <code>||</code> instead of <code>|</code>).</strong> <code>&amp;&amp;</code> is the logical operator: “are both sides non-zero?” and it returns only 0 or 1. <code>0x01 &amp;&amp; 0x02</code> is 1, but <code>0x01 &amp; 0x02</code> is 0 because no bit matches. The code <code>if (PIND &amp;&amp; 0x04)</code> becomes “PIND is non-zero”, always true as soon as any pin is high. How to avoid it: when working with registers use only the single symbol, and re-read every line asking “do I want to compare bit by bit, or ask true/false?”. Demo 08 (section 10) prints exactly these two results.</p></div>

<h3>4. Shifts: &lt;&lt; and &gt;&gt;</h3>
<p><code>x &lt;&lt; n</code> shifts all the bits of <code>x</code> to the <em>left</em> by n places, filling n zero bits on the right. <code>x &gt;&gt; n</code> shifts to the <em>right</em>, and the bits that fall off the right end are lost. For unsigned numbers: shifting left by n is multiplying by 2<sup>n</sup> (if nothing overflows), shifting right by n is dividing by 2<sup>n</sup> and keeping the whole part. The most important point for this lesson: <strong><code>1 &lt;&lt; n</code> is how you build a mask with only bit n set</strong>. Demo 04 (<code>04-dich-bit.c</code>):</p>
<div class="out">== A. Mat na mot bit: 1 &lt;&lt; n ==
n   1&lt;&lt;n       hex   thap-phan
0   0000 0001  0x01  1
1   0000 0010  0x02  2
2   0000 0100  0x04  4
3   0000 1000  0x08  8
4   0001 0000  0x10  16
5   0010 0000  0x20  32
6   0100 0000  0x40  64
7   1000 0000  0x80  128

== B. Dich 1 bit = nhan/chia 2 ==
x = 13
x &lt;&lt; 1 = 26
x &lt;&lt; 2 = 52
x &lt;&lt; 3 = 104
x &gt;&gt; 1 = 6
x &gt;&gt; 2 = 3

== C. Tach hai nibble cua 0xB5 ==
nibble cao = (v &gt;&gt; 4) &amp; 0x0F = 0xB
nibble thap = v &amp; 0x0F = 0x5

== D. Dich trai trong 8 bit: bit 7 roi mat ==
0xB5 = 1011 0101
&lt;&lt; 1  = 0110 1010 (0x6A), bit 7 cu bi mat</div>
<p>Table A is the one you will use all the time: bit 0 is <code>0x01</code>, bit 5 is <code>0x20</code>, bit 7 is <code>0x80</code>. In C code, <code>(1 &lt;&lt; 5)</code> for bit 5 of PORTB is just a way to <em>write 0x20 without computing it yourself</em>, and it reads as “bit number 5”. Part D reminds you of a limit of 8 bits: shifting left pushes bit 7 out of the byte. Part C is the nibble-splitting technique: <code>(v &gt;&gt; 4) &amp; 0x0F</code> takes the 4 high bits, <code>v &amp; 0x0F</code> takes the 4 low bits. You will reuse it when reading “fields” in section 6.</p>
<p><strong>Inside the chip.</strong> The AVR shifts one bit at a time (the LSL/LSR instructions) and has no multi-bit shifter in one instruction. So <code>1 &lt;&lt; 5</code> with a fixed 5 is computed by the compiler at build time: at run time only the number <code>0x20</code> is left and no instruction is spent. But <code>1 &lt;&lt; n</code> where <code>n</code> is a variable runs much slower because it has to loop. That is also why you should use fixed numbers for registers.</p>

<h3>5. Set, clear, toggle, read one bit: four formulas for life</h3>
<pre><code class="language-c">reg |=  (1 &lt;&lt; n);              // SET bit n (make it 1)
reg &amp;= ~(1 &lt;&lt; n);              // CLEAR bit n (make it 0)
reg ^=  (1 &lt;&lt; n);              // TOGGLE (flip) bit n
if (reg &amp; (1 &lt;&lt; n)) { }        // READ: is bit n currently 1?
int v = (reg &gt;&gt; n) &amp; 1;        // READ bit n as 0 or 1</code></pre>
<p>Why do these four formulas work? Look at each bit of <code>reg</code> with the mask <code>m</code>:</p>
<ul>
<li><strong>Set = OR with the mask.</strong> Where <code>m</code> is 0: OR with 0 keeps the bit. Where <code>m</code> is 1: OR with 1 always gives 1.</li>
<li><strong>Clear = AND with the <em>inverted mask</em>.</strong> AND with 1 keeps the bit, AND with 0 always gives 0. To clear exactly bit n we need a number with bit n equal to 0 and the other seven equal to 1. That is exactly <code>~(1 &lt;&lt; n)</code>.</li>
<li><strong>Toggle = XOR with the mask.</strong> XOR with 0 keeps the bit, XOR with 1 flips it.</li>
<li><strong>Read = AND with the mask, then check for non-zero or shift down to the ones place.</strong></li>
</ul>
<pre><code class="language-c">// Clear bit 5 of reg = 0010 1001, step by step:
// 1 &lt;&lt; 5     = 0010 0000   (only bit 5 is 1)
// ~(1 &lt;&lt; 5)  = 1101 1111   (only bit 5 is 0: the "hole" sits on the bit to clear)
// reg &amp; ...  = 0000 1001   (bit 5 becomes 0, the other seven keep their value)</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick the bit: 1 &lt;&lt; 5</span><span class="lz-d">The mask <code>0010 0000</code>: only bit 5 is 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Invert the mask: ~</span><span class="lz-d">It becomes <code>1101 1111</code>: only bit 5 is 0, the card is turned inside out.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">AND with the register</span><span class="lz-d">Bit 5 meets 0 so it becomes 0; the other seven meet 1 so they stay.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write the result back to the register</span><span class="lz-d">The whole byte is written back (read-modify-write, lesson 5.2 section 7).</span></div>
</div>
<p>Demo 05 runs these formulas on the “fake register” <code>PORTB</code> (a <code>uint8_t</code> variable): <strong>the code is identical to real AVR code</strong>, the only difference is that PORTB here is an ordinary variable. Each line prints the statement and the 8-bit state after it. Part C deliberately shows three <em>wrong</em> ways with the same intent of “set bit 5”:</p>
<div class="out">== A. Bon thao tac kinh dien, bat dau PORTB = 0000 1001 ==
PORTB |= (1 &lt;&lt; 5)                            PORTB = 0010 1001 (0x29)
PORTB &amp;= ~(1 &lt;&lt; 0)                           PORTB = 0010 1000 (0x28)
PORTB ^= (1 &lt;&lt; 3)                            PORTB = 0010 0000 (0x20)
PORTB ^= (1 &lt;&lt; 3)                            PORTB = 0010 1000 (0x28)
doc bit 5: (PORTB &gt;&gt; 5) &amp; 1 = 1
doc bit 0: (PORTB &gt;&gt; 0) &amp; 1 = 0

== B. Nhieu bit mot lan ==
PORTB |= (1 &lt;&lt; 1) | (1 &lt;&lt; 2) | (1 &lt;&lt; 4)      PORTB = 0001 0110 (0x16)
PORTB &amp;= ~((1 &lt;&lt; 1) | (1 &lt;&lt; 2))              PORTB = 0001 0000 (0x10)
PORTB ^= (1 &lt;&lt; 0) | (1 &lt;&lt; 4)                 PORTB = 0000 0001 (0x01)

== C. Cach viet SAI (cung muc dich 'bat bit 5') ==
truoc: PORTB = 0000 1001
PORTB = (1 &lt;&lt; 5)                             PORTB = 0010 0000 (0x20)
PORTB &amp;= (1 &lt;&lt; 5)                            PORTB = 0000 0000 (0x00)
PORTB |= ~(1 &lt;&lt; 5)                           PORTB = 1101 1111 (0xDF)</div>
<p>Part A: setting bit 5 from <code>0000 1001</code> gives <code>0010 1001</code>, and the two older bits (bit 0 and bit 3) are intact. Toggling bit 3 twice returns to the old state, because flipping twice is not flipping. Part B: each line changes several bits at once by ORing masks together inside parentheses. Part C is where beginners fall:</p>
<ul>
<li><code>PORTB = (1 &lt;&lt; 5)</code> sets bit 5 <em>but also wipes every other bit</em>: the result is <code>0x20</code> and two old lamps go off.</li>
<li><code>PORTB &amp;= (1 &lt;&lt; 5)</code> keeps <em>only</em> bit 5 and wipes everything else: the <code>~</code> is missing. The result is 0x00.</li>
<li><code>PORTB |= ~(1 &lt;&lt; 5)</code> sets <em>seven</em> bits except bit 5: one <code>~</code> too many. The result is <code>0xDF</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>=</code> where <code>|=</code> or <code>&amp;=</code> was meant.</strong> <code>PORTB = (1 &lt;&lt; 5);</code> works fine in a one-LED test, then you add a second lamp on another bit and it goes dark without any error. The rule: to change <em>some bits</em>, use <code>|=</code> (set), <code>&amp;= ~</code> (clear), <code>^=</code> (toggle); use <code>=</code> only when you truly want to write the <em>whole byte</em> (section 10 has a deliberate example).</p></div>
<p>With Arduino you are used to <code>digitalWrite(13, HIGH)</code>. Lesson 5.2 showed it is equivalent to <code>PORTB |= (1 &lt;&lt; 5)</code>; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a> will measure why writing directly is faster and when it is worth doing.</p>

<div class="callout warn"><p><strong>One caution before you use these on real hardware:</strong> <code>reg |= …</code> is a read, an OR and a write, not one indivisible step. If an interrupt changes the same register or flag variable in between, its change is lost, and a variable shared with an ISR must also be <code>volatile</code>. “How it is done at a company” below gives the fixes.</p></div>

<h3>6. Bit fields: several adjacent bits carrying one number</h3>
<p>Much information does not fit in one bit. For example “clock divisor” has 8 choices, which needs 3 bits to write a number from 0 to 7. The datasheet calls a group of adjacent bits like that a <strong>field</strong>. Two operations on a field:</p>
<ul>
<li><strong>Read</strong>: shift right to position 0, then AND with a mask that has exactly <code>width</code> ones.</li>
<li><strong>Write</strong>: <em>clear the whole field first</em> with AND and the inverted mask, then OR in the new value shifted into place. If you skip the clearing step and only OR, the old bits stay stuck and mix with the new value.</li>
</ul>
<pre><code class="language-c">// Read a field: shift right to position 0, then cut with a mask of &#96;width&#96; ones
uint8_t get_field(uint8_t reg, uint8_t shift, uint8_t width) {
  uint8_t m = (uint8_t)((1u &lt;&lt; width) - 1u);        // width = 3 -&gt; m = 0000 0111
  return (uint8_t)((reg &gt;&gt; shift) &amp; m);
}
// Write a field: clear the whole field with a mask, then OR in the new shifted value
uint8_t set_field(uint8_t reg, uint8_t shift, uint8_t width, uint8_t val) {
  uint8_t m = (uint8_t)(((1u &lt;&lt; width) - 1u) &lt;&lt; shift);
  return (uint8_t)((reg &amp; ~m) | ((uint8_t)(val &lt;&lt; shift) &amp; m));
}</code></pre>
<p>The first real problem: the <strong>ADCSRA</strong> register of the ATmega328P (it controls the analog-to-digital converter, ADC; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a> already taught <code>analogRead</code>). Layout according to the ATmega328P datasheet:</p>
<table>
<thead><tr><th>Bit</th><th>7</th><th>6</th><th>5</th><th>4</th><th>3</th><th>2</th><th>1</th><th>0</th></tr></thead>
<tbody>
<tr><td>Name</td><td>ADEN</td><td>ADSC</td><td>ADATE</td><td>ADIF</td><td>ADIE</td><td>ADPS2</td><td>ADPS1</td><td>ADPS0</td></tr>
<tr><td>Meaning</td><td>enable ADC</td><td>start conversion</td><td>auto trigger</td><td>done flag</td><td>interrupt enable</td><td colspan="3">ADPS2:0 = a 3-bit field, the clock divisor for the ADC</td></tr>
</tbody>
</table>
<p>The ADPS field (ADC Prescaler Select) has this table: 0 and 1 mean divide by 2, 2 is divide by 4, 3 is divide by 8, 4 is divide by 16, 5 is divide by 32, 6 is divide by 64, 7 is divide by 128. Arduino sets 7 at start-up, so the ADC clock on a 16 MHz UNO is 16 MHz ÷ 128 = 125 kHz. The datasheet recommends an ADC clock between 50 kHz and 200 kHz for maximum resolution. Demo 06 (<code>06-truong-bit.c</code>) reads the field, then writes it while the other bits of ADCSRA do not change; part C does the same with a field in the middle of a byte (the serial frame, UCSR0C):</p>
<div class="out">== A. ADCSRA = 1000 0111 (0x87) ==
ADEN  (bit 7)      = 1
ADSC  (bit 6)      = 0
ADPS2:0 (bit 2..0) = 7 -&gt; chia 128
xung ADC = 16 MHz / 128 = 125000 Hz

== B. Doi he so chia (vi du): ghi truong, giu nguyen bit khac ==
ADPS = 7 -&gt; ADCSRA = 1000 0111 (0x87), chia 128, xung ADC =   125000 Hz
ADPS = 6 -&gt; ADCSRA = 1000 0110 (0x86), chia  64, xung ADC =   250000 Hz
ADPS = 5 -&gt; ADCSRA = 1000 0101 (0x85), chia  32, xung ADC =   500000 Hz
ADPS = 4 -&gt; ADCSRA = 1000 0100 (0x84), chia  16, xung ADC =  1000000 Hz

== C. UCSR0C cua cong noi tiep (truong o giua byte) ==
UCSR0C = 0000 0110 (0x06)
UCSZ01:0 (bit 2..1) = 3  (3 nghia la 8 bit du lieu)
UPM01:0  (bit 5..4) = 0  (0 = khong parity)
USBS0    (bit 3)    = 0  (0 = 1 bit stop)
doi UPM = 2 (chan) -&gt; 0010 0110 (0x26)  tuong ung SERIAL_8E1
doi UPM = 3 (le)   -&gt; 0011 0110 (0x36)  tuong ung SERIAL_8O1</div>
<p>Part B is an example with assumed values, no need to take it on faith: changing ADPS to 4 (divide by 16) pushes the ADC clock to 1 MHz, which measures faster but goes outside the recommended range and so is less accurate; some people use this trick when they need to read faster than <code>analogRead</code>. Look at the <code>ADCSRA</code> column: bit 7 (ADEN) is still 1, only the three low bits change. Part C shows the same technique for a field in the middle of the byte: <code>UPM01:0</code> at bits 5..4 selects parity (a check bit to detect transmission errors): 0 is none, 2 is even, 3 is odd. Writing 2 into it from the default <code>0x06</code> gives <code>0x26</code>, exactly Arduino's <code>SERIAL_8E1</code> constant. So that mysterious constant is only a number with the right bits set.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a field with <code>|=</code> and forgetting to clear it first.</strong> To change ADPS from 7 (<code>111</code>) to 4 (<code>100</code>), writing <code>ADCSRA |= 4;</code> changes nothing because <code>111 | 100 = 111</code>. You must clear the three low bits first (<code>ADCSRA &amp;= ~0x07;</code>) and only then OR in the new value. The <code>set_field</code> function above does both steps in one call.</p></div>

<h3>7. Macros: wrapping the four formulas, and the missing-parentheses trap</h3>
<p>Typing <code>reg &amp;= ~(1 &lt;&lt; n)</code> a hundred times will sooner or later go wrong. The firmware person's way is to wrap it in a <strong>macro</strong>. A macro is a <code>#define</code> line that tells the compiler: <em>before compiling, replace every occurrence of this name with this piece of text</em>. It is only text substitution, it does not understand C, so one missing pair of parentheses breaks it.</p>
<pre><code class="language-c">#define BIT(n)         (1UL &lt;&lt; (n))                // one-bit mask (32-bit: works for 8/16/32-bit registers)
#define SET_BIT(r, n)  ((r) |= BIT(n))             // set
#define CLR_BIT(r, n)  ((r) &amp;= ~BIT(n))            // clear
#define TOG_BIT(r, n)  ((r) ^= BIT(n))             // toggle
#define READ_BIT(r, n) (((r) &gt;&gt; (n)) &amp; 1u)         // read</code></pre>
<p>Avr-libc (the standard C library for AVR) already has <code>_BV(n)</code> which does the job of <code>BIT(n)</code>, and Arduino has <code>bitSet</code>, <code>bitClear</code>, <code>bitRead</code>. Any of them is fine; what matters is that the whole project uses <em>one</em> style. These macros work on any register width because <code>BIT(n)</code> is <code>1UL</code> (32 bits) and nothing is cast down to 8 bits: an earlier version cast to <code>uint8_t</code>, which would silently drop the high byte of a 16-bit register such as <code>OCR1A</code>, <code>ICR1</code> or <code>TCNT1</code>. The price is that on an 8-bit AVR the compiler may use 32-bit arithmetic for the mask (the optimizer usually folds it when <code>n</code> is a constant); where that matters, use a <code>static inline</code> function typed to the register. The nicer point: these macros run on a computer, so you can <strong>test them automatically before loading them onto the chip</strong>. Demo 07 (<code>07-macro-test.c</code>) checks thirteen cases, including a 16-bit register and shows a macro missing its parentheses:</p>
<div class="out">== A. Kiem thu macro ==
PASS  r == 0x20
PASS  r == 0x21
PASS  r == 0x01
PASS  r == 0x81
PASS  r == 0x01
PASS  READ_BIT(r, 0) == 1
PASS  READ_BIT(r, 1) == 0
PASS  r == 0xF7
PASS  r == 0x80
PASS  BIT(3) == 0x08
PASS  w == 0x1000
PASS  w == 0x1008
PASS  w == 0x0008
ket qua: 13/13 PASS

== B. Macro thieu ngoac ==
5 + BIT(2)     = 9   (dung: 5 + 4 = 9)
5 + BIT_BAD(2) = 24  (sai: duoc hieu thanh (5 + 1) &lt;&lt; 2)</div>
<p>Thirteen <code>PASS</code> lines are evidence that the macros are right for the cases tried. Part B: with <code>BIT_BAD(n)</code> defined without parentheses, <code>5 + BIT_BAD(2)</code> is read as <code>5 + 1 &lt;&lt; 2</code>, and since <code>+</code> binds tighter than <code>&lt;&lt;</code> it becomes <code>(5 + 1) &lt;&lt; 2 = 24</code> instead of 9. When you compile with <code>-Wall</code>, the compiler even warns about this spot (clang says “has lower precedence”, gcc says “suggest parentheses”). Always turn warnings on.</p>
<pre><code class="language-c">#define BIT_BAD(n)  1 &lt;&lt; n        // missing parentheses: dangerous
int k = 5 + BIT_BAD(2);           // is read as 5 + 1 &lt;&lt; 2 = (5 + 1) &lt;&lt; 2 = 24, not 9</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — a macro without parentheses, or an argument with side effects.</strong> Wrap every parameter and the whole expression in parentheses, as <code>BIT</code> above does. And never call a macro with an argument like <code>n++</code>: a macro may write that argument twice, so <code>n</code> would increase twice. For more safety, use a <code>static inline</code> function (a small function the compiler pastes right at the call site); lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a> says more.</p></div>

<h3>8. Joining and splitting bytes: the ADC result, byte order, a status byte</h3>
<p>A register is only 8 bits, but data is often wider. The UNO's ADC gives a 10-bit result, so it is split over two registers: <code>ADCL</code> (low, the low 8 bits) and <code>ADCH</code> (high, the remaining 2 high bits). To get the number 0–1023 you <strong>shift the high byte up by 8 bits and OR the low byte in</strong>. The datasheet says to read ADCL <em>before</em> ADCH; Arduino's <code>analogRead</code> already does it in that order for you.</p>
<pre><code class="language-c">uint16_t adc = (uint16_t)(((uint16_t)ADCH &lt;&lt; 8) | ADCL);   // join two bytes into a 10-bit number</code></pre>
<p>One more thing: in what order does the 16-bit number <code>0x1234</code> sit in memory, <code>12 34</code> or <code>34 12</code>? Putting the low byte first is called <strong>little-endian</strong>, the high byte first is <strong>big-endian</strong>. The AVR, ARM Cortex-M in its usual mode, and most computers are little-endian; but network protocols (TCP/IP) use <em>big-endian</em> by convention, so when you send a 16-bit number over the network you must send the high byte first. Demo 09 (<code>09-ghep-byte.c</code>) does all three things, including a <em>status byte</em> that packs three pieces of information into one byte (a trick often used when sending data over a tight link like LoRa or a CAN frame, instead of a whole long JSON string):</p>
<pre><code class="language-c">uint8_t pack_status(uint8_t online, uint8_t err, uint8_t batt) {
  return (uint8_t)(((online &amp; 1u) &lt;&lt; 7) | ((err &amp; 7u) &lt;&lt; 4) | (batt &amp; 15u));
}
// bit 7 = online, bits 6..4 = error code (0..7), bits 3..0 = battery level (0..15)</code></pre>
<div class="out">== A. Ghep ADCH:ADCL thanh ket qua 10 bit ==
ADCH = 0x02, ADCL = 0xA5 -&gt; (ADCH &lt;&lt; 8) | ADCL = 677
dien ap (vi du, Vref = 5.0 V) = 677 * 5.0 / 1024 = 3.306 V

== B. Tach 16 bit thanh hai byte ==
w = 0x1234: byte cao = 0x12, byte thap = 0x34
trong bo nho may nay: 0x34 roi 0x12 (byte thap truoc = little-endian)

== C. Byte trang thai thiet bi: online(1) | loi(3) | pin(4) ==
pack(online=1, loi=5, pin=9) = 0xD9
unpack: online = 1, loi = 5, pin = 9
pack(online=0, loi=0, pin=15) = 0x0F
pack(online=1, loi=9, pin=9) = 0x99  (loi=9 qua 3 bit: bi cat con 1)</div>
<p>Part A: <code>ADCH = 0x02</code>, <code>ADCL = 0xA5</code> join into <code>(2 &lt;&lt; 8) | 0xA5 = 512 + 165 = 677</code>; with an <em>assumed</em> Vref = 5.0 V (reference voltage), 677 × 5.0 ÷ 1024 = 3.306 V. Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> teaches that division in depth. Part B: the number <code>0x1234</code> splits into <code>0x12</code> and <code>0x34</code>; the machine running the demo stores the low byte first. Part C: packing (online=1, error=5, battery=9) into <code>0xD9</code> and unpacking all three correctly. The last line is a warning: error code 9 needs 4 bits but the field is only 3 bits wide, so it is cut down to 1 and nobody tells you. The mask in <code>pack_status</code> (<code>err &amp; 7u</code>) is exactly where you decide that, and you should check the range before packing.</p>
<p>Bytes and bits on a wire come back in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">lesson 10.1 (UART)</a>; for byte order in network packets, see the course <a href="/courses/networking-for-developers">networking for developers</a>.</p>

<h3>9. Over to Node.js: the same bit operations, the same way of thinking</h3>
<p>You do not need a chip to see bit operations being useful. File permissions on Linux and Mac are three groups of 3 bits <code>rwx</code> (read, write, execute): <code>chmod 755</code> is <code>111 101 101</code>, that is <code>rwxr-xr-x</code>. Feature flags in an application are also often packed into one integer: one bit per flag. Demo 11 (<code>11-co-quyen.mjs</code>, run with Node) uses <em>the very formulas of section 5</em>:</p>
<pre><code class="language-javascript">const DARK = 1 &lt;&lt; 0, BETA = 1 &lt;&lt; 1, BILL = 1 &lt;&lt; 2;   // one bit per flag
let flags = 0;
flags |= DARK | BILL;           // set two flags
flags &amp;= ~DARK;                 // clear DARK
if (flags &amp; BILL) { /* ... */ } // is BILL set?</code></pre>
<div class="out">== A. chmod 755 la ba nhom 3 bit ==
chu so huu = 7 = 111 = rwx
nhom       = 5 = 101 = r-x
nguoi khac = 5 = 101 = r-x
chuoi quyen: rwxr-xr-x
chu so huu co ghi duoc khong? true | nguoi khac co ghi duoc khong? false

== B. Co tinh nang (feature flags) trong mot so nguyen ==
bat DARK va BILL  -&gt; 101
tat DARK          -&gt; 100
dao BETA          -&gt; 110
BILL dang bat? true | DARK dang bat? false

== C. Bay cua JavaScript: phep bit chay tren so nguyen 32 bit CO DAU ==
1 &lt;&lt; 31         = -2147483648
(1 &lt;&lt; 31) &gt;&gt;&gt; 0 = 2147483648
2 ** 32 | 0     = 0 (bit cao hon 32 bi cat)
0xFF &amp; 0x0F     = 15 | ~0 = -1 | ~0 &gt;&gt;&gt; 0 = 4294967295</div>
<p>Part C has a JavaScript-specific trap: JS bit operations always work on <em>signed</em> 32-bit integers, so <code>1 &lt;&lt; 31</code> comes out negative, and bits from the 33rd upward are cut off. Use <code>&gt;&gt;&gt; 0</code> to read the value back as unsigned. If you need more than 32 bits, use <code>BigInt</code>. This pattern is the knowledge that links your two halves: web backend (Node.js) and firmware use one idea.</p>

<h3>10. The traps of C that make correct code look wrong</h3>
<p>This section is for people who can already run the formulas and start to see strange things. Demo 08 (<code>08-bay-c.c</code>) shows five traps in one run:</p>
<div class="out">== Bay 1: ~ nang kieu len int ==
~m                 = 0xFFFFFFF0
(uint8_t)~m        = 0xF0
~m == 0xF0 ?       -&gt; SAI (so sanh int 32 bit voi 0xF0)
(uint8_t)~m == 0xF0 -&gt; dung

== Bay 2: thu tu uu tien (== manh hon &amp;) ==
reg      (reg &amp; 0x20) == 0   reg &amp; (0x20 == 0)
0x20     0                   0
0x00     1                   0
cot 2 la cach DUNG (hoi 'bit 5 tat chua?'); cot 3 la cach C doc dong 'reg &amp; 0x20 == 0'

== Bay 3: kich thuoc cua so 1 ==
tren may chay demo, sizeof(int) = 4 byte (tren AVR: 2 byte)
1u &lt;&lt; 15 = 0x8000, 1u &lt;&lt; 31 = 0x80000000
1UL &lt;&lt; 16 = 0x10000 (an toan ca khi int chi 16 bit)

== Bay 4: dich phai so co dau ==
int8_t  -16 &gt;&gt; 2 = -4   (may nay giu dau; C khong dam bao dieu nay)
uint8_t 240 &gt;&gt; 2 = 60   (luon doi 0 vao ben trai)

== Bay 5: &amp; va &amp;&amp; la hai phep khac nhau ==
0x01 &amp;  0x02 = 0  (tung bit: khong bit nao trung nhau)
0x01 &amp;&amp; 0x02 = 1  (hai ve deu khac 0 nen 'dung')</div>
<ol>
<li><strong>Trap 1: <code>~</code> promotes the type to <code>int</code>.</strong> In C, when computing, a <code>uint8_t</code> is promoted to <code>int</code> (usually 32 bits on computers and ARM, 16 bits on AVR) before the operation. So <code>~m</code> with <code>m = 0x0F</code> gives <code>0xFFFFFFF0</code>, not <code>0xF0</code>, and the comparison <code>~m == 0xF0</code> is false. The fix: cast back to 8 bits, <code>(uint8_t)~m</code>.</li>
<li><strong>Trap 2: operator precedence.</strong> In C, <code>==</code> binds tighter than <code>&amp;</code>, so <code>reg &amp; 0x20 == 0</code> is read as <code>reg &amp; (0x20 == 0)</code>, which is <code>reg &amp; 0</code>, always 0. In the “Bay 2” output: when bit 5 really is clear (<code>reg = 0x00</code>), the wrong form returns 0 (“not clear”). Always add parentheses: <code>(reg &amp; 0x20) == 0</code>.</li>
<li><strong>Trap 3: the size of the number 1.</strong> The number <code>1</code> in C is an <code>int</code>. On AVR, <code>int</code> is only 16 bits, so <code>1 &lt;&lt; 15</code> no longer fits a 16-bit signed number and <code>1 &lt;&lt; 16</code> goes past the width entirely. Use a suffix: <code>1u</code> (unsigned) or <code>1UL</code> (32-bit unsigned) when the mask is wider than 8 bits. Shifting a number by more than the width of its type is undefined behavior: the compiler is allowed to do anything.</li>
<li><strong>Trap 4: shifting a signed number right.</strong> <code>-16 &gt;&gt; 2</code> on the machine running the demo gives −4 (the sign bit is kept), but the C standard does not guarantee that; the unsigned <code>0xF0 &gt;&gt; 2</code> always gives 60. Rule: <strong>do bit operations only on unsigned types</strong>.</li>
<li><strong>Trap 5: <code>&amp;</code> is not <code>&amp;&amp;</code></strong> (section 3).</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing “it works on my computer so it works on the chip”.</strong> The same line <code>1 &lt;&lt; 15</code> works on a PC (32-bit int) and breaks on an AVR (16-bit int). When a bit function is shared between PC and chip, use fixed-width types (<code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code>) and the <code>u</code>/<code>UL</code> suffix on constants.</p></div>
<p><strong>A real incident: Ariane 5, flight 501 (4 June 1996).</strong> Europe's Ariane 5 rocket destroyed itself on its first flight. The cause recorded in the inquiry report: the inertial navigation software converted a 64-bit floating-point number to a 16-bit signed integer, the value did not fit so it <em>overflowed</em>, and the guidance software failed. This is the giant version of the <code>100 + 100 = -56</code> line in demo 02: <strong>the width of a number type is a real constraint</strong>, and a value outside the range gives no warning. The lessons for you: check the range before casting or packing, turn on compiler warnings, and test values right at the edges (0, 255, 256, −1), not only nice values.</p>

<h3>11. Firmware code: four sketches to see bit operations at work</h3>
<p>The four sketches below use the formulas above on an Arduino UNO (this part runs on Wokwi/a real board, see 🔌 below; the logic matches demo 10 and 06). Sketch 1 makes a binary counter with <em>one</em> write to PORTB, keeping the two high bits:</p>
<pre><code class="language-cpp">// Sketch 1: binary counter on 6 LEDs at D8..D13 (PB0..PB5), keep PB6, PB7 untouched
uint8_t count = 0;

void setup() {
  DDRB |= 0x3F;                              // PB0..PB5 are outputs (0x3F = 0011 1111)
}

void loop() {
  PORTB = (PORTB &amp; 0xC0) | (count &amp; 0x3F);   // write the 6-bit low field
  count++;
  delay(300);
}</code></pre>
<p>The logic of sketch 1 is checked on the computer by demo 10 (<code>10-led-chay.c</code>): the function <code>write_low6</code> is exactly the line <code>PORTB = (PORTB &amp; 0xC0) | (count &amp; 0x3F)</code>. Same code, different place to run. A row of characters shows the LEDs: <code>#</code> is lit, <code>.</code> is off, LED1 is bit 0:</p>
<div class="out">== A. Dem nhi phan tren 6 LED (PB6, PB7 gia su dang = 1 1, phai giu nguyen) ==
dem   PORTB  LED1..LED6
  0   0xC0   ......
  1   0xC1   #.....
  2   0xC2   .#....
  3   0xC3   ##....
  4   0xC4   ..#...
  5   0xC5   #.#...
  6   0xC6   .##...
  7   0xC7   ###...
  8   0xC8   ...#..
  9   0xC9   #..#..
dem 64 -&gt; 0xC0 ...... (quay ve 0, PB6 PB7 van la 1)

== B. Den chay qua lai (chaser) ==
buoc  0  0x01  #.....
buoc  1  0x02  .#....
buoc  2  0x04  ..#...
buoc  3  0x08  ...#..
buoc  4  0x10  ....#.
buoc  5  0x20  .....#
buoc  6  0x10  ....#.
buoc  7  0x08  ...#..
buoc  8  0x04  ..#...
buoc  9  0x02  .#....
buoc 10  0x01  #.....
buoc 11  0x02  .#....</div>
<p>The number 5 is <code>101</code>: LED1 and LED3 are lit. The line with 64: counting to 64 sends the 6 low bits back to 0, but <code>PB6</code> and <code>PB7</code> (assumed to be 1) stay put, because the mask <code>0xC0</code> keeps them. Part B is the chaser: each step has exactly one bit, <code>1 &lt;&lt; position</code>. Sketch 2 reads a <em>3-bit field</em> from three buttons and writes a <em>3-bit field</em> of PORTB:</p>
<pre><code class="language-cpp">// Sketch 2: three buttons on D2, D3, D4 (PD2..PD4) -&gt; a number 0..7 -&gt; three LEDs on D8..D10
void setup() {
  DDRD  &amp;= ~0x1C;        // PD2..PD4 are inputs (0x1C = 0001 1100)
  PORTD |= 0x1C;         // enable pull-up on the three pins
  DDRB  |= 0x07;         // PB0..PB2 (D8..D10) are outputs
  Serial.begin(9600);
}

void loop() {
  uint8_t pressed = ((uint8_t)~PIND &gt;&gt; 2) &amp; 0x07;   // a pressed button reads 0, so invert; then take the bit 4..2 field
  PORTB = (PORTB &amp; 0xF8) | pressed;           // write the bit 2..0 field of PORTB
  Serial.print("pressed = ");
  Serial.println(pressed);
  delay(200);
}</code></pre>
<p>The next two sketches control nothing and instead <em>ask the chip</em>. Sketch 3 reads ADCSRA and prints the divisor; sketch 4 reads the serial frame format:</p>
<pre><code class="language-cpp">// Sketch 3: ask the chip how its ADC is configured
void setup() {
  Serial.begin(9600);
  Serial.print("ADCSRA  = 0b");
  Serial.println(ADCSRA, BIN);                       // print in binary
  Serial.print("ADEN    = ");
  Serial.println((ADCSRA &gt;&gt; ADEN) &amp; 1);              // bit 7
  uint8_t ps = ADCSRA &amp; 0x07;                        // the ADPS2:0 field (3 low bits)
  Serial.print("ADPS2:0 = ");
  Serial.println(ps);
  uint16_t divisor = (ps == 0) ? 2 : (1u &lt;&lt; ps);     // datasheet table: 0 and 1 both mean divide by 2
  Serial.print("ADC clock (Hz) = ");
  Serial.println(F_CPU / divisor);
}

void loop() {}</code></pre>
<pre><code class="language-cpp">// Sketch 4: read the serial frame format from UCSR0C
void setup() {
  Serial.begin(9600);                                // the default is 8N1
  Serial.print("UCSR0C   = 0b");
  Serial.println(UCSR0C, BIN);
  Serial.print("UCSZ01:0 = ");
  Serial.println((UCSR0C &gt;&gt; UCSZ00) &amp; 0x03);         // a 2-bit field at bits 2..1
  Serial.print("UPM01:0  = ");
  Serial.println((UCSR0C &gt;&gt; UPM00) &amp; 0x03);          // a 2-bit field at bits 5..4
}

void loop() {}</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>No login needed: Wokwi runs a new project right in the browser (saving or sharing needs an account). Use an Arduino UNO for all four sketches.</p>
<p><strong>(a) Wokwi — binary counter (sketch 1).</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> and add six LEDs, each with a 220 Ω resistor in series, cathode (negative leg) to GND:</p>
<table>
<thead><tr><th>LED</th><th>⇒ through 220 Ω to the UNO pin</th><th>Bit of PORTB</th></tr></thead>
<tbody>
<tr><td>LED 1</td><td>⇒ D8</td><td>PB0</td></tr>
<tr><td>LED 2</td><td>⇒ D9</td><td>PB1</td></tr>
<tr><td>LED 3</td><td>⇒ D10</td><td>PB2</td></tr>
<tr><td>LED 4</td><td>⇒ D11</td><td>PB3</td></tr>
<tr><td>LED 5</td><td>⇒ D12</td><td>PB4</td></tr>
<tr><td>LED 6</td><td>⇒ D13</td><td>PB5</td></tr>
</tbody>
</table>
<p>Paste sketch 1 and press Start. <strong>You will see</strong> the LEDs light in increasing binary order every 300 ms, like table A of demo 10 (LED1 is the ones digit): at step 3, LED1 and LED2 are lit; at step 4, only LED3. At 64 it wraps back to all off. Try changing <code>0x3F</code> to <code>0x0F</code> (in both places) to use only four LEDs and see what happens to the top two.</p>
<p><strong>(b) Wokwi — three buttons make a number (sketch 2).</strong> In the same project, add three push buttons and three LEDs:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Button 1</td><td>one leg / other leg</td><td>⇒ D2 / GND</td></tr>
<tr><td>Button 2</td><td>one leg / other leg</td><td>⇒ D3 / GND</td></tr>
<tr><td>Button 3</td><td>one leg / other leg</td><td>⇒ D4 / GND</td></tr>
<tr><td>LED A, B, C (each LED with a 220 Ω resistor in series)</td><td>anode through 220 Ω / cathode</td><td>⇒ D8, D9, D10 / GND</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> with nothing pressed: the Serial Monitor prints <code>pressed = 0</code> and every LED is off. Hold the button on D2: <code>pressed = 1</code>, the LED on D8 lights. Hold the button on D3: <code>pressed = 2</code>, the LED on D9. Hold both D2 and D4: <code>pressed = 5</code>, LEDs on D8 and D10 light (5 = <code>101</code>). Try deleting the <code>~</code> before <code>PIND</code> and run again: the logic is inverted, because a pressed button reads 0, not 1.</p>
<p><strong>(c) Wokwi — ask the chip about the ADC (sketch 3).</strong> Only the board and the Serial Monitor are needed. <strong>You will see</strong> <code>ADCSRA  = 0b10000111</code>, <code>ADEN    = 1</code>, <code>ADPS2:0 = 7</code>, then <code>ADC clock (Hz) = 125000</code>. The last two results match demo 06: divide by 128 and 125 kHz. If the simulator gives different values, write them down and compare with the datasheet; that is a limit of simulation, not your mistake.</p>
<p><strong>(d) Wokwi — ask the chip about the serial frame (sketch 4).</strong> <strong>You will see</strong> <code>UCSR0C   = 0b110</code> (leading zeros are not printed), <code>UCSZ01:0 = 3</code> and <code>UPM01:0  = 0</code>, matching the <code>0x06</code> of demo 06. If you try <code>Serial.begin(9600, SERIAL_8E1)</code>, the default Serial Monitor (8N1) may show strange characters: both ends must use the same frame, and that is the lesson hidden in the number <code>0x26</code>.</p>
<p><strong>(e) Falstad — see the truth table with your eyes.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. In the Draw menu, find the logic gates group (Logic Gates), add an AND gate, two logic inputs (Logic Input) and one logic output (Logic Output), and connect them (menu names can differ a little between versions). <strong>You will see</strong> the output go to 1 only when both inputs are 1, exactly the <code>a&amp;b</code> column of demo 03. Change the gate to OR and then XOR to see the other two columns.</p>
<p><strong>(f) Tinkercad Circuits (if you follow the school lab).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> runs IOT102-style sketches; sketches 1 and 2 work if the simulator supports register names such as <code>PORTB</code>. If it reports a compile error, use Wokwi.</p>
<div class="callout warn"><p><strong>Limits of simulation.</strong> The simulator gets the bit logic right, but it does not show electrical noise, the synchronizer delay of PIN, or a pin that is truly damaged when you write the wrong direction register. Those must be read from the datasheet.</p></div>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>) and Node 22+ for the last demo. From the project root, compile and run demo 05:</p>
<pre><code class="language-bash"># Mac/Linux, from the project root
cc -std=c11 -Wall -O2 -o chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c
./chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao

# Windows (MinGW gcc)
gcc -std=c11 -Wall -O2 -o chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.exe chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c
chay&#92;emb-5-3-nhi-phan-bit&#92;05-bat-tat-dao.exe

# JavaScript demo (needs Node 22+)
node chay/emb-5-3-nhi-phan-bit/11-co-quyen.mjs</code></pre>
<p>Do the same for <code>01-doi-co-so</code>, <code>02-co-dau</code>, <code>03-toan-tu-bit</code>, <code>04-dich-bit</code>, <code>06-truong-bit</code>, <code>07-macro-test</code>, <code>08-bay-c</code>, <code>09-ghep-byte</code>, <code>10-led-chay</code>, <code>12-hoi-phong-van</code> (change the file name). There are no random numbers, so your output must match the blocks above character by character. When you compile <code>07-macro-test.c</code> you will see a warning about the precedence of <code>&lt;&lt;</code>: that is intended, it is exactly <code>BIT_BAD</code>. If something does not match, open the file, find the matching <code>printf</code> line and fix it until it does.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Use names, not magic numbers.</strong> In code review, <code>PORTB |= 0x20;</code> with no comment will be sent back. Acceptable code uses named constants from the vendor's header file (<code>PB5</code>, <code>ADPS0</code> on AVR; the CMSIS device file for ARM Cortex-M), like <code>PORTB |= (1 &lt;&lt; PB5);</code>.</li>
<li><strong>Test the bit functions on a computer.</strong> Pure functions such as <code>get_field</code>, <code>set_field</code>, <code>pack_status</code> touch no hardware, so they go into an automatic test suite that runs on a laptop and in CI (a system that runs the tests automatically on every code change), like demo 07. Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a> teaches more.</li>
<li><strong>The MISRA C standard.</strong> MISRA C (a set of rules for writing C in safety-critical systems, widely used in cars) has rules about the operand types of bit operations and the range of shift counts. The practical consequence: use fixed-width unsigned types and explicit casts after <code>~</code> and shifts, as in this lesson. Static analysis tools (programs that read code to find bugs without running it) check this automatically.</li>
<li><strong>Turn warnings on and treat them as errors.</strong> The flags <code>-Wall -Wextra</code> (and <code>-Werror</code> in CI) catch many of the traps of section 10, such as the precedence warning you just saw in demo 07.</li>
<li><strong>Read–modify–write is not atomic, so guard it against interrupts.</strong> <code>reg |= (1 &lt;&lt; n);</code> is one line of C but usually compiles to three steps: read the register, OR in the bit, write it back (on AVR, a bit in the low I/O range can become a single <code>sbi</code> instruction, but you cannot count on that). If an interrupt service routine (ISR) fires between the read and the write and changes the <em>same</em> register or the same flag variable, the main code then writes back its stale copy and the ISR's change is lost. The result is a bug that appears once in a million runs. Fixes: switch interrupts off around the access (<code>cli()</code> … <code>sei()</code>, or <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code> from <code>&lt;util/atomic.h&gt;</code> on AVR, which restores the previous state), or use hardware that avoids the read: on STM32 you write to the <code>BSRR</code> register (separate set and reset bits, one write, no read-modify-write). Also, any variable shared between an ISR and the main code must be declared <code>volatile</code>, or the compiler may keep it in a CPU register and never see the ISR's change. This is a classic interview question; <code>volatile</code> alone does <em>not</em> make <code>|=</code> atomic.</li>
<li><strong>Read the access type of each bit in the datasheet.</strong> Besides “read/write”, some bits are <em>cleared by writing 1 to them</em> (interrupt flags such as ADIF or the flags in TIFR0; the datasheet says so). For such a register, <code>reg |= (1 &lt;&lt; n)</code> reads the whole byte and writes it back, which can accidentally write 1 to a flag that is set and clear it. Where needed, people write the value of a single flag directly instead of using <code>|=</code>. Always read the “access” column of the register table.</li>
<li><strong>Check with instruments.</strong> At first power-up, measure the pin with a multimeter or a logic analyzer (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>) to make sure the pin changes level as the bit says.</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>“Write how to set, clear, toggle and read bit n of an 8-bit register, and explain why clearing needs the <code>~</code>.”</strong> Answer: <code>|= (1 &lt;&lt; n)</code>, <code>&amp;= ~(1 &lt;&lt; n)</code>, <code>^= (1 &lt;&lt; n)</code>, <code>(reg &gt;&gt; n) &amp; 1</code>. AND can clear a bit only if the mask has exactly that bit at 0 and the others at 1, so the mask must be the inverse of <code>1 &lt;&lt; n</code>. Add: mention casting to <code>uint8_t</code> and using unsigned types.</li>
<li><strong>“Check whether a number is a power of 2, and count its 1 bits.”</strong> Answer: <code>x != 0 &amp;&amp; (x &amp; (x - 1)) == 0</code>. Because <code>x - 1</code> flips the lowest 1 bit and the bits below it, <code>x &amp; (x - 1)</code> clears the lowest 1 bit. Repeat until it reaches 0 and count the rounds: that is the number of 1 bits. Demo 12 (<code>12-hoi-phong-van.c</code>) runs both: 8 and 64 are powers of 2 (one 1 bit), while 12 has two 1 bits and 181 has five.</li>
<li><strong>“What is wrong with <code>if (x &amp; 0x20 == 0)</code>?”</strong> Answer: <code>==</code> binds tighter than <code>&amp;</code>, so it is read as <code>x &amp; (0x20 == 0)</code>, that is <code>x &amp; 0</code>, always false. It must be written <code>(x &amp; 0x20) == 0</code>.</li>
</ol>
<div class="out">== x &amp; (x - 1) xoa bit 1 thap nhat ==
x    x (nhi phan)  x-1 (nhi phan)  x &amp; (x-1)  luy thua 2?  so bit 1
8    0000 1000   0000 0111     0000 0000   co           1
12   0000 1100   0000 1011     0000 1000   khong        2
181  1011 0101   1011 0100     1011 0100   khong        5
64   0100 0000   0011 1111     0000 0000   co           1
0    0000 0000   1111 1111     0000 0000   khong        0</div>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Previous lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers and memory-mapped I/O</a> (every bit is a switch, DDR/PORT/PIN). Next lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 From source to silicon</a> (how this C code becomes machine code).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 CMOS logic gates</a>: the four bit operators are the four logic gates you saw built from transistors.</li>
<li>The Academy course <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization and Architecture</a> teaches binary and number representation in more depth; <a href="/courses/programming-fundamentals">PRF192 Programming Fundamentals in C</a> teaches the integer types and operators in C.</li>
<li><a href="/courses/debug-co-phuong-phap">Methodical debugging</a>: when bit code is “right but behaves wrong”, printing every step in binary like this lesson's demos is the fastest way to debug.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c</code>. In <code>main</code>, right after the two “doc bit” print lines, add <code>STEP(PORTB |= (1 &lt;&lt; 7));</code> and run again.</li>
<li>Open <code>06-truong-bit.c</code> and add two lines at the end of part C: <code>bin8(set_field(even, 3, 1, 1), b);</code> and <code>printf("8E2 = %s&#92;n", b);</code> (this sets <code>USBS0</code> on the value <code>even</code> = <code>0x26</code>, meaning two stop bits).</li>
<li>Open <code>07-macro-test.c</code> and add one test line: <code>r = 0x0F; CLR_BIT(r, 2); CHECK(r == 0x0B);</code> right before the <code>printf("ket qua…</code> line, then run again.</li>
<li>On Wokwi, run sketch 1 (or sketch 2) and write down the two LED states you see.</li>
</ol><p><strong>Done when:</strong> (1) the output of step 1 has the line <code>PORTB |= (1 &lt;&lt; 7)</code> with <code>PORTB = 1010 1000 (0xA8)</code>; (2) the output of step 2 has the line <code>8E2 = 0010 1110</code> (that is 0x2E); (3) step 3 prints <code>11/11 PASS</code>; (4) with sketch 1, at count 5 exactly LED1 and LED3 are lit.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">bit, byte, nibble</span><span class="v">The smallest unit of information, a group of 8 bits, and half a byte, equal to one hex digit.</span></div>
<div class="kv"><span class="k">hexadecimal, hex</span><span class="v">Base 16, each digit exactly 4 bits; written with the prefix <code>0x</code>.</span></div>
<div class="kv"><span class="k">bitwise operator</span><span class="v">An operation on each pair of bits: <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code>, <code>&gt;&gt;</code>.</span></div>
<div class="kv"><span class="k">bit mask</span><span class="v">A number whose 1 bits sit at the positions to act on, like a card with holes.</span></div>
<div class="kv"><span class="k">bit field</span><span class="v">A group of adjacent bits carrying one number, like a 3-bit divisor.</span></div>
<div class="kv"><span class="k">two's complement</span><span class="v">A way to represent negatives: bit 7 is the sign, negating = flip the bits then add 1.</span></div>
<div class="kv"><span class="k">integer promotion</span><span class="v">C promotes <code>uint8_t</code> to <code>int</code> before computing, which makes <code>~</code> give a result wider than 8 bits.</span></div>
<div class="kv"><span class="k">endianness</span><span class="v">Low byte first (little-endian) or high byte first (big-endian) when storing a multi-byte number.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Binary, hex and decimal are three ways of writing the same number; each hex digit is exactly 4 bits, so a byte is two hex digits.</li>
<li>Four formulas to use forever: set <code>|= (1 &lt;&lt; n)</code>, clear <code>&amp;= ~(1 &lt;&lt; n)</code>, toggle <code>^= (1 &lt;&lt; n)</code>, read <code>(reg &gt;&gt; n) &amp; 1</code>.</li>
<li>A mask is like a card with holes: AND keeps, OR sets, XOR flips the bits under the holes and leaves the rest alone.</li>
<li>Multi-bit field: read with a shift then AND; write by clearing the whole field and then ORing the new shifted value.</li>
<li>Do bit operations only on fixed-width unsigned types; wrap macros in parentheses, cast after <code>~</code>, and remember that <code>~</code>/shifts may promote to <code>int</code>.</li>
<li>Test bit functions on a computer before loading them onto the chip; a wrong number width can be very expensive, as Ariane 5 showed.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">The register tables for ADCSRA and UCSR0C and the ADPS table are in here; find them yourself and compare with this lesson.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN — bitwise operators in JavaScript</span><span class="lc-sub">The same bit operations but on JS's signed 32-bit numbers; read it to understand the trap in section 9.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to build a circuit, add buttons and LEDs, and open the Serial Monitor to run this lesson's four sketches.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino Docs</span><span class="lc-sub">Language reference, including the bitRead, bitSet and bitClear functions and constants such as SERIAL_8E1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Nhị phân, hex và mặt nạ bit trong C</span>
<h2>Muốn đổi đúng một công tắc trong thanh ghi mà không đụng bảy công tắc còn lại, bạn cần đọc được nhị phân và hex, thuộc bốn phép bit &amp; | ^ ~ cùng phép dịch, và coi mặt nạ như một tấm khuôn đục lỗ</h2>
<p class="lead">Bài 5.2 cho thấy điều khiển một chân chỉ là ghi một con số vào một địa chỉ. Bài này dạy phần còn thiếu: con số đó viết thế nào (nhị phân, hex), và làm sao sửa <em>một bit</em> hay <em>một nhóm bit</em> mà không phá các bit khác. Bạn sẽ có bốn công thức dùng cả đời (bật, tắt, đảo, đọc một bit), cách đọc/ghi một trường nhiều bit (như hệ số chia của bộ ADC), những cái bẫy của C làm đúng mã trông sai, và thử tất cả bằng mười hai chương trình chạy thật trên máy tính cùng bốn sketch chạy trên Wokwi, không cần phần cứng.</p>

<h3>0. Vì sao cần: gạt một công tắc mà không đụng bảy cái kia</h3>
<p><strong>Liên tưởng đời thường.</strong> Nhớ bảng tám công tắc trên tường ở bài 5.2. Bây giờ bạn muốn bật đèn số 5. Nếu bạn xoá cả bảng rồi gạt lại từ đầu, bảy đèn kia sẽ tắt theo, đúng lúc người ngồi trong phòng đang cần chúng. Điều bạn muốn là: <em>nhìn trạng thái hiện tại, đổi đúng một công tắc, giữ nguyên phần còn lại</em>. Phép toán bit làm đúng việc đó.</p>
<p>Ảnh trên là một tấm bìa cứng đục vài lỗ vuông đặt lên hàng tám công tắc, chỉ những công tắc nằm dưới lỗ là với tay tới được. Nếu chưa có ảnh, hãy tự hình dung: tấm bìa che bảy công tắc, chỉ chừa một lỗ. Bạn gạt công tắc dưới lỗ, các công tắc bị che nằm yên. Trong C, tấm bìa đó gọi là <strong>mặt nạ bit</strong> (bit mask): một con số mà bit 1 là “lỗ”, bit 0 là “chỗ bị che”.</p>
<p>Bạn gặp chuyện này ở những chỗ rất quen:</p>
<ul>
<li><strong>Lab IOT102 ở trường.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">Đã học ở IOT102 4.2</a>: điều khiển nhiều LED bằng mảng và vòng lặp <code>digitalWrite</code>. Ở đây bạn làm cùng việc đó bằng <em>một</em> phép gán trên cả byte (mục 10).</li>
<li><strong>Đọc cảm biến.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>: <code>analogRead</code> trả số 0–1023. Con số 10 bit đó nằm trong <em>hai</em> thanh ghi 8 bit và phải được ghép lại (mục 8).</li>
<li><strong>Mượn KIT ở thư viện, đi làm OJT.</strong> Datasheet viết mọi thứ bằng hex và bảng bit: “bit 7 = ADEN, bit 2..0 = ADPS”. Đọc được bảng đó là đọc được chip.</li>
<li><strong>Chuyển từ Node.js sang chip.</strong> Bạn đã gặp phép bit khi đặt quyền tệp <code>chmod 755</code> hay gộp nhiều cờ vào một số nguyên. Mục 9 cho thấy đó là cùng một kỹ thuật.</li>
</ul>
<p>Thứ tự bài: (1) đổi cơ số, (2) số có dấu, (3) bốn phép bit, (4) phép dịch, (5) bật/tắt/đảo/đọc một bit, (6) trường nhiều bit, (7) macro, (8) ghép và tách byte, (9) phép bit ở Node.js, (10) cái bẫy của C, rồi mã firmware, mô phỏng, cách làm ở công ty và phỏng vấn. Bài 5.2 đã nói <em>vì sao</em> thanh ghi tồn tại; bài này dạy <em>cách viết</em> lên nó. Bài sau (5.4) đi tiếp: mã C của bạn biến thành mã máy và nạp vào chip thế nào.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thực hành của bài chạy trên máy tính và trình duyệt. Nếu bạn có kit thật: (1) ghi nhầm một bit trong thanh ghi hướng (DDR) có thể biến một chân đang nối nút thành ngõ ra và gây xung đột, nên đọc kỹ bảng thanh ghi trước khi ghi (bài 5.2, mục 4); (2) LED luôn có điện trở hạn dòng, không nối thẳng động cơ hay relay vào chân vi điều khiển; (3) điện lưới 220 V không tự đụng khi chưa có người hướng dẫn, chỉ mô phỏng hoặc dùng module relay cách ly; (4) tĩnh điện có thể làm hỏng chân chip, chạm vào vật kim loại nối đất trước khi cầm board.</p></div>

<h3>1. Đổi cơ số: nhị phân, thập phân, hex</h3>
<p><strong>Bit</strong> (binary digit, chữ số nhị phân) chỉ là 0 hoặc 1: công tắc tắt hoặc bật, điện áp thấp hoặc cao. Một nhóm 8 bit là một <strong>byte</strong>. Cùng một con số có thể viết bằng ba cách:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Thập phân (decimal, cơ số 10)</span><span class="v">Cách con người quen: 0–9, mỗi hàng nặng gấp 10 lần hàng bên phải (đơn vị, chục, trăm…).</span></div>
<div class="kv"><span class="k">Nhị phân (binary, cơ số 2)</span><span class="v">Chỉ 0 và 1, mỗi hàng nặng gấp 2 lần hàng bên phải: 1, 2, 4, 8, 16, 32, 64, 128. Viết trong C với tiền tố <code>0b</code>.</span></div>
<div class="kv"><span class="k">Thập lục phân (hexadecimal, hex, cơ số 16)</span><span class="v">16 ký hiệu: 0–9 rồi A=10, B=11, C=12, D=13, E=14, F=15. Viết trong C với tiền tố <code>0x</code>.</span></div>
</div>
<p><strong>Cách đổi nhị phân sang thập phân</strong>: mỗi bit 1 góp giá trị của hàng nó đứng, rồi cộng lại. Với <code>1011 0101</code> (tách đôi cho dễ đọc): 128 + 32 + 16 + 4 + 1 = 181. <strong>Cách đổi thập phân sang nhị phân</strong>: chia liên tiếp cho 2, ghi số dư, rồi đọc các số dư <em>từ dưới lên</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chia 37 cho 2</span><span class="lz-d">37 = 2 × 18 + <strong>1</strong>. Số dư 1 là bit 0 (hàng đơn vị).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chia thương cho 2 tiếp</span><span class="lz-d">18 = 2 × 9 + <strong>0</strong>; 9 = 2 × 4 + <strong>1</strong>; 4 = 2 × 2 + <strong>0</strong>; 2 = 2 × 1 + <strong>0</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dừng khi thương bằng 0</span><span class="lz-d">1 = 2 × 0 + <strong>1</strong>. Sáu số dư: 1, 0, 1, 0, 0, 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc ngược từ dưới lên</span><span class="lz-d">Kết quả <code>100101</code>, tức 37. Điền thêm số 0 ở trái cho đủ 8 bit: <code>0010 0101</code>.</span></div>
</div>
<p>Demo 01 làm đúng các việc đó (mã ở <code>chay/emb-5-3-nhi-phan-bit/01-doi-co-so.c</code>): một bảng số, thuật toán chia 2 cho số 37, tính tổng giá trị hàng cho <code>0xB5</code>, và bảng 16 chữ số hex.</p>
<div class="out">== A. Cung mot so, ba cach viet ==
thap-ph  nhi phan    hex   
0        0000 0000   0x00
1        0000 0001   0x01
5        0000 0101   0x05
10       0000 1010   0x0A
15       0000 1111   0x0F
16       0001 0000   0x10
32       0010 0000   0x20
37       0010 0101   0x25
100      0110 0100   0x64
127      0111 1111   0x7F
128      1000 0000   0x80
181      1011 0101   0xB5
255      1111 1111   0xFF</div>
<div class="out">== B. Doi 37 sang nhi phan: chia 2 lay du ==
37 / 2 = 18 du 1
18 / 2 =  9 du 0
 9 / 2 =  4 du 1
 4 / 2 =  2 du 0
 2 / 2 =  1 du 0
 1 / 2 =  0 du 1
doc cac so du tu duoi len: 100101

== C. Doi 0xB5 sang thap phan: cong gia tri vi tri ==
bit 7 = 1  x 128 = 128
bit 6 = 0  x  64 =   0
bit 5 = 1  x  32 =  32
bit 4 = 1  x  16 =  16
bit 3 = 0  x   8 =   0
bit 2 = 1  x   4 =   4
bit 1 = 0  x   2 =   0
bit 0 = 1  x   1 =   1
tong = 181

== D. Hex = moi chu so la dung 4 bit ==
0=0000  1=0001  2=0010  3=0011
4=0100  5=0101  6=0110  7=0111
8=1000  9=1001  A=1010  B=1011
C=1100  D=1101  E=1110  F=1111
0xB5 -&gt; B=1011, 5=0101 -&gt; 1011 0101</div>
<p>Vì sao dân nhúng viết hex nhiều hơn nhị phân? Bảng cuối cho thấy <strong>mỗi chữ số hex bằng đúng 4 bit</strong> (một <em>nibble</em>, nửa byte). Một byte vì thế luôn là <em>hai</em> chữ số hex, và bạn đổi qua lại không cần tính: <code>0xB5</code> = B (1011) ghép với 5 (0101) = <code>1011 0101</code>. Đó là lý do datasheet ghi địa chỉ như <code>0x25</code> và giá trị thanh ghi như <code>0x87</code>: ngắn, mà vẫn nhìn ra bit.</p>
<p>Học thuộc bốn giá trị làm “mốc”, còn lại tự suy: <code>0x0F</code> = 4 bit thấp bằng 1; <code>0xF0</code> = 4 bit cao bằng 1; <code>0x80</code> = chỉ bit 7; <code>0xFF</code> = cả 8 bit bằng 1 (255). Và nhớ rằng n bit chứa đúng 2<sup>n</sup> giá trị: 8 bit đếm từ 0 đến 255, 10 bit (như bộ ADC của UNO) từ 0 đến 1023, 16 bit từ 0 đến 65535.</p>
<pre><code class="language-c">uint8_t a = 0b00100000;   // nhị phân: chỉ bit 5 bằng 1
uint8_t b = 0x20;         // hex: cùng giá trị
uint8_t c = 32;           // thập phân: cùng giá trị
// a, b, c đều bằng 32</code></pre>
<div class="callout ok"><p><strong>Ba mẩu C cần biết.</strong> <code>0b…</code> là cách viết nhị phân mà trình biên dịch GCC (cái Arduino dùng) hiểu; chuẩn C chỉ chính thức nhận nó từ C23, nên mã cần chạy trên mọi trình biên dịch cũ có thể dùng hex. <code>uint8_t</code> là số nguyên không dấu đúng 8 bit (0–255), khai báo trong <code>&lt;stdint.h&gt;</code>. Số có tiền tố <code>0x</code> hay <code>0b</code> chỉ là cách <em>viết</em>; trong chip chỉ có bit.</p></div>

<h3>2. Số có dấu: cùng dãy bit, hai cách đọc</h3>
<p>Một byte có thể là số <em>không dấu</em> (0–255) hoặc số <em>có dấu</em> (−128 đến 127). Chip không phân biệt; chính <em>kiểu biến</em> bạn khai báo quyết định cách đọc. Cách phổ biến nhất để biểu diễn số âm là <strong>bù hai</strong> (two's complement): bit 7 là bit dấu, và đổi dấu một số = <em>đảo hết bit rồi cộng 1</em>. Kiểm: 5 = <code>0000 0101</code>, đảo thành <code>1111 1010</code>, cộng 1 được <code>1111 1011</code> = 0xFB, đọc có dấu là −5.</p>
<div class="out">== Cung mot byte, hai cach doc ==
byte   uint8_t    int8_t   
0x00   0          0        
0x01   1          1        
0x7F   127        127      
0x80   128        -128     
0xFB   251        -5       
0xFF   255        -1       

== Bu hai: doi dau = dao het bit roi cong 1 ==
5 = 0x05, ~5 = 0xFA, ~5+1 = 0xFB, doc co dau = -5

== Cong 100 + 100 trong 8 bit ==
uint8_t: 100 + 100 = 200 (that ra la 200)
int8_t : 100 + 100 = -56 (bit 7 bang 1 nen doc thanh am)
(sa + sb) tinh trong int = 200; chi khi ep lai (int8_t) moi ra -56</div>
<p>Hai chỗ bạn nên nhớ. Thứ nhất, <code>0xFF</code> là 255 hay −1 tuỳ kiểu. Thứ hai, khi lưu vào 8 bit, 100 + 100 không còn là 200 ở kiểu có dấu: bit 7 bật lên và byte đọc thành −56. Nhưng đừng hiểu nhầm: bản thân phép cộng không làm trong 8 bit. C nâng cả hai vế lên <code>int</code> trước, nên <code>sa + sb</code> ra 200; −56 chỉ xuất hiện khi gán hoặc ép kết quả đó về lại <code>int8_t</code> (dòng cuối của demo in cả hai số; với giá trị không vừa, chuẩn C để cách chuyển do trình biên dịch định nghĩa, và các trình biên dịch phổ biến chỉ giữ 8 bit thấp). Chính việc nâng lên <code>int</code> này là bẫy 1 ở mục 10. Với thanh ghi thì <strong>luôn dùng kiểu không dấu</strong> (<code>uint8_t</code>), vì thanh ghi là dãy công tắc, không phải con số có dấu. Ở mục 10 bạn sẽ thấy dịch phải một số có dấu còn khó đoán hơn.</p>

<h3>3. Bốn phép bit: &amp;, |, ^, ~</h3>
<p>Phép bit tác động <em>từng cặp bit cùng vị trí</em> của hai số, cùng lúc, không có nhớ lan sang bit bên cạnh. Bốn phép cơ bản có đúng bảng chân trị của cổng logic:</p>
<div class="kv-grid">
<div class="kv"><span class="k">&amp; (AND, và)</span><span class="v">Kết quả 1 chỉ khi <em>cả hai</em> bit là 1. Dùng để <strong>giữ lại</strong> một số bit, xoá phần còn lại về 0.</span></div>
<div class="kv"><span class="k">| (OR, hoặc)</span><span class="v">Kết quả 1 khi <em>ít nhất một</em> bit là 1. Dùng để <strong>ép bật</strong> các bit thành 1.</span></div>
<div class="kv"><span class="k">^ (XOR, hoặc loại trừ)</span><span class="v">Kết quả 1 khi hai bit <em>khác nhau</em>. Dùng để <strong>đảo</strong> các bit.</span></div>
<div class="kv"><span class="k">~ (NOT, phủ định)</span><span class="v">Đảo <em>mọi</em> bit của một số: 0 thành 1, 1 thành 0. Chỉ có một toán hạng.</span></div>
</div>
<p>Liên tưởng với tấm bìa đục lỗ: gọi hàng công tắc là <code>a</code> và tấm bìa là mặt nạ <code>m</code> (bit 1 = lỗ). <code>a &amp; m</code> là “chỉ nhìn qua lỗ, phần còn lại coi như 0”. <code>a | m</code> là “bật tất cả công tắc dưới lỗ lên, không đụng chỗ khác”. <code>a ^ m</code> là “gạt ngược tất cả công tắc dưới lỗ”. Demo 03 (<code>03-toan-tu-bit.c</code>) in bảng chân trị rồi thử trên số 8 bit thật:</p>
<div class="out">== A. Bang chan tri tung bit ==
a b | a&amp;b a|b a^b | ~a
0 0 |  0   0   0  |  1
0 1 |  0   1   1  |  1
1 0 |  0   1   1  |  0
1 1 |  1   1   0  |  0

== B. Tam 8 bit: a = 0xB5, mat na m = 0x0F ==
a          1011 0101  (0xB5)
m          0000 1111  (0x0F)
a &amp; m      0000 0101  (0x05)
a | m      1011 1111  (0xBF)
a ^ m      1011 1010  (0xBA)
~a         0100 1010  (0x4A)

== C. Cung mat na m = 0x24 (bit 5 va bit 2) len a = 0xB5 ==
a          1011 0101  (0xB5)
m          0010 0100  (0x24)
a &amp; m      0010 0100  (0x24)
a | m      1011 0101  (0xB5)
a ^ m      1001 0001  (0x91)</div>
<p>Đọc kỹ ba khối cuối. Với mặt nạ <code>0x0F</code>, <code>a &amp; m</code> giữ lại nibble thấp <code>0101</code>; <code>a | m</code> bật nibble thấp thành <code>1111</code>; <code>a ^ m</code> đảo nibble thấp thành <code>1010</code>. Với mặt nạ <code>0x24</code> (bit 5 và bit 2): <code>a | m</code> không đổi gì vì hai bit đó trong <code>a</code> vốn đã là 1, còn <code>a ^ m</code> đảo chúng thành 0, đúng như bảng chân trị.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã C của bạn</span><span class="lz-v"><code>PORTB |= 0x20;</code> một dòng, ba bước: đọc, OR, ghi (bài 5.2 mục 7).</span></div>
<div class="lz-layer"><span class="lz-k">Mã máy AVR</span><span class="lz-v">Lệnh OR (hoặc lệnh bật một bit trực tiếp, nếu thanh ghi ở vùng địa chỉ thấp), lệnh AND, lệnh EOR (XOR), lệnh COM (đảo mọi bit).</span></div>
<div class="lz-layer"><span class="lz-k">ALU (khối số học-logic trong lõi)</span><span class="lz-v">Nhận hai byte, trả một byte. Phần logic gồm tám bộ cổng AND/OR/XOR chạy song song, mỗi bit một bộ, nên cả 8 bit xong trong cùng một lệnh.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng logic CMOS</span><span class="lz-v">Mỗi cổng làm từ vài transistor (↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>): AND, OR, XOR chỉ là cách ghép cổng NAND/NOT.</span></div>
</div>
<p><strong>Bên trong chip.</strong> Phép bit là phép rẻ nhất mà CPU làm được: không có nhớ lan từ bit này sang bit khác như phép cộng, nên mỗi bit chỉ cần một cổng riêng. Đó là lý do mọi thanh ghi I/O dùng phép bit: nhanh, rẻ, và khớp tự nhiên với “mỗi bit một công tắc”. Với <code>~</code> hãy nhớ: trong C, <code>~</code> làm việc trên <em>số nguyên nhiều bit hơn 8</em> (mục 10), nên thường phải ép lại về <code>uint8_t</code> như trong đoạn mã dưới.</p>
<pre><code class="language-c">uint8_t x = 0xB5;              // 1011 0101
uint8_t y = x &amp; 0x0F;          // giữ 4 bit thấp: 0000 0101 = 0x05
uint8_t z = x | 0x0F;          // ép 4 bit thấp thành 1: 1011 1111 = 0xBF
uint8_t w = x ^ 0x0F;          // đảo 4 bit thấp: 1011 1010 = 0xBA
uint8_t n = (uint8_t)~x;       // đảo cả 8 bit: 0100 1010 = 0x4A</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>&amp;&amp;</code> thay cho <code>&amp;</code> (hoặc <code>||</code> thay cho <code>|</code>).</strong> <code>&amp;&amp;</code> là phép logic: “cả hai vế đều khác 0?” và chỉ trả 0 hoặc 1. <code>0x01 &amp;&amp; 0x02</code> bằng 1, còn <code>0x01 &amp; 0x02</code> bằng 0 vì không có bit nào trùng. Mã <code>if (PIND &amp;&amp; 0x04)</code> thành “PIND khác 0”, luôn đúng khi có bất kỳ chân nào lên cao. Cách tránh: khi làm việc với thanh ghi chỉ dùng một ký hiệu, và đọc lại từng dòng tự hỏi “tôi muốn so từng bit hay hỏi đúng/sai?”. Demo 08 (mục 10) in đúng hai kết quả này.</p></div>

<h3>4. Phép dịch: &lt;&lt; và &gt;&gt;</h3>
<p><code>x &lt;&lt; n</code> dịch cả dãy bit của <code>x</code> sang <em>trái</em> n vị trí, điền n bit 0 vào bên phải. <code>x &gt;&gt; n</code> dịch sang <em>phải</em>, các bit tràn ra bên phải mất đi. Với số không dấu: dịch trái n bit là nhân 2<sup>n</sup> (nếu không tràn), dịch phải n bit là chia 2<sup>n</sup> lấy phần nguyên. Điều quan trọng nhất cho bài này: <strong><code>1 &lt;&lt; n</code> là cách tạo mặt nạ chỉ có bit n bằng 1</strong>. Demo 04 (<code>04-dich-bit.c</code>):</p>
<div class="out">== A. Mat na mot bit: 1 &lt;&lt; n ==
n   1&lt;&lt;n       hex   thap-phan
0   0000 0001  0x01  1
1   0000 0010  0x02  2
2   0000 0100  0x04  4
3   0000 1000  0x08  8
4   0001 0000  0x10  16
5   0010 0000  0x20  32
6   0100 0000  0x40  64
7   1000 0000  0x80  128

== B. Dich 1 bit = nhan/chia 2 ==
x = 13
x &lt;&lt; 1 = 26
x &lt;&lt; 2 = 52
x &lt;&lt; 3 = 104
x &gt;&gt; 1 = 6
x &gt;&gt; 2 = 3

== C. Tach hai nibble cua 0xB5 ==
nibble cao = (v &gt;&gt; 4) &amp; 0x0F = 0xB
nibble thap = v &amp; 0x0F = 0x5

== D. Dich trai trong 8 bit: bit 7 roi mat ==
0xB5 = 1011 0101
&lt;&lt; 1  = 0110 1010 (0x6A), bit 7 cu bi mat</div>
<p>Bảng A là bảng bạn dùng suốt: bit 0 là <code>0x01</code>, bit 5 là <code>0x20</code>, bit 7 là <code>0x80</code>. Trong mã C, <code>(1 &lt;&lt; 5)</code> cho bit 5 của PORTB chỉ là cách <em>viết số 0x20 mà không phải tự tính</em>, và đọc lên là “bit số 5”. Bảng D nhắc một giới hạn của 8 bit: dịch trái làm bit 7 rơi khỏi byte. Phần C là kỹ thuật tách nibble: <code>(v &gt;&gt; 4) &amp; 0x0F</code> lấy 4 bit cao, <code>v &amp; 0x0F</code> lấy 4 bit thấp. Bạn sẽ dùng lại nó khi đọc “trường” ở mục 6.</p>
<p><strong>Bên trong chip.</strong> AVR dịch mỗi lần một bit (lệnh LSL/LSR) và không có bộ dịch nhiều bit trong một lệnh. Vì thế <code>1 &lt;&lt; 5</code> với số 5 cố định được trình biên dịch tính sẵn khi biên dịch: lúc chạy chỉ còn con số <code>0x20</code>, không tốn lệnh nào. Còn <code>1 &lt;&lt; n</code> với <code>n</code> là biến thì chạy chậm hơn nhiều vì phải lặp. Đó cũng là lý do nên dùng số cố định cho thanh ghi.</p>

<h3>5. Bật, tắt, đảo, đọc một bit: bốn công thức dùng cả đời</h3>
<pre><code class="language-c">reg |=  (1 &lt;&lt; n);              // BẬT bit n (đặt thành 1)
reg &amp;= ~(1 &lt;&lt; n);              // TẮT bit n (xoá thành 0)
reg ^=  (1 &lt;&lt; n);              // ĐẢO bit n
if (reg &amp; (1 &lt;&lt; n)) { }        // ĐỌC: bit n đang là 1?
int v = (reg &gt;&gt; n) &amp; 1;        // ĐỌC bit n thành 0 hoặc 1</code></pre>
<p>Vì sao bốn công thức này đúng? Xét từng bit của <code>reg</code> với mặt nạ <code>m</code>:</p>
<ul>
<li><strong>Bật = OR với mặt nạ.</strong> Bit nào <code>m</code> là 0: OR với 0 giữ nguyên. Bit <code>m</code> là 1: OR với 1 luôn ra 1.</li>
<li><strong>Tắt = AND với <em>mặt nạ đảo</em>.</strong> AND với 1 giữ nguyên, AND với 0 luôn ra 0. Muốn xoá đúng bit n, ta cần một số có bit n bằng 0 và bảy bit kia bằng 1. Đó chính là <code>~(1 &lt;&lt; n)</code>.</li>
<li><strong>Đảo = XOR với mặt nạ.</strong> XOR với 0 giữ nguyên, XOR với 1 đảo bit.</li>
<li><strong>Đọc = AND với mặt nạ, rồi xem khác 0 hay dịch về hàng đơn vị.</strong></li>
</ul>
<pre><code class="language-c">// Tắt bit 5 của reg = 0010 1001, từng bước:
// 1 &lt;&lt; 5     = 0010 0000   (chỉ bit 5 là 1)
// ~(1 &lt;&lt; 5)  = 1101 1111   (chỉ bit 5 là 0: "lỗ" nằm đúng chỗ cần xoá)
// reg &amp; ...  = 0000 1001   (bit 5 về 0, bảy bit kia giữ nguyên)</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn bit: 1 &lt;&lt; 5</span><span class="lz-d">Mặt nạ <code>0010 0000</code>: chỉ bit 5 là 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đảo mặt nạ: ~</span><span class="lz-d">Thành <code>1101 1111</code>: chỉ bit 5 là 0, tấm khuôn lật ngược.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">AND với thanh ghi</span><span class="lz-d">Bit 5 gặp 0 nên về 0; bảy bit còn lại gặp 1 nên giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi kết quả về thanh ghi</span><span class="lz-d">Cả byte được ghi lại (đọc–sửa–ghi, bài 5.2 mục 7).</span></div>
</div>
<p>Demo 05 chạy các công thức trên “thanh ghi giả” <code>PORTB</code> (một biến <code>uint8_t</code>): <strong>mã y hệt mã AVR thật</strong>, chỉ khác là PORTB ở đây là biến thường. Mỗi dòng in ra câu lệnh và trạng thái 8 bit sau đó. Phần C cố ý cho ba cách viết <em>sai</em> với cùng ý định “bật bit 5”:</p>
<div class="out">== A. Bon thao tac kinh dien, bat dau PORTB = 0000 1001 ==
PORTB |= (1 &lt;&lt; 5)                            PORTB = 0010 1001 (0x29)
PORTB &amp;= ~(1 &lt;&lt; 0)                           PORTB = 0010 1000 (0x28)
PORTB ^= (1 &lt;&lt; 3)                            PORTB = 0010 0000 (0x20)
PORTB ^= (1 &lt;&lt; 3)                            PORTB = 0010 1000 (0x28)
doc bit 5: (PORTB &gt;&gt; 5) &amp; 1 = 1
doc bit 0: (PORTB &gt;&gt; 0) &amp; 1 = 0

== B. Nhieu bit mot lan ==
PORTB |= (1 &lt;&lt; 1) | (1 &lt;&lt; 2) | (1 &lt;&lt; 4)      PORTB = 0001 0110 (0x16)
PORTB &amp;= ~((1 &lt;&lt; 1) | (1 &lt;&lt; 2))              PORTB = 0001 0000 (0x10)
PORTB ^= (1 &lt;&lt; 0) | (1 &lt;&lt; 4)                 PORTB = 0000 0001 (0x01)

== C. Cach viet SAI (cung muc dich 'bat bit 5') ==
truoc: PORTB = 0000 1001
PORTB = (1 &lt;&lt; 5)                             PORTB = 0010 0000 (0x20)
PORTB &amp;= (1 &lt;&lt; 5)                            PORTB = 0000 0000 (0x00)
PORTB |= ~(1 &lt;&lt; 5)                           PORTB = 1101 1111 (0xDF)</div>
<p>Phần A: bật bit 5 từ <code>0000 1001</code> được <code>0010 1001</code>, hai bit cũ (bit 0 và bit 3) vẫn nguyên. Đảo bit 3 hai lần trở lại trạng thái cũ, vì đảo hai lần là không đảo. Phần B: mỗi dòng đổi nhiều bit cùng lúc bằng cách OR các mặt nạ lại với nhau trong ngoặc. Phần C là chỗ người mới hay ngã:</p>
<ul>
<li><code>PORTB = (1 &lt;&lt; 5)</code> bật bit 5 <em>nhưng xoá luôn mọi bit khác</em>: kết quả <code>0x20</code>, hai đèn cũ tắt mất.</li>
<li><code>PORTB &amp;= (1 &lt;&lt; 5)</code> giữ <em>chỉ</em> bit 5 và xoá mọi thứ khác: thiếu <code>~</code>. Kết quả 0x00.</li>
<li><code>PORTB |= ~(1 &lt;&lt; 5)</code> bật <em>bảy</em> bit trừ bit 5: thừa <code>~</code>. Kết quả <code>0xDF</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>=</code> khi lẽ ra là <code>|=</code> hoặc <code>&amp;=</code>.</strong> <code>PORTB = (1 &lt;&lt; 5);</code> chạy tốt trong chương trình thử một LED, rồi bạn thêm đèn thứ hai ở bit khác và nó tắt ngúm không báo lỗi. Quy tắc: muốn đổi <em>một vài bit</em>, dùng <code>|=</code> (bật), <code>&amp;= ~</code> (tắt), <code>^=</code> (đảo); chỉ dùng <code>=</code> khi bạn thật sự muốn ghi <em>cả byte</em> (mục 10 có ví dụ chủ ý).</p></div>
<p>Với Arduino bạn đã quen <code>digitalWrite(13, HIGH)</code>. Bài 5.2 chỉ ra nó tương đương <code>PORTB |= (1 &lt;&lt; 5)</code>; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a> sẽ đo vì sao ghi thẳng nhanh hơn và khi nào nên làm.</p>

<div class="callout warn"><p><strong>Một lưu ý trước khi dùng trên phần cứng thật:</strong> <code>reg |= …</code> là đọc, OR rồi ghi, không phải một bước không thể chia cắt. Nếu một ngắt sửa cùng thanh ghi hay biến cờ ở giữa, thay đổi của ngắt bị mất, và biến dùng chung với ISR còn phải là <code>volatile</code>. Mục “Ở công ty làm thế nào” bên dưới nêu cách chữa.</p></div>

<h3>6. Trường bit: nhiều bit liền nhau mang một con số</h3>
<p>Nhiều thông tin không vừa trong một bit. Ví dụ “hệ số chia xung nhịp” có 8 lựa chọn, cần 3 bit để ghi số 0–7. Datasheet gọi nhóm bit liền nhau như vậy là một <strong>trường</strong> (field). Hai thao tác trên trường:</p>
<ul>
<li><strong>Đọc</strong>: dịch phải về vị trí 0, rồi AND với mặt nạ có đúng <code>width</code> (độ rộng) bit 1.</li>
<li><strong>Ghi</strong>: <em>xoá cả trường trước</em> bằng AND với mặt nạ đảo, rồi OR giá trị mới đã dịch vào đúng vị trí. Nếu bỏ bước xoá và chỉ OR, các bit cũ còn dính lại và trộn với giá trị mới.</li>
</ul>
<pre><code class="language-c">// Đọc trường: dịch phải về vị trí 0, rồi cắt bằng mặt nạ có &#96;width&#96; bit 1
uint8_t get_field(uint8_t reg, uint8_t shift, uint8_t width) {
  uint8_t m = (uint8_t)((1u &lt;&lt; width) - 1u);        // width = 3 -&gt; m = 0000 0111
  return (uint8_t)((reg &gt;&gt; shift) &amp; m);
}
// Ghi trường: xoá cả trường bằng mặt nạ, rồi OR giá trị mới đã dịch vào
uint8_t set_field(uint8_t reg, uint8_t shift, uint8_t width, uint8_t val) {
  uint8_t m = (uint8_t)(((1u &lt;&lt; width) - 1u) &lt;&lt; shift);
  return (uint8_t)((reg &amp; ~m) | ((uint8_t)(val &lt;&lt; shift) &amp; m));
}</code></pre>
<p>Bài toán thật đầu tiên: thanh ghi <strong>ADCSRA</strong> của ATmega328P (điều khiển bộ chuyển đổi tương tự–số, ADC; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a> đã dạy <code>analogRead</code>). Bố cục theo datasheet ATmega328P:</p>
<table>
<thead><tr><th>Bit</th><th>7</th><th>6</th><th>5</th><th>4</th><th>3</th><th>2</th><th>1</th><th>0</th></tr></thead>
<tbody>
<tr><td>Tên</td><td>ADEN</td><td>ADSC</td><td>ADATE</td><td>ADIF</td><td>ADIE</td><td>ADPS2</td><td>ADPS1</td><td>ADPS0</td></tr>
<tr><td>Ý nghĩa</td><td>bật ADC</td><td>bắt đầu đo</td><td>tự khởi động</td><td>cờ xong</td><td>cho ngắt</td><td colspan="3">ADPS2:0 = trường 3 bit, hệ số chia xung cho ADC</td></tr>
</tbody>
</table>
<p>Trường ADPS (ADC Prescaler Select, chọn bộ chia trước) có bảng: 0 và 1 là chia 2, 2 là chia 4, 3 là chia 8, 4 là chia 16, 5 là chia 32, 6 là chia 64, 7 là chia 128. Arduino đặt sẵn 7 khi khởi động, nên xung của ADC trên UNO 16 MHz là 16 MHz ÷ 128 = 125 kHz. Datasheet khuyến nghị xung ADC trong khoảng 50 kHz đến 200 kHz để đạt độ phân giải tối đa. Demo 06 (<code>06-truong-bit.c</code>) đọc trường, rồi ghi trường mà các bit khác của ADCSRA không đổi; phần C làm tương tự với trường nằm giữa byte (khung nối tiếp UCSR0C):</p>
<div class="out">== A. ADCSRA = 1000 0111 (0x87) ==
ADEN  (bit 7)      = 1
ADSC  (bit 6)      = 0
ADPS2:0 (bit 2..0) = 7 -&gt; chia 128
xung ADC = 16 MHz / 128 = 125000 Hz

== B. Doi he so chia (vi du): ghi truong, giu nguyen bit khac ==
ADPS = 7 -&gt; ADCSRA = 1000 0111 (0x87), chia 128, xung ADC =   125000 Hz
ADPS = 6 -&gt; ADCSRA = 1000 0110 (0x86), chia  64, xung ADC =   250000 Hz
ADPS = 5 -&gt; ADCSRA = 1000 0101 (0x85), chia  32, xung ADC =   500000 Hz
ADPS = 4 -&gt; ADCSRA = 1000 0100 (0x84), chia  16, xung ADC =  1000000 Hz

== C. UCSR0C cua cong noi tiep (truong o giua byte) ==
UCSR0C = 0000 0110 (0x06)
UCSZ01:0 (bit 2..1) = 3  (3 nghia la 8 bit du lieu)
UPM01:0  (bit 5..4) = 0  (0 = khong parity)
USBS0    (bit 3)    = 0  (0 = 1 bit stop)
doi UPM = 2 (chan) -&gt; 0010 0110 (0x26)  tuong ung SERIAL_8E1
doi UPM = 3 (le)   -&gt; 0011 0110 (0x36)  tuong ung SERIAL_8O1</div>
<p>Phần B là ví dụ giả định, không cần tin ngay: đổi ADPS sang 4 (chia 16) làm xung ADC lên 1 MHz, đo nhanh hơn nhưng vượt khoảng khuyến nghị nên kém chính xác hơn; có người dùng mẹo này khi cần đọc nhanh hơn <code>analogRead</code>. Nhìn cột <code>ADCSRA</code>: bit 7 (ADEN) vẫn là 1, chỉ ba bit thấp đổi. Phần C cho thấy cùng kỹ thuật với trường ở giữa byte: <code>UPM01:0</code> ở bit 5..4 chọn parity (bit kiểm tra chẵn lẻ, cách phát hiện lỗi truyền): 0 là không, 2 là chẵn, 3 là lẻ. Ghi 2 vào đó từ giá trị mặc định <code>0x06</code> cho <code>0x26</code>, đúng hằng <code>SERIAL_8E1</code> của Arduino. Bạn thấy hằng số bí ẩn ấy chỉ là con số có bit được đặt đúng chỗ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi trường bằng <code>|=</code> mà quên xoá trước.</strong> Muốn đổi ADPS từ 7 (<code>111</code>) sang 4 (<code>100</code>), viết <code>ADCSRA |= 4;</code> chẳng thay đổi gì vì <code>111 | 100 = 111</code>. Phải xoá ba bit thấp trước (<code>ADCSRA &amp;= ~0x07;</code>) rồi mới OR giá trị mới. Hàm <code>set_field</code> ở trên làm cả hai bước trong một lần.</p></div>

<h3>7. Macro: gói bốn công thức, và cái bẫy thiếu ngoặc</h3>
<p>Gõ <code>reg &amp;= ~(1 &lt;&lt; n)</code> cả trăm lần thì sớm muộn sẽ gõ sai. Cách của người làm firmware là gói vào <strong>macro</strong>. Macro là một dòng <code>#define</code> bảo trình biên dịch: <em>trước khi dịch, hãy thay mọi chỗ có tên này bằng đoạn chữ này</em>. Nó chỉ là thay chữ, không hiểu C, nên thiếu một cặp ngoặc là hỏng.</p>
<pre><code class="language-c">#define BIT(n)         (1UL &lt;&lt; (n))                // mặt nạ một bit (32 bit: dùng được cho thanh ghi 8/16/32 bit)
#define SET_BIT(r, n)  ((r) |= BIT(n))             // bật
#define CLR_BIT(r, n)  ((r) &amp;= ~BIT(n))            // tắt
#define TOG_BIT(r, n)  ((r) ^= BIT(n))             // đảo
#define READ_BIT(r, n) (((r) &gt;&gt; (n)) &amp; 1u)         // đọc</code></pre>
<p>Avr-libc (thư viện C chuẩn cho AVR) có sẵn <code>_BV(n)</code> làm đúng việc của <code>BIT(n)</code>, và Arduino có <code>bitSet</code>, <code>bitClear</code>, <code>bitRead</code>. Dùng loại nào cũng được; quan trọng là cả dự án dùng <em>một</em> cách. Các macro này dùng được cho thanh ghi mọi độ rộng vì <code>BIT(n)</code> là <code>1UL</code> (32 bit) và không ép xuống 8 bit: bản trước ép <code>uint8_t</code>, sẽ lẳng lặng cắt mất byte cao của thanh ghi 16 bit như <code>OCR1A</code>, <code>ICR1</code>, <code>TCNT1</code>. Cái giá: trên AVR 8 bit trình biên dịch có thể tính mặt nạ bằng số học 32 bit (thường được tối ưu gọn khi <code>n</code> là hằng); chỗ nào cần chặt thì dùng hàm <code>static inline</code> theo đúng kiểu của thanh ghi. Điểm hay hơn: các macro này chạy được trên máy tính, nên bạn <strong>kiểm thử chúng tự động trước khi nạp vào chip</strong>. Demo 07 (<code>07-macro-test.c</code>) kiểm mười ba trường hợp, gồm cả một thanh ghi 16 bit và cho thấy một macro thiếu ngoặc:</p>
<div class="out">== A. Kiem thu macro ==
PASS  r == 0x20
PASS  r == 0x21
PASS  r == 0x01
PASS  r == 0x81
PASS  r == 0x01
PASS  READ_BIT(r, 0) == 1
PASS  READ_BIT(r, 1) == 0
PASS  r == 0xF7
PASS  r == 0x80
PASS  BIT(3) == 0x08
PASS  w == 0x1000
PASS  w == 0x1008
PASS  w == 0x0008
ket qua: 13/13 PASS

== B. Macro thieu ngoac ==
5 + BIT(2)     = 9   (dung: 5 + 4 = 9)
5 + BIT_BAD(2) = 24  (sai: duoc hieu thanh (5 + 1) &lt;&lt; 2)</div>
<p>Mười ba dòng <code>PASS</code> là bằng chứng macro đúng cho các trường hợp thử. Phần B: với <code>BIT_BAD(n)</code> định nghĩa không ngoặc, <code>5 + BIT_BAD(2)</code> bị đọc thành <code>5 + 1 &lt;&lt; 2</code>, và vì <code>+</code> ưu tiên hơn <code>&lt;&lt;</code> nên ra <code>(5 + 1) &lt;&lt; 2 = 24</code> thay vì 9. Khi biên dịch có cờ <code>-Wall</code>, trình biên dịch còn nhắc về chính chỗ này (clang báo “has lower precedence”, gcc báo “suggest parentheses”). Luôn bật cảnh báo.</p>
<pre><code class="language-c">#define BIT_BAD(n)  1 &lt;&lt; n        // thiếu ngoặc: nguy hiểm
int k = 5 + BIT_BAD(2);           // bị đọc thành 5 + 1 &lt;&lt; 2 = (5 + 1) &lt;&lt; 2 = 24, không phải 9</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — macro không ngoặc, hoặc đối số có tác dụng phụ.</strong> Bọc mỗi tham số và cả biểu thức trong ngoặc, như <code>BIT</code> ở trên. Và đừng gọi macro với đối số như <code>n++</code>: macro có thể viết đối số đó hai lần, nên <code>n</code> tăng hai lần. Muốn an toàn hơn, dùng hàm <code>static inline</code> (hàm nhỏ trình biên dịch chèn thẳng vào chỗ gọi); bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a> nói thêm.</p></div>

<h3>8. Ghép và tách byte: kết quả ADC, thứ tự byte, byte trạng thái</h3>
<p>Thanh ghi chỉ 8 bit, nhưng dữ liệu hay rộng hơn. Bộ ADC của UNO cho kết quả 10 bit, nên nó chia vào hai thanh ghi: <code>ADCL</code> (low, 8 bit thấp) và <code>ADCH</code> (high, 2 bit cao còn lại). Để có số 0–1023 bạn <strong>dịch byte cao lên 8 bit rồi OR byte thấp vào</strong>. Datasheet dặn đọc ADCL <em>trước</em> ADCH; hàm <code>analogRead</code> của Arduino đã làm đúng thứ tự đó cho bạn.</p>
<pre><code class="language-c">uint16_t adc = (uint16_t)(((uint16_t)ADCH &lt;&lt; 8) | ADCL);   // ghép hai byte thành số 10 bit</code></pre>
<p>Một chuyện nữa: số 16 bit <code>0x1234</code> nằm trong bộ nhớ theo thứ tự nào, <code>12 34</code> hay <code>34 12</code>? Cách xếp byte thấp trước gọi là <strong>little-endian</strong>, cao trước là <strong>big-endian</strong>. AVR, ARM Cortex-M chạy chế độ thường dùng, và đa số máy tính đều little-endian; nhưng giao thức mạng (TCP/IP) quy ước <em>big-endian</em>, nên khi gửi số 16 bit lên mạng bạn phải tách byte cao ra gửi trước. Demo 09 (<code>09-ghep-byte.c</code>) làm cả ba việc, gồm một <em>byte trạng thái</em> đóng gói ba thông tin vào một byte (trick hay dùng khi gửi dữ liệu qua đường truyền chật như LoRa hay khung CAN, thay vì cả chuỗi JSON dài):</p>
<pre><code class="language-c">uint8_t pack_status(uint8_t online, uint8_t err, uint8_t batt) {
  return (uint8_t)(((online &amp; 1u) &lt;&lt; 7) | ((err &amp; 7u) &lt;&lt; 4) | (batt &amp; 15u));
}
// bit 7 = online, bit 6..4 = mã lỗi (0..7), bit 3..0 = mức pin (0..15)</code></pre>
<div class="out">== A. Ghep ADCH:ADCL thanh ket qua 10 bit ==
ADCH = 0x02, ADCL = 0xA5 -&gt; (ADCH &lt;&lt; 8) | ADCL = 677
dien ap (vi du, Vref = 5.0 V) = 677 * 5.0 / 1024 = 3.306 V

== B. Tach 16 bit thanh hai byte ==
w = 0x1234: byte cao = 0x12, byte thap = 0x34
trong bo nho may nay: 0x34 roi 0x12 (byte thap truoc = little-endian)

== C. Byte trang thai thiet bi: online(1) | loi(3) | pin(4) ==
pack(online=1, loi=5, pin=9) = 0xD9
unpack: online = 1, loi = 5, pin = 9
pack(online=0, loi=0, pin=15) = 0x0F
pack(online=1, loi=9, pin=9) = 0x99  (loi=9 qua 3 bit: bi cat con 1)</div>
<p>Phần A: <code>ADCH = 0x02</code>, <code>ADCL = 0xA5</code> ghép thành <code>(2 &lt;&lt; 8) | 0xA5 = 512 + 165 = 677</code>; với <em>giả định</em> Vref = 5,0 V (điện áp tham chiếu), 677 × 5,0 ÷ 1024 = 3,306 V. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> dạy kỹ phép chia đó. Phần B: số <code>0x1234</code> tách thành <code>0x12</code> và <code>0x34</code>; máy chạy demo xếp byte thấp trước. Phần C: gói (online=1, lỗi=5, pin=9) thành <code>0xD9</code> rồi tách lại đúng cả ba. Dòng cuối là lời nhắc: mã lỗi 9 cần 4 bit nhưng trường chỉ rộng 3 bit, nên bị cắt còn 1 mà không ai báo. Mặt nạ trong <code>pack_status</code> (<code>err &amp; 7u</code>) chính là nơi bạn quyết định việc đó, và nên kiểm tra phạm vi trước khi gói.</p>
<p>Chuyện byte và bit trên đường truyền sẽ gặp lại ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">bài 10.1 (UART)</a>; về thứ tự byte trong gói tin mạng, xem khoá <a href="/courses/networking-for-developers">mạng cho lập trình viên</a>.</p>

<h3>9. Sang Node.js: cùng phép bit, cùng cách nghĩ</h3>
<p>Bạn không cần chip để thấy phép bit hữu ích. Quyền tệp trên Linux và Mac là ba nhóm 3 bit <code>rwx</code> (đọc, ghi, chạy): <code>chmod 755</code> là <code>111 101 101</code>, tức <code>rwxr-xr-x</code>. Các “cờ tính năng” (feature flags) trong ứng dụng cũng thường gói trong một số nguyên: mỗi cờ một bit. Demo 11 (<code>11-co-quyen.mjs</code>, chạy bằng Node) dùng <em>chính các công thức ở mục 5</em>:</p>
<pre><code class="language-javascript">const DARK = 1 &lt;&lt; 0, BETA = 1 &lt;&lt; 1, BILL = 1 &lt;&lt; 2;   // mỗi cờ một bit
let flags = 0;
flags |= DARK | BILL;           // bật hai cờ
flags &amp;= ~DARK;                 // tắt DARK
if (flags &amp; BILL) { /* ... */ } // BILL đang bật?</code></pre>
<div class="out">== A. chmod 755 la ba nhom 3 bit ==
chu so huu = 7 = 111 = rwx
nhom       = 5 = 101 = r-x
nguoi khac = 5 = 101 = r-x
chuoi quyen: rwxr-xr-x
chu so huu co ghi duoc khong? true | nguoi khac co ghi duoc khong? false

== B. Co tinh nang (feature flags) trong mot so nguyen ==
bat DARK va BILL  -&gt; 101
tat DARK          -&gt; 100
dao BETA          -&gt; 110
BILL dang bat? true | DARK dang bat? false

== C. Bay cua JavaScript: phep bit chay tren so nguyen 32 bit CO DAU ==
1 &lt;&lt; 31         = -2147483648
(1 &lt;&lt; 31) &gt;&gt;&gt; 0 = 2147483648
2 ** 32 | 0     = 0 (bit cao hon 32 bi cat)
0xFF &amp; 0x0F     = 15 | ~0 = -1 | ~0 &gt;&gt;&gt; 0 = 4294967295</div>
<p>Có một cái bẫy riêng của JavaScript ở phần C: phép bit của JS luôn chạy trên số nguyên 32 bit <em>có dấu</em>, nên <code>1 &lt;&lt; 31</code> ra số âm, và bit từ thứ 33 trở lên bị cắt. Dùng <code>&gt;&gt;&gt; 0</code> để đọc lại thành không dấu. Nếu cần số lớn hơn 32 bit, dùng <code>BigInt</code>. Mẫu thiết kế này là kiến thức nối giữa hai nửa của bạn: web backend (Node.js) và firmware đều dùng một ý tưởng.</p>

<h3>10. Những cái bẫy của C làm mã đúng trông như sai</h3>
<p>Đây là mục dành cho người đã chạy được các công thức và bắt đầu thấy chuyện kỳ lạ. Demo 08 (<code>08-bay-c.c</code>) cho thấy năm cái bẫy trong một lần chạy:</p>
<div class="out">== Bay 1: ~ nang kieu len int ==
~m                 = 0xFFFFFFF0
(uint8_t)~m        = 0xF0
~m == 0xF0 ?       -&gt; SAI (so sanh int 32 bit voi 0xF0)
(uint8_t)~m == 0xF0 -&gt; dung

== Bay 2: thu tu uu tien (== manh hon &amp;) ==
reg      (reg &amp; 0x20) == 0   reg &amp; (0x20 == 0)
0x20     0                   0
0x00     1                   0
cot 2 la cach DUNG (hoi 'bit 5 tat chua?'); cot 3 la cach C doc dong 'reg &amp; 0x20 == 0'

== Bay 3: kich thuoc cua so 1 ==
tren may chay demo, sizeof(int) = 4 byte (tren AVR: 2 byte)
1u &lt;&lt; 15 = 0x8000, 1u &lt;&lt; 31 = 0x80000000
1UL &lt;&lt; 16 = 0x10000 (an toan ca khi int chi 16 bit)

== Bay 4: dich phai so co dau ==
int8_t  -16 &gt;&gt; 2 = -4   (may nay giu dau; C khong dam bao dieu nay)
uint8_t 240 &gt;&gt; 2 = 60   (luon doi 0 vao ben trai)

== Bay 5: &amp; va &amp;&amp; la hai phep khac nhau ==
0x01 &amp;  0x02 = 0  (tung bit: khong bit nao trung nhau)
0x01 &amp;&amp; 0x02 = 1  (hai ve deu khac 0 nen 'dung')</div>
<ol>
<li><strong>Bẫy 1: <code>~</code> nâng kiểu lên <code>int</code>.</strong> Trong C, khi tính toán, <code>uint8_t</code> được nâng lên <code>int</code> (thường 32 bit trên máy tính và ARM, 16 bit trên AVR) trước khi làm phép. Vậy <code>~m</code> với <code>m = 0x0F</code> ra <code>0xFFFFFFF0</code>, không phải <code>0xF0</code>, và phép so sánh <code>~m == 0xF0</code> sai. Cách chữa: ép về 8 bit, <code>(uint8_t)~m</code>.</li>
<li><strong>Bẫy 2: thứ tự ưu tiên.</strong> Trong C, <code>==</code> mạnh hơn <code>&amp;</code>, nên <code>reg &amp; 0x20 == 0</code> bị đọc thành <code>reg &amp; (0x20 == 0)</code>, tức <code>reg &amp; 0</code> luôn là 0. Trong output “Bay 2”: khi bit 5 thật sự tắt (<code>reg = 0x00</code>), cách sai trả 0 (“không tắt”). Luôn thêm ngoặc: <code>(reg &amp; 0x20) == 0</code>.</li>
<li><strong>Bẫy 3: kích thước của số 1.</strong> Số <code>1</code> trong C là <code>int</code>. Trên AVR, <code>int</code> chỉ 16 bit, nên <code>1 &lt;&lt; 15</code> không còn vừa số có dấu 16 bit và <code>1 &lt;&lt; 16</code> vượt hẳn độ rộng. Dùng hậu tố: <code>1u</code> (không dấu) hoặc <code>1UL</code> (32 bit không dấu) khi mặt nạ rộng hơn 8 bit. Dịch một số đi quá độ rộng kiểu của nó là hành vi không xác định (undefined behavior): trình biên dịch được phép làm bất cứ điều gì.</li>
<li><strong>Bẫy 4: dịch phải số có dấu.</strong> <code>-16 &gt;&gt; 2</code> trên máy chạy demo ra −4 (giữ bit dấu), nhưng chuẩn C không bảo đảm điều đó; số không dấu <code>0xF0 &gt;&gt; 2</code> luôn ra 60. Nguyên tắc: <strong>phép bit chỉ làm trên kiểu không dấu</strong>.</li>
<li><strong>Bẫy 5: <code>&amp;</code> khác <code>&amp;&amp;</code></strong> (mục 3).</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng “mã chạy đúng trên máy tính nên đúng trên chip”.</strong> Cùng một dòng <code>1 &lt;&lt; 15</code> chạy tốt trên PC (int 32 bit) và hỏng trên AVR (int 16 bit). Khi một hàm bit dùng chung cho cả PC lẫn chip, hãy dùng kiểu có độ rộng cố định (<code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code>) và hậu tố <code>u</code>/<code>UL</code> cho số hằng.</p></div>
<p><strong>Sự cố thật: Ariane 5, chuyến bay 501 (4/6/1996).</strong> Tên lửa Ariane 5 của châu Âu tự huỷ ngay trong chuyến bay đầu tiên. Nguyên nhân ghi trong báo cáo điều tra: phần mềm dẫn đường quán tính đổi một số thực 64 bit sang số nguyên 16 bit có dấu, giá trị không vừa nên <em>tràn</em>, và phần mềm dẫn đường lỗi. Đây là phiên bản khổng lồ của dòng <code>100 + 100 = -56</code> trong demo 02: <strong>độ rộng của kiểu số là một ràng buộc thật</strong>, và giá trị ngoài phạm vi không báo trước. Bài học cho bạn: kiểm tra phạm vi trước khi ép kiểu hoặc đóng gói, bật cảnh báo của trình biên dịch, và thử những giá trị nằm sát biên (0, 255, 256, −1) chứ đừng chỉ thử giá trị đẹp.</p>

<h3>11. Mã firmware: bốn sketch để thấy phép bit hoạt động</h3>
<p>Bốn sketch dưới dùng các công thức ở trên trên Arduino UNO (đoạn này chạy trên Wokwi/board thật, xem 🔌 bên dưới; logic giống demo 10 và 06). Sketch 1 làm đèn đếm nhị phân bằng <em>một</em> phép ghi vào PORTB, giữ nguyên hai bit cao:</p>
<pre><code class="language-cpp">// Sketch 1: đếm nhị phân trên 6 LED ở D8..D13 (PB0..PB5), giữ nguyên PB6, PB7
uint8_t count = 0;

void setup() {
  DDRB |= 0x3F;                              // PB0..PB5 làm ngõ ra (0x3F = 0011 1111)
}

void loop() {
  PORTB = (PORTB &amp; 0xC0) | (count &amp; 0x3F);   // ghi trường 6 bit thấp
  count++;
  delay(300);
}</code></pre>
<p>Logic của sketch 1 được kiểm trên máy tính bằng demo 10 (<code>10-led-chay.c</code>): hàm <code>write_low6</code> là đúng dòng <code>PORTB = (PORTB &amp; 0xC0) | (count &amp; 0x3F)</code>. Cùng mã, khác nơi chạy. Hàng ký tự <code>#</code> là LED sáng, <code>.</code> là LED tắt, LED1 là bit 0:</p>
<div class="out">== A. Dem nhi phan tren 6 LED (PB6, PB7 gia su dang = 1 1, phai giu nguyen) ==
dem   PORTB  LED1..LED6
  0   0xC0   ......
  1   0xC1   #.....
  2   0xC2   .#....
  3   0xC3   ##....
  4   0xC4   ..#...
  5   0xC5   #.#...
  6   0xC6   .##...
  7   0xC7   ###...
  8   0xC8   ...#..
  9   0xC9   #..#..
dem 64 -&gt; 0xC0 ...... (quay ve 0, PB6 PB7 van la 1)

== B. Den chay qua lai (chaser) ==
buoc  0  0x01  #.....
buoc  1  0x02  .#....
buoc  2  0x04  ..#...
buoc  3  0x08  ...#..
buoc  4  0x10  ....#.
buoc  5  0x20  .....#
buoc  6  0x10  ....#.
buoc  7  0x08  ...#..
buoc  8  0x04  ..#...
buoc  9  0x02  .#....
buoc 10  0x01  #.....
buoc 11  0x02  .#....</div>
<p>Số 5 là <code>101</code>: LED1 và LED3 sáng. Dòng cuối: đếm tới 64 thì 6 bit thấp về 0, nhưng <code>PB6</code> và <code>PB7</code> (giả sử đang là 1) vẫn nguyên, vì mặt nạ <code>0xC0</code> giữ chúng. Phần B là đèn chạy: mỗi bước chỉ có đúng một bit, <code>1 &lt;&lt; vị_trí</code>. Sketch 2 đọc <em>trường 3 bit</em> từ ba nút và ghi ra <em>trường 3 bit</em> của PORTB:</p>
<pre><code class="language-cpp">// Sketch 2: ba nút ở D2, D3, D4 (PD2..PD4) -&gt; số 0..7 -&gt; ba LED ở D8..D10
void setup() {
  DDRD  &amp;= ~0x1C;        // PD2..PD4 là ngõ vào (0x1C = 0001 1100)
  PORTD |= 0x1C;         // bật pull-up cho ba chân
  DDRB  |= 0x07;         // PB0..PB2 (D8..D10) là ngõ ra
  Serial.begin(9600);
}

void loop() {
  uint8_t pressed = ((uint8_t)~PIND &gt;&gt; 2) &amp; 0x07;   // nút nhấn đọc ra 0, nên đảo; rồi lấy trường bit 4..2
  PORTB = (PORTB &amp; 0xF8) | pressed;           // ghi trường bit 2..0 của PORTB
  Serial.print("pressed = ");
  Serial.println(pressed);
  delay(200);
}</code></pre>
<p>Hai sketch sau không điều khiển gì mà <em>hỏi chip</em>. Sketch 3 đọc ADCSRA và in hệ số chia; sketch 4 đọc khung nối tiếp:</p>
<pre><code class="language-cpp">// Sketch 3: hỏi chip xem bộ ADC đang cấu hình ra sao
void setup() {
  Serial.begin(9600);
  Serial.print("ADCSRA  = 0b");
  Serial.println(ADCSRA, BIN);                       // in nhị phân
  Serial.print("ADEN    = ");
  Serial.println((ADCSRA &gt;&gt; ADEN) &amp; 1);              // bit 7
  uint8_t ps = ADCSRA &amp; 0x07;                        // trường ADPS2:0 (3 bit thấp)
  Serial.print("ADPS2:0 = ");
  Serial.println(ps);
  uint16_t divisor = (ps == 0) ? 2 : (1u &lt;&lt; ps);     // bảng datasheet: 0 và 1 đều là chia 2
  Serial.print("ADC clock (Hz) = ");
  Serial.println(F_CPU / divisor);
}

void loop() {}</code></pre>
<pre><code class="language-cpp">// Sketch 4: đọc khung truyền nối tiếp từ UCSR0C
void setup() {
  Serial.begin(9600);                                // mặc định là 8N1
  Serial.print("UCSR0C   = 0b");
  Serial.println(UCSR0C, BIN);
  Serial.print("UCSZ01:0 = ");
  Serial.println((UCSR0C &gt;&gt; UCSZ00) &amp; 0x03);         // trường 2 bit ở bit 2..1
  Serial.print("UPM01:0  = ");
  Serial.println((UCSR0C &gt;&gt; UPM00) &amp; 0x03);          // trường 2 bit ở bit 5..4
}

void loop() {}</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần đăng nhập: Wokwi chạy dự án mới ngay trên trình duyệt (lưu hay chia sẻ mới cần tài khoản). Dùng Arduino UNO cho cả bốn sketch.</p>
<p><strong>(a) Wokwi — đếm nhị phân (sketch 1).</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> và cắm sáu LED, mỗi LED một điện trở 220 Ω nối tiếp, cathode (chân âm) xuống GND:</p>
<table>
<thead><tr><th>LED</th><th>⇒ qua 220 Ω nối với chân UNO</th><th>Bit của PORTB</th></tr></thead>
<tbody>
<tr><td>LED 1</td><td>⇒ D8</td><td>PB0</td></tr>
<tr><td>LED 2</td><td>⇒ D9</td><td>PB1</td></tr>
<tr><td>LED 3</td><td>⇒ D10</td><td>PB2</td></tr>
<tr><td>LED 4</td><td>⇒ D11</td><td>PB3</td></tr>
<tr><td>LED 5</td><td>⇒ D12</td><td>PB4</td></tr>
<tr><td>LED 6</td><td>⇒ D13</td><td>PB5</td></tr>
</tbody>
</table>
<p>Dán sketch 1, bấm Start. <strong>Bạn sẽ thấy</strong> các LED sáng theo dãy nhị phân tăng dần mỗi 300 ms, như bảng A của demo 10 (LED1 là chữ số hàng đơn vị): ở bước 3 sáng LED1 và LED2, ở bước 4 chỉ LED3. Khi tới 64 nó quay về tất cả tắt. Thử đổi <code>0x3F</code> thành <code>0x0F</code> (cả hai chỗ) để chỉ dùng bốn LED và xem điều gì xảy ra với hai LED trên.</p>
<p><strong>(b) Wokwi — ba nút thành một số (sketch 2).</strong> Cùng dự án, thêm ba nút bấm và ba LED:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>Nút bấm 1</td><td>một chân / chân kia</td><td>⇒ D2 / GND</td></tr>
<tr><td>Nút bấm 2</td><td>một chân / chân kia</td><td>⇒ D3 / GND</td></tr>
<tr><td>Nút bấm 3</td><td>một chân / chân kia</td><td>⇒ D4 / GND</td></tr>
<tr><td>LED A, B, C (mỗi LED một điện trở 220 Ω nối tiếp)</td><td>anode qua 220 Ω / cathode</td><td>⇒ D8, D9, D10 / GND</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> khi không nhấn: Serial Monitor in <code>pressed = 0</code>, mọi LED tắt. Giữ nút ở D2: <code>pressed = 1</code>, LED ở D8 sáng. Giữ nút ở D3: <code>pressed = 2</code>, LED ở D9. Giữ cả hai nút D2 và D4: <code>pressed = 5</code>, LED ở D8 và D10 sáng (5 = <code>101</code>). Thử xoá dấu <code>~</code> trước <code>PIND</code> và chạy lại: logic đảo ngược, vì nút nhấn đọc ra 0 chứ không phải 1.</p>
<p><strong>(c) Wokwi — hỏi chip về ADC (sketch 3).</strong> Chỉ cần board và Serial Monitor. <strong>Bạn sẽ thấy</strong> <code>ADCSRA  = 0b10000111</code>, <code>ADEN    = 1</code>, <code>ADPS2:0 = 7</code>, rồi <code>ADC clock (Hz) = 125000</code>. Hai kết quả cuối khớp demo 06: chia 128 và 125 kHz. Nếu mô phỏng cho giá trị khác, hãy ghi lại và so với datasheet; đó là một giới hạn của mô phỏng, không phải lỗi của bạn.</p>
<p><strong>(d) Wokwi — hỏi chip về khung nối tiếp (sketch 4).</strong> <strong>Bạn sẽ thấy</strong> <code>UCSR0C   = 0b110</code> (số 0 đứng đầu không được in), <code>UCSZ01:0 = 3</code> và <code>UPM01:0  = 0</code>, đúng với <code>0x06</code> của demo 06. Nếu bạn thử <code>Serial.begin(9600, SERIAL_8E1)</code>, Serial Monitor mặc định (8N1) có thể hiện ký tự lạ: hai đầu phải cùng khung truyền, và đó là bài học cho chính con số <code>0x26</code>.</p>
<p><strong>(e) Falstad — thấy bảng chân trị bằng mắt.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Trong menu Draw (Vẽ), tìm nhóm cổng logic (Logic Gates), thêm một cổng AND, hai ngõ vào logic (Logic Input) và một ngõ ra logic (Logic Output), nối lại (tên menu có thể khác chút theo phiên bản). <strong>Bạn sẽ thấy</strong> ngõ ra chỉ lên 1 khi cả hai ngõ vào là 1, đúng cột <code>a&amp;b</code> của demo 03. Đổi cổng sang OR rồi XOR để thấy hai cột còn lại.</p>
<p><strong>(f) Tinkercad Circuits (nếu bám lab trường).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> chạy sketch kiểu IOT102; sketch 1 và 2 dùng được nếu bộ mô phỏng hỗ trợ tên thanh ghi như <code>PORTB</code>. Nếu báo lỗi biên dịch, dùng Wokwi.</p>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Mô phỏng đúng logic bit, nhưng không cho thấy nhiễu điện, độ trễ đồng bộ của PIN hay chân thật sự hỏng khi bạn ghi sai thanh ghi hướng. Những chuyện đó phải đọc từ datasheet.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>) và Node 22+ cho demo cuối. Đứng ở thư mục gốc dự án, biên dịch và chạy demo 05:</p>
<pre><code class="language-bash"># Mac/Linux, đứng ở thư mục gốc dự án
cc -std=c11 -Wall -O2 -o chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c
./chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao

# Windows (gcc của MinGW)
gcc -std=c11 -Wall -O2 -o chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.exe chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c
chay&#92;emb-5-3-nhi-phan-bit&#92;05-bat-tat-dao.exe

# Demo JavaScript (cần Node 22+)
node chay/emb-5-3-nhi-phan-bit/11-co-quyen.mjs</code></pre>
<p>Làm tương tự cho <code>01-doi-co-so</code>, <code>02-co-dau</code>, <code>03-toan-tu-bit</code>, <code>04-dich-bit</code>, <code>06-truong-bit</code>, <code>07-macro-test</code>, <code>08-bay-c</code>, <code>09-ghep-byte</code>, <code>10-led-chay</code>, <code>12-hoi-phong-van</code> (đổi tên tệp). Không có số ngẫu nhiên, nên output của bạn phải khớp từng chữ với các khối ở trên. Khi biên dịch <code>07-macro-test.c</code> bạn sẽ thấy một cảnh báo về thứ tự ưu tiên của <code>&lt;&lt;</code>: đó là chủ ý, đúng chỗ <code>BIT_BAD</code>. Nếu có chỗ không khớp, mở tệp, tìm dòng <code>printf</code> tương ứng và sửa tới khi khớp.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Dùng tên, không dùng số ma thuật.</strong> Trong code review, <code>PORTB |= 0x20;</code> không có chú thích sẽ bị yêu cầu sửa. Mã chấp nhận được dùng hằng có tên từ tệp header của hãng (<code>PB5</code>, <code>ADPS0</code> trên AVR; tệp thiết bị CMSIS cho ARM Cortex-M), như <code>PORTB |= (1 &lt;&lt; PB5);</code>.</li>
<li><strong>Kiểm thử hàm bit trên máy tính.</strong> Các hàm thuần như <code>get_field</code>, <code>set_field</code>, <code>pack_status</code> không chạm phần cứng, nên được đưa vào bộ kiểm thử tự động chạy trên laptop và trong CI (hệ thống tự chạy test mỗi lần có thay đổi mã), giống demo 07. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a> dạy thêm.</li>
<li><strong>Chuẩn MISRA C.</strong> MISRA C (bộ quy tắc viết C cho hệ thống an toàn, dùng nhiều ở ô tô) có quy tắc về kiểu toán hạng của phép bit và phạm vi số bit được dịch. Hệ quả thực tế: dùng kiểu không dấu có độ rộng cố định, ép kiểu rõ ràng sau <code>~</code> và phép dịch như trong bài. Công cụ phân tích tĩnh (static analysis, phần mềm đọc mã tìm lỗi mà không chạy) kiểm tự động.</li>
<li><strong>Bật cảnh báo, coi cảnh báo là lỗi.</strong> Cờ <code>-Wall -Wextra</code> (và <code>-Werror</code> trong CI) bắt được nhiều bẫy ở mục 10, như cảnh báo thứ tự ưu tiên bạn vừa thấy ở demo 07.</li>
<li><strong>Đọc–sửa–ghi không nguyên tử, phải bảo vệ khỏi ngắt.</strong> <code>reg |= (1 &lt;&lt; n);</code> là một dòng C nhưng thường biên dịch thành ba bước: đọc thanh ghi, OR bit vào, ghi lại (trên AVR, bit ở vùng I/O thấp có thể thành một lệnh <code>sbi</code>, nhưng không nên dựa vào đó). Nếu một ngắt (ISR, hàm phục vụ ngắt) chen vào giữa lúc đọc và lúc ghi và sửa <em>cùng</em> thanh ghi hay cùng biến cờ, mã chính sẽ ghi lại bản cũ và thay đổi của ISR bị mất. Kết quả là lỗi một triệu lần mới gặp một lần. Cách chữa: tắt ngắt quanh đoạn truy cập (<code>cli()</code> … <code>sei()</code>, hoặc <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code> trong <code>&lt;util/atomic.h&gt;</code> của AVR, tự khôi phục trạng thái cũ), hoặc dùng phần cứng không cần đọc: trên STM32 ghi vào thanh ghi <code>BSRR</code> (bit đặt và bit xoá tách riêng, một lần ghi, không đọc–sửa–ghi). Ngoài ra, mọi biến dùng chung giữa ISR và mã chính phải khai báo <code>volatile</code>, nếu không trình biên dịch có thể giữ nó trong thanh ghi CPU và không bao giờ thấy thay đổi của ISR. Đây là câu phỏng vấn kinh điển; riêng <code>volatile</code> <em>không</em> làm <code>|=</code> nguyên tử.</li>
<li><strong>Đọc loại truy cập của bit trong datasheet.</strong> Ngoài “đọc/ghi”, có bit mà <em>ghi 1 sẽ xoá nó</em> (cờ ngắt như ADIF hay cờ trong TIFR0; datasheet ghi rõ). Với thanh ghi như vậy, <code>reg |= (1 &lt;&lt; n)</code> đọc cả byte rồi ghi lại, có thể vô tình ghi 1 vào một cờ đang bật và xoá nó. Chỗ nào cần, người ta ghi thẳng giá trị một cờ thay vì dùng <code>|=</code>. Luôn đọc cột “access” trong bảng thanh ghi.</li>
<li><strong>Kiểm bằng thiết bị đo.</strong> Khi bật mạch lần đầu, đo chân bằng đồng hồ hoặc máy phân tích logic (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>) để chắc chân đổi mức đúng như bit nói.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Viết cách bật, tắt, đảo và đọc bit thứ n của một thanh ghi 8 bit, và giải thích vì sao tắt bit cần dấu <code>~</code>.”</strong> Trả lời: <code>|= (1 &lt;&lt; n)</code>, <code>&amp;= ~(1 &lt;&lt; n)</code>, <code>^= (1 &lt;&lt; n)</code>, <code>(reg &gt;&gt; n) &amp; 1</code>. AND chỉ xoá được bit nếu mặt nạ có đúng bit đó bằng 0 và các bit khác bằng 1, nên mặt nạ phải là dạng đảo của <code>1 &lt;&lt; n</code>. Thêm: nhắc ép về <code>uint8_t</code> và dùng kiểu không dấu.</li>
<li><strong>“Kiểm tra một số có phải luỹ thừa của 2 không, và đếm bit 1 của nó.”</strong> Trả lời: <code>x != 0 &amp;&amp; (x &amp; (x - 1)) == 0</code>. Vì <code>x - 1</code> đảo bit 1 thấp nhất và các bit thấp hơn, <code>x &amp; (x - 1)</code> xoá bit 1 thấp nhất. Lặp phép đó tới khi bằng 0, đếm số lần, là số bit 1. Demo 12 (<code>12-hoi-phong-van.c</code>) chạy cả hai: 8 và 64 là luỹ thừa của 2 (một bit 1), còn 12 có hai bit 1 và 181 có năm.</li>
<li><strong>“<code>if (x &amp; 0x20 == 0)</code> có gì sai?”</strong> Trả lời: <code>==</code> ưu tiên hơn <code>&amp;</code>, nên nó được đọc thành <code>x &amp; (0x20 == 0)</code>, tức <code>x &amp; 0</code>, luôn sai. Phải viết <code>(x &amp; 0x20) == 0</code>.</li>
</ol>
<div class="out">== x &amp; (x - 1) xoa bit 1 thap nhat ==
x    x (nhi phan)  x-1 (nhi phan)  x &amp; (x-1)  luy thua 2?  so bit 1
8    0000 1000   0000 0111     0000 0000   co           1
12   0000 1100   0000 1011     0000 1000   khong        2
181  1011 0101   1011 0100     1011 0100   khong        5
64   0100 0000   0011 1111     0000 0000   co           1
0    0000 0000   1111 1111     0000 0000   khong        0</div>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi và vào/ra ánh xạ bộ nhớ</a> (mỗi bit là một công tắc, DDR/PORT/PIN). Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 Từ mã nguồn tới silic</a> (mã C này biến thành mã máy ra sao).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 Cổng logic CMOS</a>: bốn phép bit là bốn cổng logic bạn đã thấy làm từ transistor.</li>
<li>Khoá Academy <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> dạy nhị phân và biểu diễn số kỹ hơn; <a href="/courses/programming-fundamentals">PRF192 Nhập môn lập trình C</a> dạy các kiểu số nguyên và toán tử trong C.</li>
<li><a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>: khi mã bit “đúng mà chạy sai”, in ra từng bước bằng nhị phân như các demo của bài là cách gỡ nhanh nhất.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>chay/emb-5-3-nhi-phan-bit/05-bat-tat-dao.c</code>. Trong <code>main</code>, ngay sau hai dòng in “doc bit”, thêm <code>STEP(PORTB |= (1 &lt;&lt; 7));</code> rồi chạy lại.</li>
<li>Mở <code>06-truong-bit.c</code> và thêm vào cuối phần C hai dòng: <code>bin8(set_field(even, 3, 1, 1), b);</code> và <code>printf("8E2 = %s&#92;n", b);</code> (bật <code>USBS0</code> trên giá trị <code>even</code> = <code>0x26</code>, tức hai bit stop).</li>
<li>Mở <code>07-macro-test.c</code> và thêm một dòng kiểm thử: <code>r = 0x0F; CLR_BIT(r, 2); CHECK(r == 0x0B);</code> ngay trước dòng <code>printf("ket qua…</code> rồi chạy lại.</li>
<li>Trên Wokwi, chạy sketch 1 (hoặc sketch 2) và ghi lại hai trạng thái LED bạn thấy.</li>
</ol><p><strong>Đạt khi:</strong> (1) output của bước 1 có dòng <code>PORTB |= (1 &lt;&lt; 7)</code> với <code>PORTB = 1010 1000 (0xA8)</code>; (2) output bước 2 có dòng <code>8E2 = 0010 1110</code> (tức 0x2E); (3) bước 3 in <code>11/11 PASS</code>; (4) với sketch 1, ở lần đếm thứ 5 sáng đúng LED1 và LED3.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">bit, byte, nibble (chữ số nhị phân, 8 bit, 4 bit)</span><span class="v">Đơn vị thông tin nhỏ nhất, nhóm 8 bit, và nửa byte bằng một chữ số hex.</span></div>
<div class="kv"><span class="k">hexadecimal, hex (thập lục phân)</span><span class="v">Cơ số 16, mỗi chữ số đúng 4 bit; viết với tiền tố <code>0x</code>.</span></div>
<div class="kv"><span class="k">bitwise operator (toán tử bit)</span><span class="v">Phép làm trên từng cặp bit: <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code>, <code>&gt;&gt;</code>.</span></div>
<div class="kv"><span class="k">bit mask (mặt nạ bit)</span><span class="v">Con số có bit 1 ở các vị trí cần tác động, như tấm bìa đục lỗ.</span></div>
<div class="kv"><span class="k">bit field (trường bit)</span><span class="v">Nhóm bit liền nhau mang một con số, như hệ số chia 3 bit.</span></div>
<div class="kv"><span class="k">two's complement (bù hai)</span><span class="v">Cách biểu diễn số âm: bit 7 là dấu, đổi dấu = đảo bit rồi cộng 1.</span></div>
<div class="kv"><span class="k">integer promotion (nâng kiểu số nguyên)</span><span class="v">C nâng <code>uint8_t</code> lên <code>int</code> trước khi tính, khiến <code>~</code> cho kết quả rộng hơn 8 bit.</span></div>
<div class="kv"><span class="k">endianness (thứ tự byte)</span><span class="v">Byte thấp trước (little-endian) hay byte cao trước (big-endian) khi lưu số nhiều byte.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhị phân, hex và thập phân là ba cách viết cùng một số; mỗi chữ số hex đúng 4 bit, nên byte là hai chữ số hex.</li>
<li>Bốn công thức dùng mãi: bật <code>|= (1 &lt;&lt; n)</code>, tắt <code>&amp;= ~(1 &lt;&lt; n)</code>, đảo <code>^= (1 &lt;&lt; n)</code>, đọc <code>(reg &gt;&gt; n) &amp; 1</code>.</li>
<li>Mặt nạ như tấm bìa đục lỗ: AND giữ, OR bật, XOR đảo những bit nằm dưới lỗ, không đụng phần còn lại.</li>
<li>Trường nhiều bit: đọc bằng dịch rồi AND; ghi bằng xoá cả trường rồi OR giá trị mới đã dịch.</li>
<li>Phép bit chỉ làm trên kiểu không dấu có độ rộng cố định; bọc macro trong ngoặc, ép kiểu sau <code>~</code>, và nhớ <code>~</code>/dịch có thể nâng lên <code>int</code>.</li>
<li>Kiểm thử hàm bit trên máy tính trước khi nạp vào chip; sai độ rộng kiểu số có thể rất đắt, như Ariane 5.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Các bảng thanh ghi ADCSRA, UCSR0C và bảng ADPS có trong đây; hãy tự tìm và đối chiếu với bài.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN — toán tử bit trong JavaScript</span><span class="lc-sub">Cùng phép bit nhưng trên số 32 bit có dấu của JS; đọc để hiểu bẫy ở mục 9.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dựng mạch, thêm nút và LED, mở Serial Monitor để chạy bốn sketch của bài.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino Docs</span><span class="lc-sub">Tham khảo ngôn ngữ, gồm các hàm bitRead, bitSet, bitClear và các hằng như SERIAL_8E1.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — From source to silicon: compile, link, flash, bootloader|||5.4 — Từ mã nguồn tới silic: biên dịch, liên kết, nạp, bootloader",
      slug: "emb-5-4-build-nap",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi theo đường của một dòng C từ trình biên dịch chéo, trình liên kết, tệp ELF/HEX/BIN tới bootloader, ISP/SWD và Flash của chip, rồi tự đọc kích thước Flash/RAM bằng demo chạy thật và Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · From source to silicon</span>
<h2>The Upload button runs a whole chain: a cross-compiler turns C into the chip's machine code, a linker joins the pieces and assigns addresses, then a bootloader or an ISP/SWD cable writes the Flash page by page</h2>
<p class="lead">Lesson 5.3 taught you to write one line of C such as <code>PORTB |= (1 &lt;&lt; 5);</code>. This lesson answers the next question: how does that line of text get into the chip? You will see each stage (compile, link, convert to an ELF/HEX/BIN file, flash), compute the checksum of a .hex file by hand, read the “ID card” of an ELF file, run a toy linker and the real linker on your own machine, and read the numbers “how much Flash, how much RAM” so you know when the chip is running out of room. Everything can be done on a computer and in Wokwi, no hardware needed.</p>

<h3>0. Why we need it: knowing the path of a program explains “upload failed” and “out of memory”</h3>
<p><strong>Everyday picture.</strong> You write a book in Vietnamese, but the printing house in Japan only reads Japanese. You need (1) a skilled translator who only translates into Japanese, (2) someone who joins the translated chapters into one book with a table of contents and page numbers, and (3) a press that takes exactly the paper size of that printing house. A microcontroller is the same: it understands only its own machine code, and your laptop speaks a completely different “language”.</p>
<p>The picture above shows an assembly line: a manuscript passes the translator, then the bookbinder, then the press, and comes out as a book. If the picture is missing, remember the order: <em>translate, join, print</em>. In firmware work these three stages are called <strong>compile</strong>, <strong>link</strong> and <strong>flash</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Preprocess</span><span class="lz-d">Replace <code>#define</code>, paste the contents of <code>#include</code> into the code.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compile</span><span class="lz-d">C/C++ becomes assembly, the text form of machine instructions.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Assemble</span><span class="lz-d">Assembly becomes machine code inside an object file <code>.o</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Link</span><span class="lz-d">Join the <code>.o</code> files and libraries, assign addresses, produce the <code>.elf</code> file.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Convert the format</span><span class="lz-d">Take the code part out of the <code>.elf</code> as a <code>.hex</code> or <code>.bin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Flash (upload)</span><span class="lz-d">A bootloader or an ISP/SWD programmer writes the chip's Flash page by page.</span></div>
</div>
<p>When you press <strong>Verify</strong> in the Arduino IDE, steps 1 to 5 run; press <strong>Upload</strong> and step 6 runs too. You will meet each step in the exercises, and you will know which step broke from the error message.</p>
<p>Familiar situations this lesson explains:</p>
<ul>
<li><strong>Your IOT102 lab at school.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Already covered in IOT102 2.3</a>: you press Upload and the LED blinks. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a> said the UNO can be programmed with just a USB cable thanks to the bootloader. Here we open that black box: what the bootloader does, where it sits, how it loads.</li>
<li><strong>Borrowing a KIT from the library and a new sketch suddenly says “Sketch too big”.</strong> The Flash is full. You will learn to read the number and to know where to cut.</li>
<li><strong>The board “hangs” after you add a few lines with String.</strong> Usually RAM ran out (lesson 6.3 goes deeper); here you learn to measure RAM before you run.</li>
<li><strong>Moving from Node.js to chips.</strong> You know <code>npm run build</code> producing a <code>dist</code> folder. Firmware has a “build step” and a “deploy step” too; the only difference is that deploying means writing into the chip's Flash memory.</li>
</ul>
<p>Order of the lesson: (1) the cross-compiler, (2) from .ino to .o, (3) the linker, (4) the “drawers” of a program (sections) and the Flash/RAM formula, (5) ELF, HEX, BIN, (6) the Flash inside the chip, (7) the bootloader, (8) other ways to load such as ISP and SWD, (9) reading and watching sizes, (10) a true story about the loading path, (11) firmware code. After that come simulation, how it is done at a company, and interview questions. Lesson 5.1 said what Flash and SRAM are, 5.2 covered registers, 5.3 covered bit operations; the next lesson (5.5) covers what happens right when power is applied.</p>
<div class="callout warn"><p><strong>Safety.</strong> Everything in this lesson runs on your computer and in the browser. If you have a real kit: (1) when flashing over ISP or SWD, connect the right pins at the right voltage level (the UNO is 5 V, many ARM chips and the ESP32 are 3.3 V; wiring 5 V into a 3.3 V pin can destroy the chip); (2) touch a grounded metal object before handling a board to discharge static electricity; (3) LEDs always get a current-limiting resistor, and never wire a motor or relay straight to a microcontroller pin; (4) 220 V mains is not to be touched without a trained person guiding you, simulate it or use an isolated relay module; (5) a LiPo battery must never be short-circuited or charged with the wrong type of charger.</p></div>

<h3>1. The cross-compiler: translate on the laptop, run on the chip</h3>
<p>A <strong>compiler</strong> is a program that turns C/C++ into machine code. The compiler you know on your laptop (<code>gcc</code>, <code>clang</code>) produces code for <em>that laptop itself</em>. The ATmega328P is completely different: another instruction set, another number of bits, another memory. So you need a <strong>cross-compiler</strong>: it <em>runs</em> on your machine (the <em>host</em>) but <em>produces code</em> for the chip (the <em>target</em>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Host: your laptop</span><span class="lz-v">Mac, Windows or Linux; runs the compiler, has a screen, has gigabytes of RAM.</span></div>
<div class="lz-layer"><span class="lz-k">Cross-compiler</span><span class="lz-v"><code>avr-gcc</code> for AVR, <code>arm-none-eabi-gcc</code> for ARM Cortex-M (STM32), Espressif's Xtensa or RISC-V toolchains for the ESP32.</span></div>
<div class="lz-layer"><span class="lz-k">Firmware file</span><span class="lz-v">Machine code of the target chip. The laptop cannot run this file, the chip can.</span></div>
<div class="lz-layer"><span class="lz-k">Target: the microcontroller</span><span class="lz-v">The ATmega328P has 2 KB of RAM and cannot compile anything; it only runs code already placed in Flash.</span></div>
</div>
<p>Demo 02 lets you see this. Part A builds by hand the beginning of two fake ELF files (the executable format of firmware), one for AVR and one for ARM, then reads out the “machine type”. Part B reads <em>the executable that runs on your own machine</em> and tells which machine it is for. The output below comes from a Mac with an Apple Silicon chip; your machine may print another line (Intel, Linux, Windows) and that is normal.</p>
<div class="out">== A. Tieu de ELF gia lap cua firmware (tu dung tay 52 byte, chi dien truong can xem) ==
-- firmware cho ATmega328P (avr-gcc) --
4 byte dau          : 7F 45 4C 46  -&gt; 0x7F 'E' 'L' 'F'
EI_CLASS  (byte 4)  : 1  -&gt; 32 bit
EI_DATA   (byte 5)  : 1  -&gt; little-endian (byte thap truoc)
e_type    (byte 16) : 2  -&gt; EXEC (tep chay duoc)
e_machine (byte 18) : 83  -&gt; AVR (Atmel/Microchip)
e_entry   (byte 24) : 0x00000000  -&gt; dia chi lenh dau tien
-- firmware cho STM32 (arm-none-eabi-gcc) --
4 byte dau          : 7F 45 4C 46  -&gt; 0x7F 'E' 'L' 'F'
EI_CLASS  (byte 4)  : 1  -&gt; 32 bit
EI_DATA   (byte 5)  : 1  -&gt; little-endian (byte thap truoc)
e_type    (byte 16) : 2  -&gt; EXEC (tep chay duoc)
e_machine (byte 18) : 40  -&gt; ARM (Cortex-M la ARM 32 bit)
e_entry   (byte 24) : 0x08000001  -&gt; dia chi lenh dau tien

== B. Tep chay duoc tren CHINH may ban: 'ma may' cua may nao? ==
4 byte dau cua chinh chuong trinh nay: CF FA ED FE
dinh dang: Mach-O 64 bit (macOS), cputype = 0x0100000C -&gt; ARM 64 bit (Apple Silicon)
-&gt; tep nay chi chay duoc tren loai may o tren, KHONG nap duoc vao AVR hay STM32</div>
<p>Notice three things. One: the AVR file is marked “machine type 83”, the ARM one 40; this number is what says which chip the file is for. Two: both are <em>32-bit ELF</em> (small chips, addresses of 32 bits or fewer), while your machine's file is 64-bit. Three: loading a file made for one machine into another does not run; a decent flashing tool refuses it.</p>
<h4>The same line of C, different result per machine</h4>
<p>The cross-compiler also decides the <em>size of the number types</em>. On a laptop <code>int</code> is usually 4 bytes. On AVR (Arduino UNO) <code>int</code> is only 2 bytes, pointers are 2 bytes too, and <code>double</code> is cut down to 4 bytes like <code>float</code> (the Arduino documentation says so for the UNO). Demo 07 prints the sizes on your machine and shows what happens when a 16-bit number overflows:</p>
<div class="out">== A. Kich thuoc kieu tren may ban (sizeof, don vi byte) ==
char = 1, short = 2, int = 4, long = 8, long long = 8
con tro = 8, double = 8
uint8_t = 1, uint16_t = 2, uint32_t = 4  &lt;- luon dung bang nay, khong doi theo may

== B. 60000 + 10000 khi ep ve so 16 bit khong dau (nhu 'unsigned int' tren AVR) ==
uint16_t: 60000 + 10000 = 4464  (tran: 70000 - 65536 = 4464)
uint32_t: 60000 + 10000 = 70000

== C. 200 * 200 trong int 16 bit (ket qua toi da 32767 neu co dau) ==
200 * 200 dung la 40000; nhung neu chi giu 16 bit thap: 0x9C40 = -25536</div>
<p>The last line of part C is the classic trap: on the UNO, <code>int a = 200; a * a</code> does not give 40000 but a negative number, because only the low 16 bits are kept. This is why lesson 5.3 and lesson 6.1 recommend <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code>: their width is <em>always what the name says</em>, on any machine. Sketch 2 at the end of the lesson prints these numbers right on Wokwi.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “works on the computer, wrong on the chip”.</strong> You test a calculation function on the laptop with a 32-bit <code>int</code> and the result is right; you flash it to the UNO and big numbers get cut to 16 bits. How to avoid it: use fixed-width types (<code>uint16_t</code>, <code>int32_t</code>) in shared code, and also test with the largest value that can occur.</p></div>

<h3>2. From .ino to .o: compiling step by step</h3>
<p>The Arduino IDE uses <code>avr-gcc</code> behind the scenes, through the steps in the diagram of section 0. Before calling the compiler, the IDE “prepares the ground” for your <code>.ino</code> file: it adds <code>#include &lt;Arduino.h&gt;</code>, adds function declarations for you, and joins it with the Arduino core, which contains the hidden <code>main()</code> (this function calls <code>setup()</code> once and then calls <code>loop()</code> forever; lesson 5.5 takes it apart). Then <em>each file</em> is compiled separately into its own <code>.o</code> file (an <em>object file</em>): machine code, but <em>without final addresses</em>, like a translated chapter that has no page numbers yet.</p>
<p>The compiler call carries many “flags” (options). The ones that matter to an embedded learner:</p>
<table>
<thead><tr><th>Flag</th><th>Meaning</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td><code>-mmcu=atmega328p</code></td><td>The target chip is the ATmega328P</td><td>Selects the right instruction set and defines the register names (<code>PORTB</code>…) for that chip.</td></tr>
<tr><td><code>-DF_CPU=16000000UL</code></td><td>Defines the constant <code>F_CPU</code> = clock frequency</td><td>Delay and timing functions depend on it; a wrong value means wrong timing.</td></tr>
<tr><td><code>-Os</code></td><td>Optimize for <em>size</em></td><td>Flash is only 32 KB, so Arduino prefers smaller code over the fastest code.</td></tr>
<tr><td><code>-ffunction-sections -fdata-sections</code></td><td>Each function and each variable gets its own “drawer”</td><td>So the linker can throw away functions nobody calls (section 3).</td></tr>
<tr><td><code>-Wall</code></td><td>Turn on the common warnings</td><td>A warning is much cheaper than debugging.</td></tr>
</tbody>
</table>
<p>You can write all the steps by hand for a pure C program for AVR (no Arduino). The code below is the “bare” version of the blink sketch: it is the real <code>main()</code> that you do not see in Arduino.</p>
<pre><code class="language-c">#include &lt;avr/io.h&gt;
#include &lt;util/delay.h&gt;

int main(void) {
  DDRB |= (1 &lt;&lt; DDB5);           // PB5 (pin D13) as output
  for (;;) {
    PORTB ^= (1 &lt;&lt; PORTB5);      // toggle the L LED
    _delay_ms(500);              // wait half a second
  }
}</code></pre>
<p>The compile, link, convert and flash commands, written by hand:</p>
<pre><code class="language-bash"># The steps the Arduino IDE does for you, written by hand for one main.c (needs avr-gcc)
avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -Os -ffunction-sections -fdata-sections -c main.c -o main.o
avr-gcc -mmcu=atmega328p -Wl,--gc-sections main.o -o main.elf
avr-size -C --mcu=atmega328p main.elf
avr-objcopy -O ihex -R .eeprom main.elf main.hex
avrdude -p atmega328p -c arduino -P /dev/ttyACM0 -b 115200 -U flash:w:main.hex:i</code></pre>
<p>(this part needs the <code>avr-gcc</code> and <code>avrdude</code> toolchain, run it on a machine that has them, or just treat it as what the IDE runs for you; the flashing logic is the same as demo 05 above. You need to install nothing extra to follow the lesson.)</p>
<p>And what does the line <code>PORTB |= (1 &lt;&lt; PB5);</code> from lesson 5.3 turn into? The header <code>&lt;avr/io.h&gt;</code> defines the name <code>PORTB</code> as an address:</p>
<pre><code class="language-c">// inside &lt;avr/io.h&gt; (shortened):
#define PORTB _SFR_IO8(0x05)     // I/O address 0x05 = memory address 0x25</code></pre>
<p>With that address the compiler can choose a <em>short</em> AVR instruction: one 2-byte word, running in 2 clock cycles. The assembly and machine-code form (this is the form of the instruction according to the AVR instruction-set manual; the exact output may change with the compiler version and optimization level):</p>
<pre><code class="language-text">PORTB |= (1 &lt;&lt; PB5);      // C code
sbi  0x05, 5              // AVR assembly
2D 9A                     // machine code: 2 bytes, exactly what demo 01 holds</code></pre>
<p><strong>Inside the chip.</strong> The <code>sbi</code> instruction (set bit in I/O) turns on exactly one bit of a register in the low I/O area: it changes that single bit, leaves the other bits untouched, and does it as one atomic instruction, with no need to read the register into a CPU register and write it back. The two bytes <code>2D 9A</code> are the very machine code the CPU fetches from Flash, decodes and executes. In demo 01 you will see those same two bytes sitting in a .hex file.</p>

<h3>3. Linking: join the pieces and assign addresses</h3>
<p>Each <code>.o</code> file is compiled alone, so it does not yet know where the functions of other files are. When <code>main.c</code> calls <code>led_on()</code> and <code>led_on</code> is defined in <code>led.c</code>, the file <code>main.o</code> only notes: “I need something named <code>led_on</code>, please fill in the address later”. Filling it in is the job of the <strong>linker</strong>. It does three things:</p>
<ol>
<li><strong>Join</strong> all the <code>.o</code> files and the needed libraries (such as the Arduino core) into one program.</li>
<li><strong>Assign addresses</strong>: decide where each function goes in Flash and each variable in RAM, using a <em>memory-map description</em> of the chip (the <em>linker script</em>).</li>
<li><strong>Patch (relocate)</strong>: go back to every call site and fill in the real address. If something is needed that nobody defines, report an error.</li>
</ol>
<p>Demo 04 is a toy linker (the numbers are assumptions to illustrate the mechanism; only the start of Flash 0x0000 and the start of RAM 0x0100 follow the ATmega328P). It puts a 104-byte vector table at the start of Flash, then each function, then the data area, and patches the call:</p>
<div class="out">== A. Lien ket binh thuong, giu moi ham ==
ky hieu    dia chi   byte
.vectors   0x0000     104
main       0x0068      24
loi_thu    0x0080      30
led_on     0x009E      12
led_off    0x00AA      12
.data(LMA) 0x00B6       2  (nam trong Flash, se duoc chep sang RAM luc khoi dong)
.data(VMA) 0x0100       2  (cho that trong RAM)
.bss       0x0102      11  (RAM, khong ton Flash)
va lenh goi trong main: call led_on -&gt; dia chi byte 0x009E = dia chi tu 0x004F (CALL cua AVR dem theo tu 2 byte)
Flash dung: .text 182 + .data 2 = 184 byte | RAM: .data 2 + .bss 11 = 13 byte</div>
<p>Two things worth looking at. One: <code>main</code> is at 0x0068, right after the vector table; the function <code>led_on</code> is at 0x009E; the call inside <code>main</code> is <em>patched</em> with this address. Two: the <code>.data</code> area has <em>two addresses</em>: the original sits in Flash (0x00B6, because Flash survives power-off) but the place where the variable “lives” while running is RAM (0x0100). At start-up a piece of code copies from Flash to RAM; lesson 5.5 takes it apart.</p>
<h4>Dropping unused functions: the gc-sections flag</h4>
<p>If <code>main</code> never calls <code>loi_thu</code> or <code>led_off</code>, keeping them in Flash is wasted space. With <code>-ffunction-sections -fdata-sections</code> at compile time and <code>-Wl,--gc-sections</code> at link time, the linker throws them away. Arduino turns these flags on already, so a library you <code>#include</code> but do not use costs almost no Flash:</p>
<div class="out">== B. Bat --gc-sections (-ffunction-sections): ham khong ai goi bi loai ==
ky hieu    dia chi   byte
.vectors   0x0000     104
main       0x0068      24
loi_thu    (bi loai: khong ai goi)
led_on     0x0080      12
led_off    (bi loai: khong ai goi)
.data(LMA) 0x008C       2  (nam trong Flash, se duoc chep sang RAM luc khoi dong)
.data(VMA) 0x0100       2  (cho that trong RAM)
.bss       0x0102      11  (RAM, khong ton Flash)
va lenh goi trong main: call led_on -&gt; dia chi byte 0x0080 = dia chi tu 0x0040 (CALL cua AVR dem theo tu 2 byte)
Flash dung: .text 140 + .data 2 = 142 byte | RAM: .data 2 + .bss 11 = 13 byte</div>
<p>From 184 bytes down to 142 bytes: the two functions nobody calls vanish and the remaining addresses move up. For libraries packed as an archive <code>.a</code> (like Arduino's <code>core.a</code>), the linker even pulls out only the <em>referenced pieces</em>, one more reason adding an unused library does not bloat the firmware.</p>
<h4>Two classic link errors</h4>
<p>A compile error is a syntax error inside <em>one file</em>. A link error is different: every file is correct on its own but <em>put together</em> they are wrong. Two kinds you will meet (parts C and D of demo 04):</p>
<div class="out">== C. Quen them led.o vao lenh lien ket ==
LOI: main.o: undefined reference to &#96;led_on'
collect2: error: ld returned 1 exit status  -&gt; khong tao ra tep .elf

== D. Hai tep cung dinh nghia mot ham ==
LOI: multiple definition of &#96;led_on' (trong led2.o)</div>
<p><code>undefined reference to ...</code> means something calls a function but no file has it: a forgotten <code>.c</code> file, a forgotten library, or a mistyped name. <code>multiple definition</code> means two files define the same thing: usually a function body or a global variable declared in a header file that is <code>#include</code>d in two places.</p>
<p>Now do the same with the <em>real</em> compiler on your machine. Demo 06 writes two small C files, compiles each separately, uses the <code>nm</code> command (lists the symbols in an object file) to see that <code>main.o</code> is “asking for” <code>led_on</code>, then links with a part missing and with everything present. The output below is from a Mac (Apple Silicon); on Linux or Windows the names may lack the leading underscore and the error says <code>undefined reference to ...</code>, the same idea:</p>
<div class="out">== 1. Bien dich tung tep rieng: cc -c ==
led.c  -&gt; led.o  (khong loi)
main.c -&gt; main.o (khong loi)

== 2. Bang ky hieu cua main.o: nm main.o  (bo cot dia chi; T = ma, D = bien co gia tri dau, U = con thieu) ==
U _led_on
T _main

== 3. Bang ky hieu cua led.o ==
D _dem_led
T _led_on

== 4. Lien ket thieu led.o: cc main.o -o chuongtrinh ==
Undefined symbols for architecture arm64:
  "_led_on", referenced from:
      _main in main.o
ld: symbol(s) not found for architecture arm64
clang: error: linker command failed with exit code 1 (use -v to see invocation)
[ma thoat 1]

== 5. Lien ket du ca hai tep ==
cc main.o led.o -o chuongtrinh  -&gt; thanh cong, co tep chuongtrinh
chay chuongtrinh -&gt; ma thoat 0</div>
<p>In the <code>nm</code> table: <code>T</code> is defined code, <code>D</code> is a variable with an initial value, <code>U</code> is “undefined, someone else must supply it”. The line <code>U _led_on</code> of <code>main.o</code> is exactly the place the linker has to patch.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a function body in a .h file.</strong> You put <code>void led_on(void) { … }</code> straight into <code>led.h</code> and <code>#include "led.h"</code> in both <code>main.c</code> and <code>sensor.c</code>. Each .c file makes its own copy of <code>led_on</code>, the linker meets two copies and reports <code>multiple definition</code>. How to avoid it: a .h file holds only <em>declarations</em> (<code>void led_on(void);</code>); the body lives in exactly one .c file.</p></div>

<h3>4. The “drawers” of a program and the Flash/RAM formula</h3>
<p>The linker divides the program into <strong>sections</strong> (drawers). Four you must know:</p>
<div class="kv-grid">
<div class="kv"><span class="k">.text (code)</span><span class="v">Machine code of the functions and the vector table. Lives in Flash.</span></div>
<div class="kv"><span class="k">.data (variables with an initial value)</span><span class="v">Global variables assigned at declaration, like <code>int counter = 5;</code>. Costs both Flash (keeps the initial value) and RAM (where the variable lives).</span></div>
<div class="kv"><span class="k">.bss (global variables without an initial value)</span><span class="v">Unassigned global variables, like <code>int table[100];</code>. Costs only RAM; cleared to 0 at start-up.</span></div>
<div class="kv"><span class="k">.rodata (read-only data)</span><span class="v">Constants and strings on many architectures. <em>AVR differs</em>: constants and strings by default still go to .data (see below).</span></div>
</div>
<p>Two things are <em>not</em> in the ELF file because they exist only at run time: the <strong>stack</strong>, where local variables and return addresses live, and the <strong>heap</strong> (dynamic allocation). They use the RAM that is left, and the linker cannot count them in advance. So the RAM you see in the build message is only the <em>static part</em>.</p>
<pre><code class="language-c">#include &lt;avr/pgmspace.h&gt;

int counter = 5;                 // .data : Flash keeps the 5, copied to RAM at start-up
int table[100];                  // .bss  : only records "needs 200 bytes of RAM", costs no Flash
const char msg[] = "hello";      // AVR: still .data, costs both Flash and RAM
const char msg2[] PROGMEM = "hello";  // Flash only (read with pgm_read_byte, lesson 6.3)

void f(void) {
  int local = 7;                 // stack: not part of .data/.bss
  (void)local;
}</code></pre>
<p>Why does <code>const char msg[]</code> still cost RAM on AVR? It is a direct consequence of the Harvard architecture from lesson 5.1: Flash and RAM are two separate address spaces, so a pointer usually points into RAM. A string that stays in Flash must be read with special instructions (<code>pgm_read_byte</code>), and to let the compiler know, you mark it <code>PROGMEM</code> (or wrap it as <code>F("...")</code> for a string printed to Serial). ARM Cortex-M has no such issue: constants live in .rodata in Flash and are read like normal RAM.</p>
<h4>The formula you will use for life</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Flash used</span><span class="lz-t">.text + .data</span><span class="lz-d">The code, plus the copy that keeps the initial values of .data variables.</span></div>
<div class="lz-step"><span class="lz-k">Static RAM used</span><span class="lz-t">.data + .bss</span><span class="lz-d">All global variables. Stack and heap are not counted yet.</span></div>
<div class="lz-step"><span class="lz-k">RAM left to run</span><span class="lz-t">total RAM − (.data + .bss)</span><span class="lz-d">Room for stack and heap; if those two grow to meet here, the program breaks.</span></div>
</div>
<p>The <code>avr-size</code> tool prints three columns <code>text data bss</code>; add them by the formula above and you get the number the Arduino IDE shows. Example of the format (the numbers of part A, demo 03):</p>
<pre><code class="language-text">   text    data     bss     dec     hex filename
   1996     131     202    2329     919 main.elf</code></pre>
<p>Demo 03 does exactly that calculation and prints the message at the end of an Arduino IDE build. <strong>Every .o file size in the demo is an assumption for illustration, not measured from a real sketch</strong>; only the two limits are real: 32256 bytes of Flash for a sketch (32768 minus 512 bytes of bootloader) and 2048 bytes of SRAM on the ATmega328P. We compare two ways of printing text to Serial: a plain string, and a string wrapped in <code>F("...")</code>.</p>
<div class="out">== A. Ba tep .o -&gt; mot firmware (so lieu gia dinh) ==
-- Cach 1: Serial.println("...") thang --
tep               .text  .data   .bss
main.o              420    123     20
led.o                96      0      2
HardwareSerial.o   1480      8    180
TONG               1996    131    202   (avr-size: text data bss)
Flash dung = text + data = 1996 + 131 = 2127 byte (6.6% cua 32256)
RAM tinh   = data + bss  = 131 + 202 = 333 byte (16.3% cua 2048)
Sketch uses 2127 bytes (6%) of program storage space. Maximum is 32256 bytes.
Global variables use 333 bytes (16%) of dynamic memory, leaving 1715 bytes for local variables. Maximum is 2048 bytes.

== B. Cung chuong trinh, nhung cau chu giu trong Flash bang F("...") ==
-- Cach 2: Serial.println(F("...")) --
tep               .text  .data   .bss
main.o              543      0     20
led.o                96      0      2
HardwareSerial.o   1480      8    180
TONG               2119      8    202   (avr-size: text data bss)
Flash dung = text + data = 2119 + 8 = 2127 byte (6.6% cua 32256)
RAM tinh   = data + bss  = 8 + 202 = 210 byte (10.3% cua 2048)
Sketch uses 2127 bytes (6%) of program storage space. Maximum is 32256 bytes.
Global variables use 210 bytes (10%) of dynamic memory, leaving 1838 bytes for local variables. Maximum is 2048 bytes.

== C. So sanh ==
RAM cach 1 = 333 byte, RAM cach 2 = 210 byte -&gt; tiet kiem 123 byte RAM (dung bang tong do dai chuoi)
Flash hai cach bang nhau: chuoi van phai nam trong Flash o ca hai cach</div>
<p>The last two messages of each part are the two lines you see under the Arduino IDE window after compiling. Look at part C: Flash does <em>not change</em> (the string must be stored in Flash either way), but RAM drops by exactly the total length of the strings, because <code>F()</code> tells the chip not to copy the string into RAM. This is why a sketch that prints many messages can “run out of RAM” while Flash is still mostly empty.</p>
<div class="callout ok"><p><strong>Inside the chip.</strong> The word “bss” is an old name (short for <em>block started by symbol</em>). What to remember: <code>.bss</code> is only a line that says “need N bytes of RAM, set them to 0 at start-up”, so a global array <code>int table[100];</code> does not make the firmware one byte longer, but takes 200 bytes of RAM at run time.</p></div>

<h3>5. Three kinds of files: ELF, HEX, BIN</h3>
<p>After linking you have a <code>.elf</code> file. But what is loaded into the chip is usually a <code>.hex</code> or a <code>.bin</code>. Why three kinds?</p>
<table>
<thead><tr><th>File</th><th>Contains</th><th>Used for</th></tr></thead>
<tbody>
<tr><td><strong>ELF</strong> (<em>Executable and Linkable Format</em>)</td><td>Code and data, <em>plus</em> function and variable names (symbol table), debug information, the address of each section</td><td>Debugging, measuring size, reading the memory map. Not loaded directly into a small chip.</td></tr>
<tr><td><strong>HEX</strong> (Intel HEX)</td><td>ASCII text: each line has an address, data and a checksum</td><td>Loaded by Arduino/avrdude and many programmers. Readable by eye, transmission errors can be detected.</td></tr>
<tr><td><strong>BIN</strong> (raw binary)</td><td>Only the bytes, no address, no checksum</td><td>Tools for STM32 and ESP32 (you state the load address separately). Compact but “anonymous”.</td></tr>
</tbody>
</table>
<p><strong>ELF</strong> always begins with four bytes <code>7F 45 4C 46</code> (<code>0x7F</code> then the letters E, L, F): that is the “ID card” demo 02 read. Next come fields such as the 32/64-bit class, byte order, file type, machine type (83 = AVR, 40 = ARM, section 1), and the address of the first instruction. Thanks to ELF the debugger (see lesson 12.5) knows which line of C matches which address.</p>
<p><strong>HEX</strong> is fully readable. Each line starts with a colon and has the form <code>:LLAAAATTDD…CC</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">LL</span><span class="v">Number of data bytes in the line (two hex digits).</span></div>
<div class="kv"><span class="k">AAAA</span><span class="v">Start address of the data (16 bits).</span></div>
<div class="kv"><span class="k">TT</span><span class="v">Line type: 00 data, 01 end of file, 04 extended address (the upper 16 bits of the address).</span></div>
<div class="kv"><span class="k">DD…</span><span class="v">The data bytes.</span></div>
<div class="kv"><span class="k">CC</span><span class="v">Checksum: the two's complement of the sum of all preceding bytes in the line, so a machine can detect a damaged line.</span></div>
</div>
<p>Demo 01 writes a .hex file by hand for an 8-byte program that is <em>real AVR machine code</em>: set pin D13 as output, turn the LED on, turn it off, then jump back (these are the four instructions <code>sbi</code>, <code>sbi</code>, <code>cbi</code>, <code>rjmp</code> according to the AVR instruction-set manual; there is no wait instruction, so the LED flickers too fast for the eye). Part A computes the checksum step by step, part B prints the file, part C shows how addresses beyond 64 KB (like STM32, whose Flash starts at 0x08000000) are written with a type 04 line:</p>
<div class="out">== A. Tinh checksum cua ban ghi dau tien ==
du lieu: 25 9A 2D 9A 2D 98 FD CF 
so byte=08, dia chi=0000, loai=00 -&gt; tong tam = 0x08
cong 8 byte du lieu -&gt; tong (8 bit) = 0x1F
checksum = 0x100 - 0x1F = 0xE1

== B. Tep .hex day du ==
:08000000259A2D9A2D98FDCFE1
:0500200048454C4C4F67
:00000001FF
(dong cuoi :00000001FF la ban ghi ket thuc tep)

== C. Dia chi cao hon 64 KB (STM32: Flash bat dau o 0x08000000) ==
:020000040800F2
ban ghi loai 04 mang 16 bit cao cua dia chi: 0x0800 -&gt; 0x08000000</div>
<p>Check part A by hand: the count 08, address 00 00 and type 00 give a sum of 0x08; adding the eight data bytes gives 0x1F; the checksum is 0x100 minus 0x1F, which is 0xE1, exactly the tail of the first line. The receiver's check is just as simple: add <em>all</em> the bytes of the line, checksum included; the result (low 8 bits) must be 0. Part D flips one character of the first line to see what happens, and part E converts the file to .bin:</p>
<div class="out">== D. Doc lai va kiem tra checksum ==
dong 1 loai 00: checksum DUNG
dong 2 loai 00: checksum DUNG
dong 3 loai 01: checksum DUNG
sau khi lam hong 1 ky tu: :08000000229A2D9A2D98FDCFE1
dong 1 sau khi hong: checksum SAI -&gt; nap se bi tu choi

== E. Doi sang .bin: mat dia chi, phai lap day khoang trong ==
byte cao nhat co du lieu: 0x0024 -&gt; tep .bin dai 37 byte
trong khi chi co 13 byte du lieu that
0000: 25 9A 2D 9A 2D 98 FD CF FF FF FF FF FF FF FF FF 
0010: FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF 
0020: 48 45 4C 4C 4F 
(FF = o Flash da xoa, khong co du lieu)</div>
<p>Two lessons here. One: the checksum catches a transmission error or a typo, and the flashing tool will reject the bad line instead of writing broken code into Flash. Two: <strong>a .bin file loses the addresses</strong>, so to put data at 0x0020 every byte in between must be filled with 0xFF (an erased Flash cell). The .bin is 37 bytes long although only 13 bytes are real; for firmware with two regions far apart, the .bin can be much bigger. So with .bin <em>you must know the load address yourself</em>, while .hex carries its addresses.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrong file type or wrong address.</strong> You load a STM32 .bin without stating the start address 0x08000000, or you copy the .elf instead of the .hex into the programmer. The tool may give an error or, worse, write to the wrong place and the board does not run. How to avoid it: write in the project documentation “which file, which command, which address”, and use a ready-made build command instead of copying by hand.</p></div>

<h3>6. Flash inside the chip: you can turn lamps off one at a time, but turning them on needs a whole page</h3>
<p>Lesson 5.1 said Flash keeps the program when power is off. Now we look at how it is <em>written</em>, because the way of writing explains every rule of flashing.</p>
<p><strong>Everyday picture.</strong> Imagine a board of hundreds of lamps, each group of 128 lamps wired to one master switch. There are two operations: <em>erase</em> turns on every lamp of a group, and <em>program</em> turns off single lamps one by one. You may turn off any lamp you like, but you cannot turn <em>one lamp</em> back on: to get it back you must light the whole group and then turn off again the lamps that should be off.</p>
<p>The picture above illustrates a lamp board split into groups: most lamps are lit, some are off, and one group is being lit up again all at once. Without the picture it is fine: remember “erase = everything becomes 1, program = only pull bits down to 0”.</p>
<p>A Flash cell works exactly this way: a cell stores one bit using a special transistor (in lesson 3.4 you learned the MOSFET; a Flash cell is a MOSFET with an extra “sealed compartment” that holds charge). <strong>Erase</strong> brings a whole block of cells to 1 (the byte 0xFF). <strong>Program</strong> can only bring a bit from 1 down to 0. For the ATmega328P, according to the datasheet, one Flash page is 128 bytes (64 words) and the 32 KB Flash has 256 pages. Demo 05 part A simulates exactly this rule:</p>
<div class="out">== A. Mot o Flash: xoa -&gt; 1, lap trinh -&gt; 0 ==
sau khi xoa          : 0xFF
ghi 0xF0             : 0xF0
ghi tiep 0x0F (khong xoa): 0x00  &lt;- SAI: muon 0x0F nhung ra 0x00
xoa trang roi ghi 0x0F  : 0x0F  &lt;- dung
trang Flash = 128 byte, Flash 32 KB = 256 trang</div>
<p>The third line is the trap: writing 0x0F over 0xF0 without erasing gives 0x00 (the AND of the two values), not 0x0F. That is why a programmer always <strong>erases the page, then writes</strong>. Another practical consequence: every cell can take only a limited number of erase/write cycles; the ATmega328P datasheet gives 10,000 cycles for Flash (EEPROM takes more, you met it in ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1</a>). Flashing firmware a few dozen times a day is fine, but <em>never use Flash to store a counter that changes all the time</em>; use EEPROM or RAM.</p>
<div class="callout ok"><p><strong>What if…?</strong> If power is lost while a page is being written, that page holds half-finished data and the program may not run. With an intact bootloader you just load again. But if power is lost exactly while the <em>bootloader</em> is being written (for example when flashing over ISP), the chip may become “clinically dead”: no bootloader, no loading over USB, and you must rescue it over ISP (section 8). For devices updated remotely this is why serious systems keep <em>two copies of the firmware</em> and switch to the new one only after it has been verified (chapter 14).</p></div>

<h3>7. The bootloader: the gatekeeper that accepts a new program</h3>
<p>A blank chip does not know where to receive a program from. There are two ways to get a program in: use a dedicated device plugged into special pins (ISP, SWD, section 8), or let <em>a small program already inside the chip</em> do it through the familiar serial port. That small program is the <strong>bootloader</strong>.</p>
<p>On the UNO the bootloader (about 0.5 KB, which is why the Flash for sketches is 32256 bytes) sits at the <em>end</em> of Flash, from address 0x7E00 as in demo 05 part B. Every time the chip starts, <strong>the bootloader runs first</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Reset</span><span class="lz-d">Power on or press the reset button. The UNO also resets itself when software on the computer opens the serial port (the DTR signal line goes through a small capacitor into the RESET pin).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bootloader runs</span><span class="lz-d">It opens the serial port and waits a short while to see if anyone calls.</span></div>
<div class="lz-step"><span class="lz-k">Step 3a</span><span class="lz-t">The computer calls</span><span class="lz-d">It receives packet after packet, erases and writes Flash pages, then reads back to check.</span></div>
<div class="lz-step"><span class="lz-k">Step 3b</span><span class="lz-t">Nobody calls</span><span class="lz-d">It jumps to address 0x0000 and your old program runs.</span></div>
</div>
<p><strong>How does the chip know to jump into the bootloader?</strong> Through <em>fuse bits</em>, small settings stored outside the program that are read at reset. On the UNO the fuse <code>BOOTRST</code> is programmed, so after every reset the CPU starts at the beginning of the bootloader section (0x7E00) instead of 0x0000. Another pair of fuses, <code>BOOTSZ</code>, sets how big that section is. Fuses are not part of your .hex file; they survive when you load a new sketch, and only an ISP programmer (or a high-voltage programmer) changes them.</p>
<p>The protocol between the computer and the UNO's bootloader is a simple binary protocol (the STK500 family). The computer sends two bytes <code>0x30 0x20</code> (“please sync”), the bootloader answers <code>0x14 0x10</code> (“in sync, OK”), then the data follows packet by packet. The speed on the UNO R3 is 115200 baud. Demo 05 part B simulates the whole sequence, using the very .hex file of demo 01:</p>
<div class="out">== B. Bootloader nhan tep .hex ==
bootloader nam tu 0x7E00 den 0x7FFF (512 byte), chuong trinh cua ban tu 0x0000
reset -&gt; bootloader chay truoc, cho tin hieu tu may tinh trong mot khoang ngan
nhan duoc GET_SYNC (0x30 0x20) -&gt; tra loi 0x14 0x10, bat dau nap
trang 0 (0x0000-0x007F): da xoa + ghi 128 byte
doc lai de kiem tra: 0 byte sai
byte dau tien o Flash: 25 9A 2D 9A  -&gt; nhay vao 0x0000, chuong trinh bat dau chay
so lan xoa/ghi da dung: 1 trang; Flash chiu duoc khoang 10000 lan xoa/ghi moi trang (datasheet ATmega328P)</div>
<p>And how long does loading take? Part C computes the <em>minimum</em> time for the data transfer alone (each byte takes 10 bits on the wire: 1 start bit, 8 data bits, 1 stop bit):</p>
<div class="out">== C. Nap mot firmware day Flash mat bao lau? (toi thieu, chi tinh thoi gian truyen) ==
32256 byte o 115200 baud: 2.80 giay
 2127 byte o 115200 baud: 0.18 giay
32256 byte o   9600 baud: 33.60 giay
 2127 byte o   9600 baud: 2.22 giay
(them thoi gian xoa/ghi trang va giao thuc, nen thuc te lau hon mot chut)</div>
<p>At 115200 baud, even a full Flash takes only a few seconds; if the port ran at only 9600 baud it would be twelve times longer. The number 2127 bytes is the firmware of demo 03.</p>
<p><strong>The trade-off.</strong> The bootloader makes loading easy with just a USB cable, but it costs 0.5 KB of Flash, a small wait at every start-up, and it is an important piece of code that must be rescued over ISP if it breaks. On the ATmega328P the self-programming instruction for Flash may only run from the bootloader section (according to the self-programming chapter of the datasheet), which is why the loader must live in its own region and why not every sketch can write Flash by itself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “Upload failed” because something else is holding the serial port.</strong> The Serial Monitor, another program, or a device wired to pins 0 and 1 (RX, TX, also the UNO's loading port) stops the bootloader from hearing the command. The message is usually “not in sync”. How to avoid it: close the Serial Monitor before uploading, unplug wires from pins 0 and 1, choose the right port and the right board.</p></div>

<h3>8. Other ways to load: ISP, SWD, JTAG and the ROM bootloader</h3>
<p>The bootloader over USB is very convenient but not always usable: the chip may be blank with no bootloader yet, the bootloader may be erased, or you may want to debug line by line. Then use these:</p>
<table>
<thead><tr><th>Way</th><th>Wires</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><strong>Bootloader over UART/USB</strong></td><td>Serial port (TX, RX, plus DTR or a reset button)</td><td>Everyday development on the UNO, Nano and many boards.</td></tr>
<tr><td><strong>ISP</strong> (<em>In-System Programming</em>) for AVR</td><td>Four SPI signals: MOSI, MISO, SCK and RESET, plus power and GND (6-pin ICSP header)</td><td>A blank chip, loading a bootloader, or wanting the 0.5 KB of Flash back. The chip must be powered.</td></tr>
<tr><td><strong>SWD</strong> (<em>Serial Wire Debug</em>) for ARM Cortex-M</td><td>Two wires SWDIO and SWCLK, plus GND (often also power and RESET)</td><td>Loading and <em>debugging</em> the STM32 (halt the program, view variables). Nucleo boards have an ST-LINK programmer built in.</td></tr>
<tr><td><strong>JTAG</strong></td><td>Four to five wires (TCK, TMS, TDI, TDO…)</td><td>An older standard than SWD; many chips and FPGAs use it; some ESP32 parts support debugging over JTAG.</td></tr>
<tr><td><strong>Bootloader in ROM</strong></td><td>UART (ESP32: pull GPIO0 low at reset; STM32: set the BOOT0 pin)</td><td>The chip has a loader that the vendor put in ROM, which cannot be erased; used with tools such as Espressif's <code>esptool</code>.</td></tr>
<tr><td><strong>OTA</strong> (<em>over-the-air</em>)</td><td>Wi-Fi or a network</td><td>Devices already deployed in the field (chapter 14).</td></tr>
</tbody>
</table>
<p><strong>Everyday picture.</strong> The bootloader is like a receptionist always sitting at the delivery door: you need no key, just hand over the goods. ISP and SWD are like the building owner's master key plugged straight into the maintenance lock: you get in even when the receptionist is away, but you must plug into the right lock and take the responsibility.</p>
<p>With AVR you can turn a second UNO into an ISP programmer using the <em>ArduinoISP</em> sketch. Wire it like this (do it if you have a kit; it cannot be simulated on Wokwi):</p>
<table>
<thead><tr><th>UNO “programmer”</th><th>⇒ chip to be loaded</th></tr></thead>
<tbody>
<tr><td>D13</td><td>⇒ SCK</td></tr>
<tr><td>D12</td><td>⇒ MISO</td></tr>
<tr><td>D11</td><td>⇒ MOSI</td></tr>
<tr><td>D10</td><td>⇒ RESET</td></tr>
<tr><td>5V</td><td>⇒ VCC (chip running at 5 V)</td></tr>
<tr><td>GND</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>The avrdude command that loads through this programmer looks like:</p>
<pre><code class="language-bash"># flash over ISP with an Arduino UNO as the "programmer" (ArduinoISP sketch loaded)
avrdude -p atmega328p -c stk500v1 -P /dev/ttyACM0 -b 19200 -U flash:w:main.hex:i</code></pre>
<div class="callout warn"><p><strong>Two things that make ArduinoISP fail most often.</strong> (1) The UNO acting as programmer must not reset itself when avrdude opens its serial port: put a 10 µF capacitor between its RESET pin (+) and GND (−), after you have loaded the ArduinoISP sketch. Without it avrdude reports “not in sync” (<code>stk500_getsync()</code>) because the programmer UNO restarts into its own bootloader. (2) The target chip needs a clock to answer over ISP. A bare ATmega328P fresh from the factory runs on its internal 8 MHz oscillator (divided by 8), so it answers at once; but a chip taken from a UNO has its fuses set for an external 16 MHz crystal and stays silent until you give it the crystal (with two 22 pF capacitors) or a clock signal. If avrdude says “Device signature = 0x000000” or “initialization failed”, check in this order: wiring (MISO/MOSI not swapped), power, then the clock.</p></div>
<div class="callout danger"><p><strong>Fuse bits: the most common way to brick an AVR over ISP.</strong> Fuses choose the clock source (internal oscillator, crystal, external clock), the reset behaviour (<code>BOOTRST</code>) and whether the RESET pin still works as a reset (<code>RSTDISBL</code>). Choosing a crystal clock when no crystal is wired, or disabling the RESET pin, leaves a chip that ISP can no longer reach (it can only be rescued with a clock signal injected on the clock pin, or a high-voltage programmer). So do not write <code>-U lfuse:w:…</code> or <code>-U hfuse:w:…</code> until you have read the fuse chapter of the datasheet and checked every value with a fuse calculator. Reading is safe: <code>-U lfuse:r:-:h</code>.</p></div>
<p>(this part runs on a machine with avrdude and a real board; the page-by-page loading logic is the same as demo 05 above.) When you load a .hex over ISP, <em>the whole Flash is erased first</em>, bootloader included, so afterwards the chip holds only your program: you gain 0.5 KB of Flash but lose loading over USB until you load the bootloader again (the Arduino IDE has a “Burn Bootloader” item for this, which needs an ISP programmer).</p>
<p>With the STM32 the idea is the same: an ST-LINK is wired to the two SWD lines, and a tool writes the .elf or .bin file at address 0x08000000. Line-by-line debugging over SWD is in lesson 12.5. With the ESP32 the loader is <code>esptool</code>, talking to the ROM bootloader; chapter 11 does it.</p>
<div class="callout danger"><p><strong>Danger for the chip.</strong> When loading over ISP or SWD, the wrong voltage level (5 V power into a chip running at 3.3 V) or reversed VCC/GND can destroy the chip instantly. Always measure the chip's supply with a multimeter before connecting the programmer.</p></div>

<h3>9. Reading and watching the Flash/RAM size in practice</h3>
<p>There are four places where you see these numbers:</p>
<ol>
<li><strong>The Arduino IDE</strong>, after each Verify: two lines “Sketch uses … bytes (…%) of program storage space” and “Global variables use … bytes … of dynamic memory”, like the output of demo 03. The first is the Flash used (.text + .data), the second is the static RAM (.data + .bss).</li>
<li><strong>Command-line tools</strong> such as <code>avr-size</code> for each section; also <code>avr-objdump -d</code> to see the assembly.</li>
<li><strong>PlatformIO</strong> prints a RAM line and a Flash line after each build (lesson 6.5): the same idea, presented differently.</li>
<li><strong>On the chip at run time</strong>: sketch 3 at the end of the lesson measures the really free RAM, because the IDE's number does not include the stack and heap yet.</li>
</ol>
<p>What does running out look like? For Flash, the IDE shows “Sketch too big” and the linker says the <code>text</code> region overflowed (of the form “region &#96;text' overflowed by … bytes”, where the number is how far you went over). RAM is more complicated: if static variables exceed RAM, the linker reports the <code>data</code> region overflowed; but if static variables just fit and <em>at run time</em> the stack and heap collide, <strong>there is no message at all</strong>, only a board that misbehaves, hangs or restarts by itself. That is the most annoying error, which is why we must measure.</p>
<p>The rule of thumb of people who do it for real: leave a <em>clear margin</em> for stack and heap instead of using the maximum. Every project should have a written “memory budget”: how much for code, how much for static variables, how much reserved for stack, and check it automatically in CI (see “How it is done at a company”).</p>

<h3>10. A true story: why the loading path matters for safety</h3>
<p><strong>Mars Pathfinder (1997).</strong> The Mars probe kept restarting itself in the middle of its mission because of <em>priority inversion</em> in the VxWorks operating system. Engineers found the cause from Earth and fixed it by turning on priority inheritance <em>remotely</em>. The lesson for firmware: the ability to update after deployment can save a whole mission; but the update path must be designed carefully from the start. (The technical detail of this bug belongs to the FreeRTOS part, chapter 11.)</p>
<p><strong>Jeep Cherokee (2015).</strong> Two researchers, Charlie Miller and Chris Valasek, controlled a Jeep Cherokee remotely through its Uconnect entertainment system, and Fiat Chrysler recalled about 1.4 million vehicles. The lesson relevant to this lesson: the way into a device's firmware is the most powerful door, so real devices check the signature of an update and can lock the loading port. You will learn how (digital signatures, secure boot) in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>.</p>
<p>Two stories, one lesson: <em>being easy to load is both a technical advantage and a security weakness</em>.</p>

<h3>11. Firmware code: three sketches to see it on Wokwi</h3>
<p>Sketch 1 does exactly what the <code>main-c</code> of section 2 does, but written inside the Arduino frame. It uses the register names from lesson 5.2 and the bit operations from lesson 5.3:</p>
<pre><code class="language-cpp">// Sketch 1: blink the L LED through registers, no digitalWrite
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);          // PB5 = pin D13 as output
}

void loop() {
  PORTB ^= (1 &lt;&lt; PORTB5);       // toggle bit 5
  delay(500);
}</code></pre>
<p>(this part runs on Wokwi/a real board — see 🔌; the logic is the same as demo 01 above: the same few machine instructions sit in the bare version.)</p>
<p>Sketch 2 “asks” the cross-compiler what it knew at compile time: the target chip, the clock frequency, the build date and time, and the sizes of the number types. The printed strings are wrapped in <code>F()</code> so they do not eat RAM (section 4):</p>
<pre><code class="language-cpp">// Sketch 2: information fixed at COMPILE time — "ask" the cross-compiler
void setup() {
  Serial.begin(9600);
  Serial.println(F("--- build info ---"));
#ifdef __AVR_ATmega328P__
  Serial.println(F("target chip: ATmega328P"));        // defined by the -mmcu=atmega328p flag
#endif
  Serial.print(F("F_CPU = "));
  Serial.println(F_CPU);                                  // defined by the -DF_CPU=... flag
  Serial.print(F("built at: "));
  Serial.print(F(__DATE__));                              // date and time of the build
  Serial.print(' ');
  Serial.println(F(__TIME__));
  Serial.print(F("sizeof(int)    = ")); Serial.println(sizeof(int));
  Serial.print(F("sizeof(long)   = ")); Serial.println(sizeof(long));
  Serial.print(F("sizeof(void *) = ")); Serial.println(sizeof(void *));
  Serial.print(F("sizeof(double) = ")); Serial.println(sizeof(double));
  int a = 200;
  Serial.print(F("200 * 200 = "));
  Serial.println(a * a);                                  // int is only 16 bits on AVR
}

void loop() {}</code></pre>
<p>(this part runs on Wokwi/a real board — see 🔌; the logic is the same as demo 07 above: the same line of C, the type sizes change with the machine.)</p>
<p>Sketch 3 measures free RAM at run time with a classic function of the AVR community and lets you do three short experiments:</p>
<pre><code class="language-cpp">// Sketch 3: measure free RAM at run time and try "eating" RAM
extern int __heap_start, *__brkval;
int freeRam() {                       // distance between the top of the heap and the stack
  int v;
  return (int)&amp;v - (__brkval == 0 ? (int)&amp;__heap_start : (int)__brkval);
}

// volatile char big[500];            // BƯỚC 2: bỏ dấu // STEP 2: remove the // on this line

void setup() {
  Serial.begin(9600);
  // big[0] = 1;                      // BƯỚC 2: bỏ dấu // STEP 2: remove the // so the array is not discarded
  Serial.print(F("free RAM = "));
  Serial.println(freeRam());
  // Serial.println("0123456789012345678901234567890123456789");   // STEP 3: use this line instead of the F(...) line below
  Serial.println(F("0123456789012345678901234567890123456789"));
  Serial.print(F("free RAM again = "));
  Serial.println(freeRam());
}

void loop() {}</code></pre>
<p>(this part runs on Wokwi/a real board — see 🔌; the logic is the same as demo 03 above: the same addition “does the string cost RAM or not”, but measured by the chip instead of by a table.)</p>
<p><strong>Explaining the <code>freeRam</code> function.</strong> The local variable <code>v</code> lives on the stack, so its address <code>&amp;v</code> tells you the current “top” of the stack. The stack grows toward low addresses and the heap grows toward high addresses; the distance between the heap top (<code>__brkval</code>, or <code>__heap_start</code> if nothing was allocated yet) and <code>&amp;v</code> is the free RAM. The <code>&amp;</code> here means “take the address” (a pointer), not the AND operator; for example <code>int x; int *p = &amp;x;</code> makes <code>p</code> hold the address of <code>x</code>. The declaration <code>extern</code> means “this variable is defined somewhere else (here, created by the linker)”.</p>

<h3>🔌 Try it in a simulator</h3>
<p>No login needed: Wokwi runs a new project right in the browser (saving or sharing needs an account). Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> for all three sketches. There is no real circuit here worth drawing in Falstad; the lesson lives in the build chain.</p>
<p><strong>(a) Sketch 1, the L LED blinking through registers.</strong> You need to wire nothing else because the UNO board already has the L LED on pin 13. If you want an external LED, add one:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>LED</td><td>anode (long leg, positive)</td><td>⇒ one end of a 220 Ω resistor</td></tr>
<tr><td>220 Ω resistor</td><td>other end</td><td>⇒ D13 of the UNO</td></tr>
<tr><td>LED</td><td>cathode (negative leg)</td><td>⇒ GND of the UNO</td></tr>
</tbody>
</table>
<p>Paste sketch 1 and press Start. <strong>You will see</strong> the L LED (and the external LED if you added it) on for half a second, off for half a second, repeating forever. Try changing <code>delay(500)</code> to <code>delay(100)</code> and watch it blink faster.</p>
<p><strong>(b) Sketch 2, compile-time information.</strong> Open the Serial Monitor in Wokwi. <strong>You will see</strong> the lines: <code>--- build info ---</code>, <code>target chip: ATmega328P</code>, <code>F_CPU = 16000000</code>, a line with the date and time of the build (different each time you run), then <code>sizeof(int)    = 2</code>, <code>sizeof(long)   = 4</code>, <code>sizeof(void *) = 2</code>, <code>sizeof(double) = 4</code>. The last line <code>200 * 200 = </code> usually prints <code>-25536</code> (in theory signed overflow is undefined behavior in C, but on AVR it almost always gives this value). Compare with part A of demo 07 on your laptop: <code>int</code> is 4 bytes and the pointer 8 bytes. <em>The same line of C, two machines, two results.</em></p>
<p><strong>(c) Sketch 3, measuring RAM and “eating” RAM.</strong> Run it three times and write down the numbers printed:</p>
<ol>
<li><strong>Run 1</strong>: run as it is. Note the <code>free RAM</code> number (call it N1). It is less than 2048, because the stack, the Serial library and other things already took space.</li>
<li><strong>Run 2</strong>: remove the <code>//</code> on the <code>big[500]</code> declaration line and on the <code>big[0] = 1;</code> line. <strong>You will see</strong> <code>free RAM</code> smaller than N1 by about 500, because a global array lives in static RAM (.bss).</li>
<li><strong>Run 3</strong>: go back to the original, then in <code>setup()</code> remove the <code>//</code> on the <code>Serial.println("0123456789…")</code> line and <em>delete</em> the <code>F(…)</code> line just below it. <strong>You will see</strong> the RAM number smaller than N1 by about the length of the string plus one terminating byte (41 bytes): the plain string is copied into RAM, while <code>F()</code> is not. This is what demo 03 simulated with a table.</li>
</ol>
<p>If your numbers are off by a few bytes from the calculation, write them down: they depend on the compiler and library versions used by Wokwi; what is certain is the direction and the approximate size of the change.</p>
<p><strong>(d) Tinkercad Circuits (if you follow the school lab).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> runs IOT102-style sketches; sketches 1 and 2 should run. If the message differs from Wokwi, prefer Wokwi for this lesson.</p>
<div class="callout warn"><p><strong>Limits of the simulator.</strong> Wokwi runs the already compiled firmware straight on an AVR simulator; it does <em>not</em> simulate the bootloader, the automatic DTR reset, or ISP. You will not see the “not in sync” error, and the build sizes may differ a little from the IDE on your machine. Those things show up only on a real board.</p></div>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>) and Node 22+ for demo 06. From the project root, compile and run demo 01:</p>
<pre><code class="language-bash"># Mac/Linux, from the project root
cc -std=c11 -Wall -O2 -o chay/emb-5-4-build-nap/01-intel-hex chay/emb-5-4-build-nap/01-intel-hex.c
./chay/emb-5-4-build-nap/01-intel-hex

# Windows (MinGW gcc)
gcc -std=c11 -Wall -O2 -o chay/emb-5-4-build-nap/01-intel-hex.exe chay/emb-5-4-build-nap/01-intel-hex.c
chay&#92;emb-5-4-build-nap&#92;01-intel-hex.exe

# The real-linker demo (needs Node 22+, cc and nm)
node chay/emb-5-4-build-nap/06-lien-ket-that.mjs</code></pre>
<p>Do the same for <code>02-elf-header</code>, <code>03-do-kich-thuoc</code>, <code>04-linker-do-choi</code>, <code>05-flash-bootloader</code>, <code>07-cung-ma-khac-may</code> (change the file name). Demo 06 creates a temporary folder, compiles two files, then deletes the folder when done. There are no random numbers, so your output matches the blocks above letter by letter, <em>except</em> two machine-dependent places: demo 02 part B (the name of your machine type) and demo 06 (how your linker words its error), plus the <code>sizeof</code> line in demo 07 part A (Windows uses a 4-byte <code>long</code>).</p>
<p><strong>An extra step if you have the Arduino IDE installed:</strong> open File, Preferences and turn on “Show verbose output during compilation”. Compile any sketch and scroll the message area: you will see each <code>avr-gcc</code> command with the <code>-mmcu</code>, <code>-DF_CPU</code>, <code>-Os</code> flags of section 2, then the link command, <code>avr-objcopy</code> converting to .hex, and the two size lines at the end. On Upload you will also see the <code>avrdude</code> command. That is the whole chain of the lesson, in text.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Reproducible builds.</strong> Pin the <em>compiler version</em>, the libraries and the flags in a config file (like <code>platformio.ini</code>, lesson 6.5) or inside a Docker container, so that whoever builds, on whatever machine, gets the same firmware. “It works on my machine” is not acceptable for released firmware.</li>
<li><strong>A size gate in CI.</strong> The system that builds automatically on every change (CI, continuous integration) <em>fails the build</em> if Flash or static RAM exceeds the budget set for the project. This way nobody quietly adds a heavy library without anybody noticing.</li>
<li><strong>Keep the .elf of every release.</strong> A device in the field runs the .hex/.bin, but when it fails you need the exact .elf of that version to turn a crash address into a function name and a line of code. Lose the .elf and you lose the ability to debug.</li>
<li><strong>Read the .map file.</strong> The linker produces a map file saying where every function and variable sits and how heavy it is; when Flash must shrink, people open it to see “who is the heaviest”, like the table in demo 04.</li>
<li><strong>Bulk loading in production.</strong> A factory does not use the USB bootloader; it uses a fixture (jig) wired to SWD or ISP to load automatically, with checksum verification, and <em>locks read-out</em> (read-out protection) so outsiders cannot copy the firmware. The detail is chapter 14.</li>
<li><strong>The MISRA C standard.</strong> MISRA C is a set of rules for writing C for safety systems (used heavily in cars). One part relevant here: use fixed-width types, avoid compiler-dependent behavior such as signed overflow; static analysis tools check it automatically. The flags <code>-Wall -Wextra</code> and treating warnings as errors in CI are a common habit as well.</li>
<li><strong>Updates need a way back.</strong> A device in the field has nobody holding a cable. The real procedure: write the new version into a spare area, verify checksum and signature, switch to the new version only if valid, and fall back to the old one if the new one does not boot (chapter 14).</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>“From pressing Upload to the LED blinking, what happens?”</strong> Answer: preprocessing, then the cross-compiler translates each file into a <code>.o</code>; the linker joins the <code>.o</code> files and libraries, assigns addresses, and produces the <code>.elf</code>; <code>objcopy</code> takes the code part as a <code>.hex</code>; the bootloader (or an ISP/SWD programmer) erases and writes Flash page by page and reads back to check; after reset the CPU fetches instructions from address 0.</li>
<li><strong>“How do <code>.text</code>, <code>.data</code> and <code>.bss</code> differ, and how much Flash and RAM is used?”</strong> Answer: .text is code, .data is variables with an initial value, .bss is global variables without one. Flash used = .text + .data (Flash keeps the initial values too), static RAM = .data + .bss; stack and heap are not counted yet, so you must also measure at run time.</li>
<li><strong>“How do ELF, HEX and BIN differ? How is a bootloader different from ISP/SWD?”</strong> Answer: ELF has symbols and debug information; HEX is text with addresses and a checksum; BIN is only bytes and you must know the load address. A bootloader is a small program in the chip that takes firmware over the serial port, convenient but it costs Flash and can break; ISP/SWD write directly through dedicated pins, rescue a blank chip, and SWD also allows debugging.</li>
</ol>
<p>One more for a later round: “Why does <code>const char msg[] = "hi";</code> cost RAM on an Arduino UNO but not on an STM32?” Answer: AVR has a Harvard architecture with two address spaces, so a pointer usually targets RAM and the string is copied to RAM unless you use <code>PROGMEM</code>/<code>F()</code>; an ARM Cortex-M sees Flash and RAM in one address space, so it can read straight from Flash.</p>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Previous lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Binary, hex and bit masks in C</a> (the line of C you write). Next lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 What happens at power-on</a> (reset vector, copying .data, clearing .bss, the hidden <code>main()</code>).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Living in 2 KB of RAM</a> goes deeper into stack, heap, <code>String</code> and <code>PROGMEM</code>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">6.5 Structuring a project with PlatformIO</a> makes the build reproducible.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5 Debugging with SWD</a> uses the ELF file and the SWD path of section 8; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 Secure boot, flash encryption and signed OTA</a> answers “how do we load safely”.</li>
<li>The Academy course <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization and Architecture</a> teaches memory and instruction sets in more depth; <a href="/courses/programming-fundamentals">PRF192 Programming Fundamentals in C</a> teaches the C basics; <a href="/courses/reverse-engineering">Reverse Engineering</a> uses the same ELF/HEX files to read other people's firmware (only on devices you own).</li>
<li><a href="/courses/docker">Docker</a>: packing the toolchain into a container is how a company gets reproducible builds, just like the containers you already run on your VPS.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>chay/emb-5-4-build-nap/01-intel-hex.c</code>. In <code>main</code>, change the array <code>chu</code> to <code>{'C', 'U', 'O', 'N', 'G'}</code>, then compile and run again.</li>
<li>Open <code>03-do-kich-thuoc.c</code>, add one element to the array <code>a</code> in part A: <code>{"sensor.o", 310, 0, 64}</code> and change the file count passed to <code>bao_cao</code> from 3 to 4; run again.</li>
<li>Open <code>04-linker-do-choi.c</code>, in the declaration of <code>main_o</code> change the called function name <code>"led_on"</code> to <code>"led_toggle"</code> (only the one after <code>"main", 24,</code>); compile and run.</li>
<li>On Wokwi, run sketch 3 with the three runs of section 🔌 (c) and write down N1 and the other two numbers.</li>
</ol><p><strong>Done when:</strong> (1) the second record of the .hex file in the output is <code>:0500200043554F4E475F</code> and the last data line of part E is <code>0020: 43 55 4F 4E 47</code>; (2) the output has the line <code>TONG               2306    131    266</code> and the final message says <code>Global variables use 397 bytes (19%)</code>; (3) part A of the output is down to two lines: <code>LOI: main.o: undefined reference to &#96;led_toggle'</code> then <code>collect2: error: ld returned 1 exit status …</code>; (4) on Wokwi, the <code>free RAM</code> number in run 2 is smaller than N1 by about 500 and in run 3 smaller than N1 by about 41.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cross-compiler</span><span class="v">Runs on one machine but produces code for another, like <code>avr-gcc</code> producing AVR code on a laptop.</span></div>
<div class="kv"><span class="k">linker</span><span class="v">Joins <code>.o</code> files and libraries, assigns addresses, patches call sites, produces the <code>.elf</code>.</span></div>
<div class="kv"><span class="k">section</span><span class="v"><code>.text</code> code, <code>.data</code> variables with an initial value, <code>.bss</code> variables without one.</span></div>
<div class="kv"><span class="k">ELF / Intel HEX / BIN</span><span class="v">Three file formats: full debug information; text with addresses and a checksum; raw bytes without addresses.</span></div>
<div class="kv"><span class="k">bootloader</span><span class="v">A small program in the chip that runs first, takes firmware over the serial port and writes it into Flash.</span></div>
<div class="kv"><span class="k">ISP / SWD / JTAG</span><span class="v">Three programming paths through dedicated pins: SPI for AVR, two wires for ARM, four wires as an older standard.</span></div>
<div class="kv"><span class="k">flash page</span><span class="v">The unit of erase and write in Flash: 128 bytes on the ATmega328P; erased to 0xFF before writing.</span></div>
<div class="kv"><span class="k">checksum</span><span class="v">A number computed from the data so the receiver can detect a damaged line.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Upload is a chain: preprocess, compile, assemble, link, convert, flash; the cross-compiler runs on the laptop but produces code for the chip.</li>
<li>With the same C code, the size of number types changes with the machine (<code>int</code> is 2 bytes on AVR); use <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code> when width matters.</li>
<li>The linker joins the <code>.o</code> files, assigns addresses and patches call sites; <code>undefined reference</code> and <code>multiple definition</code> are joining errors, not syntax errors.</li>
<li>Flash used = <code>.text + .data</code>, static RAM = <code>.data + .bss</code>; stack and heap are not known in advance, so measure free RAM at run time.</li>
<li>ELF carries symbols for debugging, HEX is text with addresses and a checksum, BIN is raw bytes that make you remember the load address.</li>
<li>Flash can only pull bits down to 0, so a page is erased before writing; the bootloader loads over the serial port, while ISP and SWD write directly for blank chips and debugging.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">The memory, self-programming (bootloader) and serial programming (ISP) chapters are the source for sections 6 to 8; find them and cross-check yourself.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Board specs, memory and how it loads over USB, to cross-check the 32 KB, 2 KB and bootloader numbers.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to build a project, open the Serial Monitor and run the three sketches of this lesson.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">avr8js — Wokwi's open-source AVR simulator</span><span class="lc-sub">See how an AVR chip simulator is written: it reads a .hex file and runs the machine instructions one by one, as you saw in demo 01.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — official ESP32 documentation</span><span class="lc-sub">How the ESP32 builds, its two-stage bootloader and how firmware is flashed; read it before chapter 11.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Từ mã nguồn tới silic</span>
<h2>Nút Upload thật ra làm cả một chuỗi việc: trình biên dịch chéo dịch C ra mã máy của chip, trình liên kết ghép các mảnh và đặt địa chỉ, rồi bootloader hoặc cáp ISP/SWD ghi từng trang vào Flash</h2>
<p class="lead">Bài 5.3 dạy bạn viết đúng một dòng C như <code>PORTB |= (1 &lt;&lt; 5);</code>. Bài này trả lời câu hỏi kế tiếp: dòng chữ đó đi vào con chip bằng cách nào? Bạn sẽ thấy từng chặng (biên dịch, liên kết, đổi sang tệp ELF/HEX/BIN, nạp), tự tay tính checksum của tệp .hex, tự đọc “số chứng minh thư” của tệp ELF, chạy một trình liên kết đồ chơi và trình liên kết thật trên máy bạn, và đọc được con số “Flash dùng bao nhiêu, RAM dùng bao nhiêu” để biết khi nào chip sắp hết chỗ. Mọi thực hành làm được trên máy tính và Wokwi, không cần phần cứng.</p>

<h3>0. Vì sao cần: biết đường đi của chương trình thì mới hiểu lỗi “nạp không được” và “hết bộ nhớ”</h3>
<p><strong>Liên tưởng đời thường.</strong> Bạn viết một cuốn sách bằng tiếng Việt, nhưng nhà in ở Nhật chỉ đọc tiếng Nhật. Bạn cần (1) một người dịch giỏi, chuyên dịch ra tiếng Nhật, (2) một người ghép các chương đã dịch thành một cuốn có mục lục và số trang, (3) một máy in nhận đúng khổ giấy của nhà in đó. Vi điều khiển cũng thế: nó chỉ hiểu mã máy của riêng nó, và laptop của bạn nói “ngôn ngữ” khác hẳn.</p>
<p>Bức ảnh trên vẽ một dây chuyền: bản thảo đi qua người dịch, rồi người đóng sách, rồi máy in, ra thành cuốn sách. Nếu chưa có ảnh, bạn cứ nhớ thứ tự đó: <em>dịch, ghép, in</em>. Trong làm firmware, ba chặng này tên là <strong>biên dịch</strong>, <strong>liên kết</strong>, <strong>nạp</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tiền xử lý</span><span class="lz-d">Thay <code>#define</code>, chèn nội dung <code>#include</code> vào mã.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên dịch (compile)</span><span class="lz-d">C/C++ thành hợp ngữ (assembly), dạng chữ của lệnh máy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hợp dịch (assemble)</span><span class="lz-d">Hợp ngữ thành mã máy trong tệp đối tượng <code>.o</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Liên kết (link)</span><span class="lz-d">Ghép các <code>.o</code> và thư viện, đặt địa chỉ, ra tệp <code>.elf</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chuyển định dạng</span><span class="lz-d">Từ <code>.elf</code> lấy phần mã ra thành <code>.hex</code> hoặc <code>.bin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nạp (flash)</span><span class="lz-d">Bootloader hoặc bộ nạp ISP/SWD ghi từng trang vào Flash của chip.</span></div>
</div>
<p>Khi bạn bấm nút <strong>Verify</strong> (kiểm tra) trong Arduino IDE, bước 1 đến 5 chạy; bấm <strong>Upload</strong> thì chạy luôn bước 6. Bạn sẽ gặp từng bước này ở bài tập, và biết bước nào hỏng khi thấy một thông báo lỗi.</p>
<p>Những tình huống quen thuộc mà bài này giải thích:</p>
<ul>
<li><strong>Lab IOT102 ở trường.</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Đã học ở IOT102 2.3</a>: bạn bấm Upload và đèn nháy. Còn ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a> đã nói UNO nạp được chỉ bằng cáp USB nhờ bootloader. Ở đây ta mở hộp đen đó: bootloader làm gì, nằm ở đâu, nạp thế nào.</li>
<li><strong>Mượn KIT ở thư viện, sketch mới bỗng báo “Sketch too big”.</strong> Đó là Flash hết chỗ. Bạn sẽ biết tự đọc con số và biết cắt chỗ nào.</li>
<li><strong>Board “treo” sau khi thêm vài dòng String.</strong> Thường là RAM hết (bài 6.3 đi sâu hơn); ở đây bạn học đo RAM trước khi chạy.</li>
<li><strong>Chuyển từ Node.js sang chip.</strong> Bạn đã quen <code>npm run build</code> ra thư mục <code>dist</code>. Firmware cũng có “bước build” và “bước deploy”, chỉ khác là deploy là ghi vào bộ nhớ Flash của chip.</li>
</ul>
<p>Thứ tự bài: (1) trình biên dịch chéo, (2) từ tệp .ino tới tệp .o, (3) trình liên kết, (4) các “ngăn” của chương trình (section) và công thức Flash/RAM, (5) ELF, HEX, BIN, (6) Flash bên trong chip, (7) bootloader, (8) các cách nạp khác như ISP và SWD, (9) đọc và canh kích thước, (10) chuyện thật về đường nạp, (11) mã firmware. Sau đó là mô phỏng, cách làm ở công ty và câu hỏi phỏng vấn. Bài 5.1 nói Flash và SRAM là gì, 5.2 nói thanh ghi, 5.3 nói phép bit; bài sau (5.5) sẽ nói chuyện xảy ra ngay khi cấp điện.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thứ trong bài chạy trên máy tính và trình duyệt. Nếu bạn có kit thật: (1) khi nạp qua ISP hoặc SWD, nối đúng chân và đúng mức điện áp của chip (UNO 5 V, nhiều chip ARM và ESP32 là 3,3 V; nối 5 V vào chân 3,3 V có thể làm hỏng chip); (2) chạm vào vật kim loại nối đất trước khi cầm board để xả tĩnh điện; (3) LED luôn có điện trở hạn dòng, không nối thẳng động cơ hay relay vào chân vi điều khiển; (4) điện lưới 220 V không tự đụng vào khi chưa có người có chuyên môn hướng dẫn, hãy mô phỏng hoặc dùng module relay cách ly; (5) pin LiPo không đoản mạch, không sạc bằng bộ sạc không đúng loại.</p></div>

<h3>1. Trình biên dịch chéo: dịch trên laptop, chạy trên chip</h3>
<p>Một <strong>trình biên dịch (compiler)</strong> là chương trình biến mã C/C++ thành mã máy. Trình biên dịch bạn quen trên laptop (<code>gcc</code>, <code>clang</code>) tạo ra mã cho <em>chính laptop đó</em>. Chip ATmega328P thì khác hẳn: bộ lệnh khác, số bit khác, bộ nhớ khác. Vì thế phải dùng <strong>trình biên dịch chéo (cross-compiler)</strong>: nó <em>chạy</em> trên máy bạn (gọi là máy chủ, <em>host</em>) nhưng <em>tạo mã</em> cho chip (gọi là đích, <em>target</em>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy chủ (host): laptop của bạn</span><span class="lz-v">Mac, Windows hoặc Linux; chạy trình biên dịch, có màn hình, có hàng GB RAM.</span></div>
<div class="lz-layer"><span class="lz-k">Trình biên dịch chéo</span><span class="lz-v"><code>avr-gcc</code> cho AVR, <code>arm-none-eabi-gcc</code> cho ARM Cortex-M (STM32), bộ biên dịch Xtensa hoặc RISC-V của Espressif cho ESP32.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp firmware</span><span class="lz-v">Mã máy của chip đích. Laptop không chạy được tệp này, chip chạy được.</span></div>
<div class="lz-layer"><span class="lz-k">Đích (target): vi điều khiển</span><span class="lz-v">ATmega328P có 2 KB RAM, không thể tự biên dịch gì; nó chỉ chạy mã đã có sẵn trong Flash.</span></div>
</div>
<p>Demo 02 cho bạn thấy điều này bằng mắt. Phần A dựng tay phần đầu của hai tệp ELF giả (tệp thực thi của firmware), một cho AVR một cho ARM, rồi đọc ra “loại máy”. Phần B đọc <em>chính tệp chạy được trên máy bạn</em> và cho biết nó dành cho máy nào. Output dưới đây là của một máy Mac dùng chip Apple Silicon; máy bạn có thể hiện dòng khác (Intel, Linux, Windows) và đó là bình thường.</p>
<div class="out">== A. Tieu de ELF gia lap cua firmware (tu dung tay 52 byte, chi dien truong can xem) ==
-- firmware cho ATmega328P (avr-gcc) --
4 byte dau          : 7F 45 4C 46  -&gt; 0x7F 'E' 'L' 'F'
EI_CLASS  (byte 4)  : 1  -&gt; 32 bit
EI_DATA   (byte 5)  : 1  -&gt; little-endian (byte thap truoc)
e_type    (byte 16) : 2  -&gt; EXEC (tep chay duoc)
e_machine (byte 18) : 83  -&gt; AVR (Atmel/Microchip)
e_entry   (byte 24) : 0x00000000  -&gt; dia chi lenh dau tien
-- firmware cho STM32 (arm-none-eabi-gcc) --
4 byte dau          : 7F 45 4C 46  -&gt; 0x7F 'E' 'L' 'F'
EI_CLASS  (byte 4)  : 1  -&gt; 32 bit
EI_DATA   (byte 5)  : 1  -&gt; little-endian (byte thap truoc)
e_type    (byte 16) : 2  -&gt; EXEC (tep chay duoc)
e_machine (byte 18) : 40  -&gt; ARM (Cortex-M la ARM 32 bit)
e_entry   (byte 24) : 0x08000001  -&gt; dia chi lenh dau tien

== B. Tep chay duoc tren CHINH may ban: 'ma may' cua may nao? ==
4 byte dau cua chinh chuong trinh nay: CF FA ED FE
dinh dang: Mach-O 64 bit (macOS), cputype = 0x0100000C -&gt; ARM 64 bit (Apple Silicon)
-&gt; tep nay chi chay duoc tren loai may o tren, KHONG nap duoc vao AVR hay STM32</div>
<p>Chú ý ba điều. Một: tệp của AVR đánh dấu “máy loại 83”, của ARM là 40; con số này chính là thứ nói tệp dành cho chip nào. Hai: cả hai đều là <em>ELF 32 bit</em> (chip nhỏ, địa chỉ 32 bit hoặc ít hơn), còn tệp của máy bạn là loại 64 bit. Ba: nạp nhầm tệp của máy này vào máy kia không chạy; công cụ nạp tử tế sẽ từ chối.</p>
<h4>Cùng một dòng C, kết quả khác theo máy</h4>
<p>Trình biên dịch chéo còn quyết định <em>kích thước các kiểu số</em>. Trên laptop, <code>int</code> thường 4 byte. Trên AVR (Arduino UNO), <code>int</code> chỉ 2 byte, con trỏ cũng 2 byte, và <code>double</code> bị rút còn 4 byte như <code>float</code> (tài liệu Arduino nói rõ điều này cho UNO). Demo 07 in ra kích thước trên máy bạn và cho thấy hậu quả khi số 16 bit bị tràn:</p>
<div class="out">== A. Kich thuoc kieu tren may ban (sizeof, don vi byte) ==
char = 1, short = 2, int = 4, long = 8, long long = 8
con tro = 8, double = 8
uint8_t = 1, uint16_t = 2, uint32_t = 4  &lt;- luon dung bang nay, khong doi theo may

== B. 60000 + 10000 khi ep ve so 16 bit khong dau (nhu 'unsigned int' tren AVR) ==
uint16_t: 60000 + 10000 = 4464  (tran: 70000 - 65536 = 4464)
uint32_t: 60000 + 10000 = 70000

== C. 200 * 200 trong int 16 bit (ket qua toi da 32767 neu co dau) ==
200 * 200 dung la 40000; nhung neu chi giu 16 bit thap: 0x9C40 = -25536</div>
<p>Dòng cuối phần C là bẫy kinh điển: trên UNO, <code>int a = 200; a * a</code> không ra 40000 mà ra một số âm, vì chỉ 16 bit thấp được giữ. Đó là lý do bài 5.3 và bài 6.1 khuyên dùng <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code>: độ rộng của chúng <em>luôn đúng như tên</em>, bất kể máy nào. Sketch 2 ở cuối bài in các số này ngay trên Wokwi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “mã chạy tốt trên máy tính, lên chip thì sai”.</strong> Bạn thử hàm tính toán trên laptop với <code>int</code> 32 bit, kết quả đúng; nạp lên UNO thì số lớn bị cắt còn 16 bit. Cách tránh: dùng kiểu có độ rộng cố định (<code>uint16_t</code>, <code>int32_t</code>) trong mã dùng chung, và kiểm thử cả với giá trị lớn nhất có thể xảy ra.</p></div>

<h3>2. Từ tệp .ino tới tệp .o: biên dịch từng bước</h3>
<p>Arduino IDE dùng chính <code>avr-gcc</code> phía sau, qua các bước trong sơ đồ ở mục 0. Trước khi gọi trình biên dịch, IDE “dọn đường” cho tệp <code>.ino</code> của bạn: thêm <code>#include &lt;Arduino.h&gt;</code>, tự thêm khai báo hàm, và nối với phần lõi Arduino có sẵn hàm <code>main()</code> ẩn (hàm này gọi <code>setup()</code> một lần rồi gọi <code>loop()</code> mãi mãi; bài 5.5 mổ xẻ). Sau đó <em>từng tệp</em> được biên dịch riêng ra một tệp <code>.o</code> (tệp đối tượng, <em>object file</em>): mã máy nhưng <em>chưa đặt địa chỉ</em>, giống một chương sách đã dịch nhưng chưa đánh số trang.</p>
<p>Lệnh gọi trình biên dịch mang theo nhiều “cờ” (tuỳ chọn). Những cờ quan trọng với người học nhúng:</p>
<table>
<thead><tr><th>Cờ</th><th>Nghĩa</th><th>Vì sao quan trọng</th></tr></thead>
<tbody>
<tr><td><code>-mmcu=atmega328p</code></td><td>Chip đích là ATmega328P</td><td>Chọn đúng bộ lệnh và định nghĩa tên thanh ghi (<code>PORTB</code>…) cho chip đó.</td></tr>
<tr><td><code>-DF_CPU=16000000UL</code></td><td>Định nghĩa hằng <code>F_CPU</code> = tần số xung nhịp</td><td>Hàm trễ và hàm tính thời gian dựa vào nó; sai số này là sai thời gian.</td></tr>
<tr><td><code>-Os</code></td><td>Tối ưu theo <em>kích thước</em></td><td>Flash chỉ 32 KB nên Arduino ưu tiên mã nhỏ hơn mã nhanh nhất.</td></tr>
<tr><td><code>-ffunction-sections -fdata-sections</code></td><td>Mỗi hàm, mỗi biến một “ngăn” riêng</td><td>Để trình liên kết vứt được hàm không ai gọi (mục 3).</td></tr>
<tr><td><code>-Wall</code></td><td>Bật các cảnh báo phổ biến</td><td>Cảnh báo rẻ hơn gỡ lỗi nhiều lần.</td></tr>
</tbody>
</table>
<p>Bạn có thể tự viết đủ các bước bằng tay cho một chương trình C thuần cho AVR (không cần Arduino). Mã dưới đây là bản “trần” của sketch nháy đèn: nó là <code>main()</code> thật mà trong Arduino bạn không thấy.</p>
<pre><code class="language-c">#include &lt;avr/io.h&gt;
#include &lt;util/delay.h&gt;

int main(void) {
  DDRB |= (1 &lt;&lt; DDB5);           // PB5 (chân D13) làm ngõ ra
  for (;;) {
    PORTB ^= (1 &lt;&lt; PORTB5);      // đảo đèn L
    _delay_ms(500);              // đợi nửa giây
  }
}</code></pre>
<p>Chuỗi lệnh biên dịch, liên kết, đổi định dạng và nạp, viết tay:</p>
<pre><code class="language-bash"># Các bước Arduino IDE làm hộ bạn, viết tay cho một tệp main.c (cần avr-gcc)
avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -Os -ffunction-sections -fdata-sections -c main.c -o main.o
avr-gcc -mmcu=atmega328p -Wl,--gc-sections main.o -o main.elf
avr-size -C --mcu=atmega328p main.elf
avr-objcopy -O ihex -R .eeprom main.elf main.hex
avrdude -p atmega328p -c arduino -P /dev/ttyACM0 -b 115200 -U flash:w:main.hex:i</code></pre>
<p>(đoạn này cần bộ công cụ <code>avr-gcc</code> và <code>avrdude</code>, chạy trên máy có cài chúng, hoặc là nội dung IDE chạy phía sau; logic nạp giống demo 05 ở trên. Bạn không cần cài gì thêm để theo bài.)</p>
<p>Còn dòng <code>PORTB |= (1 &lt;&lt; PB5);</code> của bài 5.3 biến thành gì? Tệp header <code>&lt;avr/io.h&gt;</code> định nghĩa tên <code>PORTB</code> thành một địa chỉ:</p>
<pre><code class="language-c">// trong &lt;avr/io.h&gt; (rút gọn):
#define PORTB _SFR_IO8(0x05)     // địa chỉ I/O 0x05 = địa chỉ bộ nhớ 0x25</code></pre>
<p>Với địa chỉ đó, trình biên dịch chọn được một lệnh <em>ngắn</em> của AVR: chỉ 1 từ 2 byte, chạy 2 chu kỳ máy. Dạng mã hợp ngữ và mã máy tương ứng (đây là dạng lệnh theo tài liệu bộ lệnh AVR; chi tiết thực tế có thể thay đổi theo phiên bản trình biên dịch và mức tối ưu):</p>
<pre><code class="language-text">PORTB |= (1 &lt;&lt; PB5);      // mã C
sbi  0x05, 5              // mã hợp ngữ AVR
2D 9A                     // mã máy: 2 byte, đúng bản ghi ở demo 01</code></pre>
<p><strong>Bên trong chip.</strong> Lệnh <code>sbi</code> (set bit in I/O) bật đúng một bit của thanh ghi ở vùng I/O thấp: đổi đúng 1 bit, giữ nguyên các bit khác, trong một lệnh nguyên tử, không cần đọc ra thanh ghi CPU rồi ghi lại. Hai byte <code>2D 9A</code> chính là mã máy mà CPU lấy từ Flash, giải mã và thực hiện. Ở demo 01 bạn sẽ thấy chính hai byte đó nằm trong tệp .hex.</p>

<h3>3. Liên kết: ghép các mảnh và đặt địa chỉ</h3>
<p>Mỗi tệp <code>.o</code> được biên dịch riêng nên nó chưa biết hàm của tệp khác nằm ở đâu. Khi <code>main.c</code> gọi <code>led_on()</code> mà <code>led_on</code> định nghĩa trong <code>led.c</code>, tệp <code>main.o</code> chỉ ghi: “tôi cần một thứ tên là <code>led_on</code>, hãy điền địa chỉ sau”. Việc điền đó là của <strong>trình liên kết (linker)</strong>. Nó làm ba việc:</p>
<ol>
<li><strong>Ghép</strong> mọi tệp <code>.o</code> và các thư viện cần thiết (như phần lõi Arduino) thành một chương trình.</li>
<li><strong>Đặt địa chỉ</strong>: quyết định từng hàm nằm ở đâu trong Flash, từng biến nằm ở đâu trong RAM, dựa vào một <em>tệp mô tả bản đồ bộ nhớ</em> của chip (<em>linker script</em>, kịch bản liên kết).</li>
<li><strong>Vá (relocate)</strong>: quay lại mỗi chỗ gọi hàm và điền địa chỉ thật. Nếu thiếu một thứ không ai định nghĩa thì báo lỗi.</li>
</ol>
<p>Demo 04 là một trình liên kết đồ chơi (số liệu giả định để minh hoạ cơ chế; chỉ địa chỉ đầu Flash 0x0000 và đầu RAM 0x0100 lấy theo ATmega328P). Nó xếp bảng vector 104 byte ở đầu Flash, rồi từng hàm, rồi vùng dữ liệu, và vá lệnh gọi:</p>
<div class="out">== A. Lien ket binh thuong, giu moi ham ==
ky hieu    dia chi   byte
.vectors   0x0000     104
main       0x0068      24
loi_thu    0x0080      30
led_on     0x009E      12
led_off    0x00AA      12
.data(LMA) 0x00B6       2  (nam trong Flash, se duoc chep sang RAM luc khoi dong)
.data(VMA) 0x0100       2  (cho that trong RAM)
.bss       0x0102      11  (RAM, khong ton Flash)
va lenh goi trong main: call led_on -&gt; dia chi byte 0x009E = dia chi tu 0x004F (CALL cua AVR dem theo tu 2 byte)
Flash dung: .text 182 + .data 2 = 184 byte | RAM: .data 2 + .bss 11 = 13 byte</div>
<p>Hai điều đáng nhìn. Một: <code>main</code> ở 0x0068, ngay sau bảng vector; hàm <code>led_on</code> ở 0x009E; lệnh gọi trong <code>main</code> được <em>vá</em> bằng địa chỉ này. Hai: vùng <code>.data</code> có <em>hai địa chỉ</em>: bản gốc nằm trong Flash (0x00B6, vì Flash không mất khi tắt điện) nhưng nơi biến “sống” khi chạy là RAM (0x0100). Lúc khởi động có một đoạn mã chép từ Flash sang RAM; bài 5.5 sẽ mổ xẻ.</p>
<h4>Loại bỏ hàm không dùng: cờ gc-sections</h4>
<p>Nếu <code>main</code> không bao giờ gọi <code>loi_thu</code> hay <code>led_off</code>, giữ chúng trong Flash chỉ phí chỗ. Với cờ <code>-ffunction-sections -fdata-sections</code> lúc biên dịch và <code>-Wl,--gc-sections</code> lúc liên kết, trình liên kết ném chúng đi. Arduino bật sẵn các cờ này, nên thư viện bạn <code>#include</code> mà không dùng gần như không tốn Flash:</p>
<div class="out">== B. Bat --gc-sections (-ffunction-sections): ham khong ai goi bi loai ==
ky hieu    dia chi   byte
.vectors   0x0000     104
main       0x0068      24
loi_thu    (bi loai: khong ai goi)
led_on     0x0080      12
led_off    (bi loai: khong ai goi)
.data(LMA) 0x008C       2  (nam trong Flash, se duoc chep sang RAM luc khoi dong)
.data(VMA) 0x0100       2  (cho that trong RAM)
.bss       0x0102      11  (RAM, khong ton Flash)
va lenh goi trong main: call led_on -&gt; dia chi byte 0x0080 = dia chi tu 0x0040 (CALL cua AVR dem theo tu 2 byte)
Flash dung: .text 140 + .data 2 = 142 byte | RAM: .data 2 + .bss 11 = 13 byte</div>
<p>Từ 184 byte còn 142 byte: hai hàm không ai gọi biến mất, các địa chỉ còn lại dịch lên. Với thư viện đóng gói thành tệp lưu trữ <code>.a</code> (như <code>core.a</code> của Arduino), trình liên kết còn chỉ lấy ra những <em>mảnh được tham chiếu</em>, một lý do nữa mà thêm thư viện không dùng không làm phình firmware.</p>
<h4>Hai lỗi liên kết kinh điển</h4>
<p>Lỗi biên dịch là lỗi cú pháp trong <em>một tệp</em>. Lỗi liên kết thì khác: từng tệp đều đúng nhưng <em>ghép lại</em> thì sai. Hai kiểu hay gặp (phần C và D của demo 04):</p>
<div class="out">== C. Quen them led.o vao lenh lien ket ==
LOI: main.o: undefined reference to &#96;led_on'
collect2: error: ld returned 1 exit status  -&gt; khong tao ra tep .elf

== D. Hai tep cung dinh nghia mot ham ==
LOI: multiple definition of &#96;led_on' (trong led2.o)</div>
<p><code>undefined reference to ...</code> (tham chiếu chưa được định nghĩa) nghĩa là có chỗ gọi nhưng không tệp nào có hàm đó: quên thêm tệp <code>.c</code>, quên thư viện, hoặc gõ sai tên. <code>multiple definition</code> (định nghĩa nhiều lần) nghĩa là hai tệp cùng định nghĩa một thứ: thường do viết thân hàm hoặc khai báo biến toàn cục trong tệp header rồi <code>#include</code> ở hai nơi.</p>
<p>Giờ làm điều đó bằng trình biên dịch <em>thật</em> trên máy bạn. Demo 06 viết hai tệp C nhỏ, biên dịch riêng từng tệp, dùng lệnh <code>nm</code> (liệt kê các ký hiệu trong tệp đối tượng) để xem <code>main.o</code> đang “xin” <code>led_on</code>, rồi liên kết thiếu và liên kết đủ. Output dưới đây là của máy Mac (Apple Silicon); trên Linux hay Windows, tên có thể không có dấu gạch dưới đầu và câu báo lỗi nói <code>undefined reference to ...</code>, cùng một ý:</p>
<div class="out">== 1. Bien dich tung tep rieng: cc -c ==
led.c  -&gt; led.o  (khong loi)
main.c -&gt; main.o (khong loi)

== 2. Bang ky hieu cua main.o: nm main.o  (bo cot dia chi; T = ma, D = bien co gia tri dau, U = con thieu) ==
U _led_on
T _main

== 3. Bang ky hieu cua led.o ==
D _dem_led
T _led_on

== 4. Lien ket thieu led.o: cc main.o -o chuongtrinh ==
Undefined symbols for architecture arm64:
  "_led_on", referenced from:
      _main in main.o
ld: symbol(s) not found for architecture arm64
clang: error: linker command failed with exit code 1 (use -v to see invocation)
[ma thoat 1]

== 5. Lien ket du ca hai tep ==
cc main.o led.o -o chuongtrinh  -&gt; thanh cong, co tep chuongtrinh
chay chuongtrinh -&gt; ma thoat 0</div>
<p>Trong bảng <code>nm</code>: <code>T</code> là mã đã định nghĩa, <code>D</code> là biến có giá trị khởi tạo, <code>U</code> là “chưa định nghĩa, cần ai đó cung cấp”. Dòng <code>U _led_on</code> của <code>main.o</code> đúng là chỗ trình liên kết phải vá.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết thân hàm trong tệp .h.</strong> Bạn đặt <code>void led_on(void) { … }</code> thẳng trong <code>led.h</code> rồi <code>#include "led.h"</code> ở cả <code>main.c</code> lẫn <code>sensor.c</code>. Mỗi tệp .c tạo một bản <code>led_on</code>, trình liên kết gặp hai bản và báo <code>multiple definition</code>. Cách tránh: tệp .h chỉ chứa <em>khai báo</em> (<code>void led_on(void);</code>); thân hàm nằm trong đúng một tệp .c.</p></div>

<h3>4. Các “ngăn” của chương trình và công thức Flash/RAM</h3>
<p>Trình liên kết chia chương trình thành các <strong>section</strong> (ngăn). Bốn ngăn bạn phải thuộc:</p>
<div class="kv-grid">
<div class="kv"><span class="k">.text (mã)</span><span class="v">Mã máy của hàm và bảng vector. Nằm ở Flash.</span></div>
<div class="kv"><span class="k">.data (biến có giá trị đầu)</span><span class="v">Biến toàn cục đã gán giá trị khi khai báo, như <code>int counter = 5;</code>. Tốn cả Flash (giữ giá trị đầu) và RAM (chỗ biến sống).</span></div>
<div class="kv"><span class="k">.bss (biến toàn cục không giá trị đầu)</span><span class="v">Biến toàn cục không gán, như <code>int table[100];</code>. Chỉ tốn RAM; lúc khởi động được xoá về 0.</span></div>
<div class="kv"><span class="k">.rodata (dữ liệu chỉ đọc)</span><span class="v">Hằng và chuỗi trên nhiều kiến trúc. <em>Trên AVR thì khác</em>: hằng và chuỗi mặc định vẫn nằm ở .data (xem bên dưới).</span></div>
</div>
<p>Hai thứ <em>không</em> nằm trong tệp ELF vì chỉ sinh ra lúc chạy: <strong>ngăn xếp (stack)</strong>, nơi biến cục bộ và địa chỉ quay về sống, và <strong>vùng cấp phát động (heap)</strong>. Chúng dùng phần RAM còn lại, và trình liên kết không thể đếm trước. Nghĩa là RAM bạn thấy trong thông báo build chỉ là <em>phần tĩnh</em>.</p>
<pre><code class="language-c">#include &lt;avr/pgmspace.h&gt;

int counter = 5;                 // .data : Flash giữ số 5, lúc khởi động chép sang RAM
int table[100];                  // .bss  : chỉ ghi "cần 200 byte RAM", không tốn Flash
const char msg[] = "hello";      // AVR: vẫn ở .data, tốn cả Flash lẫn RAM
const char msg2[] PROGMEM = "hello";  // chỉ ở Flash (đọc bằng pgm_read_byte, bài 6.3)

void f(void) {
  int local = 7;                 // ngăn xếp (stack): không nằm trong .data/.bss
  (void)local;
}</code></pre>
<p>Vì sao <code>const char msg[]</code> vẫn tốn RAM trên AVR? Đây là hệ quả trực tiếp của kiến trúc Harvard ở bài 5.1: Flash và RAM là hai không gian địa chỉ riêng, nên một con trỏ thường chỉ vào RAM. Chuỗi nằm ở Flash thì phải đọc bằng lệnh riêng (<code>pgm_read_byte</code>), và để trình biên dịch biết điều đó bạn phải đánh dấu <code>PROGMEM</code> (hoặc bọc <code>F("...")</code> với chuỗi in ra Serial). Trên ARM Cortex-M không có chuyện này: hằng nằm trong .rodata ở Flash và đọc như RAM thường.</p>
<h4>Công thức bạn dùng cả đời</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Flash dùng</span><span class="lz-t">.text + .data</span><span class="lz-d">Mã, cộng bản giữ giá trị đầu của biến .data.</span></div>
<div class="lz-step"><span class="lz-k">RAM tĩnh dùng</span><span class="lz-t">.data + .bss</span><span class="lz-d">Mọi biến toàn cục. Chưa tính stack và heap.</span></div>
<div class="lz-step"><span class="lz-k">RAM còn cho chạy</span><span class="lz-t">tổng RAM − (.data + .bss)</span><span class="lz-d">Chỗ cho stack và heap; nếu hai thứ này lớn tới đây thì chương trình hỏng.</span></div>
</div>
<p>Công cụ <code>avr-size</code> in ba cột <code>text data bss</code>; bạn cộng theo công thức trên là ra con số Arduino IDE hiển thị. Ví dụ định dạng (số của phần A, demo 03):</p>
<pre><code class="language-text">   text    data     bss     dec     hex filename
   1996     131     202    2329     919 main.elf</code></pre>
<p>Demo 03 làm đúng phép tính đó và in lại thông báo cuối build của Arduino IDE. <strong>Mọi kích thước tệp .o trong demo là giả định để minh hoạ, không đo từ một sketch thật</strong>; chỉ hai con số giới hạn là thật: Flash cho sketch 32256 byte (32768 trừ 512 byte bootloader) và SRAM 2048 byte của ATmega328P. Ta so hai cách in chữ ra Serial: chuỗi viết thẳng, và chuỗi bọc <code>F("...")</code>.</p>
<div class="out">== A. Ba tep .o -&gt; mot firmware (so lieu gia dinh) ==
-- Cach 1: Serial.println("...") thang --
tep               .text  .data   .bss
main.o              420    123     20
led.o                96      0      2
HardwareSerial.o   1480      8    180
TONG               1996    131    202   (avr-size: text data bss)
Flash dung = text + data = 1996 + 131 = 2127 byte (6.6% cua 32256)
RAM tinh   = data + bss  = 131 + 202 = 333 byte (16.3% cua 2048)
Sketch uses 2127 bytes (6%) of program storage space. Maximum is 32256 bytes.
Global variables use 333 bytes (16%) of dynamic memory, leaving 1715 bytes for local variables. Maximum is 2048 bytes.

== B. Cung chuong trinh, nhung cau chu giu trong Flash bang F("...") ==
-- Cach 2: Serial.println(F("...")) --
tep               .text  .data   .bss
main.o              543      0     20
led.o                96      0      2
HardwareSerial.o   1480      8    180
TONG               2119      8    202   (avr-size: text data bss)
Flash dung = text + data = 2119 + 8 = 2127 byte (6.6% cua 32256)
RAM tinh   = data + bss  = 8 + 202 = 210 byte (10.3% cua 2048)
Sketch uses 2127 bytes (6%) of program storage space. Maximum is 32256 bytes.
Global variables use 210 bytes (10%) of dynamic memory, leaving 1838 bytes for local variables. Maximum is 2048 bytes.

== C. So sanh ==
RAM cach 1 = 333 byte, RAM cach 2 = 210 byte -&gt; tiet kiem 123 byte RAM (dung bang tong do dai chuoi)
Flash hai cach bang nhau: chuoi van phai nam trong Flash o ca hai cach</div>
<p>Hai thông báo cuối cùng của mỗi phần chính là hai dòng bạn thấy dưới cửa sổ Arduino IDE sau khi biên dịch. Nhìn phần C: Flash <em>không đổi</em> (chuỗi dù thế nào cũng phải lưu trong Flash), nhưng RAM giảm đúng bằng tổng độ dài các chuỗi, vì <code>F()</code> bảo chip đừng chép chuỗi sang RAM. Đây là lý do một sketch in nhiều dòng thông báo có thể “hết RAM” dù Flash còn đầy chỗ.</p>
<div class="callout ok"><p><strong>Bên trong chip.</strong> Chữ “bss” là tên cũ (viết tắt của <em>block started by symbol</em>). Điều cần nhớ: <code>.bss</code> chỉ là một dòng ghi “cần N byte RAM, đưa về 0 lúc khởi động”, nên mảng toàn cục <code>int table[100];</code> không làm firmware dài thêm một byte, nhưng chiếm 200 byte RAM lúc chạy.</p></div>

<h3>5. Ba loại tệp: ELF, HEX, BIN</h3>
<p>Sau khi liên kết, bạn có một tệp <code>.elf</code>. Nhưng thứ nạp vào chip thường là <code>.hex</code> hoặc <code>.bin</code>. Vì sao có ba loại?</p>
<table>
<thead><tr><th>Tệp</th><th>Chứa gì</th><th>Dùng để</th></tr></thead>
<tbody>
<tr><td><strong>ELF</strong> (<em>Executable and Linkable Format</em>, định dạng thực thi và liên kết)</td><td>Mã + dữ liệu, <em>cộng</em> tên hàm/biến (bảng ký hiệu), thông tin gỡ lỗi, địa chỉ từng section</td><td>Gỡ lỗi, đo kích thước, đọc bản đồ bộ nhớ. Không nạp trực tiếp vào chip nhỏ.</td></tr>
<tr><td><strong>HEX</strong> (Intel HEX)</td><td>Văn bản ASCII: từng dòng có địa chỉ, dữ liệu và checksum</td><td>Nạp bằng Arduino/avrdude và nhiều bộ nạp. Đọc được bằng mắt, kiểm lỗi truyền được.</td></tr>
<tr><td><strong>BIN</strong> (nhị phân thô)</td><td>Chỉ các byte, không địa chỉ, không checksum</td><td>Công cụ cho STM32, ESP32 (bạn nói địa chỉ nạp riêng). Nhỏ gọn nhưng “vô danh”.</td></tr>
</tbody>
</table>
<p><strong>ELF</strong> luôn bắt đầu bằng bốn byte <code>7F 45 4C 46</code> (<code>0x7F</code> rồi chữ E, L, F): đó là “số chứng minh thư” mà demo 02 đã đọc. Tiếp theo là các trường như lớp 32/64 bit, thứ tự byte, loại tệp, loại máy (83 = AVR, 40 = ARM, mục 1), và địa chỉ lệnh đầu tiên. Nhờ ELF mà trình gỡ lỗi (xem bài 12.5) biết dòng nào của C ứng với địa chỉ nào.</p>
<p><strong>HEX</strong> thì hoàn toàn đọc được. Mỗi dòng bắt đầu bằng dấu hai chấm và có dạng <code>:LLAAAATTDD…CC</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">LL</span><span class="v">Số byte dữ liệu trong dòng (hai chữ số hex).</span></div>
<div class="kv"><span class="k">AAAA</span><span class="v">Địa chỉ bắt đầu của đoạn dữ liệu (16 bit).</span></div>
<div class="kv"><span class="k">TT</span><span class="v">Loại dòng: 00 dữ liệu, 01 kết thúc tệp, 04 địa chỉ mở rộng (16 bit cao của địa chỉ).</span></div>
<div class="kv"><span class="k">DD…</span><span class="v">Các byte dữ liệu.</span></div>
<div class="kv"><span class="k">CC</span><span class="v">Checksum: số bù hai của tổng mọi byte đứng trước trong dòng, để máy nhận biết dòng bị hỏng.</span></div>
</div>
<p>Demo 01 tự viết tệp .hex cho một chương trình 8 byte là <em>mã máy AVR thật</em>: bật chân D13 làm ngõ ra, bật đèn, tắt đèn rồi nhảy lại (đây là bốn lệnh <code>sbi</code>, <code>sbi</code>, <code>cbi</code>, <code>rjmp</code> theo tài liệu bộ lệnh AVR; không có lệnh chờ nên đèn nháy quá nhanh để mắt thấy). Phần A tính checksum từng bước, phần B in tệp, phần C cho thấy cách địa chỉ lớn hơn 64 KB (như STM32, Flash bắt đầu ở 0x08000000) được ghi bằng dòng loại 04:</p>
<div class="out">== A. Tinh checksum cua ban ghi dau tien ==
du lieu: 25 9A 2D 9A 2D 98 FD CF 
so byte=08, dia chi=0000, loai=00 -&gt; tong tam = 0x08
cong 8 byte du lieu -&gt; tong (8 bit) = 0x1F
checksum = 0x100 - 0x1F = 0xE1

== B. Tep .hex day du ==
:08000000259A2D9A2D98FDCFE1
:0500200048454C4C4F67
:00000001FF
(dong cuoi :00000001FF la ban ghi ket thuc tep)

== C. Dia chi cao hon 64 KB (STM32: Flash bat dau o 0x08000000) ==
:020000040800F2
ban ghi loai 04 mang 16 bit cao cua dia chi: 0x0800 -&gt; 0x08000000</div>
<p>Kiểm lại phần A bằng tay: byte đếm 08, địa chỉ 00 00, loại 00 cho tổng 0x08; cộng tám byte dữ liệu ra 0x1F; checksum là 0x100 trừ 0x1F, tức 0xE1, đúng đuôi dòng đầu tiên. Cách kiểm ở bên nhận cũng đơn giản: cộng <em>tất cả</em> byte của dòng, kể cả checksum; kết quả (8 bit thấp) phải bằng 0. Phần D lật một ký tự của dòng đầu để xem điều gì xảy ra, và phần E đổi tệp sang .bin:</p>
<div class="out">== D. Doc lai va kiem tra checksum ==
dong 1 loai 00: checksum DUNG
dong 2 loai 00: checksum DUNG
dong 3 loai 01: checksum DUNG
sau khi lam hong 1 ky tu: :08000000229A2D9A2D98FDCFE1
dong 1 sau khi hong: checksum SAI -&gt; nap se bi tu choi

== E. Doi sang .bin: mat dia chi, phai lap day khoang trong ==
byte cao nhat co du lieu: 0x0024 -&gt; tep .bin dai 37 byte
trong khi chi co 13 byte du lieu that
0000: 25 9A 2D 9A 2D 98 FD CF FF FF FF FF FF FF FF FF 
0010: FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF FF 
0020: 48 45 4C 4C 4F 
(FF = o Flash da xoa, khong co du lieu)</div>
<p>Hai bài học nằm ở đây. Một: checksum bắt được lỗi truyền hoặc lỗi gõ, và công cụ nạp sẽ từ chối dòng sai thay vì ghi mã hỏng vào Flash. Hai: <strong>tệp .bin mất địa chỉ</strong>, nên muốn có đoạn dữ liệu ở 0x0020 thì phải lấp mọi byte ở giữa bằng 0xFF (ô Flash đã xoá). Tệp .bin dài 37 byte dù chỉ có 13 byte thật; với firmware có hai vùng cách xa nhau, .bin có thể to hơn nhiều. Vì vậy dùng .bin thì <em>bạn phải tự biết địa chỉ nạp</em>, còn .hex tự mang địa chỉ theo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nạp nhầm loại tệp hoặc nhầm địa chỉ.</strong> Nạp tệp .bin của STM32 mà không nói địa chỉ bắt đầu 0x08000000, hoặc chép nhầm .elf thay vì .hex vào bộ nạp. Công cụ có thể báo lỗi, hoặc tệ hơn, ghi vào chỗ sai và board không chạy. Cách tránh: ghi rõ trong tài liệu dự án “tệp nào, nạp bằng lệnh nào, địa chỉ nào”, và dùng một lệnh build có sẵn thay vì chép tay.</p></div>

<h3>6. Flash bên trong chip: tắt từng đèn được, bật lại phải bật cả trang</h3>
<p>Bài 5.1 nói Flash giữ chương trình khi tắt điện. Giờ ta xem nó <em>ghi</em> thế nào, vì cách ghi giải thích mọi quy tắc của việc nạp.</p>
<p><strong>Liên tưởng đời thường.</strong> Hình dung một bảng gồm hàng trăm bóng đèn, mỗi cụm 128 bóng nối chung một công tắc tổng. Có hai thao tác: <em>xoá</em> là bật sáng toàn bộ một cụm, và <em>lập trình</em> là tắt từng bóng riêng lẻ. Bạn có thể tắt bóng nào cũng được, nhưng không thể bật lại <em>một bóng</em>: muốn bật lại phải bật sáng cả cụm rồi tắt lại những bóng cần tắt.</p>
<p>Ảnh trên minh hoạ một tấm bảng đèn chia cụm: phần lớn đèn sáng, một số tắt, có một cụm đang được bật sáng lại cùng lúc. Không có ảnh cũng không sao: nhớ câu “xoá = tất cả thành 1, ghi = chỉ kéo bit xuống 0”.</p>
<p>Đúng như vậy với ô Flash: một ô lưu một bit nhờ một transistor đặc biệt (ở bài 3.4 bạn đã học MOSFET; ô Flash là MOSFET có thêm một “ngăn kín” giữ điện tích). <strong>Xoá</strong> đưa cả một khối ô về 1 (byte 0xFF). <strong>Lập trình</strong> chỉ có thể đưa bit từ 1 xuống 0. Với ATmega328P, theo datasheet, một trang Flash là 128 byte (64 từ) và Flash 32 KB gồm 256 trang. Demo 05 phần A mô phỏng đúng quy tắc đó:</p>
<div class="out">== A. Mot o Flash: xoa -&gt; 1, lap trinh -&gt; 0 ==
sau khi xoa          : 0xFF
ghi 0xF0             : 0xF0
ghi tiep 0x0F (khong xoa): 0x00  &lt;- SAI: muon 0x0F nhung ra 0x00
xoa trang roi ghi 0x0F  : 0x0F  &lt;- dung
trang Flash = 128 byte, Flash 32 KB = 256 trang</div>
<p>Dòng thứ ba là cái bẫy: ghi 0x0F chồng lên 0xF0 mà không xoá thì ra 0x00 (phép AND của hai giá trị), chứ không phải 0x0F. Vì vậy bộ nạp luôn <strong>xoá trang rồi mới ghi</strong>. Một hệ quả thực tế khác: mỗi ô chỉ chịu được một số lần xoá/ghi có hạn; datasheet ATmega328P ghi là 10.000 lần cho Flash (EEPROM chịu được nhiều hơn, bạn đã gặp ở ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1</a>). Nạp firmware vài chục lần mỗi ngày thì không sao, nhưng <em>đừng bao giờ dùng Flash để lưu số đếm thay đổi liên tục</em>; dùng EEPROM hoặc RAM.</p>
<div class="callout ok"><p><strong>Nếu… thì sao?</strong> Nếu mất điện giữa lúc ghi một trang, trang đó chứa dữ liệu dở dang và chương trình có thể không chạy. Với chip có bootloader nguyên vẹn thì chỉ cần nạp lại. Nhưng nếu mất điện đúng lúc <em>bootloader</em> đang bị ghi (chẳng hạn khi nạp qua ISP), chip có thể “chết lâm sàng”: không bootloader, không nạp được qua USB, phải cứu bằng ISP (mục 8). Với thiết bị cập nhật từ xa, đây là lý do các hệ nghiêm túc giữ <em>hai bản firmware</em> và chỉ chuyển sang bản mới khi nó đã kiểm xong (chương 14).</p></div>

<h3>7. Bootloader: người gác cổng nhận chương trình mới</h3>
<p>Chip trắng không biết nhận chương trình từ đâu. Có hai cách để đưa chương trình vào: dùng một thiết bị chuyên dụng cắm vào chân đặc biệt (ISP, SWD, mục 8), hoặc để <em>một chương trình nhỏ có sẵn trong chip</em> làm việc đó qua cổng nối tiếp quen thuộc. Chương trình nhỏ đó là <strong>bootloader</strong> (trình nạp khởi động).</p>
<p>Ở UNO, bootloader (cỡ 0,5 KB, nên Flash cho sketch còn 32256 byte) nằm ở <em>cuối</em> Flash, từ địa chỉ 0x7E00 như demo 05 phần B. Mỗi lần chip khởi động, <strong>bootloader chạy trước</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Reset</span><span class="lz-d">Cấp điện hoặc bấm nút reset. UNO còn tự reset khi phần mềm trên máy mở cổng nối tiếp (đường tín hiệu DTR qua một tụ điện nhỏ nối vào chân RESET).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bootloader chạy</span><span class="lz-d">Nó mở cổng nối tiếp và chờ một khoảng ngắn xem có ai gọi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3a</span><span class="lz-t">Có máy tính gọi</span><span class="lz-d">Nhận từng gói dữ liệu, xoá và ghi trang Flash, đọc lại kiểm tra.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3b</span><span class="lz-t">Không ai gọi</span><span class="lz-d">Nhảy vào địa chỉ 0x0000, chương trình cũ của bạn chạy.</span></div>
</div>
<p><strong>Làm sao chip biết nhảy vào bootloader?</strong> Nhờ <em>fuse bits</em> (cầu chì cấu hình), những thiết lập nằm ngoài chương trình và được đọc khi reset. Ở UNO, fuse <code>BOOTRST</code> đã được lập trình, nên sau mỗi lần reset CPU bắt đầu ở đầu vùng bootloader (0x7E00) thay vì 0x0000. Cặp fuse <code>BOOTSZ</code> quy định vùng đó to bao nhiêu. Fuse không nằm trong tệp .hex của bạn; chúng vẫn nguyên khi nạp sketch mới, và chỉ bộ nạp ISP (hoặc bộ nạp cao áp) mới đổi được.</p>
<p>Giao thức giữa máy tính và bootloader của UNO là một giao thức nhị phân đơn giản (họ giao thức STK500). Máy tính gửi hai byte <code>0x30 0x20</code> (“xin đồng bộ”), bootloader đáp <code>0x14 0x10</code> (“đã đồng bộ, đồng ý”), rồi dữ liệu đi theo từng gói. Tốc độ trên UNO R3 là 115200 baud. Demo 05 phần B mô phỏng toàn bộ chuỗi, dùng đúng tệp .hex của demo 01:</p>
<div class="out">== B. Bootloader nhan tep .hex ==
bootloader nam tu 0x7E00 den 0x7FFF (512 byte), chuong trinh cua ban tu 0x0000
reset -&gt; bootloader chay truoc, cho tin hieu tu may tinh trong mot khoang ngan
nhan duoc GET_SYNC (0x30 0x20) -&gt; tra loi 0x14 0x10, bat dau nap
trang 0 (0x0000-0x007F): da xoa + ghi 128 byte
doc lai de kiem tra: 0 byte sai
byte dau tien o Flash: 25 9A 2D 9A  -&gt; nhay vao 0x0000, chuong trinh bat dau chay
so lan xoa/ghi da dung: 1 trang; Flash chiu duoc khoang 10000 lan xoa/ghi moi trang (datasheet ATmega328P)</div>
<p>Và nạp mất bao lâu? Phần C tính thời gian <em>tối thiểu</em> chỉ riêng truyền dữ liệu (mỗi byte chiếm 10 bit trên đường truyền: 1 bit bắt đầu, 8 bit dữ liệu, 1 bit kết thúc):</p>
<div class="out">== C. Nap mot firmware day Flash mat bao lau? (toi thieu, chi tinh thoi gian truyen) ==
32256 byte o 115200 baud: 2.80 giay
 2127 byte o 115200 baud: 0.18 giay
32256 byte o   9600 baud: 33.60 giay
 2127 byte o   9600 baud: 2.22 giay
(them thoi gian xoa/ghi trang va giao thuc, nen thuc te lau hon mot chut)</div>
<p>Ở 115200 baud, đầy Flash cũng chỉ vài giây; nếu cổng chỉ chạy 9600 baud thì gấp mười hai lần. Con số 2127 byte là firmware của demo 03.</p>
<p><strong>Đánh đổi.</strong> Bootloader làm việc nạp dễ dàng chỉ bằng cáp USB, nhưng nó giá bằng 0,5 KB Flash, một khoảng chờ nhỏ mỗi lần khởi động, và là một đoạn mã quan trọng mà nếu hỏng thì phải cứu bằng ISP. Trên ATmega328P, lệnh tự ghi Flash chỉ được phép chạy từ vùng bootloader (theo phần tự lập trình của datasheet), đó là lý do bộ nạp phải nằm ở vùng riêng và không phải sketch nào cũng tự ghi Flash được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Upload lỗi” vì có thứ khác đang giữ cổng nối tiếp.</strong> Serial Monitor, một chương trình khác hoặc một thiết bị đang nối vào chân 0 và 1 (RX, TX, cũng là cổng nạp của UNO) khiến bootloader không nghe được lệnh. Thông báo thường là “not in sync” (không đồng bộ). Cách tránh: đóng Serial Monitor trước khi nạp, rút dây khỏi chân 0 và 1, chọn đúng cổng và đúng board.</p></div>

<h3>8. Các cách nạp khác: ISP, SWD, JTAG và bootloader gốc trong ROM</h3>
<p>Bootloader qua USB rất tiện nhưng không phải lúc nào cũng dùng được: chip trắng chưa có bootloader, bootloader bị xoá, hoặc bạn muốn gỡ lỗi từng dòng. Khi đó dùng các cách sau:</p>
<table>
<thead><tr><th>Cách</th><th>Dây nối</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><strong>Bootloader qua UART/USB</strong></td><td>Cổng nối tiếp (TX, RX, thêm DTR hoặc nút reset)</td><td>Phát triển hằng ngày trên UNO, Nano và nhiều board.</td></tr>
<tr><td><strong>ISP</strong> (<em>In-System Programming</em>, lập trình ngay trên mạch) cho AVR</td><td>Bốn tín hiệu SPI: MOSI, MISO, SCK và RESET, cộng nguồn và GND (ổ 6 chân ICSP)</td><td>Chip trắng, nạp bootloader, hoặc muốn lấy lại 0,5 KB Flash. Chip phải được tiếp nguồn.</td></tr>
<tr><td><strong>SWD</strong> (<em>Serial Wire Debug</em>, gỡ lỗi dây nối tiếp) cho ARM Cortex-M</td><td>Hai dây SWDIO và SWCLK, cộng GND (thường thêm nguồn và RESET)</td><td>Nạp và <em>gỡ lỗi</em> STM32 (dừng chương trình, xem biến). Bo Nucleo có sẵn bộ nạp ST-LINK.</td></tr>
<tr><td><strong>JTAG</strong></td><td>Bốn đến năm dây (TCK, TMS, TDI, TDO…)</td><td>Chuẩn cũ hơn SWD; nhiều chip và FPGA dùng; một số ESP32 hỗ trợ gỡ lỗi qua JTAG.</td></tr>
<tr><td><strong>Bootloader trong ROM</strong></td><td>UART (ESP32: kéo chân GPIO0 xuống mức thấp khi reset; STM32: đặt chân BOOT0)</td><td>Chip tự có bộ nạp do hãng cài sẵn trong ROM, không xoá được; dùng công cụ như <code>esptool</code> của Espressif.</td></tr>
<tr><td><strong>OTA</strong> (<em>over-the-air</em>, cập nhật qua sóng)</td><td>Wi-Fi hoặc mạng</td><td>Thiết bị đã triển khai ngoài hiện trường (chương 14).</td></tr>
</tbody>
</table>
<p><strong>Liên tưởng đời thường.</strong> Bootloader giống nhân viên lễ tân luôn ngồi ở cửa nhận hàng: bạn không cần chìa khoá gì, chỉ cần đưa hàng. ISP và SWD giống chìa khoá chủ của toà nhà cắm thẳng vào ổ khoá bảo trì: vào được cả khi lễ tân nghỉ, nhưng bạn phải nối đúng ổ và chịu trách nhiệm.</p>
<p>Với AVR, bạn có thể biến một board UNO thứ hai thành bộ nạp ISP bằng sketch <em>ArduinoISP</em>. Nối như sau (làm nếu có kit; không mô phỏng được trên Wokwi):</p>
<table>
<thead><tr><th>UNO “bộ nạp”</th><th>⇒ chip cần nạp</th></tr></thead>
<tbody>
<tr><td>D13</td><td>⇒ SCK</td></tr>
<tr><td>D12</td><td>⇒ MISO</td></tr>
<tr><td>D11</td><td>⇒ MOSI</td></tr>
<tr><td>D10</td><td>⇒ RESET</td></tr>
<tr><td>5V</td><td>⇒ VCC (chip dùng 5 V)</td></tr>
<tr><td>GND</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Lệnh nạp bằng avrdude dùng bộ nạp này có dạng:</p>
<pre><code class="language-bash"># nạp qua ISP bằng Arduino UNO làm "bộ nạp" (đã nạp sketch ArduinoISP)
avrdude -p atmega328p -c stk500v1 -P /dev/ttyACM0 -b 19200 -U flash:w:main.hex:i</code></pre>
<div class="callout warn"><p><strong>Hai điều khiến ArduinoISP hay thất bại nhất.</strong> (1) UNO làm bộ nạp không được tự reset khi avrdude mở cổng nối tiếp: sau khi đã nạp sketch ArduinoISP, hãy gắn tụ 10 µF giữa chân RESET (cực +) và GND (cực −) của nó. Thiếu tụ này avrdude báo “not in sync” (<code>stk500_getsync()</code>) vì UNO bộ nạp khởi động lại vào bootloader của chính nó. (2) Chip đích cần có xung nhịp thì mới trả lời qua ISP. ATmega328P trần mới từ nhà máy chạy bằng dao động nội 8 MHz (chia 8) nên trả lời ngay; nhưng chip tháo từ UNO có fuse đặt cho thạch anh ngoài 16 MHz và sẽ im lặng cho tới khi bạn cấp thạch anh (cùng hai tụ 22 pF) hoặc một tín hiệu xung nhịp. Nếu avrdude báo “Device signature = 0x000000” hoặc “initialization failed”, kiểm theo thứ tự: dây nối (MISO/MOSI có bị đảo không), nguồn, rồi xung nhịp.</p></div>
<div class="callout danger"><p><strong>Fuse bits: cách phổ biến nhất để “brick” AVR qua ISP.</strong> Fuse chọn nguồn xung nhịp (dao động nội, thạch anh, xung ngoài), cách reset (<code>BOOTRST</code>) và việc chân RESET còn là chân reset hay không (<code>RSTDISBL</code>). Chọn xung nhịp thạch anh khi chưa gắn thạch anh, hoặc tắt chân RESET, sẽ khiến chip không còn nạp ISP được nữa (chỉ cứu được bằng cách đưa xung nhịp vào chân clock, hoặc dùng bộ nạp cao áp). Vì vậy đừng ghi <code>-U lfuse:w:…</code> hay <code>-U hfuse:w:…</code> khi chưa đọc chương fuse trong datasheet và kiểm từng giá trị bằng công cụ tính fuse. Đọc thì an toàn: <code>-U lfuse:r:-:h</code>.</p></div>
<p>(đoạn này chạy trên máy có avrdude và board thật; logic nạp theo trang giống demo 05 ở trên.) Khi nạp qua ISP bằng tệp .hex, <em>toàn bộ Flash bị xoá trước</em>, kể cả bootloader, nên sau đó chip chỉ có chương trình của bạn: bạn được thêm 0,5 KB Flash nhưng mất khả năng nạp bằng USB, cho tới khi nạp lại bootloader (trong Arduino IDE có mục “Burn Bootloader” cho việc này, cần bộ nạp ISP).</p>
<p>Với STM32, cùng ý tưởng: bộ ST-LINK nối hai dây SWD, công cụ ghi tệp .elf hoặc .bin vào địa chỉ 0x08000000. Phần gỡ lỗi từng dòng bằng SWD nằm ở bài 12.5. Với ESP32, bộ nạp là <code>esptool</code> nói chuyện với bootloader ROM; chương 11 sẽ làm.</p>
<div class="callout danger"><p><strong>Nguy hiểm cho chip.</strong> Khi nạp qua ISP hoặc SWD, nối nhầm mức điện áp (nguồn 5 V vào chip chạy 3,3 V) hoặc nối ngược VCC/GND có thể làm hỏng chip tức thì. Luôn đo bằng đồng hồ nguồn của chip trước khi nối bộ nạp.</p></div>

<h3>9. Đọc và canh kích thước Flash/RAM trong thực tế</h3>
<p>Có bốn nơi bạn thấy con số này:</p>
<ol>
<li><strong>Arduino IDE</strong>, sau mỗi lần Verify: hai dòng “Sketch uses … bytes (…%) of program storage space” và “Global variables use … bytes … of dynamic memory” giống output demo 03. Dòng đầu là Flash dùng (.text + .data), dòng sau là RAM tĩnh (.data + .bss).</li>
<li><strong>Công cụ dòng lệnh</strong> như <code>avr-size</code> cho từng section; ngoài ra có <code>avr-objdump -d</code> để xem hợp ngữ.</li>
<li><strong>PlatformIO</strong> in hai dòng RAM và Flash sau mỗi lần build (bài 6.5): cùng ý, trình bày khác.</li>
<li><strong>Trên chip lúc chạy</strong>: sketch 3 ở cuối bài đo RAM còn trống thực sự, vì con số của IDE chưa tính stack và heap.</li>
</ol>
<p>Hết chỗ báo lỗi thế nào? Với Flash, IDE hiện “Sketch too big” và linker nói vùng <code>text</code> tràn (dạng “region &#96;text' overflowed by … bytes”, trong đó có số byte bạn vượt). Với RAM thì phức tạp hơn: nếu biến tĩnh vượt quá RAM, linker báo tràn vùng <code>data</code>; nhưng nếu biến tĩnh vừa đủ mà <em>lúc chạy</em> stack và heap va nhau, <strong>không có thông báo nào</strong>, chỉ có board chạy sai, treo hay tự khởi động lại. Đó là lỗi khó chịu nhất, nên ta phải đo.</p>
<p>Quy tắc ngón tay cái của người làm thật: để chừa <em>khoảng đệm rõ rệt</em> cho stack và heap thay vì dùng sát mức tối đa. Mỗi dự án nên có một “ngân sách bộ nhớ” ghi bằng chữ: bao nhiêu cho mã, bao nhiêu cho biến tĩnh, bao nhiêu để dành cho stack, và tự động kiểm trong CI (xem phần “Ở công ty”).</p>

<h3>10. Chuyện thật: vì sao đường nạp quan trọng với an toàn</h3>
<p><strong>Mars Pathfinder (1997).</strong> Tàu thăm dò sao Hỏa tự khởi động lại nhiều lần giữa chừng nhiệm vụ do <em>đảo ngược ưu tiên</em> (priority inversion) trong hệ điều hành VxWorks. Các kỹ sư tìm ra nguyên nhân từ Trái Đất và sửa bằng cách bật tính năng kế thừa ưu tiên (priority inheritance) <em>từ xa</em>. Bài học cho firmware: khả năng cập nhật sau khi triển khai cứu được cả một sứ mệnh; nhưng đường cập nhật phải thiết kế cẩn thận từ đầu. (Chi tiết kỹ thuật của lỗi này nằm ở phần FreeRTOS, chương 11.)</p>
<p><strong>Jeep Cherokee (2015).</strong> Hai nhà nghiên cứu Charlie Miller và Chris Valasek điều khiển từ xa một chiếc Jeep Cherokee qua hệ thống giải trí Uconnect, và Fiat Chrysler thu hồi khoảng 1,4 triệu xe. Bài học liên quan tới bài này: đường vào firmware của một thiết bị là cánh cửa quyền lực nhất, nên thiết bị thật ngoài đời kiểm chữ ký của bản cập nhật và có thể khoá cổng nạp. Bạn sẽ học cách làm (ký số, secure boot) ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>.</p>
<p>Hai chuyện cùng một bài học: <em>nạp được dễ dàng là một lợi thế kỹ thuật và cũng là một điểm yếu bảo mật</em>.</p>

<h3>11. Mã firmware: ba sketch để thấy nó trên Wokwi</h3>
<p>Sketch 1 làm đúng điều mà <code>main-c</code> ở mục 2 làm, nhưng viết trong khung Arduino. Mã này dùng tên thanh ghi từ bài 5.2 và phép bit từ bài 5.3:</p>
<pre><code class="language-cpp">// Sketch 1: nháy đèn L bằng thanh ghi, không digitalWrite
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);          // PB5 = chân D13 làm ngõ ra
}

void loop() {
  PORTB ^= (1 &lt;&lt; PORTB5);       // đảo bit 5
  delay(500);
}</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 01 ở trên: bốn lệnh máy cũng nằm ở bản trần.)</p>
<p>Sketch 2 “hỏi” trình biên dịch chéo những điều nó biết lúc biên dịch: chip đích, tần số xung nhịp, ngày giờ biên dịch, và kích thước các kiểu số. Chuỗi in được bọc <code>F()</code> để không ăn RAM (mục 4):</p>
<pre><code class="language-cpp">// Sketch 2: thông tin lúc BIÊN DỊCH — "hỏi" trình biên dịch chéo
void setup() {
  Serial.begin(9600);
  Serial.println(F("--- build info ---"));
#ifdef __AVR_ATmega328P__
  Serial.println(F("target chip: ATmega328P"));        // do cờ -mmcu=atmega328p tạo ra
#endif
  Serial.print(F("F_CPU = "));
  Serial.println(F_CPU);                                  // do cờ -DF_CPU=... tạo ra
  Serial.print(F("built at: "));
  Serial.print(F(__DATE__));                              // ngày giờ lúc biên dịch
  Serial.print(' ');
  Serial.println(F(__TIME__));
  Serial.print(F("sizeof(int)    = ")); Serial.println(sizeof(int));
  Serial.print(F("sizeof(long)   = ")); Serial.println(sizeof(long));
  Serial.print(F("sizeof(void *) = ")); Serial.println(sizeof(void *));
  Serial.print(F("sizeof(double) = ")); Serial.println(sizeof(double));
  int a = 200;
  Serial.print(F("200 * 200 = "));
  Serial.println(a * a);                                  // int chỉ 16 bit trên AVR
}

void loop() {}</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 07 ở trên: cùng một dòng C, kích thước kiểu đổi theo máy.)</p>
<p>Sketch 3 đo RAM còn trống lúc chạy bằng một hàm kinh điển của cộng đồng AVR và cho bạn làm ba thí nghiệm ngắn:</p>
<pre><code class="language-cpp">// Sketch 3: đo RAM còn trống lúc chạy và thử "ăn" RAM
extern int __heap_start, *__brkval;
int freeRam() {                       // khoảng cách giữa đỉnh heap và ngăn xếp
  int v;
  return (int)&amp;v - (__brkval == 0 ? (int)&amp;__heap_start : (int)__brkval);
}

// volatile char big[500];            // BƯỚC 2: bỏ dấu // ở dòng này

void setup() {
  Serial.begin(9600);
  // big[0] = 1;                      // BƯỚC 2: bỏ dấu // để mảng không bị loại
  Serial.print(F("free RAM = "));
  Serial.println(freeRam());
  // Serial.println("0123456789012345678901234567890123456789");   // BƯỚC 3: thay dòng F(...) bên dưới bằng dòng này
  Serial.println(F("0123456789012345678901234567890123456789"));
  Serial.print(F("free RAM again = "));
  Serial.println(freeRam());
}

void loop() {}</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 03 ở trên: cùng phép cộng “chuỗi tốn RAM hay không” nhưng đo bằng chip chứ không bằng bảng.)</p>
<p><strong>Giải thích hàm <code>freeRam</code>.</strong> Biến cục bộ <code>v</code> nằm trên stack nên địa chỉ <code>&amp;v</code> cho biết “đỉnh” hiện tại của stack. Stack lớn dần về phía thấp, còn heap lớn dần về phía cao; khoảng cách giữa đỉnh heap (<code>__brkval</code>, hoặc <code>__heap_start</code> nếu chưa cấp phát gì) và <code>&amp;v</code> chính là RAM còn trống. Dấu <code>&amp;</code> ở đây là “lấy địa chỉ” (con trỏ), không phải phép AND; ví dụ <code>int x; int *p = &amp;x;</code> cho <code>p</code> giữ địa chỉ của <code>x</code>. Khai báo <code>extern</code> nghĩa là “biến này được định nghĩa ở nơi khác (ở đây là do trình liên kết tạo)”.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần đăng nhập: Wokwi chạy dự án mới ngay trên trình duyệt (lưu hay chia sẻ mới cần tài khoản). Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> cho cả ba sketch. Phần này không có mạch điện đáng kể để vẽ bằng Falstad; bài học nằm ở chuỗi build.</p>
<p><strong>(a) Sketch 1, đèn L nháy bằng thanh ghi.</strong> Không cần nối gì thêm vì board UNO có sẵn đèn L nối với chân 13. Nếu muốn thấy đèn ngoài, thêm một LED:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>LED</td><td>anode (chân dài, dương)</td><td>⇒ một đầu điện trở 220 Ω</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu còn lại</td><td>⇒ D13 của UNO</td></tr>
<tr><td>LED</td><td>cathode (chân âm)</td><td>⇒ GND của UNO</td></tr>
</tbody>
</table>
<p>Dán sketch 1 và bấm Start. <strong>Bạn sẽ thấy</strong> đèn L (và LED ngoài nếu có) sáng nửa giây rồi tắt nửa giây, lặp lại mãi. Thử đổi <code>delay(500)</code> thành <code>delay(100)</code> và thấy nháy nhanh hơn.</p>
<p><strong>(b) Sketch 2, thông tin lúc biên dịch.</strong> Mở Serial Monitor trong Wokwi. <strong>Bạn sẽ thấy</strong> các dòng: <code>--- build info ---</code>, <code>target chip: ATmega328P</code>, <code>F_CPU = 16000000</code>, một dòng ngày và giờ lúc build (khác nhau mỗi lần bạn chạy), rồi <code>sizeof(int)    = 2</code>, <code>sizeof(long)   = 4</code>, <code>sizeof(void *) = 2</code>, <code>sizeof(double) = 4</code>. Dòng cuối <code>200 * 200 = </code> thường in <code>-25536</code> (về lý thuyết tràn số có dấu là hành vi không xác định trong C, nhưng trên AVR hầu như ra giá trị này). So với phần A của demo 07 trên laptop bạn: <code>int</code> là 4 byte, con trỏ 8 byte. <em>Cùng một dòng C, hai máy, hai kết quả.</em></p>
<p><strong>(c) Sketch 3, đo RAM và “ăn” RAM.</strong> Chạy ba lần và ghi lại số in ra:</p>
<ol>
<li><strong>Lần 1</strong>: chạy nguyên bản. Ghi số <code>free RAM</code> (gọi là N1). Số này nhỏ hơn 2048, vì stack, thư viện Serial và nhiều thứ khác đã chiếm chỗ.</li>
<li><strong>Lần 2</strong>: bỏ dấu <code>//</code> ở dòng khai báo <code>big[500]</code> và dòng <code>big[0] = 1;</code>. <strong>Bạn sẽ thấy</strong> số <code>free RAM</code> nhỏ đi đúng khoảng 500 so với N1, vì mảng toàn cục nằm trong RAM tĩnh (.bss).</li>
<li><strong>Lần 3</strong>: trở lại bản gốc, rồi trong <code>setup()</code> bỏ dấu <code>//</code> ở dòng <code>Serial.println("0123456789…")</code> và <em>xoá</em> dòng <code>F(…)</code> ngay dưới. <strong>Bạn sẽ thấy</strong> số RAM nhỏ đi so với N1 đúng bằng độ dài chuỗi cộng một byte kết thúc (41 byte): chuỗi viết thẳng bị chép vào RAM, còn <code>F()</code> thì không. Đây là điều demo 03 đã mô phỏng bằng bảng.</li>
</ol>
<p>Nếu số bạn thấy lệch vài byte so với tính toán, hãy ghi lại: nó phụ thuộc phiên bản trình biên dịch và thư viện của Wokwi; điều chắc chắn là chiều thay đổi và độ lớn xấp xỉ.</p>
<p><strong>(d) Tinkercad Circuits (nếu bám lab trường).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> chạy sketch kiểu IOT102; sketch 1 và 2 nên chạy được. Nếu thông báo lỗi khác với Wokwi, ưu tiên Wokwi cho bài này.</p>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi chạy thẳng tệp firmware đã biên dịch trên một bộ mô phỏng AVR; nó <em>không</em> mô phỏng bootloader, đường DTR tự reset, hay ISP. Bạn sẽ không thấy lỗi “not in sync”, và các kích thước build có thể lệch chút so với IDE trên máy bạn. Những chuyện đó chỉ thấy trên board thật.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>) và Node 22+ cho demo 06. Đứng ở thư mục gốc dự án, biên dịch và chạy demo 01:</p>
<pre><code class="language-bash"># Mac/Linux, đứng ở thư mục gốc dự án
cc -std=c11 -Wall -O2 -o chay/emb-5-4-build-nap/01-intel-hex chay/emb-5-4-build-nap/01-intel-hex.c
./chay/emb-5-4-build-nap/01-intel-hex

# Windows (gcc của MinGW)
gcc -std=c11 -Wall -O2 -o chay/emb-5-4-build-nap/01-intel-hex.exe chay/emb-5-4-build-nap/01-intel-hex.c
chay&#92;emb-5-4-build-nap&#92;01-intel-hex.exe

# Demo liên kết thật (cần Node 22+ và cc, nm)
node chay/emb-5-4-build-nap/06-lien-ket-that.mjs</code></pre>
<p>Làm tương tự cho <code>02-elf-header</code>, <code>03-do-kich-thuoc</code>, <code>04-linker-do-choi</code>, <code>05-flash-bootloader</code>, <code>07-cung-ma-khac-may</code> (đổi tên tệp). Demo 06 tạo một thư mục tạm, biên dịch hai tệp, rồi xoá thư mục khi xong. Không có số ngẫu nhiên nên output của bạn khớp từng chữ với các khối ở trên, <em>trừ</em> hai chỗ phụ thuộc máy: demo 02 phần B (tên loại máy của bạn) và demo 06 (cách trình liên kết của máy bạn viết thông báo lỗi), cùng dòng <code>sizeof</code> ở demo 07 phần A (Windows dùng <code>long</code> 4 byte).</p>
<p><strong>Bước thêm, nếu bạn đã cài Arduino IDE:</strong> mở File, Preferences (Tuỳ chọn) và bật “Show verbose output during compilation” (hiện chi tiết khi biên dịch). Biên dịch một sketch bất kỳ và kéo xuống vùng thông báo: bạn sẽ thấy từng lệnh <code>avr-gcc</code> với các cờ <code>-mmcu</code>, <code>-DF_CPU</code>, <code>-Os</code> của mục 2, rồi lệnh liên kết, <code>avr-objcopy</code> đổi sang .hex, và hai dòng kích thước ở cuối. Khi Upload sẽ thấy cả lệnh <code>avrdude</code>. Đó là toàn bộ chuỗi của bài, bằng chữ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Build lặp lại được.</strong> Cố định <em>phiên bản trình biên dịch</em>, thư viện và cờ trong tệp cấu hình (như <code>platformio.ini</code>, bài 6.5) hoặc trong một container Docker, để người nào build, ở máy nào, cũng ra cùng một firmware. “Máy tôi chạy được” không chấp nhận được với firmware phát hành.</li>
<li><strong>Cổng kiểm kích thước trong CI.</strong> Hệ thống tự build mỗi lần có thay đổi (CI, tích hợp liên tục) và <em>làm hỏng lượt build</em> nếu Flash hoặc RAM tĩnh vượt ngân sách đã đặt cho dự án. Nhờ vậy không ai vô tình thêm một thư viện nặng mà không ai hay.</li>
<li><strong>Giữ tệp .elf của mọi bản phát hành.</strong> Thiết bị ngoài hiện trường chạy tệp .hex/.bin, nhưng khi nó lỗi, bạn cần .elf đúng bản đó để đổi địa chỉ lỗi thành tên hàm và dòng mã. Mất .elf là mất khả năng gỡ lỗi.</li>
<li><strong>Đọc tệp .map.</strong> Trình liên kết sinh một tệp bản đồ cho biết từng hàm, từng biến nằm ở đâu và nặng bao nhiêu; khi cần giảm Flash người ta mở nó ra xem “ai nặng nhất”, như bảng của demo 04.</li>
<li><strong>Nạp hàng loạt trong sản xuất.</strong> Xưởng không dùng bootloader USB; họ dùng đồ gá (jig) nối SWD hoặc ISP để nạp tự động, có kiểm checksum, và <em>khoá đọc ra</em> (read-out protection) để người ngoài không chép được firmware. Hướng dẫn chi tiết là chương 14.</li>
<li><strong>Chuẩn MISRA C.</strong> MISRA C là bộ quy tắc viết C cho hệ thống an toàn (dùng nhiều trong ô tô). Một phần liên quan bài này: dùng kiểu có độ rộng cố định, tránh hành vi phụ thuộc trình biên dịch như tràn số có dấu; công cụ phân tích tĩnh kiểm tự động. Cờ <code>-Wall -Wextra</code> và coi cảnh báo là lỗi trong CI cũng là thói quen chung.</li>
<li><strong>Cập nhật phải có đường lui.</strong> Thiết bị ngoài hiện trường không có ai cầm cáp. Quy trình thật: nạp bản mới vào vùng dự phòng, kiểm checksum và chữ ký, chỉ chuyển sang bản mới khi hợp lệ và quay về bản cũ nếu bản mới không khởi động được (chương 14).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Từ lúc bấm Upload tới khi đèn nháy, chuyện gì xảy ra?”</strong> Trả lời: tiền xử lý rồi trình biên dịch chéo dịch từng tệp ra <code>.o</code>; trình liên kết ghép các <code>.o</code> và thư viện, đặt địa chỉ, ra <code>.elf</code>; <code>objcopy</code> lấy phần mã thành <code>.hex</code>; bootloader (hoặc bộ nạp ISP/SWD) xoá và ghi từng trang Flash, đọc lại kiểm tra; sau reset CPU lấy lệnh từ địa chỉ 0.</li>
<li><strong>“<code>.text</code>, <code>.data</code>, <code>.bss</code> khác nhau thế nào, và Flash, RAM dùng bao nhiêu?”</strong> Trả lời: .text là mã, .data là biến đã có giá trị đầu, .bss là biến toàn cục không giá trị đầu. Flash dùng = .text + .data (Flash giữ cả giá trị đầu), RAM tĩnh = .data + .bss; stack và heap chưa tính, nên phải đo thêm lúc chạy.</li>
<li><strong>“ELF, HEX, BIN khác gì nhau? Bootloader khác ISP/SWD chỗ nào?”</strong> Trả lời: ELF có ký hiệu và thông tin gỡ lỗi; HEX là văn bản có địa chỉ và checksum; BIN chỉ là các byte, phải tự biết địa chỉ nạp. Bootloader là chương trình nhỏ trong chip nhận firmware qua cổng nối tiếp, tiện nhưng tốn Flash và có thể hỏng; ISP/SWD ghi thẳng qua chân chuyên dụng, cứu được chip trắng và còn cho gỡ lỗi (SWD).</li>
</ol>
<p>Một câu thêm cho vòng sau: “Vì sao <code>const char msg[] = "hi";</code> tốn RAM trên Arduino UNO mà trên STM32 thì không?” Trả lời: AVR có kiến trúc Harvard với hai không gian địa chỉ, nên con trỏ thường chỉ tới RAM và chuỗi phải được chép sang RAM trừ khi dùng <code>PROGMEM</code>/<code>F()</code>; ARM Cortex-M nhìn Flash và RAM trong cùng một không gian địa chỉ nên đọc thẳng từ Flash được.</p>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Nhị phân, hex và mặt nạ bit</a> (dòng C bạn viết). Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 Chuyện gì xảy ra khi cấp điện</a> (vector reset, chép .data, xoá .bss, <code>main()</code> ẩn).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Sống trong 2 KB RAM</a> đi sâu stack, heap, <code>String</code> và <code>PROGMEM</code>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">6.5 Cấu trúc dự án với PlatformIO</a> làm build lặp lại được.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5 Gỡ lỗi bằng SWD</a> dùng chính tệp ELF và đường SWD của mục 8; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 Secure boot, mã hoá flash và OTA có chữ ký</a> trả lời câu hỏi “làm sao nạp an toàn”.</li>
<li>Khoá Academy <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> dạy bộ nhớ và bộ lệnh kỹ hơn; <a href="/courses/programming-fundamentals">PRF192 Nhập môn lập trình C</a> dạy nền C; <a href="/courses/reverse-engineering">Dịch ngược</a> dùng chính tệp ELF/HEX để đọc firmware người khác (chỉ nên dùng trên thiết bị của bạn).</li>
<li><a href="/courses/docker">Docker</a>: đóng gói toolchain vào container là cách công ty có build lặp lại được, giống container bạn đã chạy trên VPS.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>chay/emb-5-4-build-nap/01-intel-hex.c</code>. Trong <code>main</code>, đổi mảng <code>chu</code> thành <code>{'C', 'U', 'O', 'N', 'G'}</code>, biên dịch và chạy lại.</li>
<li>Mở <code>03-do-kich-thuoc.c</code>, thêm một phần tử vào mảng <code>a</code> ở phần A: <code>{"sensor.o", 310, 0, 64}</code> và đổi số tệp truyền vào <code>bao_cao</code> từ 3 thành 4; chạy lại.</li>
<li>Mở <code>04-linker-do-choi.c</code>, trong khai báo <code>main_o</code> đổi tên hàm được gọi <code>"led_on"</code> thành <code>"led_toggle"</code> (chỉ chỗ sau <code>"main", 24,</code>); biên dịch và chạy.</li>
<li>Trên Wokwi, chạy sketch 3 theo ba lần thử ở mục 🔌 (c) và ghi lại N1 và hai số kia.</li>
</ol><p><strong>Đạt khi:</strong> (1) bản ghi thứ hai của tệp .hex trong output là <code>:0500200043554F4E475F</code> và dòng dữ liệu cuối của phần E là <code>0020: 43 55 4F 4E 47</code>; (2) output có dòng <code>TONG               2306    131    266</code> và thông báo cuối nói <code>Global variables use 397 bytes (19%)</code>; (3) phần A của output chỉ còn hai dòng: <code>LOI: main.o: undefined reference to &#96;led_toggle'</code> rồi <code>collect2: error: ld returned 1 exit status …</code>; (4) trên Wokwi, số <code>free RAM</code> ở lần 2 nhỏ hơn N1 khoảng 500 và ở lần 3 nhỏ hơn N1 đúng khoảng 41.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cross-compiler (trình biên dịch chéo)</span><span class="v">Chạy trên máy này nhưng tạo mã cho máy khác, như <code>avr-gcc</code> tạo mã AVR trên laptop.</span></div>
<div class="kv"><span class="k">linker (trình liên kết)</span><span class="v">Ghép các tệp <code>.o</code> và thư viện, đặt địa chỉ, vá chỗ gọi hàm, ra tệp <code>.elf</code>.</span></div>
<div class="kv"><span class="k">section (ngăn của chương trình)</span><span class="v"><code>.text</code> mã, <code>.data</code> biến có giá trị đầu, <code>.bss</code> biến không giá trị đầu.</span></div>
<div class="kv"><span class="k">ELF / Intel HEX / BIN</span><span class="v">Ba định dạng tệp: đủ thông tin gỡ lỗi; văn bản có địa chỉ và checksum; byte thô không địa chỉ.</span></div>
<div class="kv"><span class="k">bootloader (trình nạp khởi động)</span><span class="v">Chương trình nhỏ trong chip chạy trước, nhận firmware qua cổng nối tiếp rồi ghi vào Flash.</span></div>
<div class="kv"><span class="k">ISP / SWD / JTAG</span><span class="v">Ba đường lập trình qua chân chuyên dụng: SPI cho AVR, hai dây cho ARM, bốn dây chuẩn cũ.</span></div>
<div class="kv"><span class="k">flash page (trang Flash)</span><span class="v">Đơn vị xoá và ghi của Flash: 128 byte trên ATmega328P; xoá thành 0xFF rồi mới ghi.</span></div>
<div class="kv"><span class="k">checksum (tổng kiểm tra)</span><span class="v">Con số tính từ dữ liệu để bên nhận phát hiện dòng bị hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nút Upload là chuỗi: tiền xử lý, biên dịch, hợp dịch, liên kết, đổi định dạng, nạp; trình biên dịch chéo chạy trên laptop nhưng tạo mã cho chip.</li>
<li>Cùng mã C, kích thước kiểu số đổi theo máy (<code>int</code> là 2 byte trên AVR); dùng <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code> khi độ rộng quan trọng.</li>
<li>Trình liên kết ghép các <code>.o</code>, đặt địa chỉ, vá chỗ gọi; lỗi <code>undefined reference</code> và <code>multiple definition</code> là lỗi ghép chứ không phải lỗi cú pháp.</li>
<li>Flash dùng = <code>.text + .data</code>, RAM tĩnh = <code>.data + .bss</code>; stack và heap không tính trước, nên phải đo RAM trống lúc chạy.</li>
<li>ELF mang ký hiệu cho gỡ lỗi, HEX là văn bản có địa chỉ và checksum, BIN là byte thô buộc bạn tự nhớ địa chỉ nạp.</li>
<li>Flash chỉ kéo bit xuống 0 nên phải xoá trang trước khi ghi; bootloader nhận qua cổng nối tiếp, còn ISP và SWD ghi thẳng cho chip trắng và gỡ lỗi.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Phần về bộ nhớ, tự lập trình (bootloader) và lập trình nối tiếp (ISP) là nguồn cho mục 6 đến 8; hãy tự tìm và đối chiếu.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Thông số board, bộ nhớ và cách nạp bằng USB, để đối chiếu các con số 32 KB, 2 KB và bootloader.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dựng dự án, mở Serial Monitor và chạy ba sketch của bài.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">avr8js — bộ mô phỏng AVR mã nguồn mở của Wokwi</span><span class="lc-sub">Xem một trình mô phỏng chip AVR được viết ra sao: đọc tệp .hex, chạy từng lệnh máy như bạn đã thấy ở demo 01.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — tài liệu chính thức cho ESP32</span><span class="lc-sub">Cách ESP32 build, bootloader hai tầng và nạp firmware; đọc trước chương 11.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — What happens at power-on: reset vector to loop()|||5.5 — Chuyện gì xảy ra khi cấp điện: từ vector reset tới loop()",
      slug: "emb-5-5-khoi-dong",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi theo chuỗi khởi động của vi điều khiển từ cấp điện, vector reset, bảng vector ngắt, chép .data và xoá .bss, main() ẩn của Arduino tới brown-out, bằng bảy demo chạy thật và các thí nghiệm Wokwi/Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · What happens at power-on</span>
<h2>Before the first line of setup(), the chip has already done a dozen things you never wrote: held reset, jumped to vector 0, copied .data, cleared .bss and called Arduino's hidden main()</h2>
<p class="lead">Lesson 5.4 put your code into Flash. This lesson tells what comes next: you plug in the USB cable, power reaches the Vcc pin, and tens of milliseconds later <code>loop()</code> runs (if you press the reset button instead, the UNO bootloader waits about one more second, see section 1). In between, the chip holds reset until the voltage is strong enough, jumps to address 0, looks up the vector table, runs a start-up routine that copies <code>.data</code> from Flash to RAM and writes 0 over <code>.bss</code>, then calls Arduino's <code>main()</code>, which switches on Timer0 and interrupts before your <code>setup()</code> is reached. You will run seven demos on your computer (vector table, start-up model, interrupt without ISR, hidden <code>main()</code>, <code>millis()</code>, brown-out, reset reason) and three experiments in Wokwi, with no hardware.</p>

<h3>0. Why it matters: "weird" bugs almost always live in the part you cannot see</h3>
<p><strong>Everyday analogy.</strong> Every morning the owner of a coffee shop does a chain of jobs before opening: switch on the breaker, wait for the power to settle, unlock the door, put small change into the till, wipe the tables, warm up the espresso machine; only then does the "Open" sign get flipped. Customers see only the last step, but if one step is forgotten (no change in the till, machine still cold) the whole morning goes wrong. A microcontroller is the same: <code>setup()</code> is the moment the sign is flipped. Everything before it is done for you by hardware, start-up code and the Arduino core.</p>
<p>The picture above shows a small shop early in the morning: a power switch, a cash drawer, tables, a coffee machine being prepared, and a door that is still closed. If the picture is missing, just remember the order: <em>power, checks, preparation, and only then open the door</em>. Inside the chip, "opening the door" is the moment <code>setup()</code> starts.</p>
<p>Knowing this chain lets you answer questions that beginners meet and nobody explains:</p>
<ul>
<li><strong>Why is a global variable with no assigned value 0, while a local variable shows a strange number?</strong> Because a piece of start-up code writes 0 over the whole <code>.bss</code> area (section 4). Local variables do not get that treatment.</li>
<li><strong>Why does the board restart by itself when a servo or motor runs?</strong> If you borrow a KIT from the library, add a servo (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">already covered in IOT102 6.3</a>) and power it from the USB port, the voltage can sag when the motor starts; the chip has a voltage-watching circuit called the <em>brown-out detector</em> and will reset itself (section 6).</li>
<li><strong>Why does my sketch keep printing "BOOT" although nobody pressed reset?</strong> An interrupt that is enabled without a handler sends the chip back to address 0 (section 3).</li>
<li><strong>Why can't <code>delay()</code> work inside the constructor of a global object?</strong> Because <code>main()</code> has not been reached yet, so <code>init()</code> has not started Timer0 (section 5).</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Already covered in IOT102 2.2</a>: the ATmega328P has Flash, SRAM, EEPROM and a bootloader at the end of Flash; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 2.1</a>: a sketch is made of <code>setup()</code> and <code>loop()</code>. Here we go deeper: who calls <code>setup()</code>, and what the chip does before that.</p>
<div class="callout ok"><p><strong>The Node.js developer's view.</strong> When you type <code>node app.js</code>, Node's own C++ <code>main()</code> runs first: it sets up the V8 engine, loads libraries, and only then runs your JavaScript file. Arduino is the same: there is a <code>main()</code> written by Arduino that runs the initialisation and then calls your <code>setup()</code> and <code>loop()</code> like two callbacks.</p></div>

<h3>1. The map of the whole trip: from rising Vcc to loop()</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Supply voltage Vcc rises</span><span class="lz-d">You plug in USB. The voltage climbs from 0 to 5 V over some time, not instantly.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Reset circuit holds the chip</span><span class="lz-d">The Power-on Reset circuit keeps the chip in reset until the voltage is high enough to run reliably.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Clock settles</span><span class="lz-d">The chip waits a little longer so the oscillator (crystal) runs evenly, then releases reset.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Reset released, read address 0</span><span class="lz-d">The CPU starts fetching instructions at the reset vector address. On a UNO with a bootloader, this is the start of the bootloader area.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Vector 0 jumps to start-up code</span><span class="lz-d">The first slot of the vector table holds a jump to the start-up code.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Start-up code</span><span class="lz-d">Sets the stack, copies <code>.data</code>, writes 0 over <code>.bss</code>, runs global constructors.</span></div>
<div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Arduino's main()</span><span class="lz-d">Calls <code>init()</code> (enable interrupts, Timer0) then <code>setup()</code> once.</span></div>
<div class="lz-step"><span class="lz-k">Step 8</span><span class="lz-t">loop() forever</span><span class="lz-d">An endless loop calls <code>loop()</code>; Timer0 runs quietly in the background for <code>millis()</code>.</span></div>
</div>
<p>The same trip, viewed as "who does what", from the top layer down:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your sketch</span><span class="lz-v"><code>setup()</code> and <code>loop()</code>. Only these two functions are yours.</span></div>
<div class="lz-layer"><span class="lz-k">Arduino core</span><span class="lz-v"><code>main()</code>, <code>init()</code>, <code>millis()</code>, <code>delay()</code>, <code>digitalWrite()</code>. Shipped in the "Arduino AVR Boards" package.</span></div>
<div class="lz-layer"><span class="lz-k">Start-up code (startup / crt)</span><span class="lz-v">From the avr-libc library, placed right after the vector table: sets the stack, copies <code>.data</code>, clears <code>.bss</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bootloader (if present)</span><span class="lz-v">A small program at the end of the UNO's Flash that runs first, waits for new firmware, then jumps into your program (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">lesson 5.4</a>). The UNO bootloader (Optiboot) behaves differently on the two paths: right after <em>power-on</em> it jumps into the sketch almost immediately; after a reset from the button or from opening the Serial Monitor (the computer pulls the DTR line, which resets the board) it waits about 1 second for new firmware before running the sketch. So after pressing reset you see the L LED blink first, and only then the line "BOOT": that is the bootloader, not your sketch.</span></div>
<div class="lz-layer"><span class="lz-k">Reset circuit inside the chip</span><span class="lz-v">Pure hardware: watches the voltage, counts time, holds and releases reset. Not one line of code.</span></div>
</div>
<p>This table recalls what lesson 5.1 said about the "reset circuit" and the "power-monitoring circuit"; now we open each layer.</p>

<h3>2. Reset: four sources, and the trace they leave in the MCUSR register</h3>
<p><strong>What reset is.</strong> Reset puts the chip back in its starting state: most I/O registers return to their initial values (the "Initial Value" row in the datasheet's register tables, lesson 5.2) and the program counter (PC, the cell that says where the next instruction is) returns to the reset address. Everyday analogy: pressing "restart" in a game takes you back to the title screen. Unlike an interrupt, reset <em>does not return</em> to what was running.</p>
<p>The ATmega328P datasheet lists four sources of reset:</p>
<table>
<thead><tr><th>Source</th><th>When it happens</th><th>Flag in MCUSR</th><th>Everyday example</th></tr></thead>
<tbody>
<tr><td>Power-on Reset</td><td>Supply voltage Vcc rises from 0 and has not yet passed the allowed threshold</td><td>PORF (bit 0)</td><td>Plugging the USB cable into the board</td></tr>
<tr><td>External Reset</td><td>The RESET pin is pulled low long enough</td><td>EXTRF (bit 1)</td><td>Pressing the reset button; a UNO also resets when you open the Serial Monitor (lesson 5.4)</td></tr>
<tr><td>Brown-out Reset</td><td>Vcc falls below the BODLEVEL setting (if the brown-out detector is enabled)</td><td>BORF (bit 2)</td><td>A motor starting and dragging the voltage down</td></tr>
<tr><td>Watchdog Reset</td><td>The watchdog counter runs out because the program did not "feed" it</td><td>WDRF (bit 3)</td><td>The program hangs in a loop and the chip rescues itself (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a>)</td></tr>
</tbody>
</table>
<p><strong>Inside the chip.</strong> The four flags above live in the <strong>MCUSR</strong> register (MCU Status Register) and are set according to the source of the reset. Their value is that firmware can read them to learn "why did I restart?", priceless information when a device runs in the field. The rule from the datasheet: a flag is cleared only when you write 0 to it (the EXTRF, BORF and WDRF flags are also cleared by a Power-on Reset). If you do not clear them, flags <em>accumulate</em> across several resets and you cannot tell which one is the latest. Demo 07 models exactly that rule. <em>Note on the demo output: the demo programs print Vietnamese labels, so in the blocks below read <code>cấp điện</code> = power-on, <code>chân RESET</code> = reset pin (button), <code>bấm nút reset</code> = press the reset button, <code>THẤP HƠN => reset</code> = below the threshold => reset.</em></p>
<div class="out">=== Không xoá cờ sau khi đọc (cờ cộng dồn, dễ đọc sai) ===
sự kiện: cap dien         | MCUSR đọc được = 0x01 | kết luận: cấp điện
sự kiện: bam nut reset    | MCUSR đọc được = 0x03 | kết luận: cấp điện + chân RESET  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: watchdog         | MCUSR đọc được = 0x0B | kết luận: cấp điện + chân RESET + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: brown-out        | MCUSR đọc được = 0x0F | kết luận: cấp điện + chân RESET + brown-out + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: bam nut reset    | MCUSR đọc được = 0x0F | kết luận: cấp điện + chân RESET + brown-out + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
…
=== Có xoá cờ sau khi đọc (mỗi lần đọc đúng một lý do) ===
sự kiện: cap dien         | MCUSR đọc được = 0x01 | kết luận: cấp điện
sự kiện: bam nut reset    | MCUSR đọc được = 0x02 | kết luận: chân RESET
sự kiện: watchdog         | MCUSR đọc được = 0x08 | kết luận: watchdog
sự kiện: brown-out        | MCUSR đọc được = 0x04 | kết luận: brown-out
sự kiện: bam nut reset    | MCUSR đọc được = 0x02 | kết luận: chân RESET</div>
<p>Look at the first block (flags not cleared): after a few events MCUSR is <code>0x0F</code>, all four flags are on, and you cannot know whether the last reset came from the button or from a voltage sag. The second block (cleared right after reading) gives exactly one reason each time. The function <code>ly_do_reset()</code> in <code>07-nguyen-nhan-reset.c</code> is plain C and can be pasted into a sketch: that is how firmware people test logic on a computer first.</p>
<div class="callout warn"><p><strong>Note for real boards.</strong> Many bootloaders (including the UNO's) read and clear MCUSR before handing control to your program, so inside <code>setup()</code> you may read 0 even though the chip has just been reset. Also, Wokwi runs the firmware directly, so the initial MCUSR value may differ from a real chip. That is why this part is checked with demo 07, and sketch D in section 9 is only an introduction.</p></div>
<p><strong>Power-on Reset in more detail.</strong> The voltage does not jump from 0 to 5 V at once. With a power supply and filter capacitors, Vcc rises over some time. If the chip started running while the voltage is still weak, its memory and logic would misbehave. So the chip has a Power-on Reset circuit that holds reset until Vcc passes a certain threshold, and then waits an extra start-up time so the oscillator runs evenly; this time is set by fuses and can reach tens of milliseconds. That is why the chip does not run "instantly" when power is applied.</p>
<p><strong>"What if…" example.</strong> If you power the chip from a supply that rises too slowly or is noisy and the Power-on Reset circuit does not catch it, the chip may start in a strange state. The usual fix in real designs is a separate power-monitoring IC (reset supervisor) or enabling the brown-out detector; we return to it in section 6.</p>

<h3>3. Reset vector and the interrupt vector table: fixed address slots at the start of Flash</h3>
<p><strong>Everyday analogy.</strong> At home you stick a list of emergency numbers next to the fridge: slot 1 is "fire", slot 2 is "stranger at the door", slot 3 is "power cut". When something happens, you do not think about whom to call; you look at the right slot and dial that number. The <strong>vector table</strong> is that list, located at the start of Flash: every event has a fixed slot, and every slot holds a jump instruction to its handler. "Vector" here simply means "an address slot used for jumping".</p>
<p>The first slot, the <strong>reset vector</strong>, is special: after every reset the CPU fetches its first instruction from this address. On the 32 KB ATmega328P each slot is 2 words (4 bytes) wide because it holds a <code>JMP</code> instruction (a long jump, 2 words long). Demo 01 prints the whole table from the datasheet's table and computes the byte addresses; you will see:</p>
<div class="out">=== Bảng vector ATmega328P (26 ô, mỗi ô 2 từ = 4 byte) ===
so | dia chi tu | dia chi byte | ten trong avr-libc    | nguon
 1 |     0x0000 |       0x0000 | (khong co)            | RESET (chân, mất điện/cấp điện, watchdog, brown-out)
 2 |     0x0002 |       0x0004 | INT0_vect             | INT0   - ngắt ngoài 0 (chân D2)
…
17 |     0x0020 |       0x0040 | TIMER0_OVF_vect       | TIMER0 OVF (Arduino dùng cho millis)
…
Tổng bảng vector: 26 ô x 4 byte = 104 byte = 0x68
Mã chương trình của bạn bắt đầu ngay sau bảng, ở byte 0x0068
…
Vector số 17 (TIMER0 OVF): ô thứ 17 tính từ 1 =&gt; ô 16 tính từ 0 =&gt; byte 16 x 4 = 0x0040
Trong avr-libc, TIMER0_OVF_vect là vector _VECTOR(16) (không đếm ô RESET) =&gt; hàm tên __vector_16</div>
<p>Three things worth noticing:</p>
<ol>
<li><strong>There are 26 slots, 4 bytes each, 104 bytes (0x68) in total.</strong> This is exactly the <code>vectors 0x0000 104</code> figure from demo 04 of lesson 5.4: your program code starts right after it, at 0x0068.</li>
<li><strong>The slot number is also the priority.</strong> The datasheet says a lower vector number has higher priority. If two interrupts happen at the same time, INT0 is served before TIMER0 OVF.</li>
<li><strong>The chip speaks "word addresses", the compiler speaks "byte addresses".</strong> The datasheet lists vectors by word address (2 bytes per word); tools such as <code>avr-objdump</code> print byte addresses, twice as large. Example, TIMER0 OVF: 0x0020 words = 0x0040 bytes.</li>
</ol>
<p>Inside, the start of the Flash of an Arduino sketch looks like this (a shortened disassembly listing):</p>
<pre><code class="language-text">// Start of the Flash of an Arduino sketch (shortened disassembly)
0x0000: jmp __ctors_end     // vector 1 RESET: jump to the start-up code
0x0004: jmp __bad_interrupt // vector 2 INT0: no ISR =&gt; the "bad interrupt" label
0x0008: jmp __bad_interrupt // vector 3 INT1: no ISR yet
...
0x0040: jmp __vector_16     // vector 17 TIMER0_OVF: Arduino DOES have this ISR (millis)
...
0x0068: nop  // (program code starts here)</code></pre>
<p>(this block does not run; it is what you get when you disassemble a .elf file with <code>avr-objdump -d</code>; logic same as demo 01 above). Two points: (1) the reset slot is always a <code>jmp</code> to the label that starts the start-up code (avr-libc historically calls it <code>__ctors_end</code>); (2) a slot without a handler is wired to <code>__bad_interrupt</code>, the "bad interrupt" function we look at right below.</p>
<div class="callout ok"><p><strong>Note for a UNO with a bootloader.</strong> If the <code>BOOTRST</code> fuse is programmed (as on the UNO, lesson 5.4), the chip fetches its first instruction after reset at the start of the bootloader area (0x7E00) instead of 0x0000. When the bootloader finishes, it jumps to 0x0000, so the sketch's own vector table is still the one at the start of Flash.</p></div>

<h4>External interrupts, timers and the UART all go through this table</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">Already covered in IOT102 8.2</a> you used <code>attachInterrupt()</code> to hook a function to pin D2 or D3, and in ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a> you used timer interrupts. Inside, <code>attachInterrupt(digitalPinToInterrupt(2), f, FALLING)</code> does only two things: it remembers the address of <code>f</code> in a variable, and it sets the enable bit of INT0. When you use <code>attachInterrupt()</code>, the INT0 vector slot is wired to a ready-made ISR in Arduino, and that function then calls your <code>f</code> through the remembered address. In plain C you write the handler yourself with the macro <code>ISR(INT0_vect)</code>, and the compiler fills the vector slot for you (section 9).</p>
<p><strong>C syntax you need: a function pointer.</strong> A variable can hold <em>the address of a function</em>, and you can call the function through that variable. The vector table works exactly like this, except that the "variable" lives in Flash and the "call" is a jump instruction of the CPU:</p>
<pre><code class="language-c">// Function pointer: a variable that holds the ADDRESS of a function. The vector table works the same way.
void isr_int0(void) { /* ... */ }
void (*h)(void) = isr_int0;     // h holds the address of isr_int0
h();                            // call through the address: same as isr_int0();</code></pre>
<p>(this block is only for understanding the syntax; demo 03 below uses exactly this syntax.)</p>
<p><strong>Seen from Node.js.</strong> The vector table is like an <code>EventEmitter</code> object: every event name maps to a handler. The important difference lies in what happens when an event arrives and there is <em>no handler</em>:</p>
<pre><code class="language-js">// Seen from Node.js: much like how EventEmitter handles events
const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('nut-bam', () =&gt; console.log('có người bấm'));   // register a handler = fill one vector slot
e.emit('nut-bam');                                    // the interrupt fires =&gt; the handler runs
e.emit('error', new Error('x'));                      // NO handler for "error" =&gt; Node throws, the process dies</code></pre>
<p>(this block runs with Node 22+; logic same as demo 03 below. In Node, emitting an <code>error</code> event that nobody listens to throws and kills the process.) On AVR the equivalent happens in another way: the chip <em>restarts the program</em>.</p>
<h4>The classic trap: enabling an interrupt and forgetting the ISR</h4>
<p>According to avr-libc (the C library of AVR), a vector slot without an ISR is wired to <code>__bad_interrupt</code>, and that function jumps to address 0. The result is that the program runs again from the beginning, as if it had just been reset, but really only the CPU went back to address 0: the peripherals (timers, interrupts…) are <em>not</em> reset by hardware. This is a "soft restart". Demo 03 models it with a vector table made of function pointers: scenario A has an ISR, scenario B forgets it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Press the button on D2</span><span class="lz-d">The pin goes low and the INT0 interrupt flag is set.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The CPU looks up slot 2</span><span class="lz-d">If the INT0 enable bit is on, the CPU jumps to the INT0 vector slot.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Empty slot</span><span class="lz-d">There is no <code>ISR(INT0_vect)</code>, so the slot is wired to <code>__bad_interrupt</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Jump to address 0</span><span class="lz-d">The program runs again from the reset vector, as if it had just started.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">setup() runs again</span><span class="lz-d">Serial prints the first line again; <code>loop()</code> starts from the beginning.</span></div>
</div>
<div class="out">=== Kịch bản A: có ISR cho INT0 ===
[BOOT #1] cấp điện: startup chạy, rồi setup()
t=1200 ms: bấm nút (chân D2 xuống mức thấp) =&gt; cờ INT0 được bật
   -&gt; chạy ISR INT0, xong rồi quay lại đúng chỗ đang chạy
…
Tổng số lần chạy startup: 1
…
=== Kịch bản B: bật INT0 nhưng QUÊN viết ISR ===
[BOOT #1] cấp điện: startup chạy, rồi setup()
t=1200 ms: bấm nút (chân D2 xuống mức thấp) =&gt; cờ INT0 được bật
   -&gt; ô vector INT0 trống: __bad_interrupt nhảy về 0x0000
[BOOT #2] khởi động mềm: startup chạy, rồi setup()
…
Tổng số lần chạy startup: 4</div>
<p>Scenario A: press the button three times, the program runs the ISR and carries on; start-up runs only once. Scenario B (forgotten ISR): every button press runs start-up again and calls <code>setup()</code> again; four times in total. Scenario C is the "heavy" version with a timer interrupt: because a timer interrupt repeats continuously and is <em>still enabled</em> after the soft restart, the chip never reaches <code>loop()</code>.</p>
<div class="out">=== Kịch bản C: bật ngắt tràn Timer1, QUÊN ISR (f_cpu = 16 MHz, không chia tần) ===
Chu kỳ tràn = 65536 x 1 / 16000000 Hz = 4.096 ms =&gt; tối đa 244.1 lần khởi động lại mỗi giây
[BOOT #1] cấp điện: startup chạy, rồi setup()
…
t=4.096 ms: Timer1 tràn, ô vector trống =&gt; nhảy về 0x0000 (TOIE1 vẫn đang bật vì ngoại vi không bị reset)
…
[BOOT #2] khởi động mềm: startup chạy, rồi setup()</div>
<p>The overflow period <code>65536 x 1 / 16 000 000 = 4.096 ms</code> is the result of a calculation in the demo that assumes Timer1 without a prescaler and ignores the time the start-up code takes; on a real chip the Arduino code also changes the Timer1 configuration in <code>init()</code>, so the exact number will differ, but the essence, "at most a few hundred times per second", stays.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Enabling an interrupt without an ISR makes the program restart itself.</strong> Symptom: the Serial Monitor prints the first line again and again, or the LED blinks with a strange rhythm, and <code>loop()</code> hardly runs. Cause: the empty vector slot points to address 0. How to avoid it: every interrupt you enable (an <code>xxIE</code> bit in an interrupt mask register) must have a matching <code>ISR(xxx_vect)</code>; if you are only experimenting, write an empty ISR. You can also use <code>ISR(BADISR_vect)</code> to catch every orphan interrupt while debugging (macro name per avr-libc).</p></div>
<p>The details of writing a good ISR (short, use <code>volatile</code>, disable interrupts briefly) are in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3</a>.</p>

<h3>4. Start-up code: copying .data, clearing .bss, setting the stack</h3>
<p>The reset vector jumps to the <strong>start-up code</strong>, a small piece of assembly that the avr-libc library attaches to every program before <code>main()</code>. It must do the things the C language <em>promises</em> you but the hardware does not do by itself. Lesson 5.4 taught that a program is split into sections: <code>.text</code> (code), <code>.data</code> (global variables with an initial value), <code>.bss</code> (global variables without one). Now we see who makes them real at run time.</p>
<h4>Why .data must be copied from Flash to RAM</h4>
<p>You write <code>int counter = 5;</code> outside any function. The number 5 must survive power-off, so it lives in <em>Flash</em> (which does not lose data). But the variable is modified at run time (<code>counter++</code>), and Flash cannot be written byte by byte at will, so the real variable must live in <em>RAM</em>. And RAM loses everything when the power goes off and, just after power-on, <strong>holds unpredictable junk</strong>. The solution: Flash keeps the "original", and the start-up code copies the original into RAM. Analogy: the original exam paper stays in the filing cabinet (Flash); for each exam session a photocopy is made for the student (RAM); after the session the photocopy is thrown away and the original stays intact.</p>
<h4>Why .bss must be cleared</h4>
<p>The C language guarantees that global (and <code>static</code>) variables without an initial value equal 0. RAM at power-on is junk, so the start-up code must write 0 over the entire <code>.bss</code> area. Thanks to that, <code>int table[100];</code> costs no Flash for 100 zeros, only one line saying "needs 200 bytes of RAM, write 0 at start-up" (lesson 5.4).</p>
<h4>The steps, told in C</h4>
<pre><code class="language-c">// What the start-up code does, told in C (it is really written in AVR assembly; the marker names come from avr-libc / the linker)
void reset_handler(void) {
  asm("clr r1");                               // r1 = the "zero register" that the C compiler assumes is always 0
  SREG = 0;                                    // status flags to 0, including bit I = 0: interrupts are OFF
  SP = RAMEND;                                 // the stack starts at the top of RAM (0x08FF) and grows downward
  for (src = __data_load_start, dst = __data_start; dst &lt; __data_end; )
    *dst++ = *src++;                           // copy .data from Flash to RAM
  for (dst = __bss_start; dst &lt; __bss_end; )
    *dst++ = 0;                                // write 0 over .bss
  call_global_constructors();                  // C++: run the constructors of global objects
  main();                                      // enter the program
  cli();                                       // if main() ever returns: interrupts off
  for (;;) { }                                 // ...then stand still forever
}</code></pre>
<p>(this block is only a way of telling the story: it is really written in AVR assembly, and the marker names <code>__data_start</code>, <code>__bss_end</code>… are created by the linker; only <code>main()</code> is code you can see on your machine.) Two small details: <code>SP</code> (stack pointer) is the register that shows the "top" of the stack, where local variables and return addresses live; on AVR the stack starts at the top of SRAM (<code>RAMEND</code> = 0x08FF on the ATmega328P, SRAM 0x0100–0x08FF) and grows downward. And setting bit <code>I</code> of <code>SREG</code> to 0 means interrupts are <em>off</em>; they are switched on again only when <code>init()</code> calls <code>sei()</code> (section 5).</p>
<p>All the copying and clearing above happens in the ATmega328P's SRAM. Its map, from high addresses down to low:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">0x08FF (RAMEND)</span><span class="lz-v">The top of RAM. The stack starts here and grows downward with every function call.</span></div>
<div class="lz-layer"><span class="lz-k">Free area</span><span class="lz-v">The gap between the stack (growing down) and the heap (growing up). When it runs out, the two collide (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Heap</span><span class="lz-v">The dynamic allocation area (<code>malloc</code>, <code>String</code>), growing upward.</span></div>
<div class="lz-layer"><span class="lz-k">.bss</span><span class="lz-v">Global variables without an initial value; the start-up code writes 0.</span></div>
<div class="lz-layer"><span class="lz-k">.data (from 0x0100)</span><span class="lz-v">Global variables with an initial value; the start-up code copies them from Flash.</span></div>
</div>
<h4>See it with a model</h4>
<p>Demo 02 builds "RAM" and "Flash" from two C arrays and runs exactly the two loops above. <strong>Assumptions:</strong> the variable layout is invented (<code>.data</code> is 4 bytes holding <code>counter</code>, <code>led_pin</code>, <code>brightness</code>; <code>.bss</code> is 13 bytes holding <code>samples[4]</code>, <code>flag</code>, <code>ticks</code>), and the "junk" is produced by a fixed formula so every run gives the same sequence (a real chip gives different junk each time). Below is the correct start-up:</p>
<div class="out">Bố trí giả định: .data = 4 byte, .bss = 13 byte, RAM tổng = 2048 byte (RAMEND = 0x08FF)
…
=== Khởi động đúng ===
1) Vừa cấp điện (RAM chứa rác):
  0x0100: DC 04 65 AA | 1F AD 1D 5A DA E5 AC 1B 1E 5F 13 70   (4 byte .data trước dấu |, phần sau là .bss)
2) Sau __do_copy_data (chép 4 byte từ Flash):
  0x0100: 05 00 0D 80 | 1F AD 1D 5A DA E5 AC 1B 1E 5F 13 70   (4 byte .data trước dấu |, phần sau là .bss)
3) Sau __do_clear_bss (ghi 0 lên 13 byte):
  0x0100: 05 00 0D 80 | 00 00 00 00 00 00 00 00 00 00 00 00   (4 byte .data trước dấu |, phần sau là .bss)
4) Gọi main():
  main() đọc: counter=5  led_pin=13  brightness=128  samples[0]=0  flag=0  ticks=0</div>
<p>Read step 1: RAM starts with <code>DC 04 65 AA 1F AD…</code>, all junk. After <code>copy_data</code> the first four bytes become <code>05 00 0D 80</code>: the number 5 written in two bytes (AVR stores the low byte first, so 5 is <code>05 00</code>), 13 is <code>0D</code>, 128 is <code>80</code>. After <code>clear_bss</code> the other thirteen bytes are 0. Only then can <code>main()</code> read nice values.</p>
<p><strong>"What if…": one of the two steps is forgotten.</strong> This is the price of having no start-up code (for example when you write a system from scratch and forget to call it):</p>
<div class="out">=== Nếu quên copy_data ===
…
2) BỎ bước copy_data
3) Sau __do_clear_bss (ghi 0 lên 13 byte):
  0x0100: DC 04 65 AA | 00 00 00 00 00 00 00 00 00 00 00 00   (4 byte .data trước dấu |, phần sau là .bss)
4) Gọi main():
  main() đọc: counter=1244  led_pin=101  brightness=170  samples[0]=0  flag=0  ticks=0
…
=== Nếu quên clear_bss ===
…
3) BỎ bước clear_bss
4) Gọi main():
  main() đọc: counter=5  led_pin=13  brightness=128  samples[0]=44319  flag=30  ticks=2037388127</div>
<p>Forget <code>copy_data</code>: <code>counter</code> becomes 1244 and <code>led_pin</code> becomes 101, so the LED blinks on a strange pin. Forget <code>clear_bss</code>: the "unassigned" variable <code>ticks</code> becomes more than two billion and <code>flag</code> becomes 30. The scary part is that these bugs report nothing; they just give wrong results.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Global variables are 0 by themselves" is thanks to the start-up code, not magic; local variables are NOT like that.</strong> <code>int x;</code> outside a function is 0; <code>int x;</code> inside a function lives on the stack and holds leftovers from earlier use. Reading it before assigning is a classic bug, and Wokwi or other simulators may initialise RAM to 0, hiding the bug until you run on a real board. Rule: always give local variables an initial value, and turn on <code>-Wall</code> so the compiler warns "may be used uninitialised".</p></div>
<div class="callout ok"><p><strong>A fourth section: <code>.noinit</code>.</strong> avr-libc lets you place a variable in the <code>.noinit</code> section with <code>__attribute__((section(".noinit")))</code>; the start-up code skips this section, so the value usually survives a "warm" reset (watchdog, reset button) but is lost when power is removed. People use it to store the reset reason or a boot counter. Do not trust it like EEPROM: after a power loss its content is junk.</p></div>
<h4>Global constructors (C++)</h4>
<p>Arduino is written in C++. A global object such as <code>Serial</code> must be "built" before use, so the last step of the start-up code is to call the <strong>constructors</strong> of every global object, still <em>before</em> <code>main()</code>. You will see this in sketch A (section 9) and in the first line of demo 04 in the next section.</p>

<h3>5. Arduino's hidden main(): who calls setup() and loop()?</h3>
<p>The start-up code ends with a call to <code>main()</code>. You have never written this function in a sketch, because Arduino already wrote it inside its core, in the file <code>main.cpp</code>. Here it is in full (shortened):</p>
<pre><code class="language-cpp">// cores/arduino/main.cpp of Arduino AVR (shortened)
int main(void) {
  init();                      // wiring.c: enable interrupts, set up Timer0/1/2 and the ADC
  initVariant();               // a hook for each board to tune further
  setup();                     // YOUR function, runs once
  for (;;) {
    loop();                    // YOUR function, runs forever
    if (serialEventRun) serialEventRun();   // optional serialEvent() hook
  }
  return 0;
}</code></pre>
<p>(this block is Arduino's own code, you do not need to copy it; see 🔌 to write a <code>main()</code> yourself; logic same as demo 04 below.) What matters: <code>setup()</code> and <code>loop()</code> are just two ordinary functions, called by an endless <code>for (;;)</code> loop. Nothing "loops by itself" by magic. Demo 04 rewrites exactly this frame in plain C and runs it on your computer, adding a function that runs before <code>main()</code> to model a global constructor:</p>
<div class="out"> 1. [trước main] hàm tạo của đối tượng toàn cục chạy (Serial, và đối tượng của bạn)
 2. [lõi] main() bắt đầu (startup đã chép .data, xoá .bss xong)
 3. [lõi] init(): sei() bật ngắt, cấu hình Timer0/1/2 và ADC
 4. [lõi] initVariant(): chỗ để board đặc biệt tinh chỉnh (UNO để trống)
 5. [sketch] setup() chạy đúng một lần
 6. [sketch] loop() vòng 1
 7. [sketch] loop() vòng 2
 8. [sketch] loop() vòng 3
 9. (trên chip: không bao giờ tới đây; trên máy tính ta dừng sau 3 vòng)</div>
<p>Read the order: the global constructor runs <em>before</em> <code>main()</code> (line 1); <code>init()</code> runs before <code>setup()</code> (line 3 versus line 5). On the computer we stop after three rounds with a <code>break</code>; on the chip there is no such statement, so line "9" never appears.</p>
<h4>init(): what happens quietly before setup()</h4>
<p>The function <code>init()</code> lives in the file <code>wiring.c</code> of the Arduino core. It configures peripherals for the "easy" functions you called in IOT102, and enables global interrupts:</p>
<pre><code class="language-cpp">// init() in wiring.c (shortened, rewritten with |= for readability)
void init() {
  sei();                                         // ENABLE global interrupts: bit I of SREG = 1
  TCCR0A |= (1 &lt;&lt; WGM01) | (1 &lt;&lt; WGM00);         // Timer0: Fast PWM mode
  TCCR0B |= (1 &lt;&lt; CS01) | (1 &lt;&lt; CS00);           // Timer0: prescaler 64
  TIMSK0 |= (1 &lt;&lt; TOIE0);                        // enable the Timer0 overflow interrupt =&gt; feeds millis()
  // ... Timer1 and Timer2 are set up for PWM (prescaler 64)
  ADCSRA |= (1 &lt;&lt; ADPS2) | (1 &lt;&lt; ADPS1) | (1 &lt;&lt; ADPS0);   // ADC: prescaler 128
  ADCSRA |= (1 &lt;&lt; ADEN);                         // switch the ADC on
  UCSR0B = 0;                                    // the bootloader wires pins 0 and 1 to the UART; disconnect them so they work as normal pins
}</code></pre>
<p>(this block runs on the chip; rewritten from Arduino's code, logic same as demo 05 below.) Four things to remember:</p>
<ul>
<li><strong><code>sei()</code> enables global interrupts.</strong> After reset, bit I of SREG is 0 (section 4). When <code>setup()</code> starts, interrupts are <em>already on</em>. You will measure this yourself in sketch A.</li>
<li><strong>Timer0 with prescaler 64 and the overflow interrupt.</strong> This is the heartbeat of <code>millis()</code> and <code>delay()</code>. Demo 05 below computes its frequency.</li>
<li><strong>Timer1 and Timer2 are set up for PWM</strong>, so <code>analogWrite()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>) works at once without you initialising anything.</li>
<li><strong>The ADC is on, the UART is off.</strong> <code>analogRead()</code> uses the ADC that is already on; <code>UCSR0B = 0</code> disconnects pins 0 and 1 from the UART so they behave as normal digital pins (calling <code>Serial.begin()</code> reconnects them).</li>
</ul>
<h4>Timer0 and millis(): an ISR every 1.024 ms</h4>
<p><strong>Inside the chip.</strong> Timer0 is an 8-bit counter: it counts 0, 1, 2… 255 and then overflows back to 0. The 16 MHz clock passes through a divide-by-64 prescaler, so the counter advances 250 000 times per second and overflows after 256 ticks. Each overflow raises an interrupt flag, and the CPU jumps to the TIMER0_OVF vector (slot 17 in demo 01, byte 0x0040) to run an Arduino ISR that adds to the variable <code>timer0_millis</code>. But one overflow lasts 1.024 ms, not exactly 1 ms, so Arduino accumulates the fractional part. Demo 05 repeats exactly that algorithm on your computer, assuming F_CPU is 16 MHz:</p>
<div class="out">=== Timer0 trên UNO (16 MHz, chia 64, 8 bit) ===
Tần số đếm = 16 MHz / 64 = 250000 Hz =&gt; mỗi nhịp 4.0 us
Một lần tràn = 256 nhịp = 1024 us = 1.024 ms
Số lần ISR chạy mỗi giây = 976.5625 lần (ISR này chạy MỖI LẦN, lặng lẽ, từ lúc init() chạy)
MILLIS_INC = 1, FRACT_INC = 3, FRACT_MAX = 125
…
=== millis() so với thời gian thật ===
so lan tran | thoi gian that (ms) | millis()
          1 |               1.024 |        1
         10 |              10.240 |       10
        100 |             102.400 |      102
        977 |            1000.448 |     1000
       9766 |           10000.384 |    10000
      97657 |          100000.768 |   100000
…
Mỗi lần tràn cộng 1 ms, cộng dồn phần lẻ; cứ khoảng 41.67 lần tràn lại bù thêm 1 ms
Trung bình mỗi lần tràn: 1 + 3/125 = 1.024 ms
…
=== Khi nào millis() và micros() tràn số? (kiểu unsigned long 32 bit trên AVR) ===
millis(): 2^32 ms = 4294967296 ms = 49.71 ngày
micros(): 2^32 us = 4295 s = 71.58 phút
Phép trừ vẫn đúng qua chỗ tràn: truoc=4294967290, sau=14, sau - truoc = 20</div>
<p>Reading the result: every second the chip must run this ISR about 976.56 times, quietly, from the moment <code>init()</code> runs. About every 41.67 overflows, <code>millis()</code> gets an extra 1 ms to compensate, so after 100 000 ms of real time <code>millis()</code> reports exactly 100 000. Practical consequences:</p>
<ul>
<li><code>delay()</code> and <code>millis()</code> are correct only while interrupts are on. If you call <code>noInterrupts()</code> for too long, Timer0 overflows without the ISR running and <code>millis()</code> drifts slow (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3</a>).</li>
<li>Each run of this ISR costs a little CPU time, so Arduino is not "free": part of the CPU time always goes to <code>millis()</code>.</li>
<li>The 32-bit <code>unsigned long</code> from <code>millis()</code> wraps around after about 49.71 days. The subtraction <code>millis() - previousMark</code> still works across the wrap (the last line of the demo), so the <code>millis()</code> pattern you learned in ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a> is safe as long as you always <em>subtract</em> rather than <em>compare directly</em> two time marks.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Calling delay() or millis() in the constructor of a global object.</strong> Global constructors run <em>before</em> <code>main()</code>, which means before <code>init()</code>: Timer0 is not running, interrupts are still off, so <code>delay()</code> waits for a time that never passes and the program hangs. Symptom: the board is dead from the very start and <code>setup()</code> never runs. How to avoid it: in a constructor only assign simple values; put anything that needs time (sensor initialisation, <code>delay()</code>) in a <code>begin()</code> function and call it from <code>setup()</code>. That is why most Arduino libraries have a <code>begin()</code>, like <code>Serial.begin()</code> or <code>lcd.begin()</code>.</p></div>
<div class="callout ok"><p><strong>The same idea on other chips.</strong> ESP32 has no <code>main()</code> like this: Arduino-ESP32 creates a FreeRTOS <em>task</em> called <code>loopTask</code>, and that task calls <code>setup()</code> and then repeats <code>loop()</code> (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a>). On STM32 you write <code>main()</code> yourself and the vendor's start-up code copies <code>.data</code>, clears <code>.bss</code> and then calls it. The comparison table is in section 7.</p></div>

<h3>6. Brown-out: when the voltage sags but does not go off completely</h3>
<p><strong>Everyday analogy.</strong> Your house has an air conditioner. Whenever the compressor starts, the lights in the room dim for a moment: the voltage in the house sags temporarily because the air conditioner draws a large current. For a bulb it is only a flicker; for a microcontroller a sag can make the CPU misread instructions or corrupt data, without you ever knowing. <strong>Brown-out</strong> (literally "the power gets dim") is the condition where the voltage drops below the guaranteed level but has not reached 0.</p>
<p><strong>How the chip protects itself.</strong> The chip has a <strong>brown-out detector (BOD)</strong>: a comparator that constantly measures Vcc against an internal reference voltage. If Vcc falls below the chosen level, it holds the chip in reset (and sets the BORF flag); when the voltage recovers above that level (plus a small hysteresis so it does not toggle constantly), the chip leaves reset and starts like at power-on. The level is chosen by three <strong>BODLEVEL</strong> fuse bits of the ATmega328P:</p>
<table>
<thead><tr><th>BODLEVEL (2:0)</th><th>Behaviour</th><th>Use when</th></tr></thead>
<tbody>
<tr><td>111</td><td>BOD off</td><td>A very stable supply, or when you need the lowest current while sleeping</td></tr>
<tr><td>110</td><td>Reset when Vcc falls below about 1.8 V</td><td>Low-speed battery operation, low supply</td></tr>
<tr><td>101</td><td>Reset when Vcc falls below about 2.7 V</td><td>3.3 V supply, medium speed</td></tr>
<tr><td>100</td><td>Reset when Vcc falls below about 4.3 V</td><td>5 V supply, running fast like a UNO</td></tr>
</tbody>
</table>
<p>(The levels 1.8 V, 2.7 V and 4.3 V are from the ATmega328P datasheet; in reality they have tolerance over temperature and from chip to chip. According to the fuse settings in the <code>boards.txt</code> file of the Arduino AVR core, the UNO is usually set to BODLEVEL = 101, i.e. about 2.7 V; you can open that file to check.)</p>
<p><strong>Why does row 100 say "running fast like a UNO" when the UNO uses 101?</strong> This looks contradictory. The "maximum frequency versus voltage" chart in the ATmega328P datasheet is a straight line through two points: 10 MHz at 2.7 V and 20 MHz at 4.5 V. Interpolating linearly, 16 MHz needs about 2.7 + (16 − 10)/(20 − 10) × (4.5 − 2.7) ≈ 3.8 V or more. The UNO's 2.7 V BOD level is below that, so when Vcc sags to around 3 V the chip is not reset yet and runs at 16 MHz at a voltage that is no longer guaranteed: a 2.7 V BOD does <em>not</em> protect you at 16 MHz. Only the 4.3 V level (row 100) is safe at this speed. That is also why demo 06 uses a "safe" line of 4.5 V, the level where the datasheet guarantees 20 MHz: stricter than the 3.8 V minimum, to be on the safe side.</p>
<p><strong>Why a BOD is needed.</strong> There are two risks at low voltage: the CPU runs wrongly (digital logic needs a minimum voltage to run correctly at a given speed; the datasheet has a chart of maximum frequency versus voltage: the lower the voltage, the lower the maximum allowed frequency) and EEPROM gets corrupted (the datasheet states this risk explicitly). ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Already covered in IOT102 9.1</a> you wrote to EEPROM (<code>EEPROM.put()</code>, <code>EEPROM.update()</code>) to save settings that survive power loss; if the power collapses exactly while writing and there is no BOD, the cell may be corrupted and you later read a strange value. The datasheet's recommended approach is to keep the chip in reset while the supply is insufficient, and enabling the BOD is one way to do that.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Vcc sags</span><span class="lz-d">A motor starting or a weak battery pulls Vcc down.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Comparator inside the chip</span><span class="lz-d">Constantly compares Vcc against the internal reference and the BODLEVEL setting.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hold reset</span><span class="lz-d">Vcc below the level: the CPU stops, the BORF flag is set. The program does not run on weak power.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Voltage recovers</span><span class="lz-d">Vcc rises above the level plus a small hysteresis.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Release reset</span><span class="lz-d">The chip restarts from the reset vector, as at power-on.</span></div>
</div>
<h4>Why a motor drags the voltage down: one calculation</h4>
<p>A supply is not an "ideal source": the USB cable, the USB port and the wires all have a small resistance. Current through them causes a drop: Vcc = Vs − I × Rs (Ohm's law, ↪ lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>). Demo 06 computes with <strong>assumptions</strong>: a 5.0 V source, a total internal resistance of 1.0 Ω for the cable and port, and loads of different resistance (the smaller the load, the larger the current, like a motor at start-up):</p>
<div class="out">=== A. Vì sao động cơ khởi động làm tụt Vcc: V = Vs - I x Rs (giả định Vs = 5,0 V, Rs = 1,0 ohm gồm cáp + cổng USB) ===
tai (ohm) | dong I (A) | Vcc tren board (V) | so voi BOD 4,3 V
    100.0 |      0.050 |              4.950 | con tren nguong
     20.0 |      0.238 |              4.762 | con tren nguong
     10.0 |      0.455 |              4.545 | con tren nguong
      5.0 |      0.833 |              4.167 | THAP HON =&gt; reset
      3.3 |      1.163 |              3.837 | THAP HON =&gt; reset</div>
<p>With a 5 Ω load (current 0.833 A), Vcc on the board sags to 4.167 V, below the 4.3 V BOD threshold. But if the BOD is set to 2.7 V the chip keeps running; at 16 MHz with such a low voltage it may run wrongly without saying so (next section). These numbers only illustrate the principle; the internal resistance and current of your own supply depend on the cable and the adapter, and you can measure them with a multimeter (↪ lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>).</p>
<p><strong>How a filter capacitor helps.</strong> A capacitor (↪ lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>) is like a small water tank next to the tap: when the main tap cannot keep up with demand, the tank tops it up. The formula for holding the voltage for a short time: t = C × ΔV / I. With the assumption that the board draws 0.05 A and may sag 0.5 V:</p>
<div class="out">=== B. Tụ lọc nguồn giữ áp được bao lâu: t = C x dV / I (giả định board hút 0,05 A, cho phép tụt dV = 0,5 V) ===
C =  100 uF  =&gt;  t = 1.00 ms
C =  470 uF  =&gt;  t = 4.70 ms
C = 1000 uF  =&gt;  t = 10.00 ms</div>
<p>A larger capacitor holds longer. That is why motor circuits often have a capacitor of a few hundred µF placed right at the microcontroller's supply pins.</p>
<h4>Three BOD settings on the same voltage curve</h4>
<p>Part C of demo 06 runs the same "voltage history" through three configurations. The assumed curve: power-on (0 to 5 V in 100 ms), a motor start that drags the voltage down to 3.6 V for 30 ms (at 310–340 ms), then a weakening battery (from 5 V at 600 ms to 2 V at 1000 ms). The model uses an assumed Power-on Reset threshold of 1.4 V, a hysteresis of 50 mV, and 4.5 V as the "still safe to run at 16 MHz" line, a deliberately conservative choice (the real minimum for 16 MHz is about 3.8 V, see above); these numbers are assumptions for the example, not measured datasheet values.</p>
<div class="out">=== C. Cùng một đường cong Vcc, ba cách đặt BOD ===
…
--- BOD TẮT (BODLEVEL = 111) ---
t=  28 ms  Vcc=1400 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
Số lần bị giữ reset sau khi đã chạy: 0 | CPU chạy tổng 973 ms, trong đó 439 ms khi Vcc &lt; 4500 mV
…
--- BOD 2,7 V (BODLEVEL = 101) ---
t=  55 ms  Vcc=2750 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 911 ms  Vcc=2668 mV  =&gt; GIỮ RESET (CPU dừng)
Số lần bị giữ reset sau khi đã chạy: 1 | CPU chạy tổng 856 ms, trong đó 322 ms khi Vcc &lt; 4500 mV
…
--- BOD 4,3 V (BODLEVEL = 100) ---
t=  87 ms  Vcc=4350 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 306 ms  Vcc=4160 mV  =&gt; GIỮ RESET (CPU dừng)
t= 346 ms  Vcc=4440 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 697 ms  Vcc=4273 mV  =&gt; GIỮ RESET (CPU dừng)
Số lần bị giữ reset sau khi đã chạy: 2 | CPU chạy tổng 570 ms, trong đó 36 ms khi Vcc &lt; 4500 mV</div>
<p>The result is worth thinking about: with the BOD off, the CPU runs throughout, including 439 ms below the safe line, so it may run wrongly and nobody knows. A 2.7 V BOD catches the weak battery but ignores the motor sag (3.6 V is still above 2.7 V). A 4.3 V BOD catches both, but resets twice: the price of being "careful". Which level to choose is a design question: how high is the supply, how fast does the chip run, and is losing data acceptable.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Believing a self-resetting board is a code bug.</strong> When a board restarts every time a motor or servo runs, many people comb through the code for hours when the cause is the supply. How to recognise it: the failure happens exactly when a large load switches on; remove the load and it disappears; print the reset reason (BORF set) over Serial. How to fix it: give the motor its own supply (common ground with the board), add filter capacitors, use a supply with enough current, keep power wires short and thick; never connect a motor straight to a microcontroller pin (use a transistor/MOSFET, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, or a driver, or an isolated relay module, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a>). Motors, relays and coils are inductive loads: add a <strong>protection (flyback) diode, for example a 1N4007, connected in reverse across the coil/motor</strong> (cathode toward the positive supply). Reason: an inductor resists any change of current, so when it is switched off suddenly it produces a large reverse voltage spike; without a path to dissipate it, the spike can destroy the MOSFET or the microcontroller pin, and it is also a noise source that can cause extra resets (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>).</p></div>
<div class="callout danger"><p><strong>Electrical safety.</strong> Every exercise in this lesson runs on a computer or in a simulator. If you have a kit: never measure or connect 220 V mains until someone qualified supervises you; use a sealed adapter or an isolated relay module. A LiPo battery needs protection against over-discharge and over-current: a microcontroller's brown-out detector protects the <em>program</em>, not the <em>battery</em>. Also avoid static electricity when touching bare chips and modules.</p></div>
<p>The extra Falstad practice is in section 🔌; the rules for making a device reliable in the field (power, watchdog, logging) are gathered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4</a>, and the BOD's current draw while sleeping in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>.</p>

<h3>7. The same question on three chip families: AVR, ARM Cortex-M, ESP32</h3>
<table>
<thead><tr><th>Question</th><th>AVR (ATmega328P, UNO)</th><th>ARM Cortex-M (STM32)</th><th>ESP32</th></tr></thead>
<tbody>
<tr><td>After reset, what does the CPU fetch first?</td><td>The instruction at the reset vector address (0x0000, or the bootloader); it is a <code>JMP</code> instruction</td><td>It reads two numbers from the vector table: the first is the initial value of the stack pointer, the second is the address of the Reset_Handler function</td><td>Fixed code in the chip's ROM runs first, then loads a second-stage bootloader from Flash, and only then the application</td></tr>
<tr><td>Who copies .data and clears .bss?</td><td>The avr-libc start-up code</td><td>The vendor's start-up code (<code>Reset_Handler</code> in the startup file), which then calls <code>main()</code></td><td>The ESP-IDF start-up code</td></tr>
<tr><td>Where is main()?</td><td>Hidden in the Arduino core, calling <code>init()</code>, <code>setup()</code>, <code>loop()</code></td><td>You write it (or a tool like CubeMX generates it)</td><td>Arduino-ESP32 creates a <code>loopTask</code> that calls <code>setup()</code> and <code>loop()</code></td></tr>
<tr><td>Brown-out</td><td>BOD, three BODLEVEL fuse bits</td><td>Has BOR/PVD, level chosen in the chip configuration</td><td>Has a brown-out detector, usually enabled by default; you often see "Brownout detector was triggered" when the supply is weak</td></tr>
<tr><td>Reading the reset reason</td><td>The MCUSR register</td><td>Reset flags in the clock/reset control register</td><td>The ESP-IDF function <code>esp_reset_reason()</code></td></tr>
</tbody>
</table>
<p>The common idea: every chip has the same five stages (hold reset, run from the reset vector, start-up code, <code>main()</code>, power monitoring); the details and names differ. Learn it once on AVR and you meet it again on other chips, like lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> about the ESP32.</p>

<h3>8. Real stories: repeated resets on Mars, and the "Brownout detector was triggered" line</h3>
<p><strong>Mars Pathfinder (1997).</strong> The probe landed on 4 July 1997; a few days later, once it started collecting weather data, it restarted itself several times mid-mission because of <em>priority inversion</em> in the VxWorks operating system; engineers found the cause from Earth and fixed it by enabling <em>priority inheritance</em> remotely. Specifically, the bus-scheduling task bc_sched had a watchdog timer: it saw that the (high-priority) data-bus management task had not finished in time because a lower-priority task was blocking it, concluded something had gone badly wrong, and ordered a total system reset. You can read Mike Jones's write-up (recording the talk by Glenn Reeves, who led the software team at JPL) in the source card at the end of the lesson or <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">here</a>. The lesson that bears directly on this lesson: <em>a reset is a symptom, not a cause</em>, and the engineers traced the fault remotely from data the system had recorded. That is why real firmware always records the reset reason (section 2) and sends it home. The technical side of priority inversion is in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4</a>; the watchdog in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a>.</p>
<p><strong>An ESP32 in your home.</strong> When you build a smart home with the ESP32 in later chapters, a line you will often see on Serial is <code>Brownout detector was triggered</code>: the chip reset itself because the supply sagged. The culprits are usually a thin USB cable or a weak port, plus the large current peaks while Wi-Fi transmits (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> mentions "supply and Wi-Fi peak current"). The right fix is not to disable the brown-out detector to silence the warning, but to fix the supply: a better cable, a supply with enough current, a filter capacitor.</p>
<p>Two stories, one lesson: <em>a chip that restarts itself is rescuing itself; your job is to learn what hurt it, not to gag it.</em></p>

<h3>9. Firmware code: four sketches to see it on Wokwi</h3>
<p>Paste all four sketches into Wokwi Arduino UNO (section 🔌). Sketch A lets you <em>measure</em> the traces that the start-up code and <code>init()</code> leave behind:</p>
<pre><code class="language-cpp">// Sketch A: look at the traces of the start-up code
int counterData = 5;                  // .data: the initial 5 sits in Flash and is copied to RAM at start-up
int counterBss;                       // .bss: no initial value =&gt; the start-up code writes 0
volatile uint8_t ctorRan = 0;         // volatile: lesson 6.1; here it only stops the compiler from dropping it
struct Probe { Probe() { ctorRan = 42; } } probe;   // global constructor: runs BEFORE main()

void setup() {
  Serial.begin(9600);
  Serial.print("counterData = ");  Serial.println(counterData);
  Serial.print("counterBss  = ");  Serial.println(counterBss);
  Serial.print("ctorRan     = ");  Serial.println(ctorRan);
  Serial.print("SREG I bit  = ");  Serial.println((SREG &amp; (1 &lt;&lt; SREG_I)) ? 1 : 0);
  Serial.print("addr data   = 0x"); Serial.println((unsigned int)&amp;counterData, HEX);
  Serial.print("addr bss    = 0x"); Serial.println((unsigned int)&amp;counterBss, HEX);
}
void loop() { }</code></pre>
<p>(this block runs on Wokwi/a real board — see 🔌; logic same as demo 02 above: <code>.data</code> is copied, <code>.bss</code> is 0.) A few syntax notes: <code>volatile</code> tells the compiler "this variable may be changed by someone outside your program's flow, do not optimise it away" (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a>). <code>struct Probe { Probe() { … } } probe;</code> declares a type with a <em>constructor</em> and immediately creates a global object named <code>probe</code>; the constructor runs before <code>main()</code>. The sign <code>&amp;counterData</code> is "take the address" (a pointer): <code>int x; int *p = &amp;x;</code> makes <code>p</code> hold the address of <code>x</code>. <code>(SREG &amp; (1 &lt;&lt; SREG_I))</code> is the bit-mask operation from lesson 5.3, reading bit I (bit 7) of the status register.</p>
<p>Sketch B drops <code>setup()</code> and <code>loop()</code> entirely and writes <code>main()</code> just like the Arduino core:</p>
<pre><code class="language-cpp">// Sketch B: NO setup() and loop(); write main() yourself
int main(void) {
  init();                             // try putting // in front of this line and run again
  pinMode(LED_BUILTIN, OUTPUT);       // LED_BUILTIN = pin 13, the L LED on the board
  for (;;) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(500);
    digitalWrite(LED_BUILTIN, LOW);
    delay(500);
  }
}</code></pre>
<p>(this block runs on Wokwi/a real board — see 🔌; logic same as demo 04 above: an endless loop calling the jobs.) If you put <code>//</code> in front of <code>init()</code>, Timer0 is never configured so <code>delay()</code> waits forever: <code>delay()</code> measures time with <code>micros()</code>, and <code>micros()</code> relies on Timer0. This is how you "see" that <code>init()</code> is real.</p>
<p>Sketch C deliberately falls into the trap from section 3: it enables the INT0 interrupt (a button on pin D2) without writing an ISR:</p>
<pre><code class="language-cpp">// Sketch C: enable the INT0 interrupt but forget the ISR
void setup() {
  Serial.begin(9600);
  Serial.println("BOOT");
  pinMode(2, INPUT_PULLUP);           // button between D2 and GND; released, the pin reads HIGH
  EICRA = (1 &lt;&lt; ISC01);               // INT0 fires when the pin goes DOWN (falling edge)
  EIMSK = (1 &lt;&lt; INT0);                // ENABLE INT0, but there is NO ISR(INT0_vect) anywhere
}
void loop() {
  Serial.println("loop running");
  delay(1000);
}
// The fix: add these two lines outside any function
// volatile uint8_t bam = 0;
// ISR(INT0_vect) { bam++; }</code></pre>
<p>(this block runs on Wokwi/a real board — see 🔌; logic same as scenario B of demo 03 above.) <code>EICRA</code> selects the trigger type (bit <code>ISC01</code> = 1, <code>ISC00</code> = 0: falling edge), and <code>EIMSK</code> enables INT0. You can check the register names in the datasheet, external interrupts section.</p>
<p>Sketch D reads the reset reason at the very start of <code>setup()</code>, using the decoding from demo 07:</p>
<pre><code class="language-cpp">// Sketch D: read the reset reason at the very start of setup()
void setup() {
  uint8_t m = MCUSR;                  // read the reset-reason flags
  MCUSR = 0;                          // clear at once so the next reset is not mixed up
  Serial.begin(9600);
  Serial.print("MCUSR = 0x");  Serial.println(m, HEX);
  if (m &amp; (1 &lt;&lt; PORF))  Serial.println("power-on");
  if (m &amp; (1 &lt;&lt; EXTRF)) Serial.println("reset pin");
  if (m &amp; (1 &lt;&lt; BORF))  Serial.println("brown-out");
  if (m &amp; (1 &lt;&lt; WDRF))  Serial.println("watchdog");
  if (m == 0)           Serial.println("no flag set");
}
void loop() { }</code></pre>
<p>(this block runs on Wokwi/a real board — see 🔌; logic same as demo 07 above: the same bits PORF, EXTRF, BORF, WDRF.)</p>

<h3>🔌 Try it in a simulator</h3>
<p>No sign-in needed: Wokwi runs a new project right in the browser (only saving or sharing needs an account). Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, delete the sample code and paste each sketch. Press Start (the green triangle) and open the Serial Monitor panel underneath.</p>
<p><strong>(a) Sketch A: traces of the start-up code.</strong> No extra wiring. <strong>You will see</strong> on the Serial Monitor: <code>counterData = 5</code> (the initial value copied from Flash), <code>counterBss  = 0</code> (written with 0), <code>ctorRan     = 42</code> (the global constructor ran before <code>setup()</code>), <code>SREG I bit  = 1</code> (interrupts were enabled by <code>init()</code>) and two addresses between <code>0x100</code> and <code>0x8FF</code>, i.e. inside SRAM. The two variables are usually close together; whichever comes first does not matter, since the order inside one section is not guaranteed.</p>
<p><strong>(b) Sketch B: writing main() yourself.</strong> Use the L LED already on the board (pin 13). If you want an external LED too:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>LED</td><td>anode (long leg, positive)</td><td>⇒ one end of a 220 Ω resistor</td></tr>
<tr><td>220 Ω resistor</td><td>other end</td><td>⇒ UNO D13</td></tr>
<tr><td>LED</td><td>cathode (short leg, negative)</td><td>⇒ UNO GND</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> the LED on for half a second and off for half a second, like the familiar Blink sketch, although the code has no <code>setup()</code> or <code>loop()</code>. Then put <code>//</code> in front of <code>init();</code> and run again: the LED turns on and stays still, never turning off, because <code>delay(500)</code> never ends. (Wokwi compiles with arduino-cli; if the compiler reports a duplicate definition of <code>main</code>, skip this experiment, the others are unaffected.)</p>
<p><strong>(c) Sketch C: interrupt without ISR.</strong> Add a push button:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Pushbutton</td><td>one pin (shown as 1.l in Wokwi)</td><td>⇒ UNO D2</td></tr>
<tr><td>Pushbutton</td><td>opposite pin (2.l)</td><td>⇒ UNO GND</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> the line <code>BOOT</code> once, then <code>loop running</code> every second. Each time you press the button, the line <code>BOOT</code> appears again and the second counting restarts from the beginning, although nobody pressed reset (a mechanical button may bounce, so you sometimes see <code>BOOT</code> twice, ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4</a>). Next, add the two commented lines at the bottom of the sketch (<code>volatile uint8_t bam = 0;</code> and <code>ISR(INT0_vect) { bam++; }</code>) by removing the <code>//</code>, and run again: pressing the button no longer prints <code>BOOT</code>.</p>
<p><strong>(d) Sketch D: reading the reset reason.</strong> No wiring. <strong>You will see</strong> one line <code>MCUSR = 0x…</code> and, depending on the value, an explanatory line. Wokwi runs the firmware directly with no bootloader and does not fully recreate the reset flags of a real chip, so you may see <code>0x0</code> and the line <code>no flag set</code>: that is normal, and it is why this lesson checks the logic with demo 07.</p>
<p><strong>(e) Falstad: the voltage sag when a load switches on.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (no account needed). Build a circuit: a 5 V DC voltage source in series with a 1 Ω resistor (standing for the USB cable's resistance), the middle node is "Vcc"; from the Vcc node connect a switch and then a 5 Ω resistor to ground (standing for the motor), and a 470 µF capacitor from Vcc to ground. Right-click the Vcc node and choose View in Scope to watch the voltage over time. <strong>You will see</strong> Vcc at 5 V while the switch is open; when you close the switch, Vcc sags to about 4.17 V (exactly the calculation 5 × 5 / (1 + 5) in demo 06), but it sags <em>gradually</em> rather than instantly, because the capacitor tops it up (section 6). Try removing the capacitor: the voltage drops instantly. Try changing 5 Ω to 50 Ω: it sags very little.</p>
<p><strong>(f) Tinkercad Circuits (if you follow the school lab).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> can run sketches A and D in IOT102 style; use Wokwi for sketches B and C.</p>
<div class="callout warn"><p><strong>Limits of the simulation.</strong> Wokwi does not simulate brown-out (the voltage is always sufficient), does not simulate the bootloader, and its RAM often starts at 0 while a real chip's RAM starts as junk. You learn the start-up order and how an empty interrupt slot makes the chip run again; brown-out you see only with the model (demo 06) and the Falstad circuit.</p></div>

<h3>Step-by-step run (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>) and Node 22+ for the Node snippet. From the project root (the folder that contains <code>chay/</code>), compile and run demo 01:</p>
<pre><code class="language-bash"># From the project root (the folder that contains chay/). Compile and run demo 01:
cc -std=c11 -Wall -O2 -o chay/emb-5-5-khoi-dong/01-bang-vector chay/emb-5-5-khoi-dong/01-bang-vector.c -lm
./chay/emb-5-5-khoi-dong/01-bang-vector
# Run all seven demos in one go (run.sh regenerates the .txt files)
sh chay/emb-5-5-khoi-dong/run.sh</code></pre>
<p>Do the same for <code>02-khoi-dong-gia</code>, <code>03-ngat-thieu-isr</code>, <code>04-main-an</code>, <code>05-timer0-millis</code>, <code>06-brown-out</code>, <code>07-nguyen-nhan-reset</code> (change the file name). There are no random numbers, so your output matches the blocks above letter for letter. Demo 04 uses GCC/Clang's <code>__attribute__((constructor))</code> to run a function before <code>main()</code>; if you use another Windows compiler and it reports an error, turn it into an ordinary function call at the top of <code>main()</code>. If the Windows console shows Vietnamese text wrongly, type <code>chcp 65001</code> before running.</p>
<p><strong>Change something to see:</strong> in <code>02-khoi-dong-gia.c</code>, change the first byte of <code>flash_data_image</code> from <code>0x05</code> to <code>0x09</code>; running again shows <code>counter=9</code>.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Record the reset reason in every firmware build.</strong> Right at the start of the program, read the reset flags (MCUSR on AVR, <code>esp_reset_reason()</code> on ESP32), save them in non-volatile memory (or the <code>.noinit</code> section) and send them to the server with the boot count. A device that "restarts every few hours" can only be debugged when you know whether it reset because of the watchdog or a voltage sag.</li>
<li><strong>Choose the brown-out level from the voltage table, not from habit.</strong> Engineers read the datasheet to find the minimum voltage for the clock speed they use, then choose a BOD level above that and below the minimum supply voltage; they use a separate reset-supervisor IC when more precision is needed.</li>
<li><strong>Review the power schematic.</strong> In a schematic review people check the capacitor beside every supply pin of the chip, the motor ground kept separate from the digital ground, and they run a "switch on the load" test in real conditions (motor, Wi-Fi) with an oscilloscope to see whether Vcc falls below the threshold.</li>
<li><strong>Every enabled interrupt needs an ISR; the .map file and compiler warnings help check.</strong> The review process has a line "every enabled interrupt has a handler"; some teams even install an ISR to catch stray interrupts, log them, and then reset in a controlled way.</li>
<li><strong>Initialise variables by rule.</strong> The MISRA C standard (a set of C coding rules for safety systems, widely used in automotive) has a rule forbidding reading an automatic variable before it is set; static-analysis tools and the <code>-Wall -Wextra</code> flags check this automatically, and CI treats warnings as errors.</li>
<li><strong>Keep start-up code small and predictable.</strong> Heavy work (Wi-Fi set-up, slow sensor reads) is left until the system is already running; teams test "sudden power loss" and "slowly rising supply" with an adjustable bench supply before shipping.</li>
<li><strong>Test on the computer.</strong> Pure functions such as <code>ly_do_reset()</code> are written in standard C and tested automatically on the computer (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>); only the hardware-touching parts need a board.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>"From power-on to <code>main()</code> running, what happens?"</strong> Answer: the Power-on Reset circuit holds the chip in reset until the voltage is sufficient and the clock is stable; the CPU then fetches the instruction at the reset vector, which holds a jump to the start-up code; the start-up code sets the stack pointer, copies <code>.data</code> from Flash to RAM, writes 0 over <code>.bss</code>, runs global constructors (C++), and then calls <code>main()</code>.</li>
<li><strong>"Why is a global variable with no assignment 0 while a local variable is not?"</strong> Answer: global (and <code>static</code>) variables without an initial value live in <code>.bss</code>, and the start-up code writes 0 there because RAM at power-on holds arbitrary values; a local variable lives on the stack and only holds leftover data, so it must be assigned.</li>
<li><strong>"What is brown-out, and why enable the brown-out detector on a device that writes EEPROM or Flash?"</strong> Answer: brown-out is when the voltage falls below the guaranteed level but has not reached 0; the CPU may then run wrongly and memory writes may corrupt data. The BOD keeps the chip in reset until the voltage recovers, so the program does not run when power is insufficient. It protects the program; it does not replace fixing the supply.</li>
</ol>
<p>One more for a later round: "Your board restarts whenever the motor switches on; what do you do?" Answer: read the reset reason to confirm a brown-out; measure Vcc with an oscilloscope when the load switches on; fix it with a separate motor supply, filter capacitors and short wires; do not gag it by disabling the BOD.</p>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Previous lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 From source to silicon</a> (what .data/.bss are, the bootloader). Next lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-6-lab">5.6 Chapter 5 lab + Project milestone 5</a>, where you use the whole chapter.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 C for embedded</a> (<code>volatile</code>, fixed-width types); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Living in 2 KB of RAM</a> (stack, heap).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Interrupts done right</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4 Reliability in the field</a> are the three direct follow-ups of sections 3 and 6.</li>
<li>The Academy course <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization and Architecture</a> teaches the instruction cycle (fetching an instruction from the address in the program counter), the foundation for "the CPU reads address 0"; <a href="/courses/programming-fundamentals">PRF192 Programming Fundamentals in C</a> is the C foundation for every code block in this lesson; <a href="/courses/operating-systems">OSG202 Operating Systems</a>: when you study how a computer boots, you meet the same idea (run from a fixed address, load, hand over control) at a larger scale; <a href="/courses/nodejs">Node.js</a>: events and handlers resemble the vector table.</li>
<li><a href="/courses/debug-co-phuong-phap">Methodical debugging</a>: "record the reset reason before guessing the cause" is one example of a general principle.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>chay/emb-5-5-khoi-dong/01-bang-vector.c</code>. Find in the output the byte address of the vectors <code>USART_RX_vect</code> and <code>INT1_vect</code>.</li>
<li>Open <code>02-khoi-dong-gia.c</code>. Change the first byte of <code>flash_data_image</code> from <code>0x05</code> to <code>0x09</code>; run again. Then change <code>bss_end</code> from <code>0x0111</code> to <code>0x010D</code> (clearing 4 bytes too few, those of <code>ticks</code>) and run again.</li>
<li>Open <code>06-brown-out.c</code>. In part A change <code>Rs = 1.0</code> to <code>Rs = 0.5</code> and run again; compare the 5 Ω load row with the earlier run.</li>
<li>On Wokwi, run sketch C (section 🔌 c), press the button, note how many times you see <code>BOOT</code>; then add an empty <code>ISR(INT0_vect)</code> and run again.</li>
</ol><p><strong>Done when:</strong> (1) the output of step 1 shows <code>USART_RX_vect</code> at byte <code>0x0048</code> and <code>INT1_vect</code> at <code>0x0008</code>; (2) the first run of step 2 prints <code>counter=9</code>, the later run prints <code>ticks</code> as a large non-zero number (because the 4 bytes of <code>ticks</code> are no longer cleared); (3) in step 3, the <code>5.0</code> load row prints <code>con tren nguong</code> with Vcc about 4.545 V; (4) on Wokwi, before the fix each button press adds a <code>BOOT</code> line, and after adding the ISR it no longer does.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">reset vector</span><span class="v">The fixed address slot (0x0000, or the start of the bootloader) where the CPU fetches its first instruction after any reset; it holds a jump to the start-up code.</span></div>
<div class="kv"><span class="k">interrupt vector table</span><span class="v">A row of slots at the start of Flash, each tied to an event (INT0, TIMER0 OVF…) and holding a jump to its handler; a lower number means higher priority.</span></div>
<div class="kv"><span class="k">ISR (interrupt service routine)</span><span class="v">The function that runs when an interrupt occurs; in avr-libc it is written as <code>ISR(name_vect)</code>.</span></div>
<div class="kv"><span class="k">startup code / crt</span><span class="v">The code that runs before <code>main()</code>: sets the stack, copies <code>.data</code>, clears <code>.bss</code>, calls global constructors.</span></div>
<div class="kv"><span class="k">.data / .bss</span><span class="v">Global variables with an initial value (copied from Flash) / without one (written with 0 at start-up).</span></div>
<div class="kv"><span class="k">MCUSR (MCU Status Register)</span><span class="v">Holds four reset-reason flags: PORF, EXTRF, BORF, WDRF; cleared only by writing 0.</span></div>
<div class="kv"><span class="k">brown-out detector, BOD</span><span class="v">A circuit that holds the chip in reset when Vcc falls below the BODLEVEL setting; protects the program and memory from weak voltage.</span></div>
<div class="kv"><span class="k">soft restart</span><span class="v">The CPU goes back to address 0 by software (as with an interrupt that has no ISR), while the peripherals are not reset by hardware.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>After power-on the chip holds reset until the voltage is sufficient and the clock is stable, then fetches an instruction at the reset vector; that slot holds a jump to the start-up code.</li>
<li>The vector table has 26 slots × 4 bytes = 104 bytes on the ATmega328P; the slot number is the priority, and a slot without an ISR sends the chip back to address 0.</li>
<li>The start-up code sets the stack, copies <code>.data</code> from Flash to RAM and writes 0 over <code>.bss</code>; that is why global variables get the right initial values and unassigned ones are 0, while local variables are not.</li>
<li>Arduino's <code>main()</code> calls <code>init()</code> (enable interrupts, Timer0 for <code>millis()</code>), then <code>setup()</code> once and <code>loop()</code> forever; <code>setup()</code> and <code>loop()</code> are just ordinary functions.</li>
<li>Brown-out is a voltage below the guaranteed level; the BOD holds the chip in reset until the voltage recovers, and the BODLEVEL fuses choose the level.</li>
<li>Reading the reset-reason flags in MCUSR and then clearing them is a habit of reliable firmware: a reset is a symptom, the cause is what you must find.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">The "System Control and Reset" chapter, the "Reset and Interrupt Vectors" table and the MCUSR register are the sources for sections 2, 3 and 6; find them and check for yourself.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Board specifications and power input, to see how the UNO takes power from USB or the barrel jack.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to build a project, open the Serial Monitor and run the four sketches of this lesson.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog circuit simulation in the browser; used for the voltage-sag experiment in section 🔌 (e).</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — official ESP32 documentation</span><span class="lc-sub">How the ESP32 boots (second-stage bootloader, application), reset reasons and brown-out; read it before chapter 11.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">What really happened on Mars Pathfinder (Mike Jones, 1997)</span><span class="lc-sub">Write-up of Glenn Reeves's (JPL) talk: why the bc_sched watchdog reset the system days after the July 1997 landing, and how it was fixed remotely.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Chuyện gì xảy ra khi cấp điện</span>
<h2>Trước dòng đầu tiên của setup(), chip đã làm cả chục việc bạn chưa hề viết: giữ reset, nhảy vào vector 0, chép .data, xoá .bss rồi gọi main() ẩn của Arduino</h2>
<p class="lead">Bài 5.4 đưa mã vào Flash. Bài này kể phần tiếp theo: bạn cắm cáp USB, điện tới chân Vcc, và hàng chục mili-giây sau <code>loop()</code> mới chạy (nếu bạn bấm nút reset thì bootloader của UNO còn đợi thêm khoảng 1 giây, xem mục 1). Trong khoảng đó chip giữ reset cho tới khi điện đủ mạnh, nhảy vào địa chỉ 0, tra bảng vector, chạy đoạn mã khởi động chép <code>.data</code> từ Flash sang RAM, ghi 0 lên <code>.bss</code>, rồi gọi <code>main()</code> của Arduino để bật Timer0 và ngắt trước khi tới <code>setup()</code> của bạn. Bạn sẽ chạy bảy demo trên máy tính (bảng vector, mô hình khởi động, ngắt thiếu ISR, <code>main()</code> ẩn, <code>millis()</code>, brown-out, lý do reset) và ba thí nghiệm trên Wokwi, không cần phần cứng.</p>

<h3>0. Vì sao cần: lỗi “kỳ lạ” gần như luôn nằm ở đoạn bạn không nhìn thấy</h3>
<p><strong>Liên tưởng đời thường.</strong> Sáng nào chủ quán cà phê cũng làm một chuỗi việc trước khi đón khách: bật cầu dao, đợi điện ổn, mở khoá cửa, lấy tiền lẻ ra két, lau bàn, bật máy pha cà phê cho nóng; xong mới lật biển “Mở cửa”. Khách chỉ thấy khâu cuối, nhưng nếu quên một khâu (két chưa có tiền lẻ, máy chưa nóng) thì cả buổi sáng hỏng. Vi điều khiển cũng vậy: <code>setup()</code> là lúc “lật biển mở cửa”. Mọi thứ trước đó do phần cứng, mã khởi động và lõi Arduino làm hộ bạn.</p>
<p>Bức ảnh trên vẽ một quán nhỏ lúc sáng sớm: công tắc điện, két tiền, bàn ghế, máy pha cà phê đang được chuẩn bị, và cánh cửa còn đóng. Nếu chưa có ảnh, bạn chỉ cần nhớ thứ tự: <em>có điện, kiểm tra, chuẩn bị, rồi mới mở cửa</em>. Trong chip, “mở cửa” là lúc <code>setup()</code> bắt đầu.</p>
<p>Biết chuỗi này giúp bạn trả lời những câu hỏi mà người mới hay gặp mà không ai giải thích:</p>
<ul>
<li><strong>Vì sao biến toàn cục không gán giá trị lại bằng 0, còn biến cục bộ thì ra số lạ?</strong> Vì có một đoạn mã khởi động ghi 0 lên cả vùng <code>.bss</code> (mục 4). Biến cục bộ không được đối xử như vậy.</li>
<li><strong>Vì sao board tự khởi động lại khi servo hay động cơ chạy?</strong> Nếu bạn mượn bộ KIT ở thư viện rồi gắn thêm servo (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">đã học ở IOT102 6.3</a>) và cấp điện từ cổng USB, điện áp có thể tụt khi động cơ khởi động; chip có mạch canh điện áp tên <em>brown-out detector</em> (mạch phát hiện sụt áp) và sẽ tự reset (mục 6).</li>
<li><strong>Vì sao sketch của tôi cứ in “BOOT” lặp lại dù không ai bấm reset?</strong> Một ngắt được bật mà thiếu hàm xử lý sẽ đưa chip về địa chỉ 0 (mục 3).</li>
<li><strong>Vì sao <code>delay()</code> không chạy được trong hàm tạo của đối tượng toàn cục?</strong> Vì lúc đó <code>main()</code> chưa tới, nên <code>init()</code> chưa bật Timer0 (mục 5).</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Đã học ở IOT102 2.2</a>: ATmega328P có Flash, SRAM, EEPROM và bootloader ở cuối Flash; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 2.1</a>: sketch gồm <code>setup()</code> và <code>loop()</code>. Ở đây ta đi sâu hơn: <code>setup()</code> được ai gọi, và chip làm gì trước đó.</p>
<div class="callout ok"><p><strong>Cách nhìn của người làm Node.js.</strong> Khi bạn gõ <code>node app.js</code>, hàm <code>main()</code> viết bằng C++ của Node chạy trước: nó khởi tạo bộ máy V8, nạp thư viện, rồi mới chạy tệp JavaScript của bạn. Arduino y hệt: có một <code>main()</code> do Arduino viết, chạy khởi tạo, rồi gọi <code>setup()</code> và <code>loop()</code> của bạn như hai hàm callback.</p></div>

<h3>1. Bản đồ cả chuyến đi: từ Vcc tăng dần tới loop()</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Điện áp Vcc tăng dần</span><span class="lz-d">Bạn cắm USB. Điện áp lên từ 0 tới 5 V trong một khoảng thời gian, không tức thì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mạch reset giữ chip</span><span class="lz-d">Mạch Power-on Reset giữ chip ở trạng thái reset cho tới khi điện đủ để chạy ổn định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xung nhịp ổn định</span><span class="lz-d">Chip đợi thêm một lúc để bộ dao động (thạch anh) chạy đều rồi mới thả reset.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thả reset, đọc địa chỉ 0</span><span class="lz-d">CPU bắt đầu lấy lệnh ở địa chỉ vector reset. Trên UNO có bootloader, chỗ này là đầu vùng bootloader.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Vector 0 nhảy tới mã khởi động</span><span class="lz-d">Ô đầu của bảng vector chứa một lệnh nhảy tới mã khởi động (startup code).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Mã khởi động</span><span class="lz-d">Đặt ngăn xếp, chép <code>.data</code>, ghi 0 lên <code>.bss</code>, chạy hàm tạo toàn cục.</span></div>
<div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">main() của Arduino</span><span class="lz-d">Gọi <code>init()</code> (bật ngắt, Timer0) rồi <code>setup()</code> một lần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 8</span><span class="lz-t">loop() mãi mãi</span><span class="lz-d">Vòng lặp vô hạn gọi <code>loop()</code>; Timer0 chạy ngầm cho <code>millis()</code>.</span></div>
</div>
<p>Cùng chuyến đi ấy nhìn theo “ai làm việc gì”, từ dưới lên:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Sketch của bạn</span><span class="lz-v"><code>setup()</code> và <code>loop()</code>. Chỉ có hai hàm này bạn viết.</span></div>
<div class="lz-layer"><span class="lz-k">Lõi Arduino (core)</span><span class="lz-v"><code>main()</code>, <code>init()</code>, <code>millis()</code>, <code>delay()</code>, <code>digitalWrite()</code>. Có sẵn trong gói “Arduino AVR Boards”.</span></div>
<div class="lz-layer"><span class="lz-k">Mã khởi động (startup / crt)</span><span class="lz-v">Của thư viện avr-libc, nằm ngay sau bảng vector: đặt ngăn xếp, chép <code>.data</code>, xoá <code>.bss</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bootloader (nếu có)</span><span class="lz-v">Chương trình nhỏ ở cuối Flash của UNO, chạy trước tiên, đợi firmware mới rồi nhảy vào chương trình (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">bài 5.4</a>). Bootloader của UNO (Optiboot) có hai cách vào chương trình: sau khi vừa <em>cấp điện</em> nó nhảy vào sketch gần như ngay; còn sau reset bằng nút hoặc khi mở Serial Monitor (máy tính kéo chân DTR làm board reset) nó đợi khoảng 1 giây xem có firmware mới gửi tới không rồi mới chạy sketch. Vì vậy sau khi bấm reset bạn thấy đèn L chớp vài lần trước, rồi dòng “BOOT” mới hiện: đó là bootloader chứ không phải sketch.</span></div>
<div class="lz-layer"><span class="lz-k">Mạch reset trong chip</span><span class="lz-v">Phần cứng thuần: canh điện áp, đếm thời gian, giữ và thả reset. Không có dòng mã nào cả.</span></div>
</div>
<p>Bảng này nhắc lại điều bài 5.1 đã dạy về “mạch reset” và “mạch giám sát nguồn”, giờ ta mở từng tầng.</p>

<h3>2. Reset: bốn nguồn, và dấu vết để lại trong thanh ghi MCUSR</h3>
<p><strong>Reset là gì.</strong> Reset đưa chip về trạng thái xuất phát: phần lớn thanh ghi I/O quay về giá trị đầu (mục “Initial Value” trong bảng thanh ghi của datasheet, bài 5.2) và bộ đếm chương trình (PC, ô nhớ cho biết lệnh kế tiếp ở đâu) quay về địa chỉ reset. Liên tưởng: bấm nút “bắt đầu lại” của trò chơi, game về màn hình đầu. Nhưng khác với ngắt, reset <em>không quay lại</em> chỗ đang chạy dở.</p>
<p>Datasheet ATmega328P liệt kê bốn nguồn gây reset:</p>
<table>
<thead><tr><th>Nguồn</th><th>Khi nào xảy ra</th><th>Cờ trong MCUSR</th><th>Ví dụ đời thường</th></tr></thead>
<tbody>
<tr><td>Power-on Reset (reset khi cấp điện)</td><td>Điện áp Vcc tăng từ 0 lên, chưa vượt ngưỡng cho phép</td><td>PORF (bit 0)</td><td>Cắm cáp USB vào board</td></tr>
<tr><td>External Reset (reset từ chân ngoài)</td><td>Chân RESET bị kéo xuống mức thấp đủ lâu</td><td>EXTRF (bit 1)</td><td>Bấm nút reset trên board; UNO còn reset khi mở Serial Monitor (bài 5.4)</td></tr>
<tr><td>Brown-out Reset (reset do sụt áp)</td><td>Vcc tụt xuống dưới mức BODLEVEL (nếu bật brown-out detector)</td><td>BORF (bit 2)</td><td>Động cơ khởi động làm điện áp tụt</td></tr>
<tr><td>Watchdog Reset (reset do chó canh)</td><td>Bộ đếm watchdog hết giờ mà chương trình không “cho ăn”</td><td>WDRF (bit 3)</td><td>Chương trình treo trong vòng lặp, chip tự cứu mình (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a>)</td></tr>
</tbody>
</table>
<p><strong>Bên trong chip.</strong> Bốn cờ trên nằm trong thanh ghi <strong>MCUSR</strong> (MCU Status Register, thanh ghi trạng thái của chip) và bật lên theo đúng nguồn gây reset. Ý nghĩa của cờ nằm ở chỗ firmware có thể đọc nó để biết “mình khởi động lại vì sao”, thông tin vô giá khi thiết bị chạy ngoài hiện trường. Quy tắc theo datasheet: cờ chỉ bị xoá khi bạn ghi 0 vào nó (cờ EXTRF, BORF, WDRF còn bị xoá khi có Power-on Reset). Nếu bạn không xoá, các cờ <em>cộng dồn</em> qua nhiều lần reset và bạn không phân biệt được lần nào là mới nhất. Demo 07 mô phỏng đúng quy tắc đó:</p>
<div class="out">=== Không xoá cờ sau khi đọc (cờ cộng dồn, dễ đọc sai) ===
sự kiện: cap dien         | MCUSR đọc được = 0x01 | kết luận: cấp điện
sự kiện: bam nut reset    | MCUSR đọc được = 0x03 | kết luận: cấp điện + chân RESET  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: watchdog         | MCUSR đọc được = 0x0B | kết luận: cấp điện + chân RESET + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: brown-out        | MCUSR đọc được = 0x0F | kết luận: cấp điện + chân RESET + brown-out + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
sự kiện: bam nut reset    | MCUSR đọc được = 0x0F | kết luận: cấp điện + chân RESET + brown-out + watchdog  &lt;= nhiều cờ, không rõ cái nào mới nhất
…
=== Có xoá cờ sau khi đọc (mỗi lần đọc đúng một lý do) ===
sự kiện: cap dien         | MCUSR đọc được = 0x01 | kết luận: cấp điện
sự kiện: bam nut reset    | MCUSR đọc được = 0x02 | kết luận: chân RESET
sự kiện: watchdog         | MCUSR đọc được = 0x08 | kết luận: watchdog
sự kiện: brown-out        | MCUSR đọc được = 0x04 | kết luận: brown-out
sự kiện: bam nut reset    | MCUSR đọc được = 0x02 | kết luận: chân RESET</div>
<p>Nhìn khối đầu (không xoá cờ): sau vài sự kiện, MCUSR là <code>0x0F</code>, cả bốn cờ cùng bật, và bạn không biết lần reset vừa rồi là do nút bấm hay do sụt áp. Khối sau (xoá ngay sau khi đọc) cho đúng một lý do mỗi lần. Hàm <code>ly_do_reset()</code> trong <code>07-nguyen-nhan-reset.c</code> là C thuần, bạn dán vào sketch cũng chạy: đó là cách người làm firmware kiểm thử logic trên máy tính trước.</p>
<div class="callout warn"><p><strong>Lưu ý khi dùng board thật.</strong> Nhiều bootloader (kể cả bootloader của UNO) đọc rồi xoá MCUSR trước khi giao quyền cho chương trình của bạn, nên trong <code>setup()</code> bạn có thể đọc ra 0 mà chip vừa bị reset. Ngoài ra Wokwi mô phỏng chạy thẳng firmware nên giá trị MCUSR ban đầu có thể không giống chip thật. Vì vậy phần này kiểm bằng demo 07, còn sketch D ở mục 9 chỉ là bài làm quen.</p></div>
<p><strong>Power-on Reset chi tiết hơn.</strong> Điện áp không nhảy từ 0 lên 5 V ngay. Với bộ nguồn và tụ lọc, Vcc tăng dần trong một khoảng thời gian. Nếu chip bắt đầu chạy khi điện còn yếu thì bộ nhớ và logic hoạt động sai. Vì thế chip có mạch Power-on Reset giữ reset cho tới khi Vcc vượt một ngưỡng nhất định, rồi còn đợi thêm một khoảng thời gian khởi động (start-up time) để bộ dao động chạy đều; thời gian này do fuse quyết định và có thể lên tới hàng chục mili-giây. Đó là lý do chip không “chạy ngay lập tức” khi cấp điện.</p>
<p><strong>Ví dụ “nếu… thì sao”.</strong> Nếu bạn cấp điện bằng nguồn tăng quá chậm hoặc có nhiễu và mạch Power-on Reset không bắt được, chip có thể khởi động ở trạng thái lạ. Giải pháp thường dùng trong thiết kế thật là IC giám sát nguồn riêng (reset supervisor) hoặc bật brown-out detector; ta quay lại ở mục 6.</p>

<h3>3. Vector reset và bảng vector ngắt: những ô địa chỉ cố định ở đầu Flash</h3>
<p><strong>Liên tưởng đời thường.</strong> Nhà bạn dán cạnh tủ lạnh một tờ giấy ghi số khẩn cấp: ô 1 là “cháy”, ô 2 là “có người lạ”, ô 3 là “mất điện”. Khi sự cố xảy ra, bạn không nghĩ nên gọi ai, bạn nhìn đúng ô và gọi đúng số. <strong>Bảng vector (vector table)</strong> là tờ giấy đó, nằm ở đầu Flash: mỗi sự kiện có một ô cố định, và mỗi ô chứa một lệnh nhảy tới hàm xử lý. “Vector” ở đây chỉ nghĩa là “ô địa chỉ dùng để nhảy”.</p>
<p>Ô đầu tiên, <strong>vector reset</strong>, đặc biệt nhất: sau mọi reset, CPU lấy lệnh ở địa chỉ này. Với chip ATmega328P 32 KB, mỗi ô rộng 2 từ (4 byte) vì chứa lệnh <code>JMP</code> (nhảy xa, dài 2 từ). Demo 01 in toàn bộ bảng của chip theo bảng trong datasheet và tự tính địa chỉ byte; lần lượt bạn sẽ thấy:</p>
<div class="out">=== Bảng vector ATmega328P (26 ô, mỗi ô 2 từ = 4 byte) ===
so | dia chi tu | dia chi byte | ten trong avr-libc    | nguon
 1 |     0x0000 |       0x0000 | (khong co)            | RESET (chân, mất điện/cấp điện, watchdog, brown-out)
 2 |     0x0002 |       0x0004 | INT0_vect             | INT0   - ngắt ngoài 0 (chân D2)
…
17 |     0x0020 |       0x0040 | TIMER0_OVF_vect       | TIMER0 OVF (Arduino dùng cho millis)
…
Tổng bảng vector: 26 ô x 4 byte = 104 byte = 0x68
Mã chương trình của bạn bắt đầu ngay sau bảng, ở byte 0x0068
…
Vector số 17 (TIMER0 OVF): ô thứ 17 tính từ 1 =&gt; ô 16 tính từ 0 =&gt; byte 16 x 4 = 0x0040
Trong avr-libc, TIMER0_OVF_vect là vector _VECTOR(16) (không đếm ô RESET) =&gt; hàm tên __vector_16</div>
<p>Ba điều đáng nhìn:</p>
<ol>
<li><strong>Có 26 ô, mỗi ô 4 byte, tổng 104 byte (0x68).</strong> Đây chính là con số <code>vectors 0x0000 104</code> bạn thấy ở demo 04 của bài 5.4: mã chương trình của bạn bắt đầu ngay sau đó, ở 0x0068.</li>
<li><strong>Số thứ tự cũng là mức ưu tiên.</strong> Datasheet ghi: vector số nhỏ có ưu tiên cao hơn. Nếu hai ngắt xảy ra cùng lúc thì INT0 được phục vụ trước TIMER0 OVF.</li>
<li><strong>Chip nói “địa chỉ từ”, trình biên dịch nói “địa chỉ byte”.</strong> Datasheet liệt kê vector theo địa chỉ từ (mỗi từ 2 byte); công cụ như <code>avr-objdump</code> in địa chỉ byte, gấp đôi. Ví dụ TIMER0 OVF: 0x0020 từ = 0x0040 byte.</li>
</ol>
<p>Còn bên trong, đầu Flash của một sketch Arduino trông như sau (bản liệt kê hợp ngữ, rút gọn):</p>
<pre><code class="language-text">// Đầu Flash của một sketch Arduino (bản liệt kê hợp ngữ rút gọn)
0x0000: jmp __ctors_end     // vector 1 RESET: nhảy tới mã khởi động
0x0004: jmp __bad_interrupt // vector 2 INT0: chưa có ISR =&gt; nhãn "ngắt xấu"
0x0008: jmp __bad_interrupt // vector 3 INT1: chưa có ISR
...
0x0040: jmp __vector_16     // vector 17 TIMER0_OVF: Arduino CÓ ISR này (millis)
...
0x0068: nop  // (mã chương trình bắt đầu ở đây)</code></pre>
<p>(đoạn này không chạy được; nó là kết quả khi bạn dịch ngược một tệp .elf bằng <code>avr-objdump -d</code>; logic giống demo 01 ở trên). Hai điểm: (1) ô reset luôn là <code>jmp</code> tới nhãn mở đầu mã khởi động (avr-libc đặt tên lịch sử là <code>__ctors_end</code>); (2) ô nào chưa có hàm xử lý thì được nối tới <code>__bad_interrupt</code>, hàm “ngắt xấu” mà ta xem ngay dưới đây.</p>
<div class="callout ok"><p><strong>Ghi chú cho UNO có bootloader.</strong> Nếu fuse <code>BOOTRST</code> được lập trình (như UNO, bài 5.4), chip lấy lệnh sau reset ở đầu vùng bootloader (0x7E00) thay vì 0x0000. Bootloader chạy xong thì nhảy tới 0x0000, nên bảng vector “của sketch” vẫn là bảng ở đầu Flash.</p></div>

<h4>Ngắt ngoài, timer, UART đều đi qua bảng này</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">Đã học ở IOT102 8.2</a> bạn dùng <code>attachInterrupt()</code> để gắn hàm vào chân D2 hoặc D3, và ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a> dùng ngắt timer. Bên trong, <code>attachInterrupt(digitalPinToInterrupt(2), f, FALLING)</code> chỉ làm hai việc: nhớ địa chỉ hàm <code>f</code> trong một biến, và bật bit cho phép ngắt của INT0. Khi bạn dùng <code>attachInterrupt()</code>, ô vector INT0 được nối tới một hàm ISR có sẵn của Arduino, và hàm đó mới gọi <code>f</code> của bạn qua địa chỉ đã nhớ. Còn trong C thuần bạn tự viết hàm xử lý bằng macro <code>ISR(INT0_vect)</code>, khi đó trình biên dịch tự điền ô vector (mục 9).</p>
<p><strong>Cú pháp C cần biết: con trỏ hàm.</strong> Một biến có thể giữ <em>địa chỉ của một hàm</em>, và gọi hàm thông qua biến đó. Bảng vector hoạt động hệt như vậy, chỉ khác là “biến” nằm trong Flash và “gọi” là lệnh nhảy của CPU:</p>
<pre><code class="language-c">// Con trỏ hàm: một biến giữ ĐỊA CHỈ của một hàm. Bảng vector hoạt động giống vậy.
void isr_int0(void) { /* ... */ }
void (*h)(void) = isr_int0;     // h giữ địa chỉ của isr_int0
h();                            // gọi hàm thông qua địa chỉ: giống isr_int0();</code></pre>
<p>(đoạn này chỉ để hiểu cú pháp; demo 03 bên dưới dùng đúng cú pháp này.)</p>
<p><strong>Nhìn từ Node.js.</strong> Bảng vector giống một đối tượng <code>EventEmitter</code>: mỗi tên sự kiện ứng với một handler. Điểm khác quan trọng nằm ở chuyện sẽ xảy ra khi sự kiện đến mà <em>không có handler</em>:</p>
<pre><code class="language-js">// Nhìn từ Node.js: gần giống cách EventEmitter xử lý sự kiện
const { EventEmitter } = require('node:events');
const e = new EventEmitter();
e.on('nut-bam', () =&gt; console.log('có người bấm'));   // đăng ký handler = điền một ô vector
e.emit('nut-bam');                                    // ngắt xảy ra =&gt; handler chạy
e.emit('error', new Error('x'));                      // KHÔNG có handler cho "error" =&gt; Node ném lỗi, tiến trình chết</code></pre>
<p>(đoạn này chạy được bằng Node 22+; logic giống demo 03 bên dưới. Trong Node, phát sự kiện <code>error</code> mà không ai lắng nghe sẽ ném lỗi và làm chết tiến trình.) Trên AVR, chuyện tương tự xảy ra theo cách khác: chip <em>khởi động lại chương trình</em>.</p>
<h4>Bẫy kinh điển: bật ngắt mà quên viết ISR</h4>
<p>Theo avr-libc (thư viện C của AVR), ô vector không có ISR được nối tới <code>__bad_interrupt</code>, và hàm đó nhảy về địa chỉ 0. Kết quả là chương trình chạy lại từ đầu, giống như vừa reset, nhưng thực ra chỉ CPU quay về địa chỉ 0: các ngoại vi (timer, ngắt…) <em>không</em> bị reset phần cứng. Đây là “khởi động mềm”. Demo 03 mô hình hoá điều này bằng một bảng vector bằng con trỏ hàm: kịch bản A có ISR, kịch bản B quên ISR.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bấm nút ở D2</span><span class="lz-d">Chân đi xuống mức thấp, cờ ngắt INT0 được bật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CPU tra ô số 2</span><span class="lz-d">Nếu bit cho phép ngắt INT0 đang bật, CPU nhảy tới ô vector INT0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ô trống</span><span class="lz-d">Không có <code>ISR(INT0_vect)</code> nên ô được nối tới <code>__bad_interrupt</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhảy về địa chỉ 0</span><span class="lz-d">Chương trình chạy lại từ vector reset, như vừa khởi động.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">setup() chạy lại</span><span class="lz-d">Serial in lại dòng đầu; <code>loop()</code> bắt đầu từ đầu.</span></div>
</div>
<div class="out">=== Kịch bản A: có ISR cho INT0 ===
[BOOT #1] cấp điện: startup chạy, rồi setup()
t=1200 ms: bấm nút (chân D2 xuống mức thấp) =&gt; cờ INT0 được bật
   -&gt; chạy ISR INT0, xong rồi quay lại đúng chỗ đang chạy
…
Tổng số lần chạy startup: 1
…
=== Kịch bản B: bật INT0 nhưng QUÊN viết ISR ===
[BOOT #1] cấp điện: startup chạy, rồi setup()
t=1200 ms: bấm nút (chân D2 xuống mức thấp) =&gt; cờ INT0 được bật
   -&gt; ô vector INT0 trống: __bad_interrupt nhảy về 0x0000
[BOOT #2] khởi động mềm: startup chạy, rồi setup()
…
Tổng số lần chạy startup: 4</div>
<p>Kịch bản A: bấm nút ba lần, chương trình chạy ISR rồi tiếp tục; chỉ có một lần startup. Kịch bản B (quên ISR): mỗi lần bấm nút, startup chạy lại và <code>setup()</code> được gọi lại; tổng cộng bốn lần. Còn kịch bản C là phiên bản “nặng” với ngắt timer: vì ngắt timer lặp lại liên tục và <em>vẫn đang bật</em> sau lần khởi động mềm, chip không bao giờ đi tới <code>loop()</code>.</p>
<div class="out">=== Kịch bản C: bật ngắt tràn Timer1, QUÊN ISR (f_cpu = 16 MHz, không chia tần) ===
Chu kỳ tràn = 65536 x 1 / 16000000 Hz = 4.096 ms =&gt; tối đa 244.1 lần khởi động lại mỗi giây
[BOOT #1] cấp điện: startup chạy, rồi setup()
…
t=4.096 ms: Timer1 tràn, ô vector trống =&gt; nhảy về 0x0000 (TOIE1 vẫn đang bật vì ngoại vi không bị reset)
…
[BOOT #2] khởi động mềm: startup chạy, rồi setup()</div>
<p>Chu kỳ tràn <code>65536 x 1 / 16 000 000 = 4,096 ms</code> là kết quả phép tính trong demo với giả định Timer1 không chia tần và bỏ qua thời gian chạy mã khởi động; trên chip thật mã Arduino còn đổi cấu hình Timer1 trong <code>init()</code>, nên con số cụ thể sẽ khác, nhưng bản chất “tối đa vài trăm lần mỗi giây” thì giữ nguyên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật ngắt mà không có ISR làm chương trình tự khởi động lại.</strong> Triệu chứng: Serial Monitor in lại dòng đầu liên tục, hoặc đèn nhấp nháy theo chu kỳ lạ, <code>loop()</code> chạy rất ít. Nguyên nhân: ô vector trống nối tới địa chỉ 0. Cách tránh: mỗi ngắt bạn bật (bit <code>xxIE</code> trong thanh ghi mặt nạ ngắt) phải có một <code>ISR(xxx_vect)</code> tương ứng; nếu mới thử thì viết ISR rỗng. Có thể dùng <code>ISR(BADISR_vect)</code> để bắt mọi ngắt chưa có chủ khi gỡ lỗi (tên macro theo avr-libc).</p></div>
<p>Chi tiết cách viết ISR đúng (ngắn, dùng <code>volatile</code>, tắt ngắt tạm) nằm ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3</a>.</p>

<h3>4. Mã khởi động: chép .data, xoá .bss, đặt ngăn xếp</h3>
<p>Vector reset nhảy tới <strong>mã khởi động (startup code)</strong>, đoạn hợp ngữ nhỏ do thư viện avr-libc gắn vào mọi chương trình, trước <code>main()</code>. Nó phải làm các việc mà ngôn ngữ C <em>hứa</em> với bạn nhưng phần cứng không tự làm. Bài 5.4 đã dạy chương trình chia thành các ngăn: <code>.text</code> (mã), <code>.data</code> (biến toàn cục có giá trị đầu), <code>.bss</code> (biến toàn cục không giá trị đầu). Giờ ta xem ai biến chúng thành hiện thực lúc chạy.</p>
<h4>Vì sao cần chép .data từ Flash sang RAM</h4>
<p>Bạn viết <code>int counter = 5;</code> ở ngoài mọi hàm. Số 5 phải sống sót khi tắt điện, nên nằm trong <em>Flash</em> (không mất dữ liệu). Nhưng biến này lại được sửa lúc chạy (<code>counter++</code>), và Flash không ghi từng byte tuỳ ý được, nên biến thật phải ở <em>RAM</em>. Mà RAM thì mất sạch khi tắt điện và, lúc vừa cấp điện, <strong>chứa giá trị rác không đoán trước được</strong>. Giải pháp: Flash giữ “bản gốc”, mã khởi động chép bản gốc sang RAM. Liên tưởng: bản gốc bài thi để trong tủ hồ sơ (Flash); mỗi buổi thi photo ra một bản cho thí sinh làm (RAM), làm xong bản photo bỏ đi, bản gốc vẫn nguyên.</p>
<h4>Vì sao cần xoá .bss</h4>
<p>Ngôn ngữ C bảo đảm: biến toàn cục (và biến <code>static</code>) không gán giá trị đầu thì bằng 0. RAM lúc cấp điện là rác, nên mã khởi động phải ghi 0 lên cả vùng <code>.bss</code>. Nhờ đó <code>int table[100];</code> không tốn Flash cho 100 số 0, chỉ tốn một dòng “cần 200 byte RAM, ghi 0 lúc khởi động” (bài 5.4).</p>
<h4>Các bước, kể bằng C</h4>
<pre><code class="language-c">// Việc mã khởi động làm, kể bằng C (thật ra nó viết bằng hợp ngữ AVR; tên mốc là của avr-libc/trình liên kết)
void reset_handler(void) {
  asm("clr r1");                               // r1 = "thanh ghi số 0" mà trình biên dịch C giả định luôn bằng 0
  SREG = 0;                                    // cờ trạng thái về 0, trong đó bit I = 0: ngắt đang TẮT
  SP = RAMEND;                                 // ngăn xếp bắt đầu ở đỉnh RAM (0x08FF), lớn dần xuống
  for (src = __data_load_start, dst = __data_start; dst &lt; __data_end; )
    *dst++ = *src++;                           // chép .data từ Flash sang RAM
  for (dst = __bss_start; dst &lt; __bss_end; )
    *dst++ = 0;                                // ghi 0 lên .bss
  call_global_constructors();                  // C++: chạy hàm tạo của đối tượng toàn cục
  main();                                      // vào chương trình
  cli();                                       // nếu main() trả về: tắt ngắt
  for (;;) { }                                 // ...rồi đứng yên vô hạn
}</code></pre>
<p>(đoạn này chỉ là cách kể: thật ra nó viết bằng hợp ngữ AVR, tên mốc <code>__data_start</code>, <code>__bss_end</code>… do trình liên kết tạo; chỉ có <code>main()</code> là mã bạn thấy được trên máy.) Hai chi tiết nhỏ: <code>SP</code> (stack pointer, con trỏ ngăn xếp) là thanh ghi chỉ ra “đỉnh” ngăn xếp, nơi biến cục bộ và địa chỉ quay về nằm; trên AVR ngăn xếp bắt đầu ở đỉnh SRAM (<code>RAMEND</code> = 0x08FF với ATmega328P, SRAM 0x0100–0x08FF) và lớn dần xuống thấp. Còn việc đặt bit <code>I</code> trong <code>SREG</code> bằng 0 nghĩa là ngắt đang <em>tắt</em>; chúng chỉ được bật lại khi <code>init()</code> gọi <code>sei()</code> (mục 5).</p>
<p>Toàn bộ chuyện chép và xoá ở trên diễn ra trong SRAM của ATmega328P. Bản đồ của nó, từ địa chỉ cao xuống thấp:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">0x08FF (RAMEND)</span><span class="lz-v">Đỉnh RAM. Ngăn xếp (stack) bắt đầu từ đây và lớn dần xuống thấp mỗi lần gọi hàm.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng trống</span><span class="lz-v">Khoảng giữa ngăn xếp (lớn xuống) và heap (lớn lên). Hết khoảng này là hai bên đè nhau (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Heap</span><span class="lz-v">Vùng cấp phát động (<code>malloc</code>, <code>String</code>), lớn dần lên cao.</span></div>
<div class="lz-layer"><span class="lz-k">.bss</span><span class="lz-v">Biến toàn cục không giá trị đầu; mã khởi động ghi 0.</span></div>
<div class="lz-layer"><span class="lz-k">.data (từ 0x0100)</span><span class="lz-v">Biến toàn cục có giá trị đầu; mã khởi động chép từ Flash sang.</span></div>
</div>
<h4>Xem tận mắt bằng mô hình</h4>
<p>Demo 02 dựng “RAM” và “Flash” bằng hai mảng C và chạy lại đúng hai vòng lặp trên. <strong>Giả định:</strong> bố trí biến tự đặt (<code>.data</code> 4 byte gồm <code>counter</code>, <code>led_pin</code>, <code>brightness</code>; <code>.bss</code> 13 byte gồm <code>samples[4]</code>, <code>flag</code>, <code>ticks</code>), và “rác” sinh bằng một công thức cố định để mỗi lần chạy đều ra đúng cùng một dãy (chip thật thì rác khác nhau mỗi lần). Ở dưới là khởi động đúng:</p>
<div class="out">Bố trí giả định: .data = 4 byte, .bss = 13 byte, RAM tổng = 2048 byte (RAMEND = 0x08FF)
…
=== Khởi động đúng ===
1) Vừa cấp điện (RAM chứa rác):
  0x0100: DC 04 65 AA | 1F AD 1D 5A DA E5 AC 1B 1E 5F 13 70   (4 byte .data trước dấu |, phần sau là .bss)
2) Sau __do_copy_data (chép 4 byte từ Flash):
  0x0100: 05 00 0D 80 | 1F AD 1D 5A DA E5 AC 1B 1E 5F 13 70   (4 byte .data trước dấu |, phần sau là .bss)
3) Sau __do_clear_bss (ghi 0 lên 13 byte):
  0x0100: 05 00 0D 80 | 00 00 00 00 00 00 00 00 00 00 00 00   (4 byte .data trước dấu |, phần sau là .bss)
4) Gọi main():
  main() đọc: counter=5  led_pin=13  brightness=128  samples[0]=0  flag=0  ticks=0</div>
<p>Đọc dòng 1: RAM bắt đầu bằng <code>DC 04 65 AA 1F AD…</code>, toàn rác. Sau <code>copy_data</code> bốn byte đầu thành <code>05 00 0D 80</code>: số 5 viết hai byte (AVR xếp byte thấp trước nên 5 là <code>05 00</code>), 13 là <code>0D</code>, 128 là <code>80</code>. Sau <code>clear_bss</code> mười ba byte còn lại về 0. Chỉ khi đó <code>main()</code> mới đọc được các giá trị đẹp.</p>
<p><strong>Nếu… thì sao: quên một trong hai bước.</strong> Đây là cái giá của việc không có mã khởi động (ví dụ khi bạn tự viết hệ thống từ đầu và quên gọi nó):</p>
<div class="out">=== Nếu quên copy_data ===
…
2) BỎ bước copy_data
3) Sau __do_clear_bss (ghi 0 lên 13 byte):
  0x0100: DC 04 65 AA | 00 00 00 00 00 00 00 00 00 00 00 00   (4 byte .data trước dấu |, phần sau là .bss)
4) Gọi main():
  main() đọc: counter=1244  led_pin=101  brightness=170  samples[0]=0  flag=0  ticks=0
…
=== Nếu quên clear_bss ===
…
3) BỎ bước clear_bss
4) Gọi main():
  main() đọc: counter=5  led_pin=13  brightness=128  samples[0]=44319  flag=30  ticks=2037388127</div>
<p>Quên <code>copy_data</code>: <code>counter</code> biến thành 1244, <code>led_pin</code> thành 101, đèn nháy ở chân lạ. Quên <code>clear_bss</code>: biến “chưa gán” <code>ticks</code> thành hơn hai tỉ, <code>flag</code> thành 30. Điều đáng sợ là các lỗi này không báo gì, chỉ cho kết quả sai.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Biến toàn cục tự bằng 0” là nhờ mã khởi động, không phải phép màu; biến cục bộ thì KHÔNG như vậy.</strong> <code>int x;</code> ngoài hàm thì bằng 0; <code>int x;</code> trong hàm nằm trên ngăn xếp và chứa rác của lần dùng trước. Đọc nó trước khi gán là lỗi kinh điển, và Wokwi hay các bộ mô phỏng có thể khởi tạo RAM bằng 0 nên che mất lỗi này; lên board thật mới lộ. Quy tắc: luôn gán giá trị đầu cho biến cục bộ, và bật cảnh báo <code>-Wall</code> để trình biên dịch nhắc “có thể dùng khi chưa khởi tạo”.</p></div>
<div class="callout ok"><p><strong>Một ngăn thứ tư: <code>.noinit</code>.</strong> avr-libc cho phép đặt biến vào ngăn <code>.noinit</code> bằng <code>__attribute__((section(".noinit")))</code>; mã khởi động bỏ qua ngăn này, nên giá trị thường còn lại sau reset “ấm” (watchdog, nút reset) nhưng mất sau khi tắt điện. Người ta dùng nó để lưu lý do reset hoặc bộ đếm khởi động. Đừng tin nó như EEPROM: sau khi mất điện, nội dung là rác.</p></div>
<h4>Hàm tạo toàn cục (C++)</h4>
<p>Arduino viết bằng C++. Đối tượng toàn cục như <code>Serial</code> cần được “dựng” trước khi dùng, nên bước cuối của mã khởi động là gọi các <strong>hàm tạo (constructor)</strong> của mọi đối tượng toàn cục, vẫn <em>trước</em> <code>main()</code>. Bạn sẽ thấy điều này ở sketch A (mục 9) và ở dòng đầu tiên của demo 04 ở mục sau.</p>

<h3>5. main() ẩn của Arduino: ai gọi setup() và loop()?</h3>
<p>Mã khởi động kết thúc bằng một lệnh gọi <code>main()</code>. Bạn chưa từng viết hàm này trong sketch, vì Arduino đã viết sẵn trong lõi (core) của nó, tệp <code>main.cpp</code>. Đây là toàn bộ (rút gọn):</p>
<pre><code class="language-cpp">// cores/arduino/main.cpp của Arduino AVR (rút gọn)
int main(void) {
  init();                      // wiring.c: bật ngắt, cấu hình Timer0/1/2 và ADC
  initVariant();               // chỗ để từng board tinh chỉnh thêm
  setup();                     // hàm của BẠN, chạy một lần
  for (;;) {
    loop();                    // hàm của BẠN, chạy mãi
    if (serialEventRun) serialEventRun();   // hàm tuỳ chọn serialEvent()
  }
  return 0;
}</code></pre>
<p>(đoạn này là mã của Arduino, bạn không cần chép; xem 🔌 để tự viết <code>main()</code> thử; logic giống demo 04 bên dưới.) Điều rất quan trọng: <code>setup()</code> và <code>loop()</code> chỉ là hai hàm bình thường, được gọi bởi một vòng <code>for (;;)</code> vô hạn. Không có phép màu nào “tự lặp” ở đây. Demo 04 viết lại đúng khung này bằng C thuần và chạy trên máy tính, thêm một hàm chạy trước <code>main()</code> để mô phỏng hàm tạo toàn cục:</p>
<div class="out"> 1. [trước main] hàm tạo của đối tượng toàn cục chạy (Serial, và đối tượng của bạn)
 2. [lõi] main() bắt đầu (startup đã chép .data, xoá .bss xong)
 3. [lõi] init(): sei() bật ngắt, cấu hình Timer0/1/2 và ADC
 4. [lõi] initVariant(): chỗ để board đặc biệt tinh chỉnh (UNO để trống)
 5. [sketch] setup() chạy đúng một lần
 6. [sketch] loop() vòng 1
 7. [sketch] loop() vòng 2
 8. [sketch] loop() vòng 3
 9. (trên chip: không bao giờ tới đây; trên máy tính ta dừng sau 3 vòng)</div>
<p>Đọc thứ tự: hàm tạo toàn cục chạy <em>trước</em> <code>main()</code> (dòng 1); <code>init()</code> chạy trước <code>setup()</code> (dòng 3 so với dòng 5). Trên máy tính ta cho dừng sau ba vòng bằng một lệnh <code>break</code>; trên chip không có lệnh đó, nên dòng “9” không bao giờ xuất hiện.</p>
<h4>init(): chuyện lặng lẽ xảy ra trước setup()</h4>
<p>Hàm <code>init()</code> nằm trong tệp <code>wiring.c</code> của lõi Arduino. Nó cấu hình ngoại vi cho các hàm “dễ dùng” mà bạn đã gọi ở IOT102, và bật ngắt toàn cục:</p>
<pre><code class="language-cpp">// init() trong wiring.c (rút gọn, viết lại bằng dạng |= cho dễ đọc)
void init() {
  sei();                                         // BẬT ngắt toàn cục: bit I của SREG = 1
  TCCR0A |= (1 &lt;&lt; WGM01) | (1 &lt;&lt; WGM00);         // Timer0: chế độ Fast PWM
  TCCR0B |= (1 &lt;&lt; CS01) | (1 &lt;&lt; CS00);           // Timer0: chia tần 64
  TIMSK0 |= (1 &lt;&lt; TOIE0);                        // bật ngắt tràn Timer0 =&gt; nuôi millis()
  // ... Timer1 và Timer2 cấu hình cho PWM (chia 64)
  ADCSRA |= (1 &lt;&lt; ADPS2) | (1 &lt;&lt; ADPS1) | (1 &lt;&lt; ADPS0);   // ADC: chia tần 128
  ADCSRA |= (1 &lt;&lt; ADEN);                         // bật bộ ADC
  UCSR0B = 0;                                    // bootloader nối chân 0, 1 vào UART; ngắt ra để dùng làm chân thường
}</code></pre>
<p>(đoạn này chạy trên chip; viết lại từ mã của Arduino, logic giống demo 05 bên dưới.) Bốn việc đáng nhớ:</p>
<ul>
<li><strong><code>sei()</code> bật ngắt toàn cục.</strong> Sau reset, bit I của SREG bằng 0 (mục 4). Khi <code>setup()</code> bắt đầu, ngắt <em>đã bật</em>. Bạn sẽ tự đo điều này ở sketch A.</li>
<li><strong>Timer0 chia 64 và ngắt tràn.</strong> Đây là nhịp tim của <code>millis()</code> và <code>delay()</code>. Demo 05 bên dưới tính ra tần số của nó.</li>
<li><strong>Timer1 và Timer2 cấu hình cho PWM</strong>, để <code>analogWrite()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>) chạy ngay không cần bạn khởi tạo gì.</li>
<li><strong>ADC bật sẵn, UART tắt.</strong> <code>analogRead()</code> dùng ADC đã bật; <code>UCSR0B = 0</code> ngắt chân 0 và 1 khỏi UART để dùng như chân số thường (bạn gọi <code>Serial.begin()</code> thì chúng nối lại).</li>
</ul>
<h4>Timer0 và millis(): ISR chạy mỗi 1,024 ms</h4>
<p><strong>Bên trong chip.</strong> Timer0 là một bộ đếm 8 bit: đếm 0, 1, 2… 255 rồi tràn (overflow) về 0. Xung nhịp 16 MHz đi qua bộ chia 64 nên bộ đếm tăng 250 000 lần mỗi giây; tràn sau 256 nhịp. Mỗi lần tràn kéo cờ ngắt, và CPU nhảy vào vector TIMER0_OVF (ô số 17 ở demo 01, byte 0x0040) để chạy một hàm ISR của Arduino cộng thêm vào biến <code>timer0_millis</code>. Nhưng một lần tràn dài 1,024 ms chứ không phải đúng 1 ms, nên Arduino cộng dồn phần lẻ. Demo 05 lặp lại đúng thuật toán đó trên máy tính, giả định F_CPU là 16 MHz:</p>
<div class="out">=== Timer0 trên UNO (16 MHz, chia 64, 8 bit) ===
Tần số đếm = 16 MHz / 64 = 250000 Hz =&gt; mỗi nhịp 4.0 us
Một lần tràn = 256 nhịp = 1024 us = 1.024 ms
Số lần ISR chạy mỗi giây = 976.5625 lần (ISR này chạy MỖI LẦN, lặng lẽ, từ lúc init() chạy)
MILLIS_INC = 1, FRACT_INC = 3, FRACT_MAX = 125
…
=== millis() so với thời gian thật ===
so lan tran | thoi gian that (ms) | millis()
          1 |               1.024 |        1
         10 |              10.240 |       10
        100 |             102.400 |      102
        977 |            1000.448 |     1000
       9766 |           10000.384 |    10000
      97657 |          100000.768 |   100000
…
Mỗi lần tràn cộng 1 ms, cộng dồn phần lẻ; cứ khoảng 41.67 lần tràn lại bù thêm 1 ms
Trung bình mỗi lần tràn: 1 + 3/125 = 1.024 ms
…
=== Khi nào millis() và micros() tràn số? (kiểu unsigned long 32 bit trên AVR) ===
millis(): 2^32 ms = 4294967296 ms = 49.71 ngày
micros(): 2^32 us = 4295 s = 71.58 phút
Phép trừ vẫn đúng qua chỗ tràn: truoc=4294967290, sau=14, sau - truoc = 20</div>
<p>Đọc kết quả: mỗi giây chip phải chạy ISR này khoảng 976,56 lần, lặng lẽ, từ lúc <code>init()</code> chạy. Cứ khoảng 41,67 lần tràn, <code>millis()</code> được cộng thêm 1 ms để bù, nên sau 100 000 ms thật thì <code>millis()</code> báo đúng 100 000. Hệ quả thực tế:</p>
<ul>
<li><code>delay()</code> và <code>millis()</code> chỉ đúng khi ngắt đang bật. Nếu bạn gọi <code>noInterrupts()</code> quá lâu, Timer0 tràn mà ISR không chạy và <code>millis()</code> trôi chậm (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3</a>).</li>
<li>Mỗi ISR này tốn một ít thời gian CPU, nên Arduino không “miễn phí”: một phần thời gian CPU luôn dành cho <code>millis()</code>.</li>
<li><code>millis()</code> kiểu <code>unsigned long</code> 32 bit sẽ tràn sau khoảng 49,71 ngày. Phép trừ <code>millis() - mocTruoc</code> vẫn đúng qua chỗ tràn (dòng cuối của demo), nên mẫu <code>millis()</code> bạn học ở ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a> an toàn nếu bạn luôn <em>trừ</em> chứ không <em>so sánh trực tiếp</em> hai mốc thời gian.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi delay() hay millis() trong hàm tạo của đối tượng toàn cục.</strong> Hàm tạo toàn cục chạy <em>trước</em> <code>main()</code>, nghĩa là trước <code>init()</code>: Timer0 chưa chạy, ngắt còn tắt, nên <code>delay()</code> đợi một thời gian không bao giờ trôi qua và chương trình treo. Triệu chứng: board đứng im ngay từ đầu, <code>setup()</code> không bao giờ chạy. Cách tránh: trong hàm tạo chỉ gán giá trị đơn giản; đặt việc cần thời gian (khởi tạo cảm biến, <code>delay()</code>) vào hàm <code>begin()</code> và gọi từ <code>setup()</code>. Đó là lý do hầu hết thư viện Arduino đều có hàm <code>begin()</code>, như <code>Serial.begin()</code> hay <code>lcd.begin()</code>.</p></div>
<div class="callout ok"><p><strong>Cùng ý tưởng ở chip khác.</strong> ESP32 không có một <code>main()</code> kiểu này: Arduino-ESP32 tạo một <em>task</em> của FreeRTOS tên là <code>loopTask</code> và task đó gọi <code>setup()</code> rồi lặp <code>loop()</code> (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a>). STM32 thì bạn tự viết <code>main()</code>, mã khởi động của hãng chép <code>.data</code>, xoá <code>.bss</code> rồi gọi nó. Bảng so sánh ở mục 7.</p></div>

<h3>6. Brown-out: khi điện áp tụt mà chưa tắt hẳn</h3>
<p><strong>Liên tưởng đời thường.</strong> Nhà bạn có máy lạnh. Mỗi khi máy nén khởi động, đèn trong phòng chớp mờ một chút: điện áp trong nhà tụt tạm thời vì máy lạnh hút dòng lớn. Với bóng đèn đó chỉ là chớp; với vi điều khiển, tụt áp có thể làm CPU đọc sai lệnh hoặc ghi hỏng dữ liệu, mà bạn không hề biết. <strong>Brown-out</strong> (nghĩa đen “điện bị mờ”) là tình trạng điện áp tụt thấp hơn mức đảm bảo nhưng chưa về 0.</p>
<p><strong>Cách chip tự bảo vệ.</strong> Chip có <strong>brown-out detector (BOD, mạch phát hiện sụt áp)</strong>: một bộ so sánh liên tục đo Vcc so với một điện áp chuẩn bên trong. Nếu Vcc tụt dưới mức đã chọn, nó giữ chip ở trạng thái reset (đặt cờ BORF); khi điện áp hồi lên trên mức đó (cộng một khoảng trễ nhỏ để không bật tắt liên tục), chip thoát reset và khởi động như lúc cấp điện. Mức này chọn bằng ba bit fuse <strong>BODLEVEL</strong> của ATmega328P:</p>
<table>
<thead><tr><th>BODLEVEL (2:0)</th><th>Hành vi</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td>111</td><td>BOD tắt</td><td>Nguồn rất ổn định, hoặc cần tiết kiệm tối đa dòng điện lúc ngủ</td></tr>
<tr><td>110</td><td>Reset khi Vcc dưới khoảng 1,8 V</td><td>Chạy tốc độ thấp bằng pin, nguồn thấp</td></tr>
<tr><td>101</td><td>Reset khi Vcc dưới khoảng 2,7 V</td><td>Nguồn 3,3 V, tốc độ vừa</td></tr>
<tr><td>100</td><td>Reset khi Vcc dưới khoảng 4,3 V</td><td>Nguồn 5 V, chạy nhanh như UNO</td></tr>
</tbody>
</table>
<p>(Các mức 1,8 V, 2,7 V và 4,3 V theo datasheet ATmega328P; thực tế có dung sai theo nhiệt độ và theo từng chip. Theo cấu hình fuse trong tệp <code>boards.txt</code> của Arduino AVR core, UNO thường được đặt BODLEVEL = 101, tức khoảng 2,7 V; bạn có thể mở tệp này để đối chiếu.)</p>
<p><strong>Vì sao hàng 100 ghi “chạy nhanh như UNO” mà UNO lại đặt 101?</strong> Đây là chỗ dễ thấy mâu thuẫn. Biểu đồ “tần số tối đa theo điện áp” trong datasheet ATmega328P là một đường thẳng nối hai điểm: 10 MHz ở 2,7 V và 20 MHz ở 4,5 V. Nội suy tuyến tính, 16 MHz cần khoảng 2,7 + (16 − 10)/(20 − 10) × (4,5 − 2,7) ≈ 3,8 V trở lên. Mức BOD 2,7 V của UNO thấp hơn mức đó, nên khi Vcc tụt xuống khoảng 3 V, chip vẫn chưa bị reset mà đã chạy 16 MHz ở điện áp không còn đảm bảo: BOD 2,7 V <em>không</em> bảo vệ được ở 16 MHz. Chỉ mức 4,3 V (hàng 100) mới đủ an toàn cho tốc độ này. Đó cũng là lý do demo 06 dùng vạch “an toàn” 4,5 V, mức datasheet đảm bảo chạy 20 MHz, nghiêm hơn mức tối thiểu 3,8 V cho chắc.</p>
<p><strong>Vì sao phải có BOD.</strong> Có hai rủi ro khi điện áp thấp: CPU chạy sai (mạch số cần điện áp tối thiểu để chạy đúng ở từng tốc độ; datasheet có biểu đồ tần số tối đa theo điện áp: điện áp càng thấp thì tần số tối đa càng thấp) và ghi EEPROM hỏng (datasheet nói rõ rủi ro này). ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Đã học ở IOT102 9.1</a> bạn ghi EEPROM (<code>EEPROM.put()</code>, <code>EEPROM.update()</code>) để lưu thiết lập sống sót qua mất điện; nếu điện sập đúng lúc đang ghi mà không có BOD, ô nhớ có thể hỏng và bạn đọc ra giá trị lạ. Cách khuyến nghị của datasheet là giữ chip ở trạng thái reset khi nguồn không đủ, và bật BOD là một cách làm điều đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Vcc tụt</span><span class="lz-d">Động cơ khởi động hoặc pin yếu kéo Vcc xuống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ so sánh trong chip</span><span class="lz-d">Liên tục so Vcc với điện áp chuẩn bên trong và với mức BODLEVEL.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giữ reset</span><span class="lz-d">Vcc dưới mức: CPU dừng, cờ BORF bật. Chương trình không chạy khi điện yếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Điện hồi phục</span><span class="lz-d">Vcc vượt mức cộng một khoảng trễ nhỏ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thả reset</span><span class="lz-d">Chip khởi động lại từ vector reset, như lúc cấp điện.</span></div>
</div>
<h4>Vì sao động cơ làm tụt áp: một phép tính</h4>
<p>Nguồn không phải là “nguồn lý tưởng”: cáp USB, cổng USB, dây nối đều có điện trở nhỏ. Dòng điện chảy qua chúng làm tụt áp: Vcc = Vs − I × Rs (định luật Ohm, ↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>). Demo 06 tính với <strong>giả định</strong>: nguồn 5,0 V, nội trở tổng cộng của cáp và cổng USB 1,0 Ω, rồi tải có điện trở khác nhau (tải càng nhỏ hút dòng càng lớn, như động cơ lúc khởi động):</p>
<div class="out">=== A. Vì sao động cơ khởi động làm tụt Vcc: V = Vs - I x Rs (giả định Vs = 5,0 V, Rs = 1,0 ohm gồm cáp + cổng USB) ===
tai (ohm) | dong I (A) | Vcc tren board (V) | so voi BOD 4,3 V
    100.0 |      0.050 |              4.950 | con tren nguong
     20.0 |      0.238 |              4.762 | con tren nguong
     10.0 |      0.455 |              4.545 | con tren nguong
      5.0 |      0.833 |              4.167 | THAP HON =&gt; reset
      3.3 |      1.163 |              3.837 | THAP HON =&gt; reset</div>
<p>Với tải 5 Ω (dòng 0,833 A), Vcc trên board tụt còn 4,167 V, thấp hơn ngưỡng BOD 4,3 V. Nhưng nếu BOD đặt 2,7 V, chip vẫn chạy, nhưng ở 16 MHz với điện áp thấp như vậy có thể chạy sai mà không báo (mục dưới). Các con số này chỉ minh hoạ nguyên lý; nội trở và dòng thực tế của nguồn bạn phụ thuộc cáp và bộ nguồn, bạn có thể đo bằng đồng hồ vạn năng (↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>).</p>
<p><strong>Tụ lọc nguồn cứu bằng cách nào.</strong> Tụ điện (↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>) như một cái thùng nước nhỏ đặt cạnh vòi: khi vòi chính chậm hơn nhu cầu, thùng cấp bù. Công thức giữ áp trong khoảng thời gian ngắn: t = C × ΔV / I. Với giả định board hút 0,05 A và cho phép tụt 0,5 V:</p>
<div class="out">=== B. Tụ lọc nguồn giữ áp được bao lâu: t = C x dV / I (giả định board hút 0,05 A, cho phép tụt dV = 0,5 V) ===
C =  100 uF  =&gt;  t = 1.00 ms
C =  470 uF  =&gt;  t = 4.70 ms
C = 1000 uF  =&gt;  t = 10.00 ms</div>
<p>Tụ lớn hơn giữ được lâu hơn. Đó là lý do mạch động cơ thường có tụ vài trăm µF đặt sát chân nguồn của vi điều khiển.</p>
<h4>Ba cách đặt BOD trên cùng một đường cong điện áp</h4>
<p>Demo 06 phần C chạy cùng một “lịch sử điện áp” qua ba cấu hình. Đường cong giả định: cấp điện (0 lên 5 V trong 100 ms), động cơ khởi động làm điện áp tụt xuống 3,6 V trong 30 ms (ở 310–340 ms), rồi pin yếu dần (từ 5 V ở 600 ms xuống 2 V ở 1000 ms). Mô hình dùng ngưỡng Power-on Reset giả định 1,4 V, độ trễ 50 mV và mức 4,5 V làm vạch “chạy 16 MHz còn an toàn”, chọn thận trọng (mức tối thiểu thực cho 16 MHz khoảng 3,8 V, xem phần BODLEVEL ở trên); các số này là giả định cho ví dụ, không phải số datasheet.</p>
<div class="out">=== C. Cùng một đường cong Vcc, ba cách đặt BOD ===
…
--- BOD TẮT (BODLEVEL = 111) ---
t=  28 ms  Vcc=1400 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
Số lần bị giữ reset sau khi đã chạy: 0 | CPU chạy tổng 973 ms, trong đó 439 ms khi Vcc &lt; 4500 mV
…
--- BOD 2,7 V (BODLEVEL = 101) ---
t=  55 ms  Vcc=2750 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 911 ms  Vcc=2668 mV  =&gt; GIỮ RESET (CPU dừng)
Số lần bị giữ reset sau khi đã chạy: 1 | CPU chạy tổng 856 ms, trong đó 322 ms khi Vcc &lt; 4500 mV
…
--- BOD 4,3 V (BODLEVEL = 100) ---
t=  87 ms  Vcc=4350 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 306 ms  Vcc=4160 mV  =&gt; GIỮ RESET (CPU dừng)
t= 346 ms  Vcc=4440 mV  =&gt; THẢ RESET (CPU bắt đầu chạy từ vector 0)
t= 697 ms  Vcc=4273 mV  =&gt; GIỮ RESET (CPU dừng)
Số lần bị giữ reset sau khi đã chạy: 2 | CPU chạy tổng 570 ms, trong đó 36 ms khi Vcc &lt; 4500 mV</div>
<p>Kết quả đáng suy nghĩ: BOD tắt thì CPU chạy xuyên suốt, kể cả 439 ms lúc điện áp dưới vạch an toàn, nên có thể chạy sai mà không ai biết. BOD 2,7 V bắt được pin yếu nhưng bỏ qua cú tụt do động cơ (3,6 V vẫn trên 2,7 V). BOD 4,3 V bắt cả hai, nhưng reset hai lần: cái giá của việc “cẩn thận”. Chọn mức nào là bài toán thiết kế: nguồn bao nhiêu, tốc độ bao nhiêu, mất dữ liệu có chấp nhận được không.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng board tự reset là lỗi code.</strong> Khi board tự khởi động lại mỗi lần động cơ hoặc servo chạy, rất nhiều người lục lại code hàng giờ, trong khi nguyên nhân là nguồn. Cách nhận ra: lỗi xảy ra đúng lúc có tải lớn; bỏ tải đi thì hết; in lý do reset (BORF bật) ra Serial. Cách chữa: cấp điện riêng cho động cơ (chung mass với board), gắn tụ lọc, dùng nguồn đủ dòng, dây nguồn ngắn và đủ lớn; đừng nối động cơ thẳng vào chân vi điều khiển (dùng transistor/MOSFET, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, hoặc driver, relay module có cách ly, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a>). Động cơ, relay và cuộn dây đều là tải cảm: mắc thêm một <strong>diode bảo vệ (flyback), ví dụ 1N4007, ngược chiều song song với cuộn dây/động cơ</strong> (catot về phía dương nguồn). Lý do: cuộn cảm giữ dòng điện, nên khi bị ngắt đột ngột nó sinh một xung điện áp ngược rất lớn; nếu không có đường thoát, xung này có thể phá hỏng MOSFET hoặc chân vi điều khiển, và còn là nguồn nhiễu có thể gây reset thêm (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>).</p></div>
<div class="callout danger"><p><strong>An toàn điện.</strong> Mọi thực hành của bài chạy trên máy tính hoặc mô phỏng. Nếu có kit: không đo hay nối điện lưới 220 V khi chưa có người có chuyên môn hướng dẫn; dùng adapter đã đóng vỏ hoặc module relay cách ly. Pin LiPo cần mạch bảo vệ quá xả và quá dòng: brown-out detector của vi điều khiển bảo vệ <em>chương trình</em>, không bảo vệ <em>pin</em>. Chạm vào chân linh kiện cũng cần tránh tĩnh điện, nhất là với chip và mô-đun trần.</p></div>
<p>Phần thực hành thêm với Falstad nằm ở mục 🔌; những quy tắc làm sao cho thiết bị chạy tin cậy ngoài hiện trường (nguồn, watchdog, ghi nhật ký) sẽ được gom ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4</a>, còn mức tiêu thụ của BOD khi ngủ ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>.</p>

<h3>7. Cùng một câu hỏi ở ba họ chip: AVR, ARM Cortex-M, ESP32</h3>
<table>
<thead><tr><th>Câu hỏi</th><th>AVR (ATmega328P, UNO)</th><th>ARM Cortex-M (STM32)</th><th>ESP32</th></tr></thead>
<tbody>
<tr><td>Sau reset, CPU lấy gì đầu tiên?</td><td>Lệnh ở địa chỉ vector reset (0x0000, hoặc bootloader); đó là lệnh <code>JMP</code></td><td>Đọc hai số từ bảng vector: số đầu là giá trị ban đầu của con trỏ ngăn xếp, số thứ hai là địa chỉ hàm Reset_Handler</td><td>Mã cố định trong ROM của chip chạy trước, rồi nạp bootloader tầng hai từ Flash, rồi mới tới ứng dụng</td></tr>
<tr><td>Ai chép .data, xoá .bss?</td><td>Mã khởi động của avr-libc</td><td>Mã khởi động của hãng (<code>Reset_Handler</code> trong tệp startup), rồi gọi <code>main()</code></td><td>Mã khởi động của ESP-IDF</td></tr>
<tr><td>main() ở đâu?</td><td>Ẩn trong lõi Arduino, gọi <code>init()</code>, <code>setup()</code>, <code>loop()</code></td><td>Bạn tự viết (hoặc do công cụ như CubeMX sinh ra)</td><td>Arduino-ESP32 tạo task <code>loopTask</code> gọi <code>setup()</code> và <code>loop()</code></td></tr>
<tr><td>Brown-out</td><td>BOD, ba bit fuse BODLEVEL</td><td>Có BOR/PVD, chọn mức bằng cấu hình chip</td><td>Có brown-out detector, thường bật sẵn; hay thấy dòng “Brownout detector was triggered” khi nguồn yếu</td></tr>
<tr><td>Đọc lý do reset</td><td>Thanh ghi MCUSR</td><td>Cờ reset trong thanh ghi điều khiển xung nhịp/reset</td><td>Hàm <code>esp_reset_reason()</code> của ESP-IDF</td></tr>
</tbody>
</table>
<p>Ý chung: mọi chip đều có đủ năm khâu (giữ reset, chạy từ vector reset, mã khởi động, <code>main()</code>, giám sát nguồn); khác ở chi tiết và tên gọi. Bạn học một lần ở AVR rồi gặp lại ở chip khác, như bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> về ESP32.</p>

<h3>8. Chuyện thật: reset lặp đi lặp lại trên sao Hỏa, và dòng “Brownout detector was triggered”</h3>
<p><strong>Mars Pathfinder (1997).</strong> Tàu thăm dò sao Hỏa hạ cánh ngày 4/7/1997; vài ngày sau, khi bắt đầu thu dữ liệu khí tượng, nó tự khởi động lại nhiều lần giữa nhiệm vụ do <em>đảo ngược ưu tiên</em> (priority inversion) trong hệ điều hành VxWorks; các kỹ sư tìm nguyên nhân từ Trái Đất và sửa bằng cách bật <em>priority inheritance</em> từ xa. Cụ thể, tác vụ lập lịch bus bc_sched có một watchdog timer: nó thấy tác vụ quản lý bus dữ liệu (ưu tiên cao) không chạy xong đúng hạn vì bị tác vụ ưu tiên thấp chặn, kết luận là có chuyện nghiêm trọng và ra lệnh reset toàn hệ thống. Bạn có thể đọc bản kể lại của Mike Jones (ghi lại bài nói của Glenn Reeves, trưởng nhóm phần mềm tại JPL) ở thẻ nguồn cuối bài hoặc <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">tại đây</a>. Bài học liên quan trực tiếp tới bài này: <em>reset là triệu chứng, không phải nguyên nhân</em>, và đội kỹ sư lần ra lỗi từ xa dựa trên dữ liệu hệ thống đã ghi lại. Vì thế firmware thật luôn ghi lý do reset (mục 2) và gửi về. Phần kỹ thuật của đảo ngược ưu tiên nằm ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4</a>; watchdog ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a>.</p>
<p><strong>ESP32 trong nhà bạn.</strong> Khi bạn làm nhà thông minh với ESP32 ở chương sau, một dòng rất hay gặp trên Serial là <code>Brownout detector was triggered</code>: chip tự reset vì nguồn tụt. Thủ phạm thường là cáp USB mảnh hoặc cổng yếu, cộng với lúc Wi-Fi phát có dòng đỉnh lớn (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> nhắc “nguồn và dòng đỉnh Wi-Fi”). Cách xử lý đúng không phải tắt brown-out detector cho hết cảnh báo, mà là sửa nguồn: cáp tốt hơn, nguồn đủ dòng, thêm tụ lọc.</p>
<p>Hai chuyện cùng một bài học: <em>chip tự khởi động lại là chip đang tự cứu mình; việc của bạn là biết nó bị gì, không phải bịt miệng nó.</em></p>

<h3>9. Mã firmware: bốn sketch để thấy nó trên Wokwi</h3>
<p>Cả bốn sketch dán vào Wokwi Arduino UNO (mục 🔌). Sketch A cho bạn <em>đo</em> các dấu vết mà mã khởi động và <code>init()</code> để lại:</p>
<pre><code class="language-cpp">// Sketch A: nhìn dấu vết của mã khởi động
int counterData = 5;                  // .data: giá trị đầu 5 nằm trong Flash, chép sang RAM lúc khởi động
int counterBss;                       // .bss: không giá trị đầu =&gt; mã khởi động ghi 0
volatile uint8_t ctorRan = 0;         // volatile: bài 6.1; ở đây chỉ để trình biên dịch không bỏ
struct Probe { Probe() { ctorRan = 42; } } probe;   // hàm tạo toàn cục: chạy TRƯỚC main()

void setup() {
  Serial.begin(9600);
  Serial.print("counterData = ");  Serial.println(counterData);
  Serial.print("counterBss  = ");  Serial.println(counterBss);
  Serial.print("ctorRan     = ");  Serial.println(ctorRan);
  Serial.print("SREG I bit  = ");  Serial.println((SREG &amp; (1 &lt;&lt; SREG_I)) ? 1 : 0);
  Serial.print("addr data   = 0x"); Serial.println((unsigned int)&amp;counterData, HEX);
  Serial.print("addr bss    = 0x"); Serial.println((unsigned int)&amp;counterBss, HEX);
}
void loop() { }</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 02 ở trên: <code>.data</code> được chép, <code>.bss</code> bằng 0.) Giải thích vài cú pháp: <code>volatile</code> báo cho trình biên dịch “biến này có thể bị ai đó đổi ngoài mạch chương trình của bạn, đừng tối ưu bỏ” (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a>). <code>struct Probe { Probe() { … } } probe;</code> khai báo một kiểu có <em>hàm tạo</em> và ngay lập tức tạo đối tượng toàn cục tên <code>probe</code>; hàm tạo chạy trước <code>main()</code>. Dấu <code>&amp;counterData</code> là “lấy địa chỉ” (con trỏ): <code>int x; int *p = &amp;x;</code> cho <code>p</code> giữ địa chỉ của <code>x</code>. <code>(SREG &amp; (1 &lt;&lt; SREG_I))</code> là phép mặt nạ bit của bài 5.3, đọc bit I của thanh ghi trạng thái (bit 7).</p>
<p>Sketch B bỏ hẳn <code>setup()</code> và <code>loop()</code>, tự viết <code>main()</code> y như lõi Arduino:</p>
<pre><code class="language-cpp">// Sketch B: KHÔNG có setup() và loop(); tự viết main()
int main(void) {
  init();                             // thử thêm dấu // trước dòng này rồi chạy lại
  pinMode(LED_BUILTIN, OUTPUT);       // LED_BUILTIN = chân 13, đèn L trên board
  for (;;) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(500);
    digitalWrite(LED_BUILTIN, LOW);
    delay(500);
  }
}</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 04 ở trên: một vòng vô hạn gọi các việc.) Nếu bạn đặt <code>//</code> trước <code>init()</code>, Timer0 không bao giờ được cấu hình nên <code>delay()</code> đợi mãi: <code>delay()</code> đo thời gian bằng <code>micros()</code>, mà <code>micros()</code> dựa vào Timer0. Đây là cách “nhìn thấy” rằng <code>init()</code> là có thật.</p>
<p>Sketch C cố ý mắc bẫy ở mục 3: bật ngắt INT0 (nút ở chân D2) mà không viết ISR:</p>
<pre><code class="language-cpp">// Sketch C: bật ngắt INT0 mà quên viết ISR
void setup() {
  Serial.begin(9600);
  Serial.println("BOOT");
  pinMode(2, INPUT_PULLUP);           // nút nối D2 xuống GND; nhả ra thì chân lên mức cao
  EICRA = (1 &lt;&lt; ISC01);               // INT0 báo khi chân đi XUỐNG (cạnh xuống)
  EIMSK = (1 &lt;&lt; INT0);                // BẬT ngắt INT0, nhưng KHÔNG có ISR(INT0_vect) ở đâu cả
}
void loop() {
  Serial.println("loop running");
  delay(1000);
}
// Cách sửa: thêm hai dòng này ở ngoài mọi hàm
// volatile uint8_t bam = 0;
// ISR(INT0_vect) { bam++; }</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống kịch bản B của demo 03 ở trên.) <code>EICRA</code> chọn kiểu kích ngắt (bit <code>ISC01</code> bằng 1, <code>ISC00</code> bằng 0: cạnh xuống), <code>EIMSK</code> bật ngắt INT0. Bạn có thể đối chiếu tên thanh ghi trong datasheet, mục ngắt ngoài.</p>
<p>Sketch D đọc lý do reset ngay đầu <code>setup()</code>, theo phép giải mã của demo 07:</p>
<pre><code class="language-cpp">// Sketch D: đọc lý do reset ngay đầu setup()
void setup() {
  uint8_t m = MCUSR;                  // đọc cờ lý do reset
  MCUSR = 0;                          // xoá ngay để lần reset sau không bị lẫn
  Serial.begin(9600);
  Serial.print("MCUSR = 0x");  Serial.println(m, HEX);
  if (m &amp; (1 &lt;&lt; PORF))  Serial.println("power-on");
  if (m &amp; (1 &lt;&lt; EXTRF)) Serial.println("reset pin");
  if (m &amp; (1 &lt;&lt; BORF))  Serial.println("brown-out");
  if (m &amp; (1 &lt;&lt; WDRF))  Serial.println("watchdog");
  if (m == 0)           Serial.println("no flag set");
}
void loop() { }</code></pre>
<p>(đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 07 ở trên: cùng các bit PORF, EXTRF, BORF, WDRF.)</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần đăng nhập: Wokwi chạy dự án mới ngay trên trình duyệt (lưu hay chia sẻ mới cần tài khoản). Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, xoá mã mẫu và dán từng sketch. Bấm Start (nút tam giác xanh), mở khung Serial Monitor (cổng nối tiếp) phía dưới.</p>
<p><strong>(a) Sketch A: dấu vết của mã khởi động.</strong> Không cần nối thêm gì. <strong>Bạn sẽ thấy</strong> trên Serial Monitor: <code>counterData = 5</code> (giá trị đầu được chép từ Flash), <code>counterBss  = 0</code> (đã được ghi 0), <code>ctorRan     = 42</code> (hàm tạo toàn cục đã chạy trước <code>setup()</code>), <code>SREG I bit  = 1</code> (ngắt đã được <code>init()</code> bật) và hai địa chỉ nằm giữa <code>0x100</code> và <code>0x8FF</code>, tức là trong SRAM. Hai biến thường nằm sát nhau; nếu bạn thấy cái nào đứng trước cũng không sao, thứ tự trong cùng một vùng không được đảm bảo.</p>
<p><strong>(b) Sketch B: tự viết main().</strong> Dùng đèn L có sẵn trên board (chân 13). Nếu muốn thêm LED ngoài:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>LED</td><td>anode (chân dài, dương)</td><td>⇒ một đầu điện trở 220 Ω</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu còn lại</td><td>⇒ D13 của UNO</td></tr>
<tr><td>LED</td><td>cathode (chân âm)</td><td>⇒ GND của UNO</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> đèn sáng nửa giây rồi tắt nửa giây, như sketch Blink quen thuộc, dù trong mã không có <code>setup()</code> hay <code>loop()</code>. Rồi đặt <code>//</code> trước <code>init();</code> và chạy lại: đèn sáng lên rồi đứng im, không tắt nữa, vì <code>delay(500)</code> không bao giờ kết thúc. (Wokwi biên dịch bằng arduino-cli; nếu trình biên dịch báo lỗi trùng định nghĩa <code>main</code>, bỏ qua thí nghiệm này, các thí nghiệm khác không bị ảnh hưởng.)</p>
<p><strong>(c) Sketch C: ngắt thiếu ISR.</strong> Thêm một nút nhấn:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ nối với</th></tr></thead>
<tbody>
<tr><td>Nút nhấn (Pushbutton)</td><td>một chân (hiện tên 1.l trong Wokwi)</td><td>⇒ D2 của UNO</td></tr>
<tr><td>Nút nhấn</td><td>chân đối diện (2.l)</td><td>⇒ GND của UNO</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> dòng <code>BOOT</code> một lần, sau đó <code>loop running</code> mỗi giây. Mỗi lần bạn nhấn nút, dòng <code>BOOT</code> xuất hiện lại và đếm giây bắt đầu từ đầu, dù không ai bấm reset (nút bấm cơ khí có thể dội, nên đôi khi thấy <code>BOOT</code> hai lần, ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4</a>). Sau đó thêm hai dòng chú thích cuối sketch (<code>volatile uint8_t bam = 0;</code> và <code>ISR(INT0_vect) { bam++; }</code>) bằng cách xoá <code>//</code>, chạy lại: nhấn nút không còn in <code>BOOT</code> nữa.</p>
<p><strong>(d) Sketch D: đọc lý do reset.</strong> Không cần nối gì. <strong>Bạn sẽ thấy</strong> một dòng <code>MCUSR = 0x…</code> và, tuỳ giá trị, một dòng giải thích. Wokwi chạy thẳng firmware mà không có bootloader và không dựng lại đầy đủ cờ reset như chip thật, nên có thể bạn thấy <code>0x0</code> và dòng <code>no flag set</code>: điều này bình thường, đó là lý do bài kiểm bằng demo 07.</p>
<p><strong>(e) Falstad: tụt áp khi tải bật lên.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (không cần tài khoản). Dựng mạch: nguồn điện áp một chiều 5 V, nối tiếp một điện trở 1 Ω (đại diện nội trở cáp USB), nút giữa là “Vcc”; từ nút Vcc nối một công tắc rồi một điện trở 5 Ω xuống đất (đại diện động cơ), và một tụ 470 µF từ Vcc xuống đất. Chuột phải vào nút Vcc và chọn View in Scope để xem điện áp theo thời gian. <strong>Bạn sẽ thấy</strong> Vcc bằng 5 V khi công tắc mở; khi bấm đóng công tắc, Vcc tụt xuống còn khoảng 4,17 V (đúng phép tính 5 × 5 / (1 + 5) của demo 06), nhưng tụt <em>từ từ</em> chứ không đột ngột, vì tụ cấp bù (mục 6). Thử bỏ tụ: điện áp tụt tức thì. Thử đổi 5 Ω thành 50 Ω: tụt rất ít.</p>
<p><strong>(f) Tinkercad Circuits (nếu bám lab trường).</strong> <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> chạy được sketch A và D kiểu IOT102; nên dùng Wokwi cho sketch B và C.</p>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi không mô phỏng brown-out (điện áp luôn đủ), không mô phỏng bootloader, và RAM của nó thường bắt đầu bằng 0 trong khi RAM chip thật bắt đầu bằng rác. Bạn học được thứ tự khởi động và cách ngắt trống làm chip chạy lại; còn brown-out chỉ thấy bằng mô hình (demo 06) và mạch Falstad.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>) và Node 22+ cho đoạn mã Node. Đứng ở thư mục gốc dự án (thư mục có <code>chay/</code>), biên dịch và chạy demo 01:</p>
<pre><code class="language-bash"># Đứng ở thư mục gốc dự án (có thư mục chay/). Biên dịch và chạy demo 01:
cc -std=c11 -Wall -O2 -o chay/emb-5-5-khoi-dong/01-bang-vector chay/emb-5-5-khoi-dong/01-bang-vector.c -lm
./chay/emb-5-5-khoi-dong/01-bang-vector
# Chạy cả bảy demo một lượt (tệp run.sh sinh lại các tệp .txt)
sh chay/emb-5-5-khoi-dong/run.sh</code></pre>
<p>Làm tương tự cho <code>02-khoi-dong-gia</code>, <code>03-ngat-thieu-isr</code>, <code>04-main-an</code>, <code>05-timer0-millis</code>, <code>06-brown-out</code>, <code>07-nguyen-nhan-reset</code> (đổi tên tệp). Không có số ngẫu nhiên nên output của bạn khớp từng chữ với các khối ở trên. Demo 04 dùng <code>__attribute__((constructor))</code> của GCC/Clang để chạy một hàm trước <code>main()</code>; nếu bạn dùng trình biên dịch khác của Windows và báo lỗi, đổi nó thành lời gọi hàm thường ở đầu <code>main()</code>. Nếu console Windows hiện chữ tiếng Việt sai, gõ <code>chcp 65001</code> trước khi chạy.</p>
<p><strong>Thử sửa để thấy:</strong> trong <code>02-khoi-dong-gia.c</code>, đổi byte đầu của <code>flash_data_image</code> từ <code>0x05</code> thành <code>0x09</code>; chạy lại sẽ thấy <code>counter=9</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ghi lý do reset ở mọi bản firmware.</strong> Ngay đầu chương trình, đọc cờ reset (MCUSR trên AVR, <code>esp_reset_reason()</code> trên ESP32), lưu vào bộ nhớ không mất (hoặc ngăn <code>.noinit</code>) và gửi lên máy chủ kèm số lần khởi động. Một thiết bị “tự khởi động lại mỗi vài giờ” chỉ gỡ lỗi được khi bạn biết nó reset vì watchdog hay vì sụt áp.</li>
<li><strong>Chọn mức brown-out từ bảng điện áp, không từ thói quen.</strong> Kỹ sư đọc datasheet để biết điện áp tối thiểu cho tốc độ xung nhịp mình dùng, rồi chọn BOD cao hơn mức đó và thấp hơn điện áp nguồn tối thiểu; dùng IC giám sát nguồn riêng (reset supervisor) khi cần chính xác hơn.</li>
<li><strong>Review sơ đồ nguồn.</strong> Khi review mạch, người ta kiểm tụ lọc cạnh mỗi chân nguồn của chip, đường mass của động cơ tách khỏi mass của mạch số, và thử nghiệm “bật tải” ngoài đời (động cơ, Wi-Fi) với dao động ký để xem Vcc có tụt dưới ngưỡng không.</li>
<li><strong>Mỗi ngắt bật phải có ISR; tệp .map và cảnh báo của trình biên dịch giúp kiểm.</strong> Quy trình review có mục “mọi ngắt được bật đều có hàm xử lý”; một số đội còn đặt ISR bắt ngắt lạ để ghi log rồi reset có kiểm soát.</li>
<li><strong>Khởi tạo biến theo quy tắc.</strong> Chuẩn MISRA C (bộ quy tắc viết C cho hệ thống an toàn, dùng nhiều trong ô tô) có quy tắc cấm đọc biến tự động trước khi gán; công cụ phân tích tĩnh và cờ <code>-Wall -Wextra</code> kiểm tự động, và CI coi cảnh báo là lỗi.</li>
<li><strong>Giữ mã khởi động nhỏ, dễ đoán.</strong> Công việc nặng (cấu hình Wi-Fi, đọc cảm biến chậm) để sau khi hệ thống đã chạy; kiểm thử “mất điện đột ngột” và “nguồn tăng chậm” bằng bộ nguồn điều chỉnh được trước khi giao hàng.</li>
<li><strong>Kiểm thử trên máy tính.</strong> Hàm thuần như <code>ly_do_reset()</code> viết bằng C chuẩn, chạy kiểm thử tự động ngay trên máy (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>); chỉ phần chạm phần cứng mới cần board.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Từ lúc cấp điện tới khi <code>main()</code> chạy, chuyện gì xảy ra?”</strong> Trả lời: mạch Power-on Reset giữ chip ở trạng thái reset tới khi điện áp đủ và xung nhịp ổn định; CPU rồi lấy lệnh ở vector reset, ô này chứa lệnh nhảy tới mã khởi động; mã khởi động đặt con trỏ ngăn xếp, chép <code>.data</code> từ Flash sang RAM, ghi 0 lên <code>.bss</code>, chạy hàm tạo toàn cục (C++), rồi gọi <code>main()</code>.</li>
<li><strong>“Vì sao biến toàn cục không gán lại bằng 0 còn biến cục bộ thì không?”</strong> Trả lời: biến toàn cục (và <code>static</code>) không giá trị đầu nằm ở <code>.bss</code>, mã khởi động ghi 0 lên đó vì RAM lúc cấp điện chứa giá trị tuỳ ý; biến cục bộ nằm trên ngăn xếp, chỉ chứa dữ liệu còn sót lại, nên phải tự gán.</li>
<li><strong>“Brown-out là gì, vì sao nên bật brown-out detector với thiết bị có ghi EEPROM hoặc Flash?”</strong> Trả lời: brown-out là điện áp tụt dưới mức đảm bảo nhưng chưa về 0; lúc đó CPU có thể chạy sai và thao tác ghi bộ nhớ có thể làm hỏng dữ liệu. BOD giữ chip ở trạng thái reset cho tới khi điện áp hồi phục, nên chương trình không chạy khi điện không đủ. Nó bảo vệ chương trình, không thay thế việc sửa nguồn.</li>
</ol>
<p>Một câu thêm cho vòng sau: “Board của bạn cứ khởi động lại mỗi khi bật động cơ, bạn làm gì?” Trả lời: đọc lý do reset để xác nhận brown-out; đo Vcc bằng dao động ký lúc bật tải; chữa bằng nguồn riêng cho động cơ, tụ lọc, dây ngắn; không bịt miệng bằng cách tắt BOD.</p>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 Từ mã nguồn tới silic</a> (.data/.bss là gì, bootloader). Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-6-lab">5.6 Lab chương 5 + Mốc dự án 5</a>, nơi bạn dùng cả chương.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 C cho nhúng</a> (<code>volatile</code>, kiểu có độ rộng cố định); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Sống trong 2 KB RAM</a> (ngăn xếp, heap).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Ngắt làm cho đúng</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4 Độ tin cậy ngoài hiện trường</a> là ba bài tiếp nối trực tiếp của mục 3 và 6.</li>
<li>Khoá Academy <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> dạy chu trình lệnh (lấy lệnh từ địa chỉ trong bộ đếm chương trình), nền cho việc “CPU đọc địa chỉ 0”; <a href="/courses/programming-fundamentals">PRF192 Nhập môn lập trình C</a> là nền C cho mọi đoạn mã trong bài; <a href="/courses/operating-systems">OSG202 Hệ điều hành</a>: khi học phần khởi động máy tính, bạn sẽ gặp cùng ý tưởng (chạy từ một địa chỉ cố định, nạp, giao quyền) ở quy mô lớn hơn; <a href="/courses/nodejs">Node.js</a>: sự kiện và handler giống bảng vector.</li>
<li><a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>: “ghi lại lý do reset rồi mới đoán nguyên nhân” là một ví dụ của nguyên tắc chung.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>chay/emb-5-5-khoi-dong/01-bang-vector.c</code>. Tìm trong output địa chỉ byte của vector <code>USART_RX_vect</code> và của <code>INT1_vect</code>.</li>
<li>Mở <code>02-khoi-dong-gia.c</code>. Đổi byte đầu của <code>flash_data_image</code> từ <code>0x05</code> thành <code>0x09</code>; chạy lại. Sau đó đổi <code>bss_end</code> từ <code>0x0111</code> thành <code>0x010D</code> (xoá thiếu 4 byte của <code>ticks</code>) và chạy lại.</li>
<li>Mở <code>06-brown-out.c</code>. Trong phần A, đổi <code>Rs = 1.0</code> thành <code>Rs = 0.5</code> và chạy lại; so dòng tải 5 Ω với lần trước.</li>
<li>Trên Wokwi, chạy sketch C (mục 🔌 c), nhấn nút, ghi lại số lần thấy <code>BOOT</code>; rồi thêm <code>ISR(INT0_vect)</code> rỗng và chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> (1) output của bước 1 có <code>USART_RX_vect</code> ở byte <code>0x0048</code> và <code>INT1_vect</code> ở <code>0x0008</code>; (2) lần chạy đầu của bước 2 in <code>counter=9</code>, lần sau in <code>ticks</code> là một số lớn khác 0 (vì 4 byte của <code>ticks</code> không còn bị xoá); (3) ở bước 3, dòng tải <code>5.0</code> in <code>con tren nguong</code> với Vcc khoảng 4,545 V; (4) trên Wokwi, trước khi sửa mỗi lần nhấn nút ra thêm một dòng <code>BOOT</code>, sau khi thêm ISR thì không còn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">reset vector (vector reset)</span><span class="v">Ô địa chỉ cố định (0x0000, hoặc đầu bootloader) nơi CPU lấy lệnh đầu tiên sau mọi reset; chứa lệnh nhảy tới mã khởi động.</span></div>
<div class="kv"><span class="k">interrupt vector table (bảng vector ngắt)</span><span class="v">Dãy ô ở đầu Flash, mỗi ô ứng với một sự kiện (INT0, TIMER0 OVF…) và chứa lệnh nhảy tới hàm xử lý; số nhỏ có ưu tiên cao.</span></div>
<div class="kv"><span class="k">ISR (hàm phục vụ ngắt)</span><span class="v">Hàm chạy khi một ngắt xảy ra; trong avr-libc viết bằng <code>ISR(tên_vect)</code>.</span></div>
<div class="kv"><span class="k">startup code / crt (mã khởi động)</span><span class="v">Đoạn mã chạy trước <code>main()</code>: đặt ngăn xếp, chép <code>.data</code>, xoá <code>.bss</code>, gọi hàm tạo toàn cục.</span></div>
<div class="kv"><span class="k">.data / .bss</span><span class="v">Biến toàn cục có giá trị đầu (chép từ Flash) / không có giá trị đầu (ghi 0 lúc khởi động).</span></div>
<div class="kv"><span class="k">MCUSR (thanh ghi trạng thái MCU)</span><span class="v">Chứa bốn cờ lý do reset: PORF, EXTRF, BORF, WDRF; chỉ xoá khi ghi 0.</span></div>
<div class="kv"><span class="k">brown-out detector, BOD (mạch phát hiện sụt áp)</span><span class="v">Mạch giữ chip ở trạng thái reset khi Vcc tụt dưới mức BODLEVEL; bảo vệ chương trình và bộ nhớ khỏi điện áp yếu.</span></div>
<div class="kv"><span class="k">soft restart (khởi động mềm)</span><span class="v">CPU quay về địa chỉ 0 bằng phần mềm (như ngắt thiếu ISR), còn ngoại vi không bị reset phần cứng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sau khi cấp điện, chip giữ reset tới khi điện áp đủ và xung nhịp ổn định, rồi lấy lệnh ở vector reset; ô này chứa lệnh nhảy tới mã khởi động.</li>
<li>Bảng vector có 26 ô × 4 byte = 104 byte trên ATmega328P; số thứ tự là mức ưu tiên, và ô nào thiếu ISR sẽ đưa chip về địa chỉ 0.</li>
<li>Mã khởi động đặt ngăn xếp, chép <code>.data</code> từ Flash sang RAM và ghi 0 lên <code>.bss</code>; nhờ đó biến toàn cục có giá trị đầu đúng và biến không gán bằng 0, còn biến cục bộ thì không.</li>
<li><code>main()</code> của Arduino gọi <code>init()</code> (bật ngắt, Timer0 cho <code>millis()</code>) rồi <code>setup()</code> một lần và <code>loop()</code> mãi; <code>setup()</code> và <code>loop()</code> chỉ là hàm thường.</li>
<li>Brown-out là điện áp tụt dưới mức đảm bảo; BOD giữ chip ở trạng thái reset cho tới khi điện áp hồi phục, và mức BODLEVEL chọn qua fuse.</li>
<li>Đọc cờ lý do reset trong MCUSR rồi xoá nó là thói quen của firmware tin cậy: reset là triệu chứng, nguyên nhân mới cần tìm.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Phần “System Control and Reset”, bảng “Reset and Interrupt Vectors” và thanh ghi MCUSR là nguồn cho mục 2, 3, 6; hãy tự tìm và đối chiếu.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Thông số board và nguồn cấp, để đối chiếu cách UNO nhận điện từ USB hoặc giắc nguồn.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dựng dự án, mở Serial Monitor và chạy bốn sketch của bài.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự trên trình duyệt; dùng cho thí nghiệm tụt áp khi bật tải ở mục 🔌 (e).</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — tài liệu chính thức cho ESP32</span><span class="lc-sub">Cách ESP32 khởi động (bootloader tầng hai, ứng dụng), lý do reset và brown-out; đọc trước chương 11.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">What really happened on Mars Pathfinder (Mike Jones, 1997)</span><span class="lc-sub">Bản kể lại bài nói của Glenn Reeves (JPL): vì sao watchdog của bc_sched reset hệ thống vài ngày sau khi hạ cánh 7/1997 và cách sửa từ xa.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — 🧪 Lab 5: Registers, bit fields, HEX and vectors in code + 🛠 Project milestone 5|||5.6 — 🧪 Lab 5: Thanh ghi, trường bit, HEX và vector bằng mã + 🛠 Mốc dự án 5",
      slug: "emb-5-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Năm thử thách bằng mã C chạy thật (ngân sách Flash/RAM và UART, chân → thanh ghi, trường bit, dòng Intel HEX, bảng vector và cờ reset) ôn cả chương 5, rồi áp vào đề tài dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Lab + Project milestone 5</span>
<h2>You compute the chip budget, the register map, bit fields, hex lines and the vector table in running code — then apply it to your own topic</h2>
<p class="lead">Five challenges written as C functions with a test harness (run it RED first, fix until GREEN) review all of chapter 5: the Flash/RAM budget and UART speed (lesson 5.1), pin number → register (5.2), bit fields and joining bytes (5.3), Intel HEX files and Flash cells (5.4), the vector table and reset flags (5.5). Then you do Project milestone 5: a "microcontroller dossier" for your own topic.</p>
<p>In IOT102 you wrote <code>pinMode</code> and <code>digitalWrite</code> (↪ Already covered in IOT102 4.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Controlling and reading digital pins</a>), you know the ATmega328 has Flash, SRAM and EEPROM (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2 — Inside the ATmega328</a>), you sent text to the Serial Monitor at 9600 baud (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3 — Serial in depth</a>) and used the external interrupt (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2 — External interrupts</a>). There everything "just runs" because the Arduino library hides the inside. Chapter 5 opened the lid of the chip; this lesson makes you <strong>compute, predict, then check</strong> — the way firmware people work: trust no number you have not calculated, trust no function that has no test.</p>

<h3>🎯 Context: a project team builds a LED chaser and meets five problems at once</h3>
<p>A made-up situation for learning (not the story of any real team). Four friends build a project for IOT102: a row of 6 LEDs chasing back and forth on an Arduino UNO, with one button to change the speed, and a status line on the Serial Monitor. They borrow the KIT from the library and build on a breadboard. On the way they meet:</p>
<ol>
<li>The Arduino IDE prints two lines, "Sketch uses … bytes" and "Global variables use … bytes", and then a low-memory warning when they add a big lookup table. <strong>How much RAM is left for the stack?</strong> And when they change the board to a 1 MHz clock, the Serial Monitor prints garbage: <strong>what is the real baud rate?</strong> (lesson 5.1)</li>
<li>One friend turns on 6 LEDs with 6 <code>digitalWrite</code> calls; another wants all 6 with one statement. A third writes <code>PINB |= 0x20;</code> to toggle LED 13 and sees the other LEDs toggle too. <strong>Which register does an Arduino pin live in, and what is its mask?</strong> (lesson 5.2)</li>
<li>To change the ADC sampling speed one friend writes <code>ADCSRA = 4;</code> and <code>analogRead</code> stops working. Another joins the two bytes ADCL and ADCH and gets the wrong number whenever the high byte is large. <strong>How do you write a multi-bit field without destroying the other bits?</strong> (lesson 5.3)</li>
<li>You send a <code>.hex</code> file by chat; on the other computer the upload tool reports a checksum error, or uploads and the program misbehaves. <strong>What is in a hex line, and who checks it?</strong> And why does overwriting an old Flash cell without erasing give a strange value? (lesson 5.4)</li>
<li>They enable a timer interrupt but forget to write the handler: the board restarts again and again and <code>loop()</code> is never reached. <strong>At which address is the vector slot, and how many milliseconds between restarts?</strong> (lesson 5.5)</li>
</ol>
<p>All five problems have a name and a way to compute them in chapter 5. Each challenge below is one of them: you write the function correctly, and the test harness runs on your machine and reports GREEN or RED for every line.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">Budget and UART</span><span class="lz-d">Lesson 5.1: Flash, RAM, UBRR, baud error.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Pin → register</span><span class="lz-d">Lesson 5.2: PINx, DDRx, PORTx, masks, writing a whole group of pins.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">Bit fields</span><span class="lz-d">Lesson 5.3: write/read a field, join bytes, signed numbers.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">Intel HEX and Flash</span><span class="lz-d">Lesson 5.4: checksum, build and verify a line, erase before write.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 5</span><span class="lz-t">Vectors and reset</span><span class="lz-d">Lesson 5.5: vector slot address, MCUSR, the reboot loop.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What blocks the chip has (5.1)</div><div class="lz-nsub">Core, Flash, SRAM, peripherals, clock: every block has a limit you must compute in advance.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controlling them with registers (5.2, 5.3)</div><div class="lz-nsub">One address = one group of pins; every bit is a switch; a bit mask flips one switch without touching the others.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The program goes into the chip (5.4)</div><div class="lz-nsub">Compile, link, the .hex file, the bootloader, a Flash cell that only pulls bits down.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Running from power-on (5.5)</div><div class="lz-nsub">The reset vector, the interrupt vector table, reset flags, the hidden main(): "weird" bugs often live here.</div></div></div>
</div>
<p>The two diagrams above tell the same story: chapter 5 goes from <em>what the chip has</em> to <em>controlling it with bits</em>, then to <em>how a program gets into the chip and runs</em>. This lab runs in exactly that order.</p>

<p>The picture above is the team's lab bench: an Arduino UNO-style board plugged next to a breadboard, a row of six LEDs, a push button and a tangle of wires. This is where the five problems happen: a human eye gets lost in a messy tangle of wires, while a table of numbers and a test suite do not. If the picture does not show, no problem — the lesson is complete without it.</p>

<h3>🛠 Setup and method: test RED first, then GREEN</h3>
<p>Every challenge runs on your own computer. You need a terminal and a C compiler (the <code>cc</code> command; on a Mac install the Xcode command-line tools, on Linux the <code>gcc</code> package, on Windows use WSL or MinGW). Create the folder <code>chay/emb-5-6-lab/</code> and save each piece of code below as a file with the exact name shown in its first line. Each challenge has two files: <code>0N-khoi-dau.c</code> (the functions are empty, the full test harness is there) and <code>0Nb-loi-giai.c</code> (filled in). The lesson prints only the functions; the harness at the end of each file is the <code>CHECK(…)</code> lines whose results you see in the output. The project milestone and the stretch challenge also need the file <code>lab5.h</code> (the five solutions merged) in the same folder as <code>06-mau-moc.c</code> and <code>07-them.c</code>.</p>
<pre><code class="language-bash">mkdir -p chay/emb-5-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-5-6-lab/01-khoi-dau chay/emb-5-6-lab/01-khoi-dau.c -lm
./chay/emb-5-6-lab/01-khoi-dau
# Project milestone and stretch challenge: lab5.h must sit next to 06-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-5-6-lab/06-mau-moc chay/emb-5-6-lab/06-mau-moc.c -lm
./chay/emb-5-6-lab/06-mau-moc</code></pre>
<p>The flag <code>-lm</code> links the math library (needed for <code>floor</code>, <code>fabs</code>). The professional firmware method: <strong>run the test harness while the functions are still empty and see RED; fix one function at a time; run again until nothing is red</strong> ("red–green"). Seeing red first proves the harness can catch real errors. A note on the output: the labels the program prints are Vietnamese words — the label <code>XANH</code> means GREEN, the other label means RED, and the last line of each run gives the count of green lines. Five C tricks used throughout, a few lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint8_t *mem</code> (a pointer to a byte array — "fake memory")</span><span class="v">Challenge 2 uses an array <code>uint8_t mem[0x100]</code> as the chip's data space: <code>mem[0x25]</code> plays PORTB. An array passed to a function is always passed by address, so <code>digital_write(mem, 13, 1)</code> changes the caller's own array.</span></div>
  <div class="kv"><span class="k"><code>struct</code> and <code>typedef</code> (bundle several numbers into one "record")</span><span class="v"><code>PinMap</code> bundles three numbers: port, bit, PINx address. <code>PinMap m = pin_map(13);</code> then <code>m.bit</code>, <code>m.pin_addr</code>.</span></div>
  <div class="kv"><span class="k">Bit mask <code>((1u &lt;&lt; width) - 1u) &lt;&lt; shift</code></span><span class="v"><code>1u &lt;&lt; 3</code> is 8; minus 1 gives 7 = <code>0b111</code> (three 1-bits in a row); shifting left by <code>shift</code> puts those three bits at the field position. The letter <code>u</code> means unsigned. Details in lesson 5.3.</span></div>
  <div class="kv"><span class="k"><code>(uint8_t)</code> (cast to 8 bits)</span><span class="v">Bit arithmetic in C always promotes bytes to <code>int</code> first. A result that must go back into an 8-bit register is cast to <code>uint8_t</code> to make the intent clear.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code> (quick check macros)</span><span class="v"><code>CHECK(name, condition)</code> prints GREEN or RED; <code>CHECKF</code> compares real numbers with a tolerance. A macro is a piece of text substituted before compilation (lesson 5.3, the macros section).</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter code</span><span class="lz-d">See RED, know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one function</span><span class="lz-d">One formula, a few lines.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red count goes down.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nothing red</span><span class="lz-d">Only now read the solution to compare approaches.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "GREEN, so it is correct".</strong> A test harness only proves the cases it tries. While a function is empty and returns 0, a few lines are still GREEN (for example "static RAM above the total leaves 0", or every "…: invalid" line of <code>ihex_verify</code> because an empty function always returns 0 = "invalid"), because the correct answer is also 0. A GREEN line with an empty function means <em>that check is weak</em>, not that the function is right. When you write tests for your own topic, always include a case where an empty function is certain to be RED.</p></div>

<h3>1️⃣ Challenge 1 — Flash/RAM budget and UART speed</h3>
<p>In lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">5.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4</a> you learned that after compilation the tool <code>avr-size</code> splits a program into three "drawers": <code>.text</code> (code, in Flash), <code>.data</code> (global variables with an initial value, stored in Flash and copied to RAM at start-up) and <code>.bss</code> (global variables that start at 0, occupying RAM only). Two formulas to remember: <strong>Flash used = text + data</strong>; <strong>static RAM = data + bss</strong>. Static RAM does not include the stack and the heap — both grow while the program runs, so "how much is left" is the number you need.</p>
<p>Analogy: the UNO's RAM is a study desk with 2048 squares. Global variables are books you leave on the desk permanently; the stack is the scratch paper you spread out each time you call a function. If books cover almost the whole desk, the scratch paper falls off the edge — and the program fails in a confusing way instead of reporting a tidy error.</p>
<p>About UART: the ATmega328P baud generator divides the clock by the datasheet formula <code>baud = f_cpu / (16 · (UBRR + 1))</code>, so <code>UBRR = f_cpu / (16 · baud) − 1</code>, and you must <strong>round</strong> before using it (normal mode, <code>U2X0 = 0</code>). UBRR is an integer, so the real baud is close to, but rarely exactly, the wanted baud; the difference is called the error.</p>
<p><strong>What you do</strong> — fill in six functions in the file <code>01-khoi-dau.c</code>:</p>
<ol>
<li><code>flash_used</code>, <code>ram_static</code>, <code>ram_left</code>: three budget formulas. <code>ram_left</code> must not return a "negative" number (an unsigned number would wrap around into a huge one).</li>
<li><code>ubrr_normal</code>, <code>baud_real</code>, <code>baud_err_percent</code>: the UART chain.</li>
</ol>
<pre><code class="language-c">// Flash used = text + data (.data is stored in Flash and copied to RAM at start-up)
unsigned flash_used(unsigned text, unsigned data) {
  return 0;   // one addition
}

// Static RAM = data + bss (stack and heap not counted)
unsigned ram_static(unsigned data, unsigned bss) {
  return 0;   // one addition
}

// RAM left for stack + heap; if static RAM already exceeds the total return 0 (never let an unsigned number wrap around)
unsigned ram_left(unsigned ram_total, unsigned data, unsigned bss) {
  return 0;   // compare before subtracting
}

// UBRR value (normal mode, U2X0 = 0): round f_cpu / (16 · baud), then subtract 1
int ubrr_normal(double f_cpu, double baud) {
  return 0;   // floor(x + 0.5) rounds to nearest
}

// Baud rate actually produced = f_cpu / (16 · (UBRR + 1))
double baud_real(double f_cpu, int ubrr) {
  return 0;   // the datasheet formula
}

// Percent error against the wanted baud: (real − wanted) / wanted · 100
double baud_err_percent(double real, double wanted) {
  return 0;   // one division
}</code></pre>
<div class="out">== Thử thách 1: ngân sách Flash/RAM và UART — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    Flash dùng = 1996 + 131 = 2127
  ĐỎ    RAM tĩnh = 131 + 202 = 333
  ĐỎ    RAM còn lại = 2048 - 333 = 1715
  XANH  RAM tĩnh vượt tổng thì còn 0, không quay vòng
  XANH  RAM tĩnh đúng bằng tổng thì còn 0
…
KẾT QUẢ: 2/13 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Inside the chip:</strong> UBRR is a 12-bit register (<code>UBRR0H</code>:<code>UBRR0L</code>) loaded into the transmitter's counter; the counter counts to that value, emits one "bit tick", and repeats forever. Because it counts whole numbers there is no half tick — that is the source of the error. At 1 MHz and 9600 baud UBRR is only 6, so every UBRR step makes the baud jump by a lot; at 16 MHz there are many more steps, so you can pick a closer one (the exact numbers are in the solution output below).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — subtracting unsigned numbers.</strong> <code>unsigned s = 2300; unsigned left = 2048 - s;</code> does not give −252 but a huge number, because an unsigned number has no negatives. On a PC <code>unsigned</code> is 32 bits wide; on AVR (avr-gcc) <code>int</code> and <code>unsigned</code> are only 16 bits — the huge number differs but the bug is identical. Always compare before subtracting, as <code>ram_left</code> does.</p></div>

<h3>2️⃣ Challenge 2 — From an Arduino pin number to a register address</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a> you learned: every 8-pin port has three registers sitting next to each other in memory — <code>PINx</code> (reads the real level of the pins), <code>DDRx</code> (direction: 1 = output), <code>PORTx</code> (the level written out, or the pull-up enable when the pin is an input). On the UNO: D0–D7 are port D (PD0–PD7), D8–D13 are port B (PB0–PB5), A0–A5 are port C (PC0–PC5), and <code>PINB = 0x23, DDRB = 0x24, PORTB = 0x25</code>, <code>PINC = 0x26</code>, <code>PIND = 0x29</code> (ATmega328P datasheet, register summary). Analogy: three rows of switches on a wall — the row "which lamps are really lit" (PIN), the row "is this switch an output or an input" (DDR), the row "on/off" (PORT).</p>
<p>This challenge uses an array <code>mem[0x100]</code> as a "fake data space" so you write exactly the statements that will run on a real chip — only the place they run differs.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">digitalWrite(13, HIGH)</span><span class="lz-v">The statement you know from IOT102. Underneath, it looks up "pin 13 is which port, which bit" and changes one register.</span></div>
  <div class="lz-layer"><span class="lz-k">pin_map(13)</span><span class="lz-v">Pin 13 → port B, bit 5, PINB at address 0x23 (the function you write).</span></div>
  <div class="lz-layer"><span class="lz-k">PORTB |= 0x20</span><span class="lz-v">PORTB = PINB + 2 = 0x25; mask = 1 &lt;&lt; 5 = 0x20; only bit 5 is set.</span></div>
  <div class="lz-layer"><span class="lz-k">Physical pin 19 of the chip</span><span class="lz-v">Bit 5 of PORTB drives a pair of transistors at that pin; a high level gives the supply voltage.</span></div>
</div>
<p><strong>What you do</strong> — fill in the functions in <code>02-khoi-dau.c</code>:</p>
<ol>
<li><code>pin_map</code>, <code>ddr_addr</code>, <code>port_addr</code>, <code>pin_mask</code>: the pin → address and mask map.</li>
<li><code>pin_mode_output</code>, <code>digital_write</code>: set or clear a bit without touching the other seven pins.</li>
<li><code>toggle_fast</code>: toggle one pin with exactly <strong>one assignment</strong> into <code>PINx</code>. The ATmega328P datasheet says: writing a 1 to a PINx bit toggles the matching PORTx bit.</li>
<li><code>leds_write</code>: set the 6 LEDs PB0–PB5 with one byte write, leaving PB6 and PB7 unchanged.</li>
</ol>
<pre><code class="language-c">typedef struct { char port; int bit; unsigned pin_addr; } PinMap;

// Arduino UNO pin → AVR port: D0..D7 = PD0..PD7 (PIND 0x29), D8..D13 = PB0..PB5 (PINB 0x23), A0..A5 (14..19) = PC0..PC5 (PINC 0x26)
PinMap pin_map(int p) {
  return (PinMap){ '?', 0, 0 };   // three ranges, one port each
}

// The three adjacent registers of a port: PINx, DDRx = PINx + 1, PORTx = PINx + 2; bit mask = 1 &lt;&lt; bit
unsigned ddr_addr(PinMap m) {
  return 0;   // PINx + 1
}
unsigned port_addr(PinMap m) {
  return 0;   // PINx + 2
}
uint8_t pin_mask(PinMap m) {
  return 0;   // shift 1 left by m.bit
}

// mem is a "fake data space": mem[0x25] plays PORTB. Make pin p an output: set only that pin's bit in DDRx
void pin_mode_output(uint8_t *mem, int p) {
  // OR into DDRx, never overwrite
}

// Write high/low to one pin WITHOUT touching the other seven pins of the port
void digital_write(uint8_t *mem, int p, int level) {
  // set with OR, clear with AND of the inverted mask
}

// Toggle one pin by WRITING (assign =, not |=) the mask into PINx: on AVR, writing 1 to a PINx bit toggles that PORTx bit
void toggle_fast(uint8_t *mem, int p) {
  // assign, no read-modify-write on PINx
}

// Write the 6 LEDs PB0..PB5 (D8..D13) with ONE byte write; PB6 and PB7 must stay unchanged
void leds_write(uint8_t *mem, uint8_t pattern) {
  // clear the low 6 bits, then OR the masked pattern
}</code></pre>
<div class="out">== Thử thách 2: số chân → thanh ghi — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    D13 = PB5, PINB = 0x23
  ĐỎ    D2 = PD2, PIND = 0x29
  ĐỎ    A0 (14) = PC0, PINC = 0x26
  ĐỎ    A5 (19) = PC5
  ĐỎ    D8 = PB0 (chân đầu của cổng B)
…
KẾT QUẢ: 2/15 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Inside the chip:</strong> when you write <code>PINB = 0x20;</code> the chip does not "remember" 0x20 in PINB; hard-wired logic sees "bit 5 was just written with 1" and flips the PORTB bit-5 flip-flop. That is why <code>PINB |= 0x20;</code> is a trap: <code>|=</code> reads PINB (the current level of all 8 pins), ORs it with the mask and writes it back — every pin that is currently high is written with 1 and gets toggled too. Your test "PINB 0x05, then toggle_fast(13) leaves only 0x20" catches exactly this bug (the project team above hit it).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — D0 and D1 are not free pins.</strong> On the UNO, D0 (RX) and D1 (TX) are wired to the USB port for uploading and Serial. Using them for LEDs while <code>Serial</code> is running makes the LEDs flicker randomly and can break uploads. Your pin table in the project milestone should avoid D0/D1, or say why you use them.</p></div>

<h3>3️⃣ Challenge 3 — Bit fields and joining bytes</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a> you got four formulas for ONE bit (set, clear, toggle, read) and learned that many registers hold a <strong>field</strong> of several adjacent bits carrying a number. Two examples in the ATmega328P: in <code>ADCSRA</code> the three low bits <code>ADPS2:0</code> choose the ADC clock divider (value 7 = divide by 128), while bit 7 <code>ADEN</code> is the ADC on-switch; in <code>UCSR0C</code> the two bits <code>UCSZ01:UCSZ00</code> (bits 2 and 1), together with the bit <code>UCSZ02</code> in another register, choose the number of data bits of a UART frame (the reset value of <code>UCSR0C</code> is 0x06, meaning those two bits are 11).</p>
<p>The team's story: <code>ADCSRA = 4;</code> writes the whole register as 0x04, clearing the <code>ADEN</code> bit (bit 7), so the ADC is switched off. The right way is to <strong>change only the three low bits</strong>: clear the field with a mask, then OR in the new value. That is the function <code>field_set</code>.</p>
<p>About the 10-bit ADC: the result lives in two bytes, <code>ADCL</code> (low) and <code>ADCH</code> (high, only its 2 low bits used). The datasheet requires reading <code>ADCL</code> first and <code>ADCH</code> second; the avr-gcc compiler does it in the right order when you write <code>ADC</code>. Joining: <code>(ADCH &lt;&lt; 8) | ADCL</code>.</p>
<p><strong>What you do</strong> — fill in four functions in <code>03-khoi-dau.c</code>:</p>
<ol>
<li><code>field_set</code>, <code>field_get</code>: write and read a field of <code>width</code> bits starting at bit <code>shift</code>.</li>
<li><code>join16</code>: join <code>lo</code> and <code>hi</code> into a 16-bit number. Take care to widen <code>hi</code> to 16 bits <em>before</em> shifting.</li>
<li><code>as_signed8</code>: read a byte as a two's-complement signed number (0xFF is −1).</li>
</ol>
<pre><code class="language-c">// Write a multi-bit field (width bits starting at bit shift) and keep all other bits; a value that is too wide is trimmed
uint8_t field_set(uint8_t reg, int shift, int width, uint8_t value) {
  return 0;   // mask = ((1 &lt;&lt; width) - 1) &lt;&lt; shift; clear the field, then OR the masked value
}

// Read a multi-bit field: shift down to bit 0, then mask
uint8_t field_get(uint8_t reg, int shift, int width) {
  return 0;   // (reg &gt;&gt; shift) &amp; ((1 &lt;&lt; width) - 1)
}

// Join the low byte (ADCL) and the high byte (ADCH) into a 16-bit number
uint16_t join16(uint8_t lo, uint8_t hi) {
  return 0;   // widen hi to 16 bits BEFORE shifting by 8
}

// Read a byte as a SIGNED two's-complement number: 0x80..0xFF are negative
int as_signed8(uint8_t b) {
  return 0;   // if b &gt;= 128 subtract 256
}</code></pre>
<div class="out">== Thử thách 3: trường bit và ghép byte — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    ADCSRA 0x80 (ADEN) + ADPS = 7 thành 0x87
  ĐỎ    đổi ADPS từ 7 sang 4: 0x87 thành 0x84
  ĐỎ    đọc ADPS của 0x87 = 7
  ĐỎ    đọc ADPS của 0x84 = 4
  ĐỎ    UCSR0C: UCSZ01:0 (bit 2..1) = 3 từ 0x00 thành 0x06
…
KẾT QUẢ: 1/17 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Inside the chip:</strong> an 8-bit register is eight flip-flops side by side; a "field" is just the way <em>humans</em> group a few bits. The hardware does not know fields — it only sees single bits. That is why the mask in <code>field_set</code> is a "map" you must draw correctly yourself. And <code>as_signed8</code> changes no bits: 0xFF is still 11111111; only the way it is <em>read</em> changes from 255 to −1.</p>
<div class="callout warn"><p><strong>A true story: Ariane 5, flight 501 (4 June 1996).</strong> The rocket destroyed itself shortly after lift-off. The inquiry report names the cause as an overflow when the inertial navigation software converted a 64-bit floating-point number into a 16-bit integer — the value was larger than 16 bits can hold. The lesson for you: <strong>type and width are part of the specification</strong>. Every time you convert between 8, 16 and 32 bits, or between signed and unsigned, ask "does the largest value fit?" and write tests for the edge cases, like 0x7F, 0x80, 0xFF above. Source: the report of the Ariane 501 Inquiry Board (ESA), linked at the end of the lesson.</p></div>

<h3>4️⃣ Challenge 4 — An Intel HEX line and a Flash cell</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4</a> you saw that a <code>.hex</code> file is text, one "record" per line, in the pattern <code>:LLAAAATT[data]CC</code>: <code>LL</code> the number of data bytes, <code>AAAA</code> a 16-bit address, <code>TT</code> the type (00 data, 01 end of file), then the data, and finally <code>CC</code>, the <strong>checksum</strong>. How it is computed: add every byte from <code>LL</code> to the end of the data, take the low byte of the sum, then take its <strong>two's complement</strong> (<code>0x100 − sum</code>). A nice consequence: adding <em>all</em> bytes of the line, <code>CC</code> included, gives a multiple of 256 (low byte 0) when the line is correct. Analogy: the check digit at the end of a bank card number — change one digit and the machine notices immediately.</p>
<p>About Flash cells: lesson 5.4 explained — <strong>erase</strong> sets every bit to 1 (0xFF), <strong>programming</strong> only pulls bits from 1 down to 0 and never back up. So writing over a cell that is not erased gives the "AND" of the old and new values. (Lesson 5.4 analogy: you can switch lamps off one by one, but to switch them on again you must erase the whole page.) On the ATmega328P an erase works on a whole 128-byte page.</p>
<p><strong>What you do</strong> — fill in four functions in <code>04-khoi-dau.c</code>:</p>
<ol>
<li><code>ihex_checksum</code>: the two's complement of the sum.</li>
<li><code>ihex_line</code>: build a complete line (upper case) into a buffer. The test compares character by character with the real line from lesson 5.4.</li>
<li><code>ihex_verify</code>: verify a line — the colon, an even number of hex digits, exactly <code>LL + 5</code> bytes, the sum divisible by 256.</li>
<li><code>flash_program</code>: the cell content after a write without an erase.</li>
</ol>
<pre><code class="language-c">// Checksum of an Intel HEX record: sum the bytes (LL, address high, address low, type, data), then take the two's complement of the low byte
uint8_t ihex_checksum(const uint8_t *b, int n) {
  return 0;   // add into a uint8_t, return (uint8_t)(0x100 - sum)
}

// Build one line ":LLAAAATT[data]CC" (upper case) into out; return the string length
int ihex_line(char *out, size_t cap, unsigned addr, int type, const uint8_t *data, int n) {
  return 0;   // gather the bytes in an array, then print each with "%02X"
}

// Verify a line: starts with ':', an even count of hex digits, exactly LL + 5 bytes, and the SUM of all bytes including the checksum divisible by 256. Valid returns 1, invalid 0
int ihex_verify(const char *line) {
  return 0;   // read each pair of digits with sscanf("%2x") and accumulate
}

// Program one Flash cell: programming only pulls bits from 1 down to 0, never from 0 up to 1. Return the cell content after a write WITHOUT erasing first
uint8_t flash_program(uint8_t old, uint8_t want) {
  return 0;   // a bitwise AND
}</code></pre>
<div class="out">== Thử thách 4: Intel HEX và ô Flash — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    checksum bản ghi đầu = 0xE1
  ĐỎ    checksum bản ghi kết thúc = 0xFF
  ĐỎ    dựng dòng 1 đúng từng ký tự
  ĐỎ    dòng 1 dài 27 ký tự
  ĐỎ    dựng dòng HELLO ở địa chỉ 0x0020
…
KẾT QUẢ: 6/17 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Inside the chip:</strong> a Flash cell is a transistor with a "floating gate" that holds charge; erasing and programming use a high internal voltage to push charge in and out, and which direction is easy and which is hard depends on the cell structure — so the chip allows only "pull down" bit by bit and must erase a whole region to "pull up". The checksum does not belong to the chip at all: it is a protection of the <em>upload tool</em> to detect a file damaged on its way.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a checksum is not a signature.</strong> The Intel HEX checksum only catches accidental errors (a lost or changed character). Someone who edits the firmware on purpose simply recomputes the checksum — anyone can do it in a few lines like the function you just wrote. Stopping deliberate edits needs a digital signature and secure boot (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>).</p></div>

<h3>5️⃣ Challenge 5 — The vector table, reset flags and the reboot loop</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5</a> you learned: the start of the ATmega328P's Flash holds the <strong>vector table</strong> of 26 slots, 4 bytes each; slot 1 is RESET, slot 2 is INT0, …, slot 17 is TIMER0 OVF. When an event happens, the chip jumps to the matching slot; the slot normally holds a jump to your interrupt function. If you enable an interrupt but <strong>do not write the function</strong>, the empty slot is wired to <code>__bad_interrupt</code> and the chip jumps to address 0 — the program restarts (the avr-libc model, simulated in lesson 5.5). The register <code>MCUSR</code> records <em>why</em> a reset happened: bit 0 <code>PORF</code> (power-on), bit 1 <code>EXTRF</code> (RESET pin), bit 2 <code>BORF</code> (brown-out), bit 3 <code>WDRF</code> (watchdog).</p>
<p>Analogy: the vector table is the emergency list stuck next to the phone — "fire: call this number, flood: call that one". If you forget to write one number, the bell rings and nobody answers; worse, with an empty list the whole building presses the "start over from the beginning" button.</p>
<p><strong>What you do</strong> — fill in four functions in <code>05-khoi-dau.c</code>:</p>
<ol>
<li><code>vector_byte_addr</code>: the byte address of slot n (counting from 1).</li>
<li><code>vector_isr_number</code>: the number in the avr-libc function name <code>__vector_N</code> (slot 17 is <code>__vector_16</code>).</li>
<li><code>decode_mcusr</code>: turn the MCUSR byte into text like <code>EXTRF+WDRF</code>.</li>
<li><code>overflow_rate</code>: how many times per second a timer overflows — exactly the number of restarts per second if you forget the ISR of that overflow interrupt.</li>
</ol>
<pre><code class="language-c">// BYTE address of vector slot n (n counts from 1, slot 1 = RESET). ATmega328P: every slot is 2 words = 4 bytes
unsigned vector_byte_addr(int n) {
  return 0;   // (n - 1) · 4
}

// The number in the avr-libc interrupt function name: slot 2 (INT0) is __vector_1, slot 17 is __vector_16; slot 1 (RESET) has no interrupt name, return -1
int vector_isr_number(int n) {
  return 0;   // n - 1 for n &gt;= 2
}

// Decode MCUSR per the datasheet: bit0 PORF, bit1 EXTRF, bit2 BORF, bit3 WDRF; write the flags that are set, joined by "+"; if none, write "none"
void decode_mcusr(uint8_t m, char *out, size_t cap) {
  // an array of names and a 4-bit loop
}

// Overflows per second of a timer: f_cpu / (prescale · 2^bits)
double overflow_rate(double f_cpu, int prescale, int bits) {
  return 0;   // pow(2, bits) or a bit shift
}</code></pre>
<div class="out">== Thử thách 5: vector, MCUSR, vòng reset — mã khởi đầu, chạy bộ kiểm tra ==
  XANH  RESET ở byte 0x0000
  ĐỎ    INT0 (ô 2) ở byte 0x0004
  ĐỎ    TIMER0 OVF (ô 17) ở byte 0x0040
  ĐỎ    SPM_READY (ô 26) ở byte 0x0064
  ĐỎ    mã chương trình bắt đầu sau bảng, ở byte 0x0068 = vector_byte_addr(27)
…
KẾT QUẢ: 1/16 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Inside the chip:</strong> every peripheral has a <em>flag</em> (one bit) "the event happened" and an interrupt <em>enable bit</em>. When both are on and the global interrupt is open, the CPU core saves the current address and jumps to the vector slot. The easily forgotten part: peripherals are <strong>not reset</strong> when the CPU jumps to address 0 (this is not a hardware reset) — so the enable bit stays on, the timer keeps counting, and a few milliseconds later it overflows again, just when <code>setup()</code> has not finished. The loop sustains itself.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading MCUSR and not clearing the flags.</strong> Reset flags do not clear themselves: the PORF flag of the power-on stays there when you press the reset button, so next time you read "PORF + EXTRF" and cannot tell which is newer. Write 0 to MCUSR right after reading it (as the Wokwi sketch below does) and store the value you read in a variable of your own. Note: many bootloaders clear MCUSR before handing control over, so on a board with a bootloader you may only ever see 0.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try on your own first. Read tier 1 only when stuck, then tier 2, then tier 3. Tier 3 is almost the solution — reading it ends your chance to think it through yourself.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · Budget and UART</td><td>Three add/subtract formulas, three divide formulas. Two easy mistakes: subtracting unsigned numbers and forgetting to round.</td><td><code>ram_left</code> computes static RAM first, compares it with the total, and only then subtracts. UBRR: divide, add 0.5, drop the fraction (<code>floor</code>).</td><td><code>(int)floor(f_cpu / (16.0 * baud) + 0.5) - 1</code> · <code>f_cpu / (16.0 * (ubrr + 1))</code> · <code>(real - wanted) / wanted * 100.0</code>.</td></tr>
<tr><td>2 · Pin → register</td><td>Three pin ranges, one port each; DDRx and PORTx are one and two addresses after PINx.</td><td>Set a bit with <code>|=</code> and the mask; clear it with <code>&amp;=</code> and the INVERTED mask. Fast toggle: <em>assign</em> the mask into <code>PINx</code>, never <code>|=</code>.</td><td><code>mem[port_addr(m)] &amp;= (uint8_t)~pin_mask(m);</code> · <code>mem[m.pin_addr] = pin_mask(m);</code> · <code>(mem[0x25] &amp; ~0x3Fu) | (pattern &amp; 0x3Fu)</code>.</td></tr>
<tr><td>3 · Bit fields</td><td>Build the field mask first; everything else is "clear the field, then OR the masked value".</td><td>Field mask = <code>((1u &lt;&lt; width) - 1u) &lt;&lt; shift</code>. A value that is too wide must be trimmed by that same mask after shifting.</td><td><code>(reg &amp; ~mask) | (((unsigned)value &lt;&lt; shift) &amp; mask)</code> · <code>((uint16_t)hi &lt;&lt; 8) | lo</code> · <code>b &gt;= 128 ? b - 256 : b</code>.</td></tr>
<tr><td>4 · Intel HEX and Flash</td><td>The checksum is "the number to add so the total becomes a multiple of 256".</td><td>Add into an unsigned variable, take <code>0x100 - (sum &amp; 0xFF)</code> and cast to 8 bits. <code>ihex_verify</code>: read each pair of digits with <code>sscanf("%2x")</code>.</td><td><code>(uint8_t)(0x100u - (sum &amp; 0xFFu))</code> · print each byte with <code>"%02X"</code> · <code>old &amp; want</code>.</td></tr>
<tr><td>5 · Vectors and reset</td><td>Slot 1 is RESET at byte 0; every further slot adds 4 bytes. The number in <code>__vector_N</code> is the slot number minus 1.</td><td>MCUSR: an array of four names, a loop over four bits; join with "+" from the second flag on.</td><td><code>(n - 1) * 4u</code> · <code>n &gt;= 2 ? n - 1 : -1</code> · <code>f_cpu / ((double)prescale * (double)(1u &lt;&lt; bits))</code>.</td></tr>
</tbody></table>

<h3>📊 Grading rubric (10 points total)</h3>
<p>Self-grade before submitting; a grader (or a study partner) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: 13/13 green (0.75); explain why subtracting <code>unsigned</code> gives a huge number (0.25)</td><td>1.0</td></tr>
<tr><td>Challenge 2: 15/15 green (1.0); explain why <code>PINB |= 0x20</code> toggles the other pins too (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 3: 17/17 green (0.75); explain why <code>ADCSRA = 4</code> switches the ADC off while <code>field_set</code> does not (0.25)</td><td>1.0</td></tr>
<tr><td>Challenge 4: 17/17 green (1.0); explain why overwriting a not-erased Flash cell gives 0x00 instead of 0x0F, and why a checksum cannot stop a deliberate editor (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 5: 16/16 green (0.75); explain why a forgotten ISR makes the board reset continuously instead of "standing still" (0.25)</td><td>1.0</td></tr>
<tr><td>🛠 Project milestone 5: pin → register table (0.75); port-init code generated from the table (0.5); Flash/RAM budget with real numbers or estimates whose source is stated (0.75); interrupt plan with vector slots (0.5); topic tests ≥ 8 green lines plus one deliberately red case (1.0); one number compared in a simulator (0.5)</td><td>4.0</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>These are the function bodies after filling in; the test harness is unchanged. Run again: you see 13/13, 15/15, 17/17, 17/17 and 16/16 GREEN.</p>
<h4>Challenge 1</h4>
<pre><code class="language-c">// Flash used = text + data (.data is stored in Flash and copied to RAM at start-up)
unsigned flash_used(unsigned text, unsigned data) {
  return text + data;
}

// Static RAM = data + bss (stack and heap not counted)
unsigned ram_static(unsigned data, unsigned bss) {
  return data + bss;
}

// RAM left for stack + heap; if static RAM already exceeds the total return 0 (never let an unsigned number wrap around)
unsigned ram_left(unsigned ram_total, unsigned data, unsigned bss) {
  unsigned s = ram_static(data, bss);
  return s &gt;= ram_total ? 0u : ram_total - s;
}

// UBRR value (normal mode, U2X0 = 0): round f_cpu / (16 · baud), then subtract 1
int ubrr_normal(double f_cpu, double baud) {
  return (int)floor(f_cpu / (16.0 * baud) + 0.5) - 1;
}

// Baud rate actually produced = f_cpu / (16 · (UBRR + 1))
double baud_real(double f_cpu, int ubrr) {
  return f_cpu / (16.0 * (ubrr + 1));
}

// Percent error against the wanted baud: (real − wanted) / wanted · 100
double baud_err_percent(double real, double wanted) {
  return (real - wanted) / wanted * 100.0;
}</code></pre>
<div class="out">== Thử thách 1: ngân sách Flash/RAM và UART — lời giải, chạy bộ kiểm tra ==
  XANH  Flash dùng = 1996 + 131 = 2127
  XANH  RAM tĩnh = 131 + 202 = 333
  XANH  RAM còn lại = 2048 - 333 = 1715
  XANH  RAM tĩnh vượt tổng thì còn 0, không quay vòng
  XANH  RAM tĩnh đúng bằng tổng thì còn 0
  XANH  UBRR 16 MHz, 9600 baud = 103
  XANH  UBRR 8 MHz, 9600 baud = 51
  XANH  UBRR 1 MHz, 9600 baud = 6
  XANH  UBRR 16 MHz, 115200 baud = 8
  XANH  baud thực UBRR 103 = 9615,4
  XANH  sai số 9600 ở 16 MHz = +0,16 %
  XANH  sai số 115200 ở 16 MHz = -3,55 %
  XANH  sai số 9600 ở 1 MHz = -6,99 %
KẾT QUẢ: 13/13 XANH — xong thử thách 1</div>
<p>Note the case "static RAM exactly equal to the total leaves 0": an edge case, and an empty function also "passes" it — which is why the harness has many other lines. The three error lines show that on the same chip, changing the clock or the baud makes the error jump from a fraction of a percent to nearly 7 percent: exactly the lesson of 5.1.</p>
<h4>Challenge 2</h4>
<pre><code class="language-c">typedef struct { char port; int bit; unsigned pin_addr; } PinMap;

// Arduino UNO pin → AVR port: D0..D7 = PD0..PD7 (PIND 0x29), D8..D13 = PB0..PB5 (PINB 0x23), A0..A5 (14..19) = PC0..PC5 (PINC 0x26)
PinMap pin_map(int p) {
  if (p &lt;= 7)  return (PinMap){ 'D', p,      0x29 };
  if (p &lt;= 13) return (PinMap){ 'B', p - 8,  0x23 };
  return (PinMap){ 'C', p - 14, 0x26 };
}

// The three adjacent registers of a port: PINx, DDRx = PINx + 1, PORTx = PINx + 2; bit mask = 1 &lt;&lt; bit
unsigned ddr_addr(PinMap m) {
  return m.pin_addr + 1;
}
unsigned port_addr(PinMap m) {
  return m.pin_addr + 2;
}
uint8_t pin_mask(PinMap m) {
  return (uint8_t)(1u &lt;&lt; m.bit);
}

// mem is a "fake data space": mem[0x25] plays PORTB. Make pin p an output: set only that pin's bit in DDRx
void pin_mode_output(uint8_t *mem, int p) {
  PinMap m = pin_map(p);
  mem[ddr_addr(m)] |= pin_mask(m);
}

// Write high/low to one pin WITHOUT touching the other seven pins of the port
void digital_write(uint8_t *mem, int p, int level) {
  PinMap m = pin_map(p);
  if (level) mem[port_addr(m)] |= pin_mask(m);
  else       mem[port_addr(m)] &amp;= (uint8_t)~pin_mask(m);
}

// Toggle one pin by WRITING (assign =, not |=) the mask into PINx: on AVR, writing 1 to a PINx bit toggles that PORTx bit
void toggle_fast(uint8_t *mem, int p) {
  PinMap m = pin_map(p);
  mem[m.pin_addr] = pin_mask(m);
}

// Write the 6 LEDs PB0..PB5 (D8..D13) with ONE byte write; PB6 and PB7 must stay unchanged
void leds_write(uint8_t *mem, uint8_t pattern) {
  mem[0x25] = (uint8_t)((mem[0x25] &amp; ~0x3Fu) | (pattern &amp; 0x3Fu));
}</code></pre>
<div class="out">== Thử thách 2: số chân → thanh ghi — lời giải, chạy bộ kiểm tra ==
  XANH  D13 = PB5, PINB = 0x23
  XANH  D2 = PD2, PIND = 0x29
  XANH  A0 (14) = PC0, PINC = 0x26
  XANH  A5 (19) = PC5
  XANH  D8 = PB0 (chân đầu của cổng B)
  XANH  D13: DDRB = 0x24, PORTB = 0x25, mặt nạ 0x20
  XANH  D2: DDRD = 0x2A, PORTD = 0x2B, mặt nạ 0x04
  XANH  pin_mode_output(13): DDRB 0x01 thành 0x21
  XANH  digital_write(13, 1): PORTB 0x03 thành 0x23
  XANH  digital_write(13, 0): PORTB về 0x03
  XANH  tắt chân D9 (PB1): PORTB 0x03 thành 0x01
  XANH  toggle_fast(13): PINB chỉ còn mặt nạ 0x20, không còn 0x05
  XANH  leds_write(0x2A): PORTB 0xC0 thành 0xEA (PB6, PB7 giữ nguyên)
  XANH  leds_write(0xFF): chỉ 6 bit thấp được ghi, PORTB = 0xFF
  XANH  leds_write(0x00): PORTB = 0xC0
KẾT QUẢ: 15/15 XANH — xong thử thách 2</div>
<p>The toggle_fast line is the most worth reading: PINB is preset to 0x05 (suppose two pins are high) and after the call only 0x20 is left. If the function used <code>|=</code> the result would be 0x25 — writing 1 into all three bits, i.e. toggling all three real pins.</p>
<h4>Challenge 3</h4>
<pre><code class="language-c">// Write a multi-bit field (width bits starting at bit shift) and keep all other bits; a value that is too wide is trimmed
uint8_t field_set(uint8_t reg, int shift, int width, uint8_t value) {
  uint8_t mask = (uint8_t)(((1u &lt;&lt; width) - 1u) &lt;&lt; shift);
  return (uint8_t)((reg &amp; ~mask) | (((unsigned)value &lt;&lt; shift) &amp; mask));
}

// Read a multi-bit field: shift down to bit 0, then mask
uint8_t field_get(uint8_t reg, int shift, int width) {
  return (uint8_t)((reg &gt;&gt; shift) &amp; ((1u &lt;&lt; width) - 1u));
}

// Join the low byte (ADCL) and the high byte (ADCH) into a 16-bit number
uint16_t join16(uint8_t lo, uint8_t hi) {
  return (uint16_t)(((uint16_t)hi &lt;&lt; 8) | lo);
}

// Read a byte as a SIGNED two's-complement number: 0x80..0xFF are negative
int as_signed8(uint8_t b) {
  return b &gt;= 128 ? (int)b - 256 : (int)b;
}</code></pre>
<div class="out">== Thử thách 3: trường bit và ghép byte — lời giải, chạy bộ kiểm tra ==
  XANH  ADCSRA 0x80 (ADEN) + ADPS = 7 thành 0x87
  XANH  đổi ADPS từ 7 sang 4: 0x87 thành 0x84
  XANH  đọc ADPS của 0x87 = 7
  XANH  đọc ADPS của 0x84 = 4
  XANH  UCSR0C: UCSZ01:0 (bit 2..1) = 3 từ 0x00 thành 0x06
  XANH  đổi UCSZ về 1 giữ bit khác: 0xFF thành 0xFB
  XANH  giá trị quá rộng bị cắt: field_set(0xFF, 2, 2, 5) = 0xF7
  XANH  trường 8 bit: field_set(0x12, 0, 8, 0xAB) = 0xAB
  XANH  trường ở đỉnh: field_get(0xC0, 6, 2) = 3
  XANH  ADC: ADCL 0x2C + ADCH 0x01 = 300
  XANH  ADC tối đa: 0xFF + 0x03 = 1023
  XANH  ghép 0x34 + 0x12 = 0x1234
  XANH  ghép 0x00 + 0xFF = 0xFF00 (hi không bị mất)
  XANH  0xFF là -1
  XANH  0x80 là -128
  XANH  0x7F là 127
  XANH  0x00 là 0
KẾT QUẢ: 17/17 XANH — xong thử thách 3</div>
<p>The case "a too-wide value is trimmed" (<code>5</code> into a 2-bit field becomes <code>1</code>) imitates passing a wrong constant. Without the mask the extra bit spills into the neighbouring field — a very hard bug to find because the code looks "reasonable". The line "<code>join16(0x00, 0xFF) = 0xFF00</code>" catches exactly the mistake of forgetting to widen <code>hi</code> to 16 bits.</p>
<h4>Challenge 4</h4>
<pre><code class="language-c">// Checksum of an Intel HEX record: sum the bytes (LL, address high, address low, type, data), then take the two's complement of the low byte
uint8_t ihex_checksum(const uint8_t *b, int n) {
  unsigned sum = 0;
  for (int i = 0; i &lt; n; i++) sum += b[i];
  return (uint8_t)(0x100u - (sum &amp; 0xFFu));
}

// Build one line ":LLAAAATT[data]CC" (upper case) into out; return the string length
int ihex_line(char *out, size_t cap, unsigned addr, int type, const uint8_t *data, int n) {
  uint8_t rec[64];
  int k = 0;
  rec[k++] = (uint8_t)n;
  rec[k++] = (uint8_t)(addr &gt;&gt; 8);
  rec[k++] = (uint8_t)(addr &amp; 0xFF);
  rec[k++] = (uint8_t)type;
  for (int i = 0; i &lt; n; i++) rec[k++] = data[i];
  uint8_t cc = ihex_checksum(rec, k);
  int len = snprintf(out, cap, ":");
  for (int i = 0; i &lt; k; i++) len += snprintf(out + len, cap - (size_t)len, "%02X", rec[i]);
  len += snprintf(out + len, cap - (size_t)len, "%02X", cc);
  return len;
}

// Verify a line: starts with ':', an even count of hex digits, exactly LL + 5 bytes, and the SUM of all bytes including the checksum divisible by 256. Valid returns 1, invalid 0
int ihex_verify(const char *line) {
  if (line[0] != ':') return 0;
  size_t digits = strlen(line + 1);
  if (digits &lt; 10 || digits % 2 != 0) return 0;
  unsigned sum = 0, first = 0;
  for (size_t i = 0; i &lt; digits / 2; i++) {
    unsigned v;
    if (sscanf(line + 1 + 2 * i, "%2x", &amp;v) != 1) return 0;
    if (i == 0) first = v;
    sum += v;
  }
  if (digits / 2 != first + 5) return 0;
  return (sum &amp; 0xFFu) == 0;
}

// Program one Flash cell: programming only pulls bits from 1 down to 0, never from 0 up to 1. Return the cell content after a write WITHOUT erasing first
uint8_t flash_program(uint8_t old, uint8_t want) {
  return (uint8_t)(old &amp; want);
}</code></pre>
<div class="out">== Thử thách 4: Intel HEX và ô Flash — lời giải, chạy bộ kiểm tra ==
  XANH  checksum bản ghi đầu = 0xE1
  XANH  checksum bản ghi kết thúc = 0xFF
  XANH  dựng dòng 1 đúng từng ký tự
  XANH  dòng 1 dài 27 ký tự
  XANH  dựng dòng HELLO ở địa chỉ 0x0020
  XANH  dựng dòng kết thúc :00000001FF
  XANH  kiểm dòng 1: đúng
  XANH  kiểm dòng HELLO: đúng
  XANH  kiểm dòng kết thúc: đúng
  XANH  hỏng một ký tự dữ liệu: sai
  XANH  thiếu dấu hai chấm: sai
  XANH  bị cắt cụt: sai
  XANH  số chữ số lẻ: sai
  XANH  chuỗi rỗng: sai
  XANH  ô vừa xoá 0xFF, ghi 0xF0: được 0xF0
  XANH  ghi tiếp 0x0F không xoá: ra 0x00, KHÔNG phải 0x0F
  XANH  ghi giá trị cũ lên chính nó: không đổi
KẾT QUẢ: 17/17 XANH — xong thử thách 4</div>
<p>The last lines show that a line damaged by one character, cut short, or missing its colon is rejected. The line "writing 0x0F without erasing: gives 0x00" is why every upload tool erases first and writes afterwards.</p>
<h4>Challenge 5</h4>
<pre><code class="language-c">// BYTE address of vector slot n (n counts from 1, slot 1 = RESET). ATmega328P: every slot is 2 words = 4 bytes
unsigned vector_byte_addr(int n) {
  return (unsigned)(n - 1) * 4u;
}

// The number in the avr-libc interrupt function name: slot 2 (INT0) is __vector_1, slot 17 is __vector_16; slot 1 (RESET) has no interrupt name, return -1
int vector_isr_number(int n) {
  return n &gt;= 2 ? n - 1 : -1;
}

// Decode MCUSR per the datasheet: bit0 PORF, bit1 EXTRF, bit2 BORF, bit3 WDRF; write the flags that are set, joined by "+"; if none, write "none"
void decode_mcusr(uint8_t m, char *out, size_t cap) {
  static const char *name[4] = { "PORF", "EXTRF", "BORF", "WDRF" };
  out[0] = 0;
  for (int bit = 0; bit &lt; 4; bit++) {
    if (m &amp; (1u &lt;&lt; bit)) {
      if (out[0]) strncat(out, "+", cap - strlen(out) - 1);
      strncat(out, name[bit], cap - strlen(out) - 1);
    }
  }
  if (!out[0]) snprintf(out, cap, "none");
}

// Overflows per second of a timer: f_cpu / (prescale · 2^bits)
double overflow_rate(double f_cpu, int prescale, int bits) {
  return f_cpu / ((double)prescale * (double)(1u &lt;&lt; bits));
}</code></pre>
<div class="out">== Thử thách 5: vector, MCUSR, vòng reset — lời giải, chạy bộ kiểm tra ==
  XANH  RESET ở byte 0x0000
  XANH  INT0 (ô 2) ở byte 0x0004
  XANH  TIMER0 OVF (ô 17) ở byte 0x0040
  XANH  SPM_READY (ô 26) ở byte 0x0064
  XANH  mã chương trình bắt đầu sau bảng, ở byte 0x0068 = vector_byte_addr(27)
  XANH  INT0 là __vector_1
  XANH  TIMER0 OVF là __vector_16
  XANH  RESET không có số ngắt (-1)
  XANH  MCUSR 0x01 = PORF
  XANH  MCUSR 0x0A = EXTRF+WDRF
  XANH  MCUSR 0x0F = đủ bốn cờ
  XANH  MCUSR 0x00 = none
  XANH  bit cao không dùng bị bỏ qua: 0xF4 = BORF
  XANH  Timer1 16 bit, 16 MHz, không chia: 244,14 lần/giây
  XANH  Timer0 8 bit, chia 64: 976,56 lần/giây
  XANH  Timer2 8 bit, chia 1024: 61,04 lần/giây
KẾT QUẢ: 16/16 XANH — xong thử thách 5</div>
<p>The last three lines are the numbers lesson 5.5 mentioned: a 16-bit timer with no prescaler overflows about 244 times per second — forget the ISR and the chip is sent to address 0 that many times per second, and <code>loop()</code> is never reached.</p>

<h3>🚀 Stretch challenge (for those who want to go further)</h3>
<ol>
<li><strong>Read a .hex back.</strong> Write <code>ihex_parse</code> (split the address, type and data of a verified line) and <code>bin_size_from_hex</code> (size of the <code>.bin</code> = highest address holding data + 1). One line with a wrong checksum rejects the whole file.</li>
<li><strong>A two-way chaser with <code>leds_write</code>.</strong> Print 10 steps of a chaser on PB0–PB5 and prove PB6 and PB7 still hold 0xC0.</li>
<li><strong>Break it.</strong> Remove the <code>0x3F</code> mask in <code>leds_write</code> and run challenge 2 again: which lines turn red, and what does PORTB become?</li>
</ol>
<p class="note-ct">A suggested solution for items 1 and 2 — the file <code>07-them.c</code>, which needs <code>lab5.h</code>. It reuses your <code>ihex_verify</code> and <code>leds_write</code>; the 37 bytes agree with the example .bin file in lesson 5.4.</p>
<pre><code class="language-c">// Parse a verified hex line; return the record type, write out the address, data length and data
int ihex_parse(const char *line, unsigned *addr, uint8_t *data, int *n) {
  unsigned ll, hi, lo, type, v;
  sscanf(line + 1, "%2x%2x%2x%2x", &amp;ll, &amp;hi, &amp;lo, &amp;type);
  *addr = (hi &lt;&lt; 8) | lo;
  *n = (int)ll;
  for (unsigned i = 0; i &lt; ll; i++) { sscanf(line + 9 + 2 * i, "%2x", &amp;v); data[i] = (uint8_t)v; }
  return (int)type;
}

// Size of the .bin = highest address holding data + 1 (gaps are filled with 0xFF)
unsigned bin_size_from_hex(const char *const *lines, int count, unsigned *data_bytes) {
  unsigned top = 0, total = 0, addr;
  uint8_t data[64];
  int n;
  for (int i = 0; i &lt; count; i++) {
    if (!ihex_verify(lines[i])) return 0;           // one bad line rejects the whole file
    if (ihex_parse(lines[i], &amp;addr, data, &amp;n) == 0 &amp;&amp; n &gt; 0) {
      total += (unsigned)n;
      if (addr + (unsigned)n &gt; top) top = addr + (unsigned)n;
    }
  }
  *data_bytes = total;
  return top;
}</code></pre>
<div class="out">== 1. Từ tệp .hex tới cỡ tệp .bin ==
tệp tốt: 13 byte dữ liệu thật, tệp .bin dài 37 byte (khoảng trống lấp 0xFF)
tệp có một dòng sai checksum: bin_size = 0 -&gt; bị từ chối

== 2. Đèn chạy 6 LED trên PB0..PB5 (PB6, PB7 giữ 0xC0) ==
PORTB = 0xC1  PB5..PB0 = .....#
PORTB = 0xC2  PB5..PB0 = ....#.
PORTB = 0xC4  PB5..PB0 = ...#..
PORTB = 0xC8  PB5..PB0 = ..#...
PORTB = 0xD0  PB5..PB0 = .#....
PORTB = 0xE0  PB5..PB0 = #.....
PORTB = 0xD0  PB5..PB0 = .#....
PORTB = 0xC8  PB5..PB0 = ..#...
PORTB = 0xC4  PB5..PB0 = ...#..
PORTB = 0xC2  PB5..PB0 = ....#.</div>

<h3>🛠 Project milestone 5 — A microcontroller dossier for your topic</h3>
<p class="note-ct">This milestone applies chapter 5 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, following Milestone 4 (schematic to PCB, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">lesson 4.6</a>). This dossier is what you open every time your topic's firmware "behaves oddly": it says which chip, which pin, which register, how much memory is left and where the interrupts are. The sample topic below is deliberately NOT one of the suggested topics — it only shows the moves.</p>
<h4>✅ Required</h4>
<ol>
<li><strong>Choose the chip and say why:</strong> <code>docs/mcu-ho-so.md</code> names your chip (UNO/ATmega328P, ESP32, STM32…), its core, Flash and RAM sizes — each number with the <strong>datasheet name</strong> and section. If you cannot choose yet, use the UNO as the reference chip and say so.</li>
<li><strong>Pin → register table:</strong> every pin your topic uses, its role, and (for AVR) port, bit, PINx/DDRx/PORTx and mask — printed by your <code>pin_map</code>. For another chip, write the GPIO register names from that chip's Technical Reference Manual.</li>
<li><strong>Port-init code generated from the table:</strong> a program prints the lines <code>DDRx |= …;</code> and <code>PORTx |= …;</code> (pull-ups) grouped by port, as in part B of the sample program. Compare one line by eye with the <code>pinMode</code> you wrote in IOT102.</li>
<li><strong>Memory budget:</strong> Flash used, static RAM, RAM left, computed with <code>flash_used</code>, <code>ram_static</code>, <code>ram_left</code> from <code>avr-size</code> numbers or from the "Sketch uses…" lines of the Arduino IDE. If you have no tool yet, label it an <strong>estimate</strong> and say how you will replace it with a real number.</li>
<li><strong>Interrupt plan and reset trace:</strong> list the interrupts your topic uses, their vector slots and ISR names (<code>vector_byte_addr</code>, <code>vector_isr_number</code>); and a table "if I see MCUSR = … it means …" (<code>decode_mcusr</code>).</li>
<li><strong>Topic tests:</strong> <code>test_lab5.c</code> with <strong>at least 8 green tests</strong> for your topic's functions, including one edge case; and you have tried an empty function that returns 0 to make sure your tests turn <strong>RED</strong> when the function is wrong.</li>
<li><strong>Run it in a simulator:</strong> build the pin part of your topic on Wokwi (or Tinkercad), print one number read from a register over Serial and compare it with the program on your computer (for example a mask or the ADCSRA value). Save a screenshot or the sketch in the repo.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Write <code>ihex_line</code> for a configuration block of your own (say three setting bytes) and show that <code>ihex_verify</code> rejects it when you change one character.</li><li>Measure for real (if you have a kit) the <code>MCUSR</code> state after power-on, after the reset button, and after uploading; put the table in <code>docs/mcu-ho-so.md</code>.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build in Milestone 5</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>Pin table: three LEDs + the pedestrian button; write the whole LED group with one port write (never let green and red both be on between two statements); an ISR for the button.</td></tr>
<tr><td>Mini elevator</td><td>Pin table for limit switches, floor buttons and the stepper driver; RAM budget for the request queue; an ISR for the limit switch.</td></tr>
<tr><td>Code + card door lock</td><td>Pin table for the keypad and the reader; EEPROM/RAM budget for the codes; reset flags: the lock must not open when the board resets by itself (state the safe state after a reset).</td></tr>
<tr><td>Weather / air-quality station</td><td>RAM budget for the measurement buffer and the printed strings; compute the Serial/ESP32 baud you use; how to read the ADC with <code>join16</code>.</td></tr>
<tr><td>Smart home</td><td>ESP32 pin table with the relay module (an isolated module; 220 V loads ONLY simulated or with an instructor); the ESP32 reset reasons from the vendor documentation; Flash budget for the firmware and OTA.</td></tr>
<tr><td>Line-following car</td><td>Pin table for the reflective sensors and two motor drivers; write the whole direction-pin group with one statement; a Timer for PWM (the Timer vector slot).</td></tr>
<tr><td>Obstacle-avoiding car</td><td>Pin table for the ultrasonic sensor (trig/echo) and the interrupt; Serial baud for debugging; RAM budget.</td></tr>
<tr><td>Two-wheel self-balancing robot (hard — cut it down)</td><td>Only the pin table and the budget; a control loop fast enough needs a Timer (compute <code>overflow_rate</code> for the period you want); join the two data bytes of the inertial sensor with <code>join16</code> and read them as a signed 16-bit number (the same thinking as <code>as_signed8</code>).</td></tr>
<tr><td>Mini self-driving car with a camera (hard — cut it down)</td><td>A dossier only for the motor-control board (the embedded chip), not for the single-board computer running the camera; pin table and budget; reset flags when the motors make the supply sag.</td></tr>
<tr><td>IoT device fleet with OTA</td><td>Flash budget for two firmware images (running + new); how to verify the downloaded file (checksum, then a signature in chapter 14); reset flags to log after every update.</td></tr>
<tr><td>Your own topic</td><td>List every pin, every interrupt and every memory number of your topic; follow the general requirements.</td></tr>
</tbody></table>
<h4>▶️ Minimal working example — sample topic “Pill-box reminder”</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics. All memory numbers are an <strong>example with assumptions</strong> (text 3100, data 90, bss 410 bytes); replace them with your topic's numbers. Pin table: confirm button D2, buzzer D6 (through a transistor), three compartment LEDs D8–D10.</p>
<pre><code class="language-c">typedef struct { int pin; const char *role; int is_output; } PinUse;

// EDIT THIS TABLE for your own topic
static const PinUse pins[] = {
  { 2,  "nút xác nhận (nối GND, kéo lên bằng pull-up trong)", 0 },
  { 6,  "còi buzzer qua transistor",                           1 },
  { 8,  "LED ngăn sáng",                                       1 },
  { 9,  "LED ngăn chiều",                                      1 },
  { 10, "LED ngăn tối",                                        1 },
};
// Put YOUR avr-size / Arduino IDE numbers here (these are example assumptions)
static const unsigned text = 3100, data_ = 90, bss = 410;
static const double f_cpu = 16e6, baud = 9600;</code></pre>
<p>The body of <code>main()</code> (file <code>06-mau-moc.c</code>) only calls the functions you wrote in the five challenges. Output:</p>
<div class="out">== A. Bảng chân → thanh ghi (đề tài mẫu: hộp nhắc uống thuốc) ==
chân cổng PINx   DDRx   PORTx  mask  vai trò
D2   PD2   0x29   0x2A   0x2B   0x04  nút xác nhận (nối GND, kéo lên bằng pull-up trong)
D6   PD6   0x29   0x2A   0x2B   0x40  còi buzzer qua transistor
D8   PB0   0x23   0x24   0x25   0x01  LED ngăn sáng
D9   PB1   0x23   0x24   0x25   0x02  LED ngăn chiều
D10  PB2   0x23   0x24   0x25   0x04  LED ngăn tối

== B. Mã khởi tạo cổng sinh ra từ bảng (dán vào setup()) ==
DDRB  |= 0x07;   // ngõ ra
DDRD  |= 0x40;   // ngõ ra
PORTD |= 0x04;   // bật pull-up cho ngõ vào

== C. Ngân sách bộ nhớ (ATmega328P: Flash 32256 byte cho sketch, SRAM 2048 byte) ==
text = 3100, data = 90, bss = 410 (giả định ví dụ)
Flash dùng = 3190 byte (9.9 % của 32256)
RAM tĩnh   = 500 byte (24.4 % của 2048); còn 1548 byte cho stack + heap

== D. Serial ==
f_cpu = 16000000 Hz, baud = 9600 -&gt; UBRR = 103, baud thực = 9615.4, sai số = +0.16 %

== E. Kế hoạch ngắt và dấu vết reset ==
Nút D2 = INT0 = ô vector số 2, byte 0x0004, hàm ISR(INT0_vect) = __vector_1
Timer0 OVF = ô số 17, byte 0x0040, __vector_16 (Arduino dùng cho millis())
MCUSR = 0x01 -&gt; PORF
MCUSR = 0x02 -&gt; EXTRF
MCUSR = 0x04 -&gt; BORF</div>
<p>Read the output like a designer. (A) The three LEDs D8–D10 share port B with masks 0x01, 0x02, 0x04; the buzzer and the button are on port D. (B) Exactly three lines are generated from the table: <code>DDRB |= 0x07</code> (three LEDs, one statement), <code>DDRD |= 0x40</code> (the buzzer), <code>PORTD |= 0x04</code> (enable the pull-up of the button D2 — the button goes to GND, as in the sketch below). (C) With the assumptions above, Flash used is 3190 bytes and static RAM 500 bytes, leaving 1548 bytes for the stack and heap. (D) 9600 baud at 16 MHz gives UBRR = 103, error +0.16 %. (E) The button D2 is INT0, slot 2, byte 0x0004, function <code>ISR(INT0_vect)</code> = <code>__vector_1</code>. Every one of these lines traces back to a function you wrote or to the datasheet.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li>The pin → register table and the port-init code agree; every number in <code>docs/</code> traces to a line of program output or to a named datasheet section</li>
<li>The Flash/RAM budget has numbers and says whether they are measured or estimated</li>
<li><code>test_lab5.c</code> has ≥ 8 green tests, and you tried an empty function to be sure the tests turn RED when it is wrong</li>
<li>The interrupt plan has vector slots and ISR names; the MCUSR table has an action for every flag; one number was compared between the computer and a simulator, with a screenshot or sketch in the repo</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the result (test output or a simulator screenshot)</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>The program on your computer gives you the numbers; the simulator lets you <em>see</em> the same numbers inside a virtual chip. No hardware, nothing to install. Wokwi runs a new project without signing in (saving and sharing need an account); Tinkercad needs a free Autodesk account — register yourself if you want it, this lesson does not walk you through creating an account.</p>
<h4>A. Wokwi — a 6-LED chaser by registers, a button via PIND, MCUSR and ADCSRA printed</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add parts with the "+" button (6 LEDs, 6 resistors of 220 Ω, one push button), wire them as in the table, paste the sketch into <code>sketch.ino</code> and press run.</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead><tbody>
<tr><td>6 resistors of 220 Ω</td><td>one end of each resistor</td><td>⇒ D8, D9, D10, D11, D12, D13 (one resistor per pin)</td></tr>
<tr><td>6 resistors of 220 Ω</td><td>the other end</td><td>⇒ anode (long leg) of the matching LED</td></tr>
<tr><td>6 LEDs</td><td>cathode (short leg)</td><td>⇒ GND</td></tr>
<tr><td>Push button</td><td>one leg</td><td>⇒ D2</td></tr>
<tr><td>Push button</td><td>the leg diagonal to the first</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Lab 5 on Wokwi (Arduino UNO): a 6-LED chaser by registers, a button read through PIND, MCUSR and ADCSRA printed
// LEDs: D8..D13 = PB0..PB5 (each with a 220 ohm resistor to GND). Button: D2 = PD2, the other leg to GND
const uint8_t LED_MASK = 0x3F;   // PB0..PB5
uint8_t resetFlags;              // MCUSR saved at the very start of setup()

void setup() {
  resetFlags = MCUSR;            // read the reset flags before anything else
  MCUSR = 0;                     // clear them so they do not pile up next time
  Serial.begin(9600);
  DDRB |= LED_MASK;              // 6 LED pins as outputs, PB6 and PB7 untouched
  DDRD &amp;= ~(1 &lt;&lt; DDD2);          // D2 as an input
  PORTD |= (1 &lt;&lt; PORTD2);        // enable the internal pull-up of D2
  Serial.print(F("MCUSR=0x"));
  Serial.println(resetFlags, HEX);
  Serial.print(F("ADCSRA=0x"));
  Serial.println(ADCSRA, HEX);
  Serial.print(F("ADPS="));
  Serial.println(ADCSRA &amp; 0x07);
}

void loop() {
  static uint8_t pos = 0;
  static int8_t dir = 1;
  PORTB = (PORTB &amp; ~LED_MASK) | (1 &lt;&lt; pos);        // one write, only the low 6 bits change
  if (pos == 5) dir = -1;
  if (pos == 0) dir = 1;
  pos += dir;
  bool pressed = (PIND &amp; (1 &lt;&lt; PIND2)) == 0;       // a pressed button pulls D2 down to 0
  delay(pressed ? 60 : 200);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic matches challenges 2 and 3 above: the same <code>|=</code> and <code>&amp;= ~</code> on PORTB, the same 0x3F mask.) <strong>You will see</strong> (a description of the expected result, not output that was run): one lit LED running from D8 to D13 and back, about 0.2 second per step; holding the button makes the chaser about three times faster (60 ms per step). The Serial Monitor prints three lines at start-up: <code>MCUSR=0x…</code> (a value that depends on the simulation environment — it may be 0 if the upload already cleared the flags; read it with the <code>decode_mcusr</code> of challenge 5), <code>ADCSRA=0x87</code> and <code>ADPS=7</code> — with the Arduino AVR core, the <code>init()</code> described in lesson 5.5 enables the ADC with a divide-by-128 prescaler (0x87 = <code>ADEN</code> + <code>ADPS2:0 = 111</code>). If you see a different value, that is itself a number to compare and record in your dossier.</p>
<h4>B. The "forgotten ISR" experiment on Wokwi (see lesson 5.5 again)</h4>
<p>Add to the end of <code>setup()</code> the lines <code>EICRA |= (1 &lt;&lt; ISC01); EIMSK |= (1 &lt;&lt; INT0);</code> and <code>sei();</code> but do NOT write <code>ISR(INT0_vect)</code>. You will see (a prediction from the mechanism of lesson 5.5, not checked on Wokwi in this lesson): every time you press the button the Serial Monitor prints the three start-up lines again — the program restarts from the top, exactly as challenge 5 describes. Add <code>ISR(INT0_vect) { }</code> back and the effect disappears. (The button pin name and the exact behaviour depend on how you wired it; if you see nothing, check the wiring table above.)</p>
<h4>C. Tinkercad — following the IOT102 lab</h4>
<p>In Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), build the same circuit as the table in part A with the lab's UNO board and paste the same sketch. Compare with Wokwi; record any difference in the README as a "simulation result".</p>
<div class="callout danger"><p><strong>Safety when you move to real hardware.</strong> Do not touch 220 V mains without someone guiding you; a smart home is only simulated or uses an isolated relay module. Never connect a LiPo battery backwards or short it. Never wire a motor, relay or large LED strip directly to a microcontroller pin: always go through a BJT/MOSFET/driver — each ATmega328P pin is rated for at most 40 mA in the datasheet (Absolute Maximum Ratings), and a recommended load current is lower still. Each LED in the sketch has a 220 Ω resistor for exactly that reason. Parts are sensitive to static: touch an earthed metal object before handling them.</p></div>
<div class="callout warn"><p><strong>Limits of simulation.</strong> Wokwi simulates the AVR core and the main peripherals, but not every detail (the bootloader, real button bounce, supply noise, a real brown-out). The <code>MCUSR</code> value in a simulator may differ from a real board. Every timing number in the sketch belongs to the sketch; "real" numbers only come from measuring your own board.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Test on the computer first.</strong> Pure logic (computing a checksum, splitting bit fields, decoding flags) is written as hardware-independent C functions and run in CI on a computer — exactly what you just did. The code that touches real registers hides behind a thin layer that is swapped for "fake registers" during tests.</li>
<li><strong>The memory budget is a quality gate.</strong> A build pipeline usually reads the size from the linker output (like <code>avr-size</code>) and fails the build if Flash or RAM crosses an agreed threshold, instead of letting a tester find "out of memory" late.</li>
<li><strong>Reviewing register code.</strong> The reviewer looks for: named masks (no magic numbers), whether a read-modify-write is safe against interrupts, whether fixed-width types (<code>uint8_t</code>…) are used. The MISRA C:2012 rule set has a rule on the range of the right-hand operand of a shift (Rule 12.2) and recommends types with an explicit width; static-analysis tools check this automatically.</li>
<li><strong>The reset reason is logged.</strong> Commercial firmware reads the reset flags right at start-up, stores them in a log and sends them to the cloud when a network is available — so a device that "restarts by itself in the field" leaves a trace instead of a mystery.</li>
<li><strong>Upload files have an integrity check.</strong> In the factory a .hex/.bin file comes with a checksum or hash; a device with remote updates also has a signature (chapter 14).</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>"What is the difference between <code>PORTB = 0x20</code> and <code>PORTB |= 0x20</code>?"</strong> — The first overwrites all 8 bits: bit 5 becomes 1 and the other seven become 0 (every other pin is switched off). The second only sets bit 5 and keeps the other seven. Add: for a constant bit in a low I/O register, avr-gcc usually compiles <code>|=</code> into one instruction (<code>sbi</code>), which is also interrupt-safe; for a higher register the read-modify-write can be interrupted in the middle (lesson 5.2).</li>
<li><strong>"Why does overwriting a not-erased Flash cell give a wrong value?"</strong> — Programming only pulls bits from 1 down to 0; the only way up is an erase (per page). So writing over it gives the AND of the old and new values. Upload tools always erase the page, then write, then read back to verify.</li>
<li><strong>"Your board restarts continuously after you enable an interrupt. What do you check?"</strong> — A missing ISR for that interrupt (the empty slot jumps to address 0 while the peripheral stays enabled); check the MCUSR flags to tell a real reset from a "soft jump" (a jump to 0 sets no flag); check brown-out caused by the load, and a watchdog that was enabled but never "fed".</li>
<li><strong>"How is the Intel HEX checksum computed, and what does it protect?"</strong> — The two's complement of the sum of the bytes; it catches accidental errors in transfer, not a deliberate editor (who can recompute it). Stopping that needs a digital signature.</li>
</ol>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Previous lessons: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">5.1 — Anatomy of an MCU</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 — Registers</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 — Binary, hex, bit masks</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 — From source to silicon</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 — At power-on</a>.</li>
<li>Next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-7-quiz">5.7 — Chapter 5 quiz</a>; in chapter 6, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 — C for embedded (<code>volatile</code>, <code>const</code>, <code>static</code>)</a> will explain why register variables need <code>volatile</code>, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 — Firmware testing</a> goes further with the computer-side testing you just used.</li>
<li>Interrupts and watchdog: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 — Interrupts and ISRs</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 — Watchdog</a>; UART in depth: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">10.1</a>; signing firmware: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 — Secure boot</a>.</li>
<li>Other courses (further reading): <a href="/courses/programming-fundamentals">PRF192 — basic C</a>, <a href="/courses/computer-organization-and-architecture">CEA201 — binary, memory, the instruction cycle</a>, <a href="/courses/debug-co-phuong-phap">Methodical debugging</a>, and on your Node.js side: <a href="/courses/nodejs">bitwise operators and <code>Buffer</code> in Node.js</a> use the same way of thinking about bytes.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>chay/emb-5-6-lab/</code>, save <code>01-khoi-dau.c</code> and run it: the last line shows <code>2/13</code> green (the exact red count depends on how far you have fixed).</li>
<li>Fill in the six functions; run again until the last line shows <code>13/13</code> green.</li>
<li>Repeat with <code>02-khoi-dau.c</code> … <code>05-khoi-dau.c</code>. After each challenge write one sentence in your notes: "which bug did this harness catch?"</li>
<li>Copy <code>lab5.h</code> (the five solutions merged), run <code>06-mau-moc.c</code>; change the <code>pins</code> table to your own topic's pins and watch parts A and B change.</li>
<li>Paste <code>08-wokwi-lab5.ino</code> into Wokwi, wire it as in the 🔌 table and take a screenshot of the Serial Monitor.</li>
</ol>
<p><strong>Done when:</strong> the five solution files each print their final line with the full count (13/13, 15/15, 17/17, 17/17, 16/16 green); <code>06-mau-moc</code> prints all five parts A–E; Wokwi prints the line <code>ADCSRA=0x…</code> that you can compare with challenge 3.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">register</span><span class="v">A special memory cell where every bit is a control switch or a status lamp of a peripheral.</span></div>
  <div class="kv"><span class="k">bit mask</span><span class="v">A number with 1-bits exactly at the positions you want to act on; used with <code>|</code>, <code>&amp;</code>, <code>^</code>.</span></div>
  <div class="kv"><span class="k">bit field</span><span class="v">Several adjacent bits in one register that together carry a number, like <code>ADPS2:0</code>.</span></div>
  <div class="kv"><span class="k">UBRR (the UART baud-rate register)</span><span class="v">The divider of the clock that produces the wanted bit rate; real baud = f_cpu / (16 · (UBRR + 1)).</span></div>
  <div class="kv"><span class="k">Intel HEX (a text upload format)</span><span class="v">A text file, one record per line: length, address, type, data and checksum.</span></div>
  <div class="kv"><span class="k">checksum</span><span class="v">A number computed from data to detect errors in transfer or storage; not a security signature.</span></div>
  <div class="kv"><span class="k">vector table</span><span class="v">A row of slots at the start of Flash; each slot is where the chip jumps when an event (reset, interrupt) happens.</span></div>
  <div class="kv"><span class="k">MCUSR (the reset status register)</span><span class="v">Flags recording why the chip just reset: power-on, RESET pin, brown-out, watchdog.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Flash used = text + data, static RAM = data + bss; the amount left for the stack and heap is the deciding number, and it must never be computed by subtracting unsigned numbers without comparing first.</li>
<li>An Arduino pin is just a friendly name for (port, bit); every port has three adjacent registers PINx, DDRx, PORTx; writing 1 into PINx toggles PORTx, but you must <em>assign</em>, not use <code>|=</code>.</li>
<li>A multi-bit field is written by "clear the field with a mask, then OR the masked value"; widen the type before shifting; the same bit pattern read as signed or unsigned gives two different numbers.</li>
<li>An Intel HEX line is <code>:LLAAAATT…CC</code> with a two's-complement checksum; a Flash cell only pulls bits down so it must be erased before writing; a checksum catches accidents, not a deliberate attacker.</li>
<li>The vector table has fixed slots at (n − 1) · 4 bytes; a forgotten ISR jumps to 0 and restarts without end; MCUSR is the trace of why the chip reset, and must be cleared after reading.</li>
<li>Write logic as pure C functions, test them RED then GREEN on a computer, and only then run them on the chip: same code, different place to run.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">The chip original document: register tables, the vector table, the UBRR formula, Absolute Maximum Ratings — every number of this lab can be checked here.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Pinout, specifications and memory of the UNO board: the basis of the pin → register table in challenge 2.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to build a circuit, paste a sketch and read the Serial Monitor in the simulator; a new project runs without signing in.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501: Inquiry Board report</span><span class="lc-sub">The official page on flight 501 lost to a number-conversion error: why the width and sign of a number are part of the specification.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Lab + Mốc dự án 5</span>
<h2>Bạn tự tính ngân sách chip, bản đồ thanh ghi, trường bit, dòng .hex và bảng vector bằng mã chạy được — rồi áp vào đề tài của bạn</h2>
<p class="lead">Năm thử thách viết thành hàm C có bộ kiểm thử (chạy ra ĐỎ trước, sửa tới XANH) ôn lại cả chương 5: ngân sách Flash/RAM và tốc độ UART (bài 5.1), số chân → thanh ghi (5.2), trường bit và ghép byte (5.3), tệp Intel HEX và ô Flash (5.4), bảng vector và cờ reset (5.5). Xong bạn làm Mốc dự án 5: hồ sơ "vi điều khiển" cho đề tài của chính bạn.</p>
<p>Ở IOT102 bạn đã viết <code>pinMode</code>, <code>digitalWrite</code> (↪ Đã học ở IOT102 4.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Điều khiển và đọc chân số</a>), biết ATmega328 có Flash, SRAM, EEPROM (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2 — Bên trong ATmega328</a>), gửi chữ lên Serial Monitor ở 9600 baud (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3 — Serial chuyên sâu</a>) và dùng ngắt ngoài (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2 — Ngắt ngoài</a>). Ở đó mọi thứ "tự chạy" vì thư viện Arduino che hết phần bên trong. Chương 5 mở nắp chip; bài này bắt bạn <strong>tự tính, tự dự đoán rồi kiểm</strong> — đúng kiểu người làm firmware: không tin con số nào chưa tính ra, không tin hàm nào chưa có test.</p>

<h3>🎯 Bối cảnh: nhóm đồ án làm bảng đèn chạy và gặp năm chuyện cùng lúc</h3>
<p>Tình huống giả định để học (không phải chuyện của một nhóm cụ thể nào). Bốn bạn làm đồ án môn IOT102: một bảng 6 LED chạy qua lại trên Arduino UNO, có một nút để đổi tốc độ, và gửi trạng thái lên Serial Monitor. Họ mượn bộ KIT ở thư viện, dựng trên breadboard. Trên đường đi họ gặp:</p>
<ol>
<li>Arduino IDE in hai dòng "Sketch uses … bytes" và "Global variables use … bytes", rồi thêm một cảnh báo về bộ nhớ thấp khi họ thêm một bảng chữ lớn. <strong>Còn bao nhiêu RAM cho stack?</strong> Và khi họ đổi board sang xung 1 MHz, Serial Monitor in ra chữ rác: <strong>baud thật là bao nhiêu?</strong> (bài 5.1)</li>
<li>Một bạn bật 6 LED bằng 6 lệnh <code>digitalWrite</code>; bạn khác muốn bật cả 6 bằng một lệnh. Bạn thứ ba viết <code>PINB |= 0x20;</code> để đảo đèn 13 và thấy cả đám LED khác đảo theo. <strong>Chân Arduino nằm ở thanh ghi nào, mặt nạ bao nhiêu?</strong> (bài 5.2)</li>
<li>Muốn đổi tốc độ lấy mẫu ADC, một bạn viết <code>ADCSRA = 4;</code> và <code>analogRead</code> ngừng hoạt động. Bạn khác ghép hai byte ADCL, ADCH ra số sai khi byte cao lớn. <strong>Ghi một trường nhiều bit mà không phá bit khác thế nào?</strong> (bài 5.3)</li>
<li>Bạn gửi tệp <code>.hex</code> qua tin nhắn; sang máy kia công cụ nạp báo lỗi checksum, hoặc nạp xong chương trình chạy sai. <strong>Một dòng hex gồm những gì, ai kiểm nó?</strong> Và vì sao ghi đè lên ô Flash cũ không xoá lại ra giá trị lạ? (bài 5.4)</li>
<li>Họ bật ngắt Timer nhưng quên viết hàm ngắt: board khởi động lại liên tục, <code>loop()</code> không bao giờ chạy tới. <strong>Ô vector nằm ở địa chỉ nào, và nó khởi động lại mỗi mấy mili-giây?</strong> (bài 5.5)</li>
</ol>
<p>Cả năm chuyện đều có tên và có cách tính trong chương 5. Mỗi thử thách dưới đây là một chuyện: bạn viết hàm đúng, bộ kiểm thử chạy ngay trên máy và báo XANH hoặc ĐỎ cho từng dòng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">Ngân sách và UART</span><span class="lz-d">Bài 5.1: Flash, RAM, UBRR, sai số baud.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Chân → thanh ghi</span><span class="lz-d">Bài 5.2: PINx, DDRx, PORTx, mặt nạ, ghi cả nhóm chân.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">Trường bit</span><span class="lz-d">Bài 5.3: ghi/đọc trường, ghép byte, số có dấu.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">Intel HEX và Flash</span><span class="lz-d">Bài 5.4: checksum, dựng và kiểm dòng, xoá rồi mới ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 5</span><span class="lz-t">Vector và reset</span><span class="lz-d">Bài 5.5: địa chỉ ô vector, MCUSR, vòng khởi động lại.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chip có những khối gì (5.1)</div><div class="lz-nsub">Lõi, Flash, SRAM, ngoại vi, xung nhịp: mỗi khối có một con số giới hạn mà bạn phải tính trước.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Điều khiển chúng bằng thanh ghi (5.2, 5.3)</div><div class="lz-nsub">Một địa chỉ = một nhóm chân; mỗi bit là một công tắc; mặt nạ bit để gạt một công tắc mà không đụng cái khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương trình đi vào chip (5.4)</div><div class="lz-nsub">Biên dịch, liên kết, tệp .hex, bootloader, ô Flash chỉ kéo bit xuống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy từ lúc cấp điện (5.5)</div><div class="lz-nsub">Vector reset, bảng vector ngắt, cờ reset, main() ẩn: lỗi "kỳ lạ" thường nằm ở đoạn này.</div></div></div>
</div>
<p>Hai sơ đồ trên kể cùng một chuyện: chương 5 đi từ <em>chip có gì</em> tới <em>điều khiển nó bằng bit</em>, rồi tới <em>chương trình vào chip và chạy thế nào</em>. Lab này chạy đúng chiều đó.</p>

<p>Hình trên là bàn lab của nhóm: một board kiểu Arduino UNO cắm trên breadboard, một hàng sáu LED, một nút bấm và dây nối chằng chịt. Chính ở cảnh này năm chuyện trên xảy ra: mắt người nhìn dây rối thì dễ nhầm, còn một bảng số và một bộ test thì không. Nếu hình chưa hiện, không sao — bài vẫn đầy đủ.</p>

<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy của bạn. Bạn cần một cửa sổ dòng lệnh và trình biên dịch C (lệnh <code>cc</code>; máy Mac cài Xcode command-line tools, Linux có gói <code>gcc</code>, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-5-6-lab/</code>, lưu mỗi đoạn mã dưới đây thành tệp có đúng tên ghi ở dòng đầu của nó. Mỗi thử thách có hai tệp: <code>0N-khoi-dau.c</code> (hàm đang rỗng, bộ kiểm thử đầy đủ) và <code>0Nb-loi-giai.c</code> (đã điền). Bài chỉ in phần hàm; bộ kiểm thử ở cuối tệp là các dòng <code>CHECK(…)</code> bạn thấy trong output. Riêng Mốc dự án và Thử thách thêm cần tệp <code>lab5.h</code> (gộp năm lời giải) nằm cùng thư mục với <code>06-mau-moc.c</code> và <code>07-them.c</code>.</p>
<pre><code class="language-bash">mkdir -p chay/emb-5-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-5-6-lab/01-khoi-dau chay/emb-5-6-lab/01-khoi-dau.c -lm
./chay/emb-5-6-lab/01-khoi-dau
# Mốc dự án và Thử thách thêm: lab5.h phải nằm cùng thư mục với 06-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-5-6-lab/06-mau-moc chay/emb-5-6-lab/06-mau-moc.c -lm
./chay/emb-5-6-lab/06-mau-moc</code></pre>
<p>Cờ <code>-lm</code> nối thư viện toán (cần cho <code>floor</code>, <code>fabs</code>). Phương pháp của người làm firmware chuyên nghiệp: <strong>chạy bộ kiểm thử khi các hàm còn rỗng và thấy ĐỎ; sửa từng hàm một; chạy lại tới khi hết đỏ</strong> (tiếng Anh gọi là "red–green", "đỏ rồi xanh"). Thấy đỏ trước chứng minh bộ kiểm thử có khả năng bắt lỗi thật. Năm mẹo C dùng xuyên suốt, mỗi mẹo vài dòng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint8_t *mem</code> (con trỏ tới mảng byte — "bộ nhớ giả")</span><span class="v">Thử thách 2 dùng mảng <code>uint8_t mem[0x100]</code> đóng vai không gian dữ liệu của chip: <code>mem[0x25]</code> là PORTB. Mảng truyền vào hàm luôn là địa chỉ, nên <code>digital_write(mem, 13, 1)</code> sửa được chính mảng của người gọi.</span></div>
  <div class="kv"><span class="k"><code>struct</code> và <code>typedef</code> (gói nhiều số thành một "hồ sơ")</span><span class="v"><code>PinMap</code> gói ba số: cổng, bit, địa chỉ PINx. <code>PinMap m = pin_map(13);</code> rồi <code>m.bit</code>, <code>m.pin_addr</code>.</span></div>
  <div class="kv"><span class="k">Mặt nạ bit <code>((1u &lt;&lt; width) - 1u) &lt;&lt; shift</code></span><span class="v"><code>1u &lt;&lt; 3</code> là 8; trừ 1 được 7 = <code>0b111</code> (ba bit 1 liền nhau); dịch trái <code>shift</code> bit để đặt ba bit đó đúng chỗ trường. Chữ <code>u</code> nghĩa là số không dấu. Chi tiết ở bài 5.3.</span></div>
  <div class="kv"><span class="k"><code>(uint8_t)</code> (ép kiểu về 8 bit)</span><span class="v">Phép tính bit trong C luôn nâng byte lên <code>int</code> trước. Kết quả muốn nằm lại trong một thanh ghi 8 bit thì ép về <code>uint8_t</code> cho rõ ý.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code> (macro kiểm nhanh)</span><span class="v"><code>CHECK(tên, điều kiện)</code> in XANH hoặc ĐỎ; <code>CHECKF</code> so số thực có sai số cho phép. Macro là đoạn chữ được thay vào trước khi biên dịch (bài 5.3, mục macro).</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ, biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một hàm</span><span class="lz-d">Một công thức, vài dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết đỏ</span><span class="lz-d">Chỉ lúc này mới đọc lời giải để so cách làm.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "XANH rồi nên đúng".</strong> Bộ kiểm thử chỉ chứng minh những ca nó thử. Khi hàm còn rỗng và trả 0, vài dòng vẫn ra XANH (ví dụ "RAM tĩnh vượt tổng thì còn 0", hay mọi dòng "…: sai" của <code>ihex_verify</code> vì hàm rỗng luôn trả 0 = "sai") vì đáp án đúng cũng là 0. Một dòng XANH khi hàm rỗng nghĩa là <em>ca kiểm đó yếu</em>, không phải hàm đúng. Khi viết bộ kiểm thử cho đề tài của bạn, luôn có ca mà hàm rỗng chắc chắn ĐỎ.</p></div>

<h3>1️⃣ Thử thách 1 — Ngân sách Flash/RAM và tốc độ UART</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">5.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4</a> bạn biết sau khi biên dịch, công cụ <code>avr-size</code> chia chương trình thành ba "ngăn": <code>.text</code> (mã, nằm trong Flash), <code>.data</code> (biến toàn cục có giá trị đầu, nằm trong Flash và được chép sang RAM lúc khởi động) và <code>.bss</code> (biến toàn cục bắt đầu bằng 0, chỉ chiếm RAM). Hai công thức cần nhớ: <strong>Flash dùng = text + data</strong>; <strong>RAM tĩnh = data + bss</strong>. RAM tĩnh chưa gồm stack (chồng) và heap (đống) — hai thứ này lớn lên ngay trong lúc chạy, nên "còn bao nhiêu" mới là con số cần.</p>
<p>Liên tưởng: RAM của UNO giống một cái bàn học rộng 2048 ô. Biến toàn cục là sách bạn đặt cố định trên bàn; stack là chỗ bạn trải vở nháp mỗi khi gọi một hàm. Sách chiếm gần hết bàn thì vở nháp tràn ra mép — và chương trình hỏng một cách khó hiểu chứ không báo lỗi gọn gàng.</p>
<p>Về UART: bộ phát baud của ATmega328P chia xung nhịp theo công thức datasheet <code>baud = f_cpu / (16 · (UBRR + 1))</code>, nên <code>UBRR = f_cpu / (16 · baud) − 1</code>, <strong>làm tròn</strong> rồi mới dùng (chế độ thường, <code>U2X0 = 0</code>). UBRR là một số nguyên nên baud thật gần chứ hiếm khi đúng baud muốn; chênh lệch gọi là sai số.</p>
<p><strong>Bạn cần làm</strong> — điền sáu hàm trong tệp <code>01-khoi-dau.c</code>:</p>
<ol>
<li><code>flash_used</code>, <code>ram_static</code>, <code>ram_left</code>: ba công thức ngân sách. <code>ram_left</code> không được trả số "âm" (số không dấu sẽ quay vòng thành số khổng lồ).</li>
<li><code>ubrr_normal</code>, <code>baud_real</code>, <code>baud_err_percent</code>: chuỗi tính UART.</li>
</ol>
<pre><code class="language-c">// Flash đã dùng = text + data (phần .data nằm trong Flash để chép sang RAM lúc khởi động)
unsigned flash_used(unsigned text, unsigned data) {
  return 0;   // TODO: một phép cộng
}

// RAM tĩnh = data + bss (chưa tính stack và heap)
unsigned ram_static(unsigned data, unsigned bss) {
  return 0;   // TODO: một phép cộng
}

// RAM còn lại cho stack + heap; nếu RAM tĩnh đã vượt tổng thì trả 0 (đừng để số không dấu "quay vòng")
unsigned ram_left(unsigned ram_total, unsigned data, unsigned bss) {
  return 0;   // TODO: so sánh trước khi trừ
}

// Giá trị UBRR (chế độ thường, U2X0 = 0): làm tròn f_cpu / (16 · baud) rồi trừ 1
int ubrr_normal(double f_cpu, double baud) {
  return 0;   // TODO: floor(x + 0.5) để làm tròn
}

// Baud thực sự phát ra = f_cpu / (16 · (UBRR + 1))
double baud_real(double f_cpu, int ubrr) {
  return 0;   // TODO: công thức datasheet
}

// Sai số phần trăm so với baud mong muốn: (thực − muốn) / muốn · 100
double baud_err_percent(double real, double wanted) {
  return 0;   // TODO: một phép chia
}</code></pre>
<div class="out">== Thử thách 1: ngân sách Flash/RAM và UART — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    Flash dùng = 1996 + 131 = 2127
  ĐỎ    RAM tĩnh = 131 + 202 = 333
  ĐỎ    RAM còn lại = 2048 - 333 = 1715
  XANH  RAM tĩnh vượt tổng thì còn 0, không quay vòng
  XANH  RAM tĩnh đúng bằng tổng thì còn 0
…
KẾT QUẢ: 2/13 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Bên trong chip:</strong> UBRR là một thanh ghi 12 bit (<code>UBRR0H</code>:<code>UBRR0L</code>) nạp vào bộ đếm của bộ phát; bộ đếm đếm tới đó rồi phát ra một "nhịp bit", lặp mãi. Vì đếm số nguyên nên không thể có nửa nhịp — đó là gốc của sai số. Ở 1 MHz với 9600 baud, UBRR chỉ còn 6 nên mỗi bậc UBRR làm baud nhảy rất lớn; ở 16 MHz có nhiều bậc hơn nên bạn chọn được bậc sát hơn (các con số cụ thể nằm ở output lời giải bên dưới).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trừ số không dấu.</strong> <code>unsigned s = 2300; unsigned left = 2048 - s;</code> không ra −252 mà ra một số khổng lồ, vì số không dấu không có số âm. Trên PC, <code>unsigned</code> rộng 32 bit; trên AVR (avr-gcc), <code>int</code> và <code>unsigned</code> chỉ rộng 16 bit — con số khổng lồ khác nhau nhưng lỗi y hệt. Luôn so sánh trước khi trừ, như <code>ram_left</code> làm.</p></div>

<h3>2️⃣ Thử thách 2 — Từ số chân Arduino tới địa chỉ thanh ghi</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a> bạn học: mỗi cổng 8 chân có ba thanh ghi nằm liền nhau trong bộ nhớ — <code>PINx</code> (đọc mức thật của chân), <code>DDRx</code> (hướng: 1 = ngõ ra), <code>PORTx</code> (mức ghi ra, hoặc bật pull-up khi là ngõ vào). Với UNO: D0–D7 là cổng D (PD0–PD7), D8–D13 là cổng B (PB0–PB5), A0–A5 là cổng C (PC0–PC5), và <code>PINB = 0x23, DDRB = 0x24, PORTB = 0x25</code>, <code>PINC = 0x26</code>, <code>PIND = 0x29</code> (datasheet ATmega328P, bảng tóm tắt thanh ghi). Liên tưởng: ba hàng công tắc trên tường — hàng "chỉ thị đèn đang sáng" (PIN), hàng "công tắc này làm ngõ ra hay ngõ vào" (DDR), hàng "bật/tắt" (PORT).</p>
<p>Thử thách này dùng một mảng <code>mem[0x100]</code> làm "không gian dữ liệu giả" để bạn viết đúng những câu lệnh sẽ chạy trên chip thật — chỉ khác chỗ chạy.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">digitalWrite(13, HIGH)</span><span class="lz-v">Lệnh bạn đã quen ở IOT102. Bên dưới nó tra bảng "chân 13 là cổng nào, bit nào" rồi sửa một thanh ghi.</span></div>
  <div class="lz-layer"><span class="lz-k">pin_map(13)</span><span class="lz-v">Chân 13 → cổng B, bit 5, PINB ở địa chỉ 0x23 (hàm bạn viết).</span></div>
  <div class="lz-layer"><span class="lz-k">PORTB |= 0x20</span><span class="lz-v">PORTB = PINB + 2 = 0x25; mặt nạ = 1 &lt;&lt; 5 = 0x20; chỉ bật bit 5.</span></div>
  <div class="lz-layer"><span class="lz-k">Chân vật lý số 19 của chip</span><span class="lz-v">Bit 5 của PORTB điều khiển một cặp transistor ở chân đó; mức cao ra điện áp nguồn.</span></div>
</div>
<p><strong>Bạn cần làm</strong> — điền các hàm trong <code>02-khoi-dau.c</code>:</p>
<ol>
<li><code>pin_map</code>, <code>ddr_addr</code>, <code>port_addr</code>, <code>pin_mask</code>: bản đồ chân → địa chỉ và mặt nạ.</li>
<li><code>pin_mode_output</code>, <code>digital_write</code>: bật/tắt bit mà không đụng bảy chân kia.</li>
<li><code>toggle_fast</code>: đảo mức một chân bằng đúng <strong>một phép gán</strong> vào <code>PINx</code>. Datasheet ATmega328P ghi: ghi 1 vào một bit của PINx thì bit tương ứng của PORTx bị đảo.</li>
<li><code>leds_write</code>: đặt 6 LED PB0–PB5 bằng một lệnh ghi byte, giữ nguyên PB6 và PB7.</li>
</ol>
<pre><code class="language-c">typedef struct { char port; int bit; unsigned pin_addr; } PinMap;

// Chân Arduino UNO → cổng AVR: D0..D7 = PD0..PD7 (PIND 0x29), D8..D13 = PB0..PB5 (PINB 0x23), A0..A5 (14..19) = PC0..PC5 (PINC 0x26)
PinMap pin_map(int p) {
  return (PinMap){ '?', 0, 0 };   // TODO: ba khoảng, mỗi khoảng một cổng
}

// Ba thanh ghi liền nhau của một cổng: PINx, DDRx = PINx + 1, PORTx = PINx + 2; mặt nạ bit = 1 &lt;&lt; bit
unsigned ddr_addr(PinMap m) {
  return 0;   // TODO: PINx + 1
}
unsigned port_addr(PinMap m) {
  return 0;   // TODO: PINx + 2
}
uint8_t pin_mask(PinMap m) {
  return 0;   // TODO: dịch 1 sang trái m.bit bit
}

// mem là "không gian dữ liệu giả": mem[0x25] đóng vai PORTB. Đặt chân p làm ngõ ra: chỉ bật bit của chân đó trong DDRx
void pin_mode_output(uint8_t *mem, int p) {
  // TODO: OR vào DDRx, không ghi đè
}

// Ghi mức cao/thấp cho một chân mà KHÔNG đụng bảy chân kia của cổng
void digital_write(uint8_t *mem, int p, int level) {
  // TODO: bật bằng OR, tắt bằng AND với mặt nạ đảo
}

// Đảo mức một chân bằng cách GHI (gán =, không |=) mặt nạ vào PINx: trên AVR, ghi 1 vào bit của PINx thì bit đó của PORTx bị đảo
void toggle_fast(uint8_t *mem, int p) {
  // TODO: gán, không đọc-sửa-ghi trên PINx
}

// Ghi 6 LED PB0..PB5 (D8..D13) bằng MỘT lệnh ghi byte; PB6, PB7 phải giữ nguyên
void leds_write(uint8_t *mem, uint8_t pattern) {
  // TODO: xoá 6 bit thấp, rồi OR với mẫu đã che
}</code></pre>
<div class="out">== Thử thách 2: số chân → thanh ghi — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    D13 = PB5, PINB = 0x23
  ĐỎ    D2 = PD2, PIND = 0x29
  ĐỎ    A0 (14) = PC0, PINC = 0x26
  ĐỎ    A5 (19) = PC5
  ĐỎ    D8 = PB0 (chân đầu của cổng B)
…
KẾT QUẢ: 2/15 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Bên trong chip:</strong> khi bạn viết <code>PINB = 0x20;</code> chip không "nhớ" số 0x20 vào PINB; mạch cứng nhìn thấy "bit 5 vừa được ghi 1" và đảo flip-flop của PORTB bit 5. Vì vậy <code>PINB |= 0x20;</code> là bẫy: <code>|=</code> đọc PINB (mức hiện tại của cả 8 chân), OR với mặt nạ, rồi ghi lại — mọi chân đang ở mức cao đều bị ghi 1 và bị đảo theo. Test "PINB 0x05 rồi toggle_fast(13) chỉ còn 0x20" của bạn bắt đúng lỗi này (nhóm đồ án ở trên gặp chính nó).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — D0 và D1 không phải chân tự do.</strong> Trên UNO, D0 (RX) và D1 (TX) nối với cổng USB để nạp chương trình và Serial. Dùng chúng cho LED trong lúc <code>Serial</code> đang chạy làm LED nhấp nháy lung tung và có thể làm nạp chương trình hỏng. Bảng chân của bạn trong Mốc dự án nên tránh D0/D1, hoặc ghi rõ vì sao dùng.</p></div>

<h3>3️⃣ Thử thách 3 — Trường bit và ghép byte</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a> bạn có bốn công thức cho MỘT bit (bật, tắt, đảo, đọc) và biết nhiều thanh ghi chứa <strong>trường</strong> gồm vài bit liền nhau mang một con số. Hai ví dụ trong ATmega328P: trong <code>ADCSRA</code>, ba bit thấp <code>ADPS2:0</code> chọn hệ số chia xung cho ADC (giá trị 7 = chia 128), còn bit 7 <code>ADEN</code> là công tắc bật ADC; trong <code>UCSR0C</code>, hai bit <code>UCSZ01:UCSZ00</code> (bit 2 và bit 1) cùng bit <code>UCSZ02</code> ở thanh ghi khác chọn số bit dữ liệu của một khung UART (giá trị mặc định của <code>UCSR0C</code> sau reset là 0x06, tức hai bit đó bằng 11).</p>
<p>Chuyện nhóm đồ án: <code>ADCSRA = 4;</code> ghi cả thanh ghi bằng 0x04, xoá luôn bit <code>ADEN</code> (bit 7) nên ADC bị tắt. Cách đúng là <strong>chỉ đổi ba bit thấp</strong>: xoá trường bằng mặt nạ rồi OR giá trị mới vào. Đó chính là hàm <code>field_set</code>.</p>
<p>Về ADC 10 bit: kết quả nằm ở hai byte, <code>ADCL</code> (thấp) và <code>ADCH</code> (cao, chỉ dùng 2 bit thấp). Datasheet quy định đọc <code>ADCL</code> trước rồi mới <code>ADCH</code>; trình biên dịch avr-gcc làm đúng thứ tự khi bạn viết <code>ADC</code>. Ghép lại: <code>(ADCH &lt;&lt; 8) | ADCL</code>.</p>
<p><strong>Bạn cần làm</strong> — điền bốn hàm trong <code>03-khoi-dau.c</code>:</p>
<ol>
<li><code>field_set</code>, <code>field_get</code>: ghi và đọc một trường <code>width</code> bit bắt đầu ở bit <code>shift</code>.</li>
<li><code>join16</code>: ghép <code>lo</code> và <code>hi</code> thành số 16 bit. Chú ý ép <code>hi</code> lên 16 bit <em>trước</em> khi dịch.</li>
<li><code>as_signed8</code>: đọc một byte như số có dấu bù hai (0xFF là −1).</li>
</ol>
<pre><code class="language-c">// Ghi một trường nhiều bit (width bit, bắt đầu ở bit shift) mà giữ nguyên các bit khác; giá trị quá rộng thì bị cắt bớt
uint8_t field_set(uint8_t reg, int shift, int width, uint8_t value) {
  return 0;   // TODO: mặt nạ = ((1 &lt;&lt; width) - 1) &lt;&lt; shift; xoá trường rồi OR giá trị đã che
}

// Đọc một trường nhiều bit: dịch về bit 0 rồi che
uint8_t field_get(uint8_t reg, int shift, int width) {
  return 0;   // TODO: (reg &gt;&gt; shift) &amp; ((1 &lt;&lt; width) - 1)
}

// Ghép byte thấp (ADCL) và byte cao (ADCH) thành số 16 bit
uint16_t join16(uint8_t lo, uint8_t hi) {
  return 0;   // TODO: ép hi lên 16 bit TRƯỚC khi dịch 8 bit
}

// Đọc một byte như số CÓ DẤU bù hai: 0x80..0xFF là âm
int as_signed8(uint8_t b) {
  return 0;   // TODO: b &gt;= 128 thì trừ 256
}</code></pre>
<div class="out">== Thử thách 3: trường bit và ghép byte — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    ADCSRA 0x80 (ADEN) + ADPS = 7 thành 0x87
  ĐỎ    đổi ADPS từ 7 sang 4: 0x87 thành 0x84
  ĐỎ    đọc ADPS của 0x87 = 7
  ĐỎ    đọc ADPS của 0x84 = 4
  ĐỎ    UCSR0C: UCSZ01:0 (bit 2..1) = 3 từ 0x00 thành 0x06
…
KẾT QUẢ: 1/17 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Bên trong chip:</strong> một thanh ghi 8 bit là tám flip-flop đứng cạnh nhau; "trường" chỉ là cách <em>con người</em> nhóm vài bit lại. Phần cứng không biết trường — nó chỉ thấy từng bit. Vì thế mặt nạ trong <code>field_set</code> là "bản đồ" mà bạn phải tự vẽ đúng. Còn <code>as_signed8</code> không biến đổi bit nào: 0xFF vẫn là 11111111; chỉ cách <em>đọc</em> đổi từ 255 sang −1.</p>
<div class="callout warn"><p><strong>Chuyện thật: Ariane 5, chuyến bay 501 (4/6/1996).</strong> Tên lửa tự huỷ ít lâu sau khi cất cánh. Báo cáo điều tra nêu nguyên nhân là lỗi tràn khi phần mềm dẫn đường quán tính đổi một số thực 64 bit sang số nguyên 16 bit — con số lớn hơn mức 16 bit chứa được. Bài học cho bạn: <strong>kiểu và độ rộng là một phần của đặc tả</strong>. Mỗi lần đổi giữa 8, 16, 32 bit, hoặc giữa có dấu và không dấu, hãy tự hỏi "giá trị lớn nhất có vừa không?" và viết test cho đúng ca biên, như 0x7F, 0x80, 0xFF ở trên. Nguồn: báo cáo của Hội đồng điều tra Ariane 501 (ESA), link ở cuối bài.</p></div>

<h3>4️⃣ Thử thách 4 — Dòng Intel HEX và ô Flash</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4</a> bạn thấy tệp <code>.hex</code> là văn bản, mỗi dòng một "bản ghi" theo khuôn <code>:LLAAAATT[dữ liệu]CC</code>: <code>LL</code> số byte dữ liệu, <code>AAAA</code> địa chỉ 16 bit, <code>TT</code> loại (00 dữ liệu, 01 kết thúc tệp), rồi dữ liệu, cuối cùng <code>CC</code> là <strong>checksum</strong> (tổng kiểm). Cách tính: cộng mọi byte từ <code>LL</code> tới hết dữ liệu, lấy byte thấp của tổng, rồi lấy <strong>bù hai</strong> (<code>0x100 − tổng</code>). Hệ quả đẹp: cộng <em>mọi</em> byte của dòng, kể cả <code>CC</code>, ra bội của 256 (byte thấp bằng 0) thì dòng đúng. Liên tưởng: số kiểm tra cuối dãy số của thẻ ngân hàng — sai một chữ số là máy báo ngay.</p>
<p>Về ô Flash: bài 5.4 đã giải thích — <strong>xoá</strong> đưa mọi bit lên 1 (0xFF), <strong>lập trình</strong> chỉ kéo bit từ 1 xuống 0, không bao giờ kéo ngược lên. Nên ghi đè lên ô chưa xoá cho ra kết quả "AND" của giá trị cũ và mới. (Liên tưởng bài 5.4: tắt từng bóng đèn thì được, muốn bật lại thì phải xoá cả trang.) Trên ATmega328P việc xoá làm theo cả trang 128 byte.</p>
<p><strong>Bạn cần làm</strong> — điền bốn hàm trong <code>04-khoi-dau.c</code>:</p>
<ol>
<li><code>ihex_checksum</code>: bù hai của tổng.</li>
<li><code>ihex_line</code>: dựng một dòng hoàn chỉnh (chữ hoa) vào bộ đệm. Test so từng ký tự với dòng thật trong bài 5.4.</li>
<li><code>ihex_verify</code>: kiểm một dòng — dấu <code>:</code>, số chữ số hex chẵn, đủ <code>LL + 5</code> byte, tổng chia hết 256.</li>
<li><code>flash_program</code>: nội dung ô sau khi ghi mà chưa xoá.</li>
</ol>
<pre><code class="language-c">// Checksum của một bản ghi Intel HEX: lấy tổng các byte (LL, địa chỉ cao, địa chỉ thấp, loại, dữ liệu), rồi bù hai của byte thấp
uint8_t ihex_checksum(const uint8_t *b, int n) {
  return 0;   // TODO: cộng vào biến uint8_t, trả (uint8_t)(0x100 - tổng)
}

// Dựng một dòng ":LLAAAATT[dữ liệu]CC" (chữ hoa) vào out; trả về độ dài chuỗi
int ihex_line(char *out, size_t cap, unsigned addr, int type, const uint8_t *data, int n) {
  return 0;   // TODO: gom byte vào mảng rồi in từng byte bằng "%02X"
}

// Kiểm một dòng: bắt đầu bằng ':', số chữ số hex chẵn, đủ LL + 5 byte, và TỔNG mọi byte kể cả checksum chia hết 256. Đúng trả 1, sai trả 0
int ihex_verify(const char *line) {
  return 0;   // TODO: đọc từng cặp chữ số bằng sscanf("%2x"), cộng dồn
}

// Lập trình một ô Flash: lập trình chỉ kéo bit từ 1 xuống 0, không bao giờ kéo từ 0 lên 1. Trả về nội dung ô sau khi ghi mà CHƯA xoá
uint8_t flash_program(uint8_t old, uint8_t want) {
  return 0;   // TODO: phép AND
}</code></pre>
<div class="out">== Thử thách 4: Intel HEX và ô Flash — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    checksum bản ghi đầu = 0xE1
  ĐỎ    checksum bản ghi kết thúc = 0xFF
  ĐỎ    dựng dòng 1 đúng từng ký tự
  ĐỎ    dòng 1 dài 27 ký tự
  ĐỎ    dựng dòng HELLO ở địa chỉ 0x0020
…
KẾT QUẢ: 6/17 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Bên trong chip:</strong> một ô Flash là một transistor có "cổng nổi" giữ điện tích; xoá và lập trình dùng điện áp cao nội bộ để đẩy điện tích ra vào, và hướng nào dễ, hướng nào khó phụ thuộc vào cấu trúc ô — nên chip chỉ cho "kéo xuống" từng bit và phải xoá cả vùng để "kéo lên". Còn checksum không thuộc về chip: nó là lớp bảo vệ của <em>công cụ nạp</em> để phát hiện tệp hỏng trên đường đi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — checksum không phải chữ ký.</strong> Checksum của Intel HEX chỉ bắt được lỗi vô tình (mất ký tự, đổi ký tự). Kẻ cố ý sửa firmware chỉ việc tính lại checksum — ai cũng làm được trong vài dòng như hàm bạn vừa viết. Chống sửa cố ý cần chữ ký số và khởi động an toàn (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>).</p></div>

<h3>5️⃣ Thử thách 5 — Bảng vector, cờ reset và vòng khởi động lại</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5</a> bạn học: đầu bộ nhớ Flash của ATmega328P là <strong>bảng vector</strong> gồm 26 ô, mỗi ô 4 byte, ô số 1 là RESET, ô số 2 là INT0, …, ô số 17 là TIMER0 OVF. Khi một sự kiện xảy ra, chip nhảy tới ô tương ứng; ô đó thường chứa lệnh nhảy tới hàm ngắt của bạn. Nếu bạn bật ngắt mà <strong>không viết hàm</strong>, ô trống được nối tới <code>__bad_interrupt</code> và chip nhảy về địa chỉ 0 — khởi động lại chương trình (mô hình của avr-libc, đã mô phỏng ở bài 5.5). Thanh ghi <code>MCUSR</code> ghi lại <em>vì sao</em> reset: bit 0 <code>PORF</code> (cấp điện), bit 1 <code>EXTRF</code> (chân RESET), bit 2 <code>BORF</code> (brown-out), bit 3 <code>WDRF</code> (watchdog).</p>
<p>Liên tưởng: bảng vector như danh bạ khẩn cấp dán cạnh điện thoại — "cháy gọi số này, ngập gọi số kia". Quên ghi một số, chuông reo mà không ai nhấc máy; tệ hơn, danh bạ trống khiến cả toà nhà tự bấm lại nút "mở cửa từ đầu".</p>
<p><strong>Bạn cần làm</strong> — điền bốn hàm trong <code>05-khoi-dau.c</code>:</p>
<ol>
<li><code>vector_byte_addr</code>: địa chỉ byte của ô thứ n (đếm từ 1).</li>
<li><code>vector_isr_number</code>: số trong tên hàm <code>__vector_N</code> của avr-libc (ô 17 là <code>__vector_16</code>).</li>
<li><code>decode_mcusr</code>: biến byte MCUSR thành chữ như <code>EXTRF+WDRF</code>.</li>
<li><code>overflow_rate</code>: timer tràn bao nhiêu lần mỗi giây — chính là số lần khởi động lại mỗi giây nếu bạn quên ISR của ngắt tràn đó.</li>
</ol>
<pre><code class="language-c">// Địa chỉ BYTE của ô vector thứ n (n đếm từ 1, ô 1 = RESET). ATmega328P: mỗi ô 2 từ = 4 byte
unsigned vector_byte_addr(int n) {
  return 0;   // TODO: (n - 1) · 4
}

// Số trong tên hàm ngắt của avr-libc: ô 2 (INT0) là __vector_1, ô 17 là __vector_16; ô 1 (RESET) không có tên ngắt, trả -1
int vector_isr_number(int n) {
  return 0;   // TODO: n - 1 cho n &gt;= 2
}

// Giải mã MCUSR theo datasheet: bit0 PORF, bit1 EXTRF, bit2 BORF, bit3 WDRF; ghi các cờ đang bật, nối bằng "+"; không cờ nào thì ghi "none"
void decode_mcusr(uint8_t m, char *out, size_t cap) {
  // TODO: một mảng tên, một vòng lặp 4 bit
}

// Số lần tràn mỗi giây của một timer: f_cpu / (prescale · 2^bits)
double overflow_rate(double f_cpu, int prescale, int bits) {
  return 0;   // TODO: pow(2, bits) hoặc dịch bit
}</code></pre>
<div class="out">== Thử thách 5: vector, MCUSR, vòng reset — mã khởi đầu, chạy bộ kiểm tra ==
  XANH  RESET ở byte 0x0000
  ĐỎ    INT0 (ô 2) ở byte 0x0004
  ĐỎ    TIMER0 OVF (ô 17) ở byte 0x0040
  ĐỎ    SPM_READY (ô 26) ở byte 0x0064
  ĐỎ    mã chương trình bắt đầu sau bảng, ở byte 0x0068 = vector_byte_addr(27)
…
KẾT QUẢ: 1/16 XANH — còn ĐỎ, sửa tiếp</div>
<p><strong>Bên trong chip:</strong> mỗi ngoại vi có một <em>cờ</em> (một bit) "việc đã xảy ra" và một <em>bit cho phép</em> ngắt. Khi cả hai cùng bật và ngắt toàn cục được mở, lõi CPU lưu địa chỉ đang chạy, nhảy tới ô vector. Điều dễ quên: ngoại vi <strong>không bị reset</strong> khi CPU nhảy về địa chỉ 0 (đây không phải reset phần cứng) — nên bit cho phép vẫn bật, timer vẫn đếm, và sau vài mili-giây nó tràn lại đúng lúc <code>setup()</code> chưa kịp xong. Vòng lặp tự duy trì.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc MCUSR xong không xoá cờ.</strong> Các cờ reset không tự xoá: cờ PORF của lần cấp điện vẫn nằm đó khi bạn bấm nút reset, nên lần sau bạn đọc được "PORF + EXTRF" và không biết cái nào mới. Ghi 0 vào MCUSR ngay sau khi đọc (như sketch Wokwi bên dưới) và lưu giá trị đọc được vào biến riêng. Lưu ý: nhiều bootloader tự xoá MCUSR trước khi giao quyền, nên trên board có bootloader bạn có thể chỉ thấy 0.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · Ngân sách và UART</td><td>Ba công thức cộng/trừ, ba công thức chia. Hai chỗ dễ sai: trừ số không dấu và quên làm tròn.</td><td><code>ram_left</code> tính RAM tĩnh trước, so với tổng, rồi mới trừ. UBRR: chia xong cộng 0,5 rồi bỏ phần lẻ (<code>floor</code>).</td><td><code>(int)floor(f_cpu / (16.0 * baud) + 0.5) - 1</code> · <code>f_cpu / (16.0 * (ubrr + 1))</code> · <code>(real - wanted) / wanted * 100.0</code>.</td></tr>
<tr><td>2 · Chân → thanh ghi</td><td>Ba khoảng chân, mỗi khoảng một cổng; DDRx và PORTx cách PINx một và hai địa chỉ.</td><td>Bật bit bằng <code>|=</code> mặt nạ; tắt bằng <code>&amp;=</code> với mặt nạ ĐẢO. Đảo nhanh: <em>gán</em> mặt nạ vào <code>PINx</code>, đừng <code>|=</code>.</td><td><code>mem[port_addr(m)] &amp;= (uint8_t)~pin_mask(m);</code> · <code>mem[m.pin_addr] = pin_mask(m);</code> · <code>(mem[0x25] &amp; ~0x3Fu) | (pattern &amp; 0x3Fu)</code>.</td></tr>
<tr><td>3 · Trường bit</td><td>Tạo mặt nạ trường trước; mọi việc còn lại là "xoá trường, rồi OR giá trị đã che".</td><td>Mặt nạ trường = <code>((1u &lt;&lt; width) - 1u) &lt;&lt; shift</code>. Giá trị quá rộng phải bị che bằng chính mặt nạ sau khi dịch.</td><td><code>(reg &amp; ~mask) | (((unsigned)value &lt;&lt; shift) &amp; mask)</code> · <code>((uint16_t)hi &lt;&lt; 8) | lo</code> · <code>b &gt;= 128 ? b - 256 : b</code>.</td></tr>
<tr><td>4 · Intel HEX và Flash</td><td>Checksum là "số cần cộng thêm để tổng thành bội của 256".</td><td>Cộng vào biến không dấu, lấy <code>0x100 - (sum &amp; 0xFF)</code> rồi ép về 8 bit. <code>ihex_verify</code>: đọc từng cặp chữ số bằng <code>sscanf("%2x")</code>.</td><td><code>(uint8_t)(0x100u - (sum &amp; 0xFFu))</code> · in từng byte bằng <code>"%02X"</code> · <code>old &amp; want</code>.</td></tr>
<tr><td>5 · Vector và reset</td><td>Ô 1 là RESET ở byte 0; mỗi ô thêm 4 byte. Số trong <code>__vector_N</code> là số ô trừ 1.</td><td>MCUSR: một mảng bốn tên, một vòng lặp bốn bit; nối bằng "+" từ cờ thứ hai trở đi.</td><td><code>(n - 1) * 4u</code> · <code>n &gt;= 2 ? n - 1 : -1</code> · <code>f_cpu / ((double)prescale * (double)(1u &lt;&lt; bits))</code>.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 13/13 xanh (0,75); giải thích vì sao <code>unsigned</code> trừ ra số khổng lồ (0,25)</td><td>1,0</td></tr>
<tr><td>Thử thách 2: 15/15 xanh (1,0); giải thích vì sao <code>PINB |= 0x20</code> đảo cả những chân khác (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 17/17 xanh (0,75); giải thích vì sao <code>ADCSRA = 4</code> tắt ADC còn <code>field_set</code> thì không (0,25)</td><td>1,0</td></tr>
<tr><td>Thử thách 4: 17/17 xanh (1,0); giải thích vì sao ghi đè lên ô Flash chưa xoá ra 0x00 thay vì 0x0F, và vì sao checksum không chống được kẻ sửa cố ý (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 5: 16/16 xanh (0,75); giải thích vì sao quên ISR làm board reset liên tục chứ không "đứng yên" (0,25)</td><td>1,0</td></tr>
<tr><td>🛠 Mốc dự án 5: bảng chân → thanh ghi (0,75); mã khởi tạo cổng sinh từ bảng (0,5); ngân sách Flash/RAM bằng số thật hoặc số ước lượng ghi rõ nguồn (0,75); kế hoạch ngắt kèm ô vector (0,5); test của đề tài ≥ 8 dòng xanh và một ca cố ý đỏ (1,0); đối chiếu một con số trên mô phỏng (0,5)</td><td>4,0</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là phần thân các hàm sau khi điền; bộ kiểm thử không đổi. Chạy lại: bạn thấy 13/13, 15/15, 17/17, 17/17 và 16/16 XANH.</p>
<h4>Thử thách 1</h4>
<pre><code class="language-c">// Flash đã dùng = text + data (phần .data nằm trong Flash để chép sang RAM lúc khởi động)
unsigned flash_used(unsigned text, unsigned data) {
  return text + data;
}

// RAM tĩnh = data + bss (chưa tính stack và heap)
unsigned ram_static(unsigned data, unsigned bss) {
  return data + bss;
}

// RAM còn lại cho stack + heap; nếu RAM tĩnh đã vượt tổng thì trả 0 (đừng để số không dấu "quay vòng")
unsigned ram_left(unsigned ram_total, unsigned data, unsigned bss) {
  unsigned s = ram_static(data, bss);
  return s &gt;= ram_total ? 0u : ram_total - s;
}

// Giá trị UBRR (chế độ thường, U2X0 = 0): làm tròn f_cpu / (16 · baud) rồi trừ 1
int ubrr_normal(double f_cpu, double baud) {
  return (int)floor(f_cpu / (16.0 * baud) + 0.5) - 1;
}

// Baud thực sự phát ra = f_cpu / (16 · (UBRR + 1))
double baud_real(double f_cpu, int ubrr) {
  return f_cpu / (16.0 * (ubrr + 1));
}

// Sai số phần trăm so với baud mong muốn: (thực − muốn) / muốn · 100
double baud_err_percent(double real, double wanted) {
  return (real - wanted) / wanted * 100.0;
}</code></pre>
<div class="out">== Thử thách 1: ngân sách Flash/RAM và UART — lời giải, chạy bộ kiểm tra ==
  XANH  Flash dùng = 1996 + 131 = 2127
  XANH  RAM tĩnh = 131 + 202 = 333
  XANH  RAM còn lại = 2048 - 333 = 1715
  XANH  RAM tĩnh vượt tổng thì còn 0, không quay vòng
  XANH  RAM tĩnh đúng bằng tổng thì còn 0
  XANH  UBRR 16 MHz, 9600 baud = 103
  XANH  UBRR 8 MHz, 9600 baud = 51
  XANH  UBRR 1 MHz, 9600 baud = 6
  XANH  UBRR 16 MHz, 115200 baud = 8
  XANH  baud thực UBRR 103 = 9615,4
  XANH  sai số 9600 ở 16 MHz = +0,16 %
  XANH  sai số 115200 ở 16 MHz = -3,55 %
  XANH  sai số 9600 ở 1 MHz = -6,99 %
KẾT QUẢ: 13/13 XANH — xong thử thách 1</div>
<p>Chú ý ca "RAM tĩnh đúng bằng tổng thì còn 0": ca biên, và hàm rỗng cũng "qua" nó — vì thế bộ kiểm thử còn nhiều dòng khác. Ba dòng sai số cho thấy cùng một chip, đổi xung nhịp hoặc baud là sai số nhảy từ vài phần trăm lên gần 7 phần trăm: đúng bài học bài 5.1.</p>
<h4>Thử thách 2</h4>
<pre><code class="language-c">typedef struct { char port; int bit; unsigned pin_addr; } PinMap;

// Chân Arduino UNO → cổng AVR: D0..D7 = PD0..PD7 (PIND 0x29), D8..D13 = PB0..PB5 (PINB 0x23), A0..A5 (14..19) = PC0..PC5 (PINC 0x26)
PinMap pin_map(int p) {
  if (p &lt;= 7)  return (PinMap){ 'D', p,      0x29 };
  if (p &lt;= 13) return (PinMap){ 'B', p - 8,  0x23 };
  return (PinMap){ 'C', p - 14, 0x26 };
}

// Ba thanh ghi liền nhau của một cổng: PINx, DDRx = PINx + 1, PORTx = PINx + 2; mặt nạ bit = 1 &lt;&lt; bit
unsigned ddr_addr(PinMap m) {
  return m.pin_addr + 1;
}
unsigned port_addr(PinMap m) {
  return m.pin_addr + 2;
}
uint8_t pin_mask(PinMap m) {
  return (uint8_t)(1u &lt;&lt; m.bit);
}

// mem là "không gian dữ liệu giả": mem[0x25] đóng vai PORTB. Đặt chân p làm ngõ ra: chỉ bật bit của chân đó trong DDRx
void pin_mode_output(uint8_t *mem, int p) {
  PinMap m = pin_map(p);
  mem[ddr_addr(m)] |= pin_mask(m);
}

// Ghi mức cao/thấp cho một chân mà KHÔNG đụng bảy chân kia của cổng
void digital_write(uint8_t *mem, int p, int level) {
  PinMap m = pin_map(p);
  if (level) mem[port_addr(m)] |= pin_mask(m);
  else       mem[port_addr(m)] &amp;= (uint8_t)~pin_mask(m);
}

// Đảo mức một chân bằng cách GHI (gán =, không |=) mặt nạ vào PINx: trên AVR, ghi 1 vào bit của PINx thì bit đó của PORTx bị đảo
void toggle_fast(uint8_t *mem, int p) {
  PinMap m = pin_map(p);
  mem[m.pin_addr] = pin_mask(m);
}

// Ghi 6 LED PB0..PB5 (D8..D13) bằng MỘT lệnh ghi byte; PB6, PB7 phải giữ nguyên
void leds_write(uint8_t *mem, uint8_t pattern) {
  mem[0x25] = (uint8_t)((mem[0x25] &amp; ~0x3Fu) | (pattern &amp; 0x3Fu));
}</code></pre>
<div class="out">== Thử thách 2: số chân → thanh ghi — lời giải, chạy bộ kiểm tra ==
  XANH  D13 = PB5, PINB = 0x23
  XANH  D2 = PD2, PIND = 0x29
  XANH  A0 (14) = PC0, PINC = 0x26
  XANH  A5 (19) = PC5
  XANH  D8 = PB0 (chân đầu của cổng B)
  XANH  D13: DDRB = 0x24, PORTB = 0x25, mặt nạ 0x20
  XANH  D2: DDRD = 0x2A, PORTD = 0x2B, mặt nạ 0x04
  XANH  pin_mode_output(13): DDRB 0x01 thành 0x21
  XANH  digital_write(13, 1): PORTB 0x03 thành 0x23
  XANH  digital_write(13, 0): PORTB về 0x03
  XANH  tắt chân D9 (PB1): PORTB 0x03 thành 0x01
  XANH  toggle_fast(13): PINB chỉ còn mặt nạ 0x20, không còn 0x05
  XANH  leds_write(0x2A): PORTB 0xC0 thành 0xEA (PB6, PB7 giữ nguyên)
  XANH  leds_write(0xFF): chỉ 6 bit thấp được ghi, PORTB = 0xFF
  XANH  leds_write(0x00): PORTB = 0xC0
KẾT QUẢ: 15/15 XANH — xong thử thách 2</div>
<p>Dòng "toggle_fast" là dòng đáng đọc nhất: PINB được đặt trước là 0x05 (giả sử hai chân đang ở mức cao) và sau khi gọi chỉ còn 0x20. Nếu hàm dùng <code>|=</code>, kết quả sẽ là 0x25 — ghi 1 vào cả ba bit, tức đảo cả ba chân thật.</p>
<h4>Thử thách 3</h4>
<pre><code class="language-c">// Ghi một trường nhiều bit (width bit, bắt đầu ở bit shift) mà giữ nguyên các bit khác; giá trị quá rộng thì bị cắt bớt
uint8_t field_set(uint8_t reg, int shift, int width, uint8_t value) {
  uint8_t mask = (uint8_t)(((1u &lt;&lt; width) - 1u) &lt;&lt; shift);
  return (uint8_t)((reg &amp; ~mask) | (((unsigned)value &lt;&lt; shift) &amp; mask));
}

// Đọc một trường nhiều bit: dịch về bit 0 rồi che
uint8_t field_get(uint8_t reg, int shift, int width) {
  return (uint8_t)((reg &gt;&gt; shift) &amp; ((1u &lt;&lt; width) - 1u));
}

// Ghép byte thấp (ADCL) và byte cao (ADCH) thành số 16 bit
uint16_t join16(uint8_t lo, uint8_t hi) {
  return (uint16_t)(((uint16_t)hi &lt;&lt; 8) | lo);
}

// Đọc một byte như số CÓ DẤU bù hai: 0x80..0xFF là âm
int as_signed8(uint8_t b) {
  return b &gt;= 128 ? (int)b - 256 : (int)b;
}</code></pre>
<div class="out">== Thử thách 3: trường bit và ghép byte — lời giải, chạy bộ kiểm tra ==
  XANH  ADCSRA 0x80 (ADEN) + ADPS = 7 thành 0x87
  XANH  đổi ADPS từ 7 sang 4: 0x87 thành 0x84
  XANH  đọc ADPS của 0x87 = 7
  XANH  đọc ADPS của 0x84 = 4
  XANH  UCSR0C: UCSZ01:0 (bit 2..1) = 3 từ 0x00 thành 0x06
  XANH  đổi UCSZ về 1 giữ bit khác: 0xFF thành 0xFB
  XANH  giá trị quá rộng bị cắt: field_set(0xFF, 2, 2, 5) = 0xF7
  XANH  trường 8 bit: field_set(0x12, 0, 8, 0xAB) = 0xAB
  XANH  trường ở đỉnh: field_get(0xC0, 6, 2) = 3
  XANH  ADC: ADCL 0x2C + ADCH 0x01 = 300
  XANH  ADC tối đa: 0xFF + 0x03 = 1023
  XANH  ghép 0x34 + 0x12 = 0x1234
  XANH  ghép 0x00 + 0xFF = 0xFF00 (hi không bị mất)
  XANH  0xFF là -1
  XANH  0x80 là -128
  XANH  0x7F là 127
  XANH  0x00 là 0
KẾT QUẢ: 17/17 XANH — xong thử thách 3</div>
<p>Ca "giá trị quá rộng bị cắt" (<code>5</code> vào trường 2 bit thành <code>1</code>) mô phỏng việc truyền một hằng số sai. Nếu không che bằng mặt nạ, bit thừa tràn sang trường bên cạnh — lỗi rất khó tìm vì mã nhìn "hợp lý". Dòng "<code>join16(0x00, 0xFF) = 0xFF00</code>" bắt đúng lỗi quên ép <code>hi</code> lên 16 bit.</p>
<h4>Thử thách 4</h4>
<pre><code class="language-c">// Checksum của một bản ghi Intel HEX: lấy tổng các byte (LL, địa chỉ cao, địa chỉ thấp, loại, dữ liệu), rồi bù hai của byte thấp
uint8_t ihex_checksum(const uint8_t *b, int n) {
  unsigned sum = 0;
  for (int i = 0; i &lt; n; i++) sum += b[i];
  return (uint8_t)(0x100u - (sum &amp; 0xFFu));
}

// Dựng một dòng ":LLAAAATT[dữ liệu]CC" (chữ hoa) vào out; trả về độ dài chuỗi
int ihex_line(char *out, size_t cap, unsigned addr, int type, const uint8_t *data, int n) {
  uint8_t rec[64];
  int k = 0;
  rec[k++] = (uint8_t)n;
  rec[k++] = (uint8_t)(addr &gt;&gt; 8);
  rec[k++] = (uint8_t)(addr &amp; 0xFF);
  rec[k++] = (uint8_t)type;
  for (int i = 0; i &lt; n; i++) rec[k++] = data[i];
  uint8_t cc = ihex_checksum(rec, k);
  int len = snprintf(out, cap, ":");
  for (int i = 0; i &lt; k; i++) len += snprintf(out + len, cap - (size_t)len, "%02X", rec[i]);
  len += snprintf(out + len, cap - (size_t)len, "%02X", cc);
  return len;
}

// Kiểm một dòng: bắt đầu bằng ':', số chữ số hex chẵn, đủ LL + 5 byte, và TỔNG mọi byte kể cả checksum chia hết 256. Đúng trả 1, sai trả 0
int ihex_verify(const char *line) {
  if (line[0] != ':') return 0;
  size_t digits = strlen(line + 1);
  if (digits &lt; 10 || digits % 2 != 0) return 0;
  unsigned sum = 0, first = 0;
  for (size_t i = 0; i &lt; digits / 2; i++) {
    unsigned v;
    if (sscanf(line + 1 + 2 * i, "%2x", &amp;v) != 1) return 0;
    if (i == 0) first = v;
    sum += v;
  }
  if (digits / 2 != first + 5) return 0;
  return (sum &amp; 0xFFu) == 0;
}

// Lập trình một ô Flash: lập trình chỉ kéo bit từ 1 xuống 0, không bao giờ kéo từ 0 lên 1. Trả về nội dung ô sau khi ghi mà CHƯA xoá
uint8_t flash_program(uint8_t old, uint8_t want) {
  return (uint8_t)(old &amp; want);
}</code></pre>
<div class="out">== Thử thách 4: Intel HEX và ô Flash — lời giải, chạy bộ kiểm tra ==
  XANH  checksum bản ghi đầu = 0xE1
  XANH  checksum bản ghi kết thúc = 0xFF
  XANH  dựng dòng 1 đúng từng ký tự
  XANH  dòng 1 dài 27 ký tự
  XANH  dựng dòng HELLO ở địa chỉ 0x0020
  XANH  dựng dòng kết thúc :00000001FF
  XANH  kiểm dòng 1: đúng
  XANH  kiểm dòng HELLO: đúng
  XANH  kiểm dòng kết thúc: đúng
  XANH  hỏng một ký tự dữ liệu: sai
  XANH  thiếu dấu hai chấm: sai
  XANH  bị cắt cụt: sai
  XANH  số chữ số lẻ: sai
  XANH  chuỗi rỗng: sai
  XANH  ô vừa xoá 0xFF, ghi 0xF0: được 0xF0
  XANH  ghi tiếp 0x0F không xoá: ra 0x00, KHÔNG phải 0x0F
  XANH  ghi giá trị cũ lên chính nó: không đổi
KẾT QUẢ: 17/17 XANH — xong thử thách 4</div>
<p>Ba dòng cuối cho thấy một dòng bị hỏng một ký tự, bị cắt cụt hoặc thiếu dấu hai chấm đều bị từ chối. Dòng "ghi tiếp 0x0F không xoá: ra 0x00" là lý do mọi công cụ nạp xoá trước rồi mới ghi.</p>
<h4>Thử thách 5</h4>
<pre><code class="language-c">// Địa chỉ BYTE của ô vector thứ n (n đếm từ 1, ô 1 = RESET). ATmega328P: mỗi ô 2 từ = 4 byte
unsigned vector_byte_addr(int n) {
  return (unsigned)(n - 1) * 4u;
}

// Số trong tên hàm ngắt của avr-libc: ô 2 (INT0) là __vector_1, ô 17 là __vector_16; ô 1 (RESET) không có tên ngắt, trả -1
int vector_isr_number(int n) {
  return n &gt;= 2 ? n - 1 : -1;
}

// Giải mã MCUSR theo datasheet: bit0 PORF, bit1 EXTRF, bit2 BORF, bit3 WDRF; ghi các cờ đang bật, nối bằng "+"; không cờ nào thì ghi "none"
void decode_mcusr(uint8_t m, char *out, size_t cap) {
  static const char *name[4] = { "PORF", "EXTRF", "BORF", "WDRF" };
  out[0] = 0;
  for (int bit = 0; bit &lt; 4; bit++) {
    if (m &amp; (1u &lt;&lt; bit)) {
      if (out[0]) strncat(out, "+", cap - strlen(out) - 1);
      strncat(out, name[bit], cap - strlen(out) - 1);
    }
  }
  if (!out[0]) snprintf(out, cap, "none");
}

// Số lần tràn mỗi giây của một timer: f_cpu / (prescale · 2^bits)
double overflow_rate(double f_cpu, int prescale, int bits) {
  return f_cpu / ((double)prescale * (double)(1u &lt;&lt; bits));
}</code></pre>
<div class="out">== Thử thách 5: vector, MCUSR, vòng reset — lời giải, chạy bộ kiểm tra ==
  XANH  RESET ở byte 0x0000
  XANH  INT0 (ô 2) ở byte 0x0004
  XANH  TIMER0 OVF (ô 17) ở byte 0x0040
  XANH  SPM_READY (ô 26) ở byte 0x0064
  XANH  mã chương trình bắt đầu sau bảng, ở byte 0x0068 = vector_byte_addr(27)
  XANH  INT0 là __vector_1
  XANH  TIMER0 OVF là __vector_16
  XANH  RESET không có số ngắt (-1)
  XANH  MCUSR 0x01 = PORF
  XANH  MCUSR 0x0A = EXTRF+WDRF
  XANH  MCUSR 0x0F = đủ bốn cờ
  XANH  MCUSR 0x00 = none
  XANH  bit cao không dùng bị bỏ qua: 0xF4 = BORF
  XANH  Timer1 16 bit, 16 MHz, không chia: 244,14 lần/giây
  XANH  Timer0 8 bit, chia 64: 976,56 lần/giây
  XANH  Timer2 8 bit, chia 1024: 61,04 lần/giây
KẾT QUẢ: 16/16 XANH — xong thử thách 5</div>
<p>Ba dòng cuối là con số bài 5.5 đã nhắc: timer 16 bit không chia xung tràn khoảng 244 lần mỗi giây — quên ISR thì chip bị đưa về địa chỉ 0 chừng ấy lần mỗi giây, và <code>loop()</code> không bao giờ được chạy tới.</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ol>
<li><strong>Đọc ngược tệp .hex.</strong> Viết <code>ihex_parse</code> (tách địa chỉ, loại, dữ liệu từ một dòng đã kiểm đúng) và <code>bin_size_from_hex</code> (cỡ tệp <code>.bin</code> = địa chỉ cao nhất có dữ liệu + 1). Một dòng sai checksum thì cả tệp bị từ chối.</li>
<li><strong>Đèn chạy hai chiều bằng <code>leds_write</code>.</strong> In 10 bước của một đèn chạy trên PB0–PB5 và chứng minh PB6, PB7 vẫn giữ giá trị 0xC0.</li>
<li><strong>Phá thử.</strong> Bỏ phép che <code>0x3F</code> trong <code>leds_write</code>, chạy lại thử thách 2: dòng nào đỏ, và PORTB biến thành gì?</li>
</ol>
<p class="note-ct">Lời giải gợi ý cho ý 1 và 2 — tệp <code>07-them.c</code>, cần <code>lab5.h</code>. Nó dùng lại <code>ihex_verify</code> và <code>leds_write</code> của bạn; con số 37 byte khớp với tệp .bin ví dụ ở bài 5.4.</p>
<pre><code class="language-c">// Đọc một dòng hex đã kiểm đúng; trả loại bản ghi, ghi địa chỉ, số byte dữ liệu và dữ liệu ra ngoài
int ihex_parse(const char *line, unsigned *addr, uint8_t *data, int *n) {
  unsigned ll, hi, lo, type, v;
  sscanf(line + 1, "%2x%2x%2x%2x", &amp;ll, &amp;hi, &amp;lo, &amp;type);
  *addr = (hi &lt;&lt; 8) | lo;
  *n = (int)ll;
  for (unsigned i = 0; i &lt; ll; i++) { sscanf(line + 9 + 2 * i, "%2x", &amp;v); data[i] = (uint8_t)v; }
  return (int)type;
}

// Cỡ tệp .bin = địa chỉ cao nhất có dữ liệu + 1 (khoảng trống phải lấp bằng 0xFF)
unsigned bin_size_from_hex(const char *const *lines, int count, unsigned *data_bytes) {
  unsigned top = 0, total = 0, addr;
  uint8_t data[64];
  int n;
  for (int i = 0; i &lt; count; i++) {
    if (!ihex_verify(lines[i])) return 0;           // một dòng hỏng thì cả tệp bị từ chối
    if (ihex_parse(lines[i], &amp;addr, data, &amp;n) == 0 &amp;&amp; n &gt; 0) {
      total += (unsigned)n;
      if (addr + (unsigned)n &gt; top) top = addr + (unsigned)n;
    }
  }
  *data_bytes = total;
  return top;
}</code></pre>
<div class="out">== 1. Từ tệp .hex tới cỡ tệp .bin ==
tệp tốt: 13 byte dữ liệu thật, tệp .bin dài 37 byte (khoảng trống lấp 0xFF)
tệp có một dòng sai checksum: bin_size = 0 -&gt; bị từ chối

== 2. Đèn chạy 6 LED trên PB0..PB5 (PB6, PB7 giữ 0xC0) ==
PORTB = 0xC1  PB5..PB0 = .....#
PORTB = 0xC2  PB5..PB0 = ....#.
PORTB = 0xC4  PB5..PB0 = ...#..
PORTB = 0xC8  PB5..PB0 = ..#...
PORTB = 0xD0  PB5..PB0 = .#....
PORTB = 0xE0  PB5..PB0 = #.....
PORTB = 0xD0  PB5..PB0 = .#....
PORTB = 0xC8  PB5..PB0 = ..#...
PORTB = 0xC4  PB5..PB0 = ...#..
PORTB = 0xC2  PB5..PB0 = ....#.</div>

<h3>🛠 Mốc dự án 5 — Hồ sơ vi điều khiển cho đề tài của bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 5 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, tiếp nối Mốc 4 (sơ đồ tới PCB, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">bài 4.6</a>). Hồ sơ này là cái bạn sẽ mở ra mỗi khi firmware của đề tài "chạy lạ": nó cho biết chip nào, chân nào, thanh ghi nào, còn bao nhiêu bộ nhớ, và ngắt nằm ở đâu. Đề tài mẫu bên dưới cố ý KHÔNG nằm trong danh sách gợi ý — nó chỉ cho thấy các bước đi.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Chọn chip và lý do:</strong> <code>docs/mcu-ho-so.md</code> ghi chip bạn chọn (UNO/ATmega328P, ESP32, STM32…), lõi, dung lượng Flash và RAM — mỗi con số kèm <strong>tên datasheet</strong> và mục. Nếu chưa chọn được, dùng UNO làm chip tham chiếu và nói rõ.</li>
<li><strong>Bảng chân → thanh ghi:</strong> mọi chân đề tài dùng, vai trò, và (với AVR) cổng, bit, PINx/DDRx/PORTx, mặt nạ — in bằng <code>pin_map</code> của bạn. Với chip khác, ghi tên thanh ghi GPIO theo tài liệu tham khảo kỹ thuật (Technical Reference Manual) của chip đó.</li>
<li><strong>Mã khởi tạo cổng sinh từ bảng:</strong> chương trình in ra các dòng <code>DDRx |= …;</code> và <code>PORTx |= …;</code> (pull-up) gộp theo cổng, đúng như phần B của chương trình mẫu. Đối chiếu bằng mắt một dòng với <code>pinMode</code> bạn viết ở IOT102.</li>
<li><strong>Ngân sách bộ nhớ:</strong> Flash dùng, RAM tĩnh, RAM còn lại, tính bằng <code>flash_used</code>, <code>ram_static</code>, <code>ram_left</code> từ số <code>avr-size</code> hoặc dòng "Sketch uses…" của Arduino IDE. Chưa có công cụ thì ghi là <strong>số ước lượng</strong> và nói bạn sẽ thay bằng số thật thế nào.</li>
<li><strong>Kế hoạch ngắt và dấu vết reset:</strong> liệt kê ngắt đề tài dùng, ô vector và tên hàm ISR (<code>vector_byte_addr</code>, <code>vector_isr_number</code>); và bảng "nếu gặp MCUSR = … thì nghĩa là gì" (<code>decode_mcusr</code>).</li>
<li><strong>Test của đề tài:</strong> <code>test_lab5.c</code> có <strong>ít nhất 8 test xanh</strong> cho các hàm đề tài của bạn, gồm một ca biên; và bạn đã thử làm một hàm trả 0 để chắc test của bạn <strong>ĐỎ</strong> khi hàm sai.</li>
<li><strong>Chạy trên mô phỏng:</strong> dựng phần chân của đề tài trên Wokwi (hoặc Tinkercad), in một con số đọc từ thanh ghi qua Serial và đối chiếu với chương trình trên máy (ví dụ mặt nạ, giá trị ADCSRA). Lưu ảnh chụp hoặc sketch vào repo.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Viết <code>ihex_line</code> cho một khối cấu hình riêng của đề tài (ví dụ ba byte cài đặt) và chứng minh <code>ihex_verify</code> từ chối khi bạn đổi một ký tự.</li><li>Đo thật (nếu có kit) trạng thái <code>MCUSR</code> sau cấp điện, sau nút reset, sau khi nạp chương trình; ghi bảng kết quả vào <code>docs/mcu-ho-so.md</code>.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 5</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Bảng chân: ba LED + nút người đi bộ; ghi cả nhóm LED bằng một lệnh ghi cổng (không để đèn xanh và đỏ cùng sáng ở giữa hai lệnh); ISR cho nút.</td></tr>
<tr><td>Thang máy mini</td><td>Bảng chân cho công tắc hành trình, nút tầng và driver động cơ bước; ngân sách RAM cho hàng đợi yêu cầu; ISR cho công tắc hành trình.</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Bảng chân bàn phím và đầu đọc; ngân sách EEPROM/RAM cho mã; cờ reset: khoá không được mở khi board tự reset (ghi rõ trạng thái an toàn sau reset).</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Ngân sách RAM cho bộ đệm đo và chuỗi in; tính baud Serial/ESP32 của bạn; cách đọc ADC bằng <code>join16</code>.</td></tr>
<tr><td>Nhà thông minh</td><td>Bảng chân ESP32 với module relay (module cách ly; tải 220 V CHỈ mô phỏng hoặc có người hướng dẫn); lý do reset của ESP32 theo tài liệu hãng; ngân sách Flash cho firmware và OTA.</td></tr>
<tr><td>Xe dò line</td><td>Bảng chân cảm biến phản xạ và hai driver động cơ; ghi cả nhóm chân điều khiển hướng bằng một lệnh; Timer cho PWM (ô vector Timer).</td></tr>
<tr><td>Xe tránh vật cản</td><td>Bảng chân cảm biến siêu âm (trig/echo) và ngắt; baud Serial để gỡ lỗi; ngân sách RAM.</td></tr>
<tr><td>Robot hai bánh tự cân bằng (khó — cắt nhỏ)</td><td>Chỉ làm bảng chân và ngân sách; tốc độ lặp điều khiển đủ nhanh cần Timer (tính <code>overflow_rate</code> cho chu kỳ bạn muốn); ghép hai byte dữ liệu của cảm biến quán tính bằng <code>join16</code> rồi đọc thành số có dấu 16 bit (cùng cách nghĩ như <code>as_signed8</code>).</td></tr>
<tr><td>Ô tô tự lái mini có camera (khó — cắt nhỏ)</td><td>Hồ sơ riêng cho board điều khiển động cơ (chip nhúng), không cho máy tính nhúng chạy camera; bảng chân và ngân sách; cờ reset khi động cơ làm tụt áp.</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Ngân sách Flash cho hai ảnh firmware (đang chạy + bản mới); cách kiểm tệp tải về (checksum, rồi chữ ký ở chương 14); cờ reset để ghi log sau mỗi lần cập nhật.</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê mọi chân, mọi ngắt, mọi con số bộ nhớ của đề tài; làm đúng các yêu cầu chung.</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Hộp nhắc uống thuốc”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong các đề tài gợi ý. Mọi số liệu bộ nhớ là <strong>ví dụ với giả định</strong> (text 3100, data 90, bss 410 byte); bạn thay bằng số của đề tài mình. Bảng chân: nút xác nhận D2, còi D6 (qua transistor), ba LED ngăn thuốc D8–D10.</p>
<pre><code class="language-c">typedef struct { int pin; const char *role; int is_output; } PinUse;

// BẠN SỬA BẢNG NÀY cho đề tài của mình
static const PinUse pins[] = {
  { 2,  "nút xác nhận (nối GND, kéo lên bằng pull-up trong)", 0 },
  { 6,  "còi buzzer qua transistor",                           1 },
  { 8,  "LED ngăn sáng",                                       1 },
  { 9,  "LED ngăn chiều",                                      1 },
  { 10, "LED ngăn tối",                                        1 },
};
// Số liệu avr-size / Arduino IDE của BẠN thay vào (ở đây là giả định ví dụ)
static const unsigned text = 3100, data_ = 90, bss = 410;
static const double f_cpu = 16e6, baud = 9600;</code></pre>
<p>Phần thân <code>main()</code> của chương trình (tệp <code>06-mau-moc.c</code>) chỉ gọi lại đúng các hàm bạn đã viết ở năm thử thách. Output:</p>
<div class="out">== A. Bảng chân → thanh ghi (đề tài mẫu: hộp nhắc uống thuốc) ==
chân cổng PINx   DDRx   PORTx  mask  vai trò
D2   PD2   0x29   0x2A   0x2B   0x04  nút xác nhận (nối GND, kéo lên bằng pull-up trong)
D6   PD6   0x29   0x2A   0x2B   0x40  còi buzzer qua transistor
D8   PB0   0x23   0x24   0x25   0x01  LED ngăn sáng
D9   PB1   0x23   0x24   0x25   0x02  LED ngăn chiều
D10  PB2   0x23   0x24   0x25   0x04  LED ngăn tối

== B. Mã khởi tạo cổng sinh ra từ bảng (dán vào setup()) ==
DDRB  |= 0x07;   // ngõ ra
DDRD  |= 0x40;   // ngõ ra
PORTD |= 0x04;   // bật pull-up cho ngõ vào

== C. Ngân sách bộ nhớ (ATmega328P: Flash 32256 byte cho sketch, SRAM 2048 byte) ==
text = 3100, data = 90, bss = 410 (giả định ví dụ)
Flash dùng = 3190 byte (9.9 % của 32256)
RAM tĩnh   = 500 byte (24.4 % của 2048); còn 1548 byte cho stack + heap

== D. Serial ==
f_cpu = 16000000 Hz, baud = 9600 -&gt; UBRR = 103, baud thực = 9615.4, sai số = +0.16 %

== E. Kế hoạch ngắt và dấu vết reset ==
Nút D2 = INT0 = ô vector số 2, byte 0x0004, hàm ISR(INT0_vect) = __vector_1
Timer0 OVF = ô số 17, byte 0x0040, __vector_16 (Arduino dùng cho millis())
MCUSR = 0x01 -&gt; PORF
MCUSR = 0x02 -&gt; EXTRF
MCUSR = 0x04 -&gt; BORF</div>
<p>Đọc output như người làm thiết kế. (A) Ba LED D8–D10 chung cổng B với mặt nạ 0x01, 0x02, 0x04; còi và nút ở cổng D. (B) Từ bảng sinh ra đúng ba dòng: <code>DDRB |= 0x07</code> (ba LED, gộp một lệnh), <code>DDRD |= 0x40</code> (còi), <code>PORTD |= 0x04</code> (bật pull-up cho nút D2 — nối nút xuống GND, như sketch bên dưới). (C) Với giả định trên, Flash dùng 3190 byte và RAM tĩnh 500 byte, còn 1548 byte cho stack và heap. (D) 9600 baud ở 16 MHz cho UBRR = 103, sai số +0,16 %. (E) Nút D2 là INT0, ô số 2, byte 0x0004, hàm <code>ISR(INT0_vect)</code> = <code>__vector_1</code>. Tất cả những dòng này truy được về hàm bạn viết hoặc về datasheet.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li>Bảng chân → thanh ghi và mã khởi tạo cổng khớp nhau; mỗi con số trong <code>docs/</code> truy được về một dòng output chương trình hoặc một mục datasheet có tên</li>
<li>Ngân sách Flash/RAM có con số và ghi rõ là đo thật hay ước lượng</li>
<li><code>test_lab5.c</code> ≥ 8 test xanh, và bạn đã thử làm một hàm trả 0 để chắc test ĐỎ khi hàm sai</li>
<li>Kế hoạch ngắt có ô vector và tên hàm ISR; bảng MCUSR có hành động cho từng cờ; một con số đã đối chiếu giữa máy tính và mô phỏng, có ảnh chụp hoặc sketch trong repo</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp kết quả (output kiểm thử hoặc ảnh mô phỏng)</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chương trình trên máy tính cho bạn con số; mô phỏng cho bạn <em>thấy</em> cùng những con số đó ở trong một chip ảo. Không cần phần cứng, không cần cài gì. Wokwi chạy dự án mới không cần đăng nhập (lưu và chia sẻ thì cần tài khoản); Tinkercad cần tài khoản Autodesk miễn phí — bạn tự đăng ký nếu muốn dùng, bài này không hướng dẫn tạo tài khoản.</p>
<h4>A. Wokwi — đèn chạy 6 LED bằng thanh ghi, nút bằng PIND, in MCUSR và ADCSRA</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm linh kiện bằng nút "+" (6 LED, 6 điện trở 220 Ω, một nút bấm), nối dây theo bảng, dán sketch vào tệp <code>sketch.ino</code>, bấm nút chạy.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối với</th></tr></thead><tbody>
<tr><td>6 điện trở 220 Ω</td><td>một đầu mỗi điện trở</td><td>⇒ D8, D9, D10, D11, D12, D13 (mỗi chân một điện trở)</td></tr>
<tr><td>6 điện trở 220 Ω</td><td>đầu kia</td><td>⇒ anode (chân dài) của LED tương ứng</td></tr>
<tr><td>6 LED</td><td>cathode (chân ngắn)</td><td>⇒ GND</td></tr>
<tr><td>Nút bấm</td><td>một chân</td><td>⇒ D2</td></tr>
<tr><td>Nút bấm</td><td>chân chéo góc với chân kia</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Lab 5 trên Wokwi (Arduino UNO): đèn chạy 6 LED bằng thanh ghi, nút đọc bằng PIND, in MCUSR và ADCSRA
// LED: D8..D13 = PB0..PB5 (mỗi LED một điện trở 220 ohm xuống GND). Nút: D2 = PD2, chân kia nối GND
const uint8_t LED_MASK = 0x3F;   // PB0..PB5
uint8_t resetFlags;              // ghi MCUSR ngay đầu setup()

void setup() {
  resetFlags = MCUSR;            // đọc cờ reset trước khi làm gì khác
  MCUSR = 0;                     // xoá cờ để lần sau không bị cộng dồn
  Serial.begin(9600);
  DDRB |= LED_MASK;              // 6 chân LED làm ngõ ra, không đụng PB6, PB7
  DDRD &amp;= ~(1 &lt;&lt; DDD2);          // D2 làm ngõ vào
  PORTD |= (1 &lt;&lt; PORTD2);        // bật pull-up trong của D2
  Serial.print(F("MCUSR=0x"));
  Serial.println(resetFlags, HEX);
  Serial.print(F("ADCSRA=0x"));
  Serial.println(ADCSRA, HEX);
  Serial.print(F("ADPS="));
  Serial.println(ADCSRA &amp; 0x07);
}

void loop() {
  static uint8_t pos = 0;
  static int8_t dir = 1;
  PORTB = (PORTB &amp; ~LED_MASK) | (1 &lt;&lt; pos);        // một lệnh ghi, chỉ 6 bit thấp đổi
  if (pos == 5) dir = -1;
  if (pos == 0) dir = 1;
  pos += dir;
  bool pressed = (PIND &amp; (1 &lt;&lt; PIND2)) == 0;       // nút bấm kéo D2 xuống 0
  delay(pressed ? 60 : 200);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống thử thách 2 và 3 ở trên: cùng phép <code>|=</code> và <code>&amp;= ~</code> lên PORTB, cùng mặt nạ 0x3F.) <strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output đã chạy): một đèn sáng chạy từ D8 tới D13 rồi quay lại, mỗi bước khoảng 0,2 giây; giữ nút bấm thì đèn chạy nhanh hơn khoảng ba lần (60 ms mỗi bước). Serial Monitor in ba dòng khi khởi động: <code>MCUSR=0x…</code> (một giá trị phụ thuộc môi trường mô phỏng — có thể là 0 nếu chương trình nạp đã xoá cờ; hãy đọc nó bằng <code>decode_mcusr</code> của thử thách 5), <code>ADCSRA=0x87</code> và <code>ADPS=7</code> — với lõi Arduino AVR, phần khởi tạo <code>init()</code> bài 5.5 đã nêu bật ADC với hệ số chia 128 (giá trị 0x87 = <code>ADEN</code> + <code>ADPS2:0 = 111</code>). Nếu bạn thấy giá trị khác, đó chính là một con số để đối chiếu và ghi vào hồ sơ.</p>
<h4>B. Thí nghiệm "quên ISR" trên Wokwi (xem lại bài 5.5)</h4>
<p>Thêm vào cuối <code>setup()</code> dòng <code>EICRA |= (1 &lt;&lt; ISC01); EIMSK |= (1 &lt;&lt; INT0);</code> và <code>sei();</code> nhưng KHÔNG viết <code>ISR(INT0_vect)</code>. Bạn sẽ thấy (dự đoán từ cơ chế bài 5.5, bài này chưa kiểm trên Wokwi): mỗi lần bấm nút, Serial Monitor in lại ba dòng khởi động — chương trình chạy lại từ đầu, đúng như thử thách 5 mô tả. Thêm lại <code>ISR(INT0_vect) { }</code> và hiện tượng biến mất. (Tên chân nút và hành vi chính xác phụ thuộc cách bạn nối dây; nếu không thấy, đối chiếu lại bảng nối dây ở trên.)</p>
<h4>C. Tinkercad — bám lab IOT102</h4>
<p>Trên Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), dựng cùng mạch như bảng ở mục A với board UNO của lab, dán cùng sketch. Đối chiếu với Wokwi; ghi điểm khác (nếu có) vào README như một "kết quả mô phỏng".</p>
<div class="callout danger"><p><strong>An toàn khi chuyển sang phần cứng thật.</strong> Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; nhà thông minh chỉ mô phỏng hoặc dùng module relay cách ly. Pin LiPo không cắm ngược, không đoản mạch. Không nối thẳng động cơ, relay hay dải LED lớn vào chân vi điều khiển: luôn qua BJT/MOSFET/mạch lái — mỗi chân của ATmega328P chịu tối đa 40 mA theo datasheet (mục Absolute Maximum Ratings), và dòng tải đề nghị còn thấp hơn. Mỗi LED trong sketch có điện trở 220 Ω đúng vì lẽ đó. Linh kiện nhạy tĩnh điện: chạm vật kim loại nối đất trước khi cầm.</p></div>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi mô phỏng lõi AVR và các ngoại vi chính, nhưng không mô phỏng mọi chi tiết (bootloader, độ dội thật của nút, nhiễu nguồn, brown-out thật). Giá trị <code>MCUSR</code> trong mô phỏng có thể khác board thật. Mọi con số thời gian trong sketch là của sketch; con số "thật" chỉ có khi đo trên board của bạn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Kiểm thử trên máy tính trước.</strong> Logic thuần (tính checksum, tách trường bit, giải mã cờ) được viết thành hàm C không phụ thuộc phần cứng và chạy trong CI trên máy tính — đúng cách bạn vừa làm. Phần chạm thanh ghi thật được ẩn sau một lớp mỏng để thay bằng "thanh ghi giả" khi kiểm thử.</li>
<li><strong>Ngân sách bộ nhớ là một cổng chất lượng.</strong> Pipeline xây dựng thường đọc kích thước từ trình liên kết (như <code>avr-size</code>) và đánh trượt bản dựng nếu Flash hoặc RAM vượt ngưỡng đã thoả thuận, thay vì để người thử thấy "hết bộ nhớ" muộn.</li>
<li><strong>Review mã thanh ghi.</strong> Người review nhìn: mặt nạ có tên (không số ma thuật), thao tác đọc–sửa–ghi có an toàn với ngắt không, có dùng kiểu có độ rộng cố định (<code>uint8_t</code>…) không. Bộ quy tắc MISRA C:2012 có quy tắc về phạm vi toán hạng phải của phép dịch bit (Rule 12.2) và khuyến nghị dùng kiểu có độ rộng rõ ràng; công cụ phân tích tĩnh kiểm tự động.</li>
<li><strong>Lý do reset được ghi lại.</strong> Firmware thương mại đọc cờ reset ngay khi khởi động, lưu vào log và gửi lên cloud khi có mạng — để một thiết bị "tự khởi động lại ngoài hiện trường" có dấu vết thay vì bí ẩn.</li>
<li><strong>Tệp nạp có kiểm tra toàn vẹn.</strong> Ở xưởng, tệp .hex/.bin đi kèm checksum hoặc băm; ở thiết bị có cập nhật từ xa còn có chữ ký (chương 14).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Khác nhau giữa <code>PORTB = 0x20</code> và <code>PORTB |= 0x20</code>?"</strong> — Dòng đầu ghi đè cả 8 bit: bit 5 lên 1 và bảy bit kia về 0 (tắt hết các chân kia). Dòng sau chỉ bật bit 5, giữ nguyên bảy bit còn lại. Nên bổ sung: với một bit hằng số ở thanh ghi I/O thấp, trình biên dịch avr-gcc thường dịch <code>|=</code> thành một lệnh duy nhất (<code>sbi</code>), nên cũng an toàn với ngắt; còn thanh ghi lớn hơn thì đọc–sửa–ghi có thể bị ngắt xen giữa (bài 5.2).</li>
<li><strong>"Vì sao ghi đè lên ô Flash chưa xoá cho ra giá trị sai?"</strong> — Lập trình chỉ kéo bit từ 1 xuống 0; không có đường kéo lên ngoài thao tác xoá (theo trang). Nên ghi chồng cho ra phép AND của giá trị cũ và mới. Công cụ nạp luôn xoá trang rồi mới ghi, rồi đọc lại để kiểm.</li>
<li><strong>"Board của bạn khởi động lại liên tục sau khi bạn bật một ngắt. Bạn kiểm gì?"</strong> — Quên viết ISR cho ngắt đó (ô vector trống nhảy về địa chỉ 0 và ngoại vi vẫn bật); kiểm cờ MCUSR để phân biệt khởi động lại thật với "nhảy mềm" (nhảy về 0 không đặt cờ nào), kiểm brown-out do tải và watchdog bị bật mà không được "cho ăn".</li>
<li><strong>"Cách tính checksum của Intel HEX, và nó bảo vệ được gì?"</strong> — Bù hai của tổng các byte; bắt lỗi vô tình khi truyền, không chống được người cố ý sửa (họ tính lại được). Chống sửa cần chữ ký số.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">5.1 — Giải phẫu vi điều khiển</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 — Thanh ghi</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 — Nhị phân, hex, mặt nạ bit</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 — Từ mã nguồn tới silic</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 — Khi cấp điện</a>.</li>
<li>Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-7-quiz">5.7 — Kiểm tra chương 5</a>; sang chương 6, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 — C cho nhúng (<code>volatile</code>, <code>const</code>, <code>static</code>)</a> sẽ giải thích vì sao các biến thanh ghi cần <code>volatile</code>, và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 — Kiểm thử firmware</a> sẽ đi tiếp cách kiểm thử trên máy tính bạn vừa dùng.</li>
<li>Ngắt và watchdog: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 — Ngắt và ISR</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 — Watchdog</a>; UART sâu hơn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">10.1</a>; ký firmware: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 — Secure boot</a>.</li>
<li>Khoá khác (đọc thêm): <a href="/courses/programming-fundamentals">PRF192 — C cơ bản</a>, <a href="/courses/computer-organization-and-architecture">CEA201 — nhị phân, bộ nhớ, chu trình lệnh</a>, <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>, và phía Node.js của bạn: <a href="/courses/nodejs">toán tử bit và <code>Buffer</code> trong Node.js</a> dùng cùng cách nghĩ về byte.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>chay/emb-5-6-lab/</code>, lưu <code>01-khoi-dau.c</code> và chạy: bạn thấy dòng cuối <code>KẾT QUẢ: 2/13 XANH — còn ĐỎ, sửa tiếp</code> (con số đỏ chính xác tuỳ bạn sửa tới đâu).</li>
<li>Điền sáu hàm; chạy lại tới khi dòng cuối là <code>KẾT QUẢ: 13/13 XANH — xong thử thách 1</code>.</li>
<li>Lặp lại với <code>02-khoi-dau.c</code> … <code>05-khoi-dau.c</code>. Sau mỗi thử thách, viết một câu vào ghi chú: "lỗi nào mà bộ kiểm thử này bắt được?"</li>
<li>Chép <code>lab5.h</code> (gộp năm lời giải), chạy <code>06-mau-moc.c</code>; đổi bảng <code>pins</code> thành chân của đề tài bạn và xem phần A, B thay đổi.</li>
<li>Dán <code>08-wokwi-lab5.ino</code> vào Wokwi, nối dây theo bảng 🔌 và chụp màn hình Serial Monitor.</li>
</ol>
<p><strong>Đạt khi:</strong> năm tệp lời giải in dòng "xong thử thách N" (13/13, 15/15, 17/17, 17/17, 16/16 XANH); <code>06-mau-moc</code> in đủ năm phần A–E; Wokwi in dòng <code>ADCSRA=0x…</code> mà bạn đối chiếu được với thử thách 3.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">register (thanh ghi)</span><span class="v">Ô nhớ đặc biệt mà mỗi bit là một công tắc điều khiển hoặc một đèn báo của ngoại vi.</span></div>
  <div class="kv"><span class="k">bit mask (mặt nạ bit)</span><span class="v">Một số có bit 1 đúng những vị trí bạn muốn tác động; dùng với <code>|</code>, <code>&amp;</code>, <code>^</code>.</span></div>
  <div class="kv"><span class="k">bit field (trường bit)</span><span class="v">Vài bit liền nhau trong một thanh ghi cùng mang một con số, như <code>ADPS2:0</code>.</span></div>
  <div class="kv"><span class="k">UBRR (thanh ghi tốc độ baud của UART)</span><span class="v">Số chia xung nhịp để phát ra tốc độ bit mong muốn; baud thật = f_cpu / (16 · (UBRR + 1)).</span></div>
  <div class="kv"><span class="k">Intel HEX (định dạng tệp nạp dạng chữ)</span><span class="v">Tệp văn bản, mỗi dòng một bản ghi gồm độ dài, địa chỉ, loại, dữ liệu và checksum.</span></div>
  <div class="kv"><span class="k">checksum (tổng kiểm)</span><span class="v">Con số tính từ dữ liệu để phát hiện lỗi khi truyền hoặc lưu; không phải chữ ký bảo mật.</span></div>
  <div class="kv"><span class="k">vector table (bảng vector ngắt)</span><span class="v">Dãy ô ở đầu Flash; mỗi ô là nơi chip nhảy tới khi một sự kiện (reset, ngắt) xảy ra.</span></div>
  <div class="kv"><span class="k">MCUSR (thanh ghi trạng thái reset)</span><span class="v">Các cờ ghi vì sao chip vừa reset: cấp điện, chân RESET, brown-out, watchdog.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Flash dùng = text + data, RAM tĩnh = data + bss; số còn lại cho stack và heap mới là con số quyết định, và không được tính bằng phép trừ số không dấu mà không so sánh trước.</li>
<li>Chân Arduino chỉ là tên thân thiện cho (cổng, bit); mỗi cổng có ba thanh ghi PINx, DDRx, PORTx liền nhau; ghi 1 vào PINx đảo PORTx, nhưng phải <em>gán</em>, không dùng <code>|=</code>.</li>
<li>Một trường nhiều bit được ghi bằng "xoá trường bằng mặt nạ rồi OR giá trị đã che"; ép kiểu lên đủ rộng trước khi dịch; cùng một dãy bit đọc có dấu hay không dấu cho hai con số khác nhau.</li>
<li>Dòng Intel HEX là <code>:LLAAAATT…CC</code> với checksum bù hai; ô Flash chỉ kéo bit xuống nên phải xoá trước khi ghi; checksum bắt lỗi vô tình, không bắt kẻ cố ý.</li>
<li>Bảng vector có ô cố định tính theo (n − 1) · 4 byte; quên ISR là nhảy về 0 và khởi động lại không dứt; MCUSR là dấu vết để biết vì sao chip reset, và phải xoá sau khi đọc.</li>
<li>Viết logic thành hàm C thuần, kiểm bằng test ĐỎ rồi XANH trên máy tính, rồi mới chạy trên chip: cùng mã, khác chỗ chạy.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Tài liệu gốc của chip: bảng thanh ghi, bảng vector, công thức UBRR, Absolute Maximum Ratings — mọi con số của lab này đối chiếu được ở đây.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Sơ đồ chân, thông số và bộ nhớ của board UNO: nền cho bảng chân → thanh ghi ở thử thách 2.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dựng mạch, dán sketch và đọc Serial Monitor trên mô phỏng; chạy dự án mới không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501: báo cáo hội đồng điều tra</span><span class="lc-sub">Trang chính thức về chuyến bay 501 bị mất vì lỗi đổi kiểu số: vì sao độ rộng và dấu của số là một phần của đặc tả.</span></span>
</a>

</div>
`,
    },
    {
      title: "5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5",
      slug: "emb-5-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 5: sai số baud theo xung nhịp, PORT và PIN, thứ tự ưu tiên toán tử bit, ghi một trường bit, RAM và F(), ghi Flash, ngắt thiếu ISR và brown-out.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.7 · Quiz</span>
<h2>Check what stuck: from the memory map to the first line of loop(), in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 5: a wrong baud rate, a button read from the wrong register, an operator-precedence trap, a bit field, a RAM budget, a Flash write, an interrupt without a handler and a reset caused by a motor. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Terms used in the questions</h3>
<div class="kv-grid"><div class="kv"><span class="k">UBRR (baud-rate divisor register)</span><span class="v">Number loaded into UBRR0 that sets the UART speed: UBRR = f ÷ (16 × baud) − 1, or f ÷ (8 × baud) − 1 when U2X0 = 1.</span></div><div class="kv"><span class="k">U2X0 (double-speed bit)</span><span class="v">Bit in UCSR0A; 1 means the UART samples 8 times per bit instead of 16, which allows a more accurate divisor at slow clocks.</span></div><div class="kv"><span class="k">ADPS (ADC prescaler bits)</span><span class="v">The 3 low bits of ADCSRA that choose how much the clock is divided for the ADC; they are a bit field, not a single flag.</span></div><div class="kv"><span class="k">MCUSR (MCU status register)</span><span class="v">Register whose bits record why the chip last reset: PORF 0, EXTRF 1, BORF 2, WDRF 3.</span></div><div class="kv"><span class="k">BORF (brown-out reset flag)</span><span class="v">Bit 2 of MCUSR; 1 means the last reset came from the supply voltage dropping below the brown-out threshold.</span></div><div class="kv"><span class="k">TOIE1 (Timer1 overflow interrupt enable)</span><span class="v">Bit that lets Timer1 raise an interrupt each time its 16-bit counter overflows.</span></div><div class="kv"><span class="k">Interrupt vector</span><span class="v">A slot in the table at the start of Flash holding the jump to the handler (ISR); an unused slot jumps to address 0x0000, i.e. a restart.</span></div><div class="kv"><span class="k">Brown-out (BOD)</span><span class="v">Supply dip below a threshold chosen by the BODLEVEL fuse; the chip holds itself in reset until the voltage recovers.</span></div></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can compute the real baud rate for a given clock, with the U2X0 bit at 0 or 1, and see whether the error is small enough (lesson 5.1).</li>
<li>I know why reading the real level of a pin needs PIN, not PORT (lesson 5.2).</li>
<li>I can read <code>reg &amp; 0x20 == 0</code> the way C reads it, not the way I meant it (lesson 5.3).</li>
<li>I can change a multi-bit field such as ADPS without touching the other bits (lesson 5.3).</li>
<li>I can explain why <code>F("…")</code> saves RAM and not Flash, and why Flash must be erased by the page (lesson 5.4).</li>
<li>I can tell an empty interrupt vector from a brown-out by the reset flags in MCUSR (lesson 5.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the code compiled, so it does what I meant".</strong> Three of the eight questions hide code that compiles and runs without any warning but does something else: the register read that never changes, the <code>&amp;</code> that C reads after <code>==</code>, and the <code>|=</code> that cannot clear a bit. In firmware nobody tells you; you see only a dead LED. Read every line as the chip does, not as you hoped.</p></div>
<div class="callout danger">Mains electricity (220 V) is never a practice target. Do not touch it without a qualified person next to you; use an isolated relay module or only simulate it. Never wire a motor or a relay coil straight to a microcontroller pin (question 8).</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Anatomy of an MCU</span><span class="lz-d">Harvard memory, buses, peripherals, clock and the baud error it causes.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Registers</span><span class="lz-d">One address, one group of pins; DDR, PORT and PIN.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Binary and bit masks</span><span class="lz-d">Set, clear, toggle, read; fields; precedence; macros.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Source to silicon</span><span class="lz-d">Compile, link, HEX file, Flash pages, bootloader, RAM budget.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Power-on</span><span class="lz-d">Reset, vector table, .data and .bss, hidden main(), brown-out.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab 5</span><span class="lz-d">Five challenges and the project milestone for your own topic.</span></div>
</div>
<h3>What an interviewer will ask</h3>
<ul>
<li>"Why <code>reg |= value</code> and not <code>reg = value</code>, and why can <code>|=</code> not change a multi-bit field?" (question 4)</li>
<li>"What does <code>if (reg &amp; 0x20 == 0)</code> do?" (question 3: operator precedence, <code>==</code> binds tighter than <code>&amp;</code>)</li>
<li>"The board resets when the motor starts: how do you find out why?" (question 8: reset flags, brown-out)</li>
</ul>
<p>Model answer to the third one: "I read MCUSR early in startup, before a bootloader or my own code clears it. BORF set means the supply dipped below the brown-out threshold, so I measure Vcc with a scope during motor start, give the motor its own supply with a common ground, and add a capacitor and a flyback diode. I do not touch loop() until the measurement says the software is guilty."</p>
<h3>At the company</h3>
<p>A reset when a motor, relay or heater switches on is one of the most common real board faults, and it hides well: the code looks fine and the bench supply is stable. Field measurements usually show Vcc dipping for a few milliseconds at start-up. The fix is hardware (separate supply, bulk capacitor, driver, flyback diode), and the reset flag you logged is the evidence you show a colleague.</p>
<p>To check the numbers behind the questions, compile and run <code>chay/emb-5-7-quiz/01-dap-an.c</code> (a plain C program: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). A few real lines from its output; they are examples with the assumptions stated in each question:</p>
<div class="out">== Q1: UART 9600 baud, thanh ghi tran, so sanh U2X0 = 0 va U2X0 = 1 ==
f = 16.0 MHz, U2X0 = 0: UBRR0 = 103, baud thuc =  9615.4, sai so = +0.16%
f =  1.0 MHz, U2X0 = 0: UBRR0 =   6, baud thuc =  8928.6, sai so = -6.99%
f =  1.0 MHz, U2X0 = 1: UBRR0 =  12, baud thuc =  9615.4, sai so = +0.16%
khai F_CPU = 16 MHz, chip that 1 MHz: baud that = 601.0 (sai so -93.7%)
== Q4: ADCSRA = 0x87 (ADEN=1, ADPS=7), muon ADPS = 4 ==
ADCSRA |= 4                      -> 0x87 (ADPS=7)
== Q7: Timer1 16 bit, f_cpu = 16 MHz, khong chia tan (CS10) ==
chu ky tran = 4.096 ms => toi da 244.1 lan khoi dong lai moi giay
== Q8: nguon 5,0 V, noi tro nguon+cap 1,0 ohm, so voi 2 nguong BOD ==
-- BODLEVEL = 4.3 V (fuse dat 4,3 V) --
tai   5.0 ohm: dong 0.833 A, Vcc tren board 4.167 V -> THAP HON BOD => reset
-- BODLEVEL = 2.7 V (mac dinh fuse Uno, efuse 0xFD) --
tai   5.0 ohm: dong 0.833 A, Vcc tren board 4.167 V -> con tren nguong</div>
<p>Practice tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-6-lab">lab 5.6</a> for the code, and Wokwi for the sketches. If an abbreviation is unfamiliar, see the terms table at the top. If a question felt shaky, go back to the lesson named in the self-check list. Chapter 6 starts with the next layer: writing embedded C that is correct and testable (see chapter 6 in the course outline).</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Try question 4 in a real sketch: print ADCSRA before and after each line. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How the simulator works, its supported boards and how to read the serial output.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ bản đồ bộ nhớ tới dòng đầu của loop() trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 5: sai tốc độ baud, nút đọc nhầm thanh ghi, bẫy thứ tự ưu tiên toán tử, trường bit, ngân sách RAM, ghi Flash, ngắt không có hàm xử lý và reset do động cơ. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Thuật ngữ dùng trong các câu hỏi</h3>
<div class="kv-grid"><div class="kv"><span class="k">UBRR (số chia baud)</span><span class="v">Số nạp vào UBRR0 để đặt tốc độ UART: UBRR = f ÷ (16 × baud) − 1, hoặc f ÷ (8 × baud) − 1 khi U2X0 = 1.</span></div><div class="kv"><span class="k">U2X0 (bit tăng gấp đôi tốc độ)</span><span class="v">Bit trong UCSR0A; bằng 1 thì UART lấy mẫu 8 lần mỗi bit thay vì 16, giúp chọn số chia chính xác hơn ở xung chậm.</span></div><div class="kv"><span class="k">ADPS (bit chia xung nhịp ADC)</span><span class="v">3 bit thấp của ADCSRA chọn hệ số chia xung cho bộ ADC; chúng là một trường bit, không phải một cờ đơn.</span></div><div class="kv"><span class="k">MCUSR (thanh ghi trạng thái MCU)</span><span class="v">Thanh ghi mà các bit ghi lại vì sao chip reset lần gần nhất: PORF 0, EXTRF 1, BORF 2, WDRF 3.</span></div><div class="kv"><span class="k">BORF (cờ brown-out reset)</span><span class="v">Bit 2 của MCUSR; bằng 1 nghĩa là lần reset gần nhất do điện áp nguồn tụt dưới ngưỡng brown-out.</span></div><div class="kv"><span class="k">TOIE1 (cho phép ngắt tràn Timer1)</span><span class="v">Bit cho Timer1 phát ngắt mỗi lần bộ đếm 16 bit của nó tràn.</span></div><div class="kv"><span class="k">Vector ngắt (interrupt vector)</span><span class="v">Một ô trong bảng ở đầu Flash chứa lệnh nhảy tới hàm xử lý (ISR); ô không dùng sẽ nhảy về địa chỉ 0x0000, tức là khởi động lại.</span></div><div class="kv"><span class="k">Brown-out (BOD, sụt áp nguồn)</span><span class="v">Nguồn tụt dưới ngưỡng do fuse BODLEVEL chọn; chip tự giữ ở trạng thái reset tới khi điện áp phục hồi.</span></div></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tính được tốc độ baud thật (baud rate: số bit mỗi giây) ứng với một xung nhịp, khi bit U2X0 bằng 0 hoặc 1, và biết sai số có đủ nhỏ không (bài 5.1).</li>
<li>Tôi biết vì sao muốn đọc mức điện thật của một chân thì phải dùng PIN chứ không phải PORT (bài 5.2).</li>
<li>Tôi đọc được <code>reg &amp; 0x20 == 0</code> theo cách C đọc, không phải theo ý mình muốn (bài 5.3).</li>
<li>Tôi đổi được một trường nhiều bit (bit field) như ADPS mà không đụng các bit khác (bài 5.3).</li>
<li>Tôi giải thích được vì sao <code>F("…")</code> tiết kiệm RAM chứ không phải Flash, và vì sao Flash phải xoá theo từng trang (bài 5.4).</li>
<li>Tôi phân biệt được ô vector trống với brown-out (sụt áp nguồn) nhờ cờ reset trong MCUSR (bài 5.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mã biên dịch được nghĩa là nó làm đúng ý mình".</strong> Ba trong tám câu giấu những dòng mã biên dịch và chạy mà không cảnh báo gì, nhưng làm việc khác: lệnh đọc thanh ghi không bao giờ đổi, phép <code>&amp;</code> mà C hiểu sau <code>==</code>, và phép <code>|=</code> không thể xoá bit. Với firmware không ai báo lỗi cho bạn; bạn chỉ thấy một cái đèn không sáng. Hãy đọc từng dòng như con chip đọc, không phải như bạn mong.</p></div>
<div class="callout danger">Điện lưới 220 V không bao giờ là đối tượng để tập. Không tự đụng khi chưa có người có chuyên môn đứng cạnh; dùng module relay cách ly hoặc chỉ mô phỏng. Đừng bao giờ nối thẳng động cơ hay cuộn relay vào chân vi điều khiển (câu 8).</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.1</span><span class="lz-t">Giải phẫu vi điều khiển</span><span class="lz-d">Bộ nhớ Harvard, bus, ngoại vi, xung nhịp và sai số baud do nó gây ra.</span></div>
<div class="lz-step"><span class="lz-k">5.2</span><span class="lz-t">Thanh ghi</span><span class="lz-d">Một địa chỉ, một nhóm chân; DDR, PORT và PIN.</span></div>
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Nhị phân và mặt nạ bit</span><span class="lz-d">Bật, tắt, đảo, đọc; trường bit; thứ tự ưu tiên; macro.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Từ mã nguồn tới silic</span><span class="lz-d">Biên dịch, liên kết, tệp HEX, trang Flash, bootloader, ngân sách RAM.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Lúc cấp điện</span><span class="lz-d">Reset, bảng vector, .data và .bss, main() ẩn, brown-out.</span></div>
<div class="lz-step"><span class="lz-k">5.6</span><span class="lz-t">Lab 5</span><span class="lz-d">Năm thử thách và mốc dự án cho đề tài của bạn.</span></div>
</div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Vì sao dùng <code>reg |= value</code> chứ không phải <code>reg = value</code>, và vì sao <code>|=</code> không đổi được một trường nhiều bit?" (câu 4)</li>
<li>"Đoạn <code>if (reg &amp; 0x20 == 0)</code> làm gì?" (câu 3: thứ tự ưu tiên, <code>==</code> ràng chặt hơn <code>&amp;</code>)</li>
<li>"Board reset mỗi khi động cơ khởi động: bạn tìm nguyên nhân thế nào?" (câu 8: cờ reset, brown-out)</li>
</ul>
<p>Câu trả lời mẫu cho câu thứ ba: "Tôi đọc MCUSR thật sớm lúc khởi động, trước khi bootloader hay mã của tôi xoá nó. BORF bằng 1 nghĩa là nguồn đã tụt dưới ngưỡng brown-out, nên tôi đo Vcc bằng dao động ký lúc động cơ khởi động, cấp nguồn riêng cho động cơ có chung GND, thêm tụ và diode flyback. Tôi không đụng loop() cho tới khi phép đo chỉ ra phần mềm mới là thủ phạm."</p>
<h3>Ở công ty</h3>
<p>Board reset lúc động cơ, relay hay mỏ nhiệt đóng điện là một trong những lỗi board thật hay gặp nhất, và nó giấu rất kỹ: mã nhìn ổn, nguồn bàn thí nghiệm vẫn êm. Đo thực địa thường thấy Vcc tụt vài mili giây lúc khởi động. Cách chữa nằm ở phần cứng (nguồn riêng, tụ lớn, mạch điều khiển, diode flyback), và cờ reset bạn đã ghi lại chính là bằng chứng đưa cho đồng nghiệp.</p>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy biên dịch và chạy <code>chay/emb-5-7-quiz/01-dap-an.c</code> (chương trình C thuần: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). Vài dòng thật trong output của nó; đó là các ví dụ với giả định ghi rõ trong từng câu hỏi:</p>
<div class="out">== Q1: UART 9600 baud, thanh ghi tran, so sanh U2X0 = 0 va U2X0 = 1 ==
f = 16.0 MHz, U2X0 = 0: UBRR0 = 103, baud thuc =  9615.4, sai so = +0.16%
f =  1.0 MHz, U2X0 = 0: UBRR0 =   6, baud thuc =  8928.6, sai so = -6.99%
f =  1.0 MHz, U2X0 = 1: UBRR0 =  12, baud thuc =  9615.4, sai so = +0.16%
khai F_CPU = 16 MHz, chip that 1 MHz: baud that = 601.0 (sai so -93.7%)
== Q4: ADCSRA = 0x87 (ADEN=1, ADPS=7), muon ADPS = 4 ==
ADCSRA |= 4                      -> 0x87 (ADPS=7)
== Q7: Timer1 16 bit, f_cpu = 16 MHz, khong chia tan (CS10) ==
chu ky tran = 4.096 ms => toi da 244.1 lan khoi dong lai moi giay
== Q8: nguon 5,0 V, noi tro nguon+cap 1,0 ohm, so voi 2 nguong BOD ==
-- BODLEVEL = 4.3 V (fuse dat 4,3 V) --
tai   5.0 ohm: dong 0.833 A, Vcc tren board 4.167 V -> THAP HON BOD => reset
-- BODLEVEL = 2.7 V (mac dinh fuse Uno, efuse 0xFD) --
tai   5.0 ohm: dong 0.833 A, Vcc tren board 4.167 V -> con tren nguong</div>
<p>Công cụ để tự thử: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-6-lab">lab 5.6</a> cho phần mã, và Wokwi cho các sketch. Gặp từ viết tắt lạ, xem bảng thuật ngữ ở đầu bài. Câu nào còn lung lay, hãy quay lại đúng bài được nêu trong danh sách tự kiểm. Chương 6 mở sang tầng kế tiếp: viết C cho nhúng sao cho đúng và kiểm thử được (xem chương 6 trong mục lục khoá).</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Thử câu 4 bằng sketch thật: in ADCSRA trước và sau mỗi dòng. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Trình mô phỏng hoạt động ra sao, hỗ trợ những board nào và cách đọc output nối tiếp.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A bare ATmega328P runs on its internal RC oscillator at the factory default of 1 MHz. You write register-level code, not the Arduino core: UBRR0 = 6 with U2X0 = 0 (normal 16x sampling), the divisor you computed for 9600 baud. The Serial Monitor shows garbage. Why?|||Một chip ATmega328P \"trần\" chạy bằng dao động RC nội ở mặc định xuất xưởng 1 MHz. Bạn viết mã thanh ghi trần, không dùng lõi Arduino: UBRR0 = 6 với U2X0 = 0 (lấy mẫu 16 lần bình thường), số chia bạn đã tính cho 9600 baud. Serial Monitor hiện toàn ký tự rác. Vì sao?",
            "options": [
              "Serial.begin(9600) is refused on a 1 MHz chip, so nothing is sent at all|||Serial.begin(9600) bị từ chối ở chip 1 MHz nên không có gì được gửi đi cả",
              "The Flash is full, so the text to print is cut off in the middle|||Flash đã đầy nên chuỗi cần in bị cắt cụt giữa chừng",
              "With U2X0 = 0 the nearest divisor (UBRR0 = 6) gives about 8929 baud, about −7 % off: the receiver samples bits off-centre and misreads the last ones|||Với U2X0 = 0, số chia gần nhất (UBRR0 = 6) cho khoảng 8929 baud, lệch khoảng −7 %: bên nhận lấy mẫu lệch giữa bit và đọc sai các bit cuối",
              "Only the line-ending setting of the Serial Monitor is wrong; the clock does not matter|||Chỉ là cài đặt kết thúc dòng của Serial Monitor sai; xung nhịp không liên quan"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: with U2X0 = 0, UBRR0 = round(1 000 000 ÷ (16 × 9600)) − 1 = 6, which gives 8928.6 baud, an error of −6.99 % (demo output above). The toy model of lesson 5.1 tolerates about 5.26 %, so frames break. Fix: set U2X0 = 1 (the divisor becomes 8 × baud): UBRR0 = 12, 9615 baud, only +0.16 %; or use a faster clock or a crystal. Note that the Arduino core's Serial.begin already turns U2X0 on by default, so Serial.begin(9600) on a 1 MHz chip does work; with the Arduino core, garbage at 1 MHz usually means the board/IDE declares F_CPU = 16 MHz while the chip really runs at 1 MHz, so the real baud rate is only about 600: declare the true F_CPU. The tempting wrong answer is the line-ending one: it changes where lines break, never the characters themselves.|||Đúng: với U2X0 = 0, UBRR0 = làm tròn(1 000 000 ÷ (16 × 9600)) − 1 = 6, cho 8928,6 baud, lệch −6,99 % (output demo ở trên). Mô hình đồ chơi của bài 5.1 chỉ chịu được khoảng 5,26 %, nên khung bị hỏng. Cách chữa: đặt U2X0 = 1 (số chia thành 8 × baud): UBRR0 = 12, 9615 baud, chỉ lệch +0,16 %; hoặc dùng xung nhanh hơn, hay thạch anh. Lưu ý: lõi Arduino mặc định đã bật U2X0 trong Serial.begin, nên Serial.begin(9600) ở chip 1 MHz VẪN chạy; với lõi Arduino, ký tự rác ở 1 MHz thường nghĩa là board/IDE khai F_CPU = 16 MHz trong khi chip thật chạy 1 MHz, nên baud thật chỉ còn khoảng 600: hãy khai đúng F_CPU. Đáp án hấp dẫn nhất nhưng SAI là cài đặt kết thúc dòng: nó chỉ đổi chỗ xuống dòng, không bao giờ làm đổi chính các ký tự."
          },
          {
            "question": "A button is wired from PD2 to GND with the internal pull-up on (DDRD bit 2 = 0, PORTD bit 2 = 1). The loop counts presses with: bool now = PORTD & (1 << 2); if (was && !now) n++; was = now; — n stays 0 however much you press. What is the fix?|||Một nút nối từ PD2 xuống GND, bật pull-up nội (bit 2 của DDRD = 0, bit 2 của PORTD = 1). Vòng lặp đếm lần nhấn bằng: bool now = PORTD & (1 << 2); if (was && !now) n++; was = now; — nhấn bao nhiêu n vẫn bằng 0. Cách sửa là gì?",
            "options": [
              "Read PIND instead: PORTD only holds what was written (here the pull-up flag, always 1), the real pin level is in PIND|||Đọc PIND: PORTD chỉ chứa thứ đã ghi vào (ở đây là cờ pull-up, luôn bằng 1), mức điện thật trên chân nằm ở PIND",
              "Add delay(100) after every read so the button has time to settle|||Thêm delay(100) sau mỗi lần đọc để nút kịp ổn định",
              "Set PD2 as an output first, because a pin must be an output to be read|||Đặt PD2 thành ngõ ra trước, vì chân phải là ngõ ra mới đọc được",
              "Replace & with && so the test becomes a true logical test|||Đổi & thành && để phép thử thành phép logic đúng nghĩa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: demo output above counts 2 real presses with PIND and 0 with PORTD. With the pull-up on, PORTD bit 2 stays 1 no matter what the button does. The tempting wrong answer is the delay: debouncing is a real topic, but it cannot make a register that never changes change. Making PD2 an output would also drive the pin and fight the button.|||Đúng: output demo ở trên đếm được 2 lần nhấn thật bằng PIND và 0 lần bằng PORTD. Khi pull-up bật, bit 2 của PORTD luôn bằng 1 dù nút ra sao. Đáp án hấp dẫn nhất nhưng SAI là delay: chống dội là chuyện có thật, nhưng nó không làm một thanh ghi vốn không đổi biến thành có đổi. Đặt PD2 làm ngõ ra còn khiến chân tự đẩy mức và chọi nhau với nút."
          },
          {
            "question": "A programmer writes if (reg & 0x20 == 0) { /* bit 5 is off */ } and tests with reg = 0x00. What happens?|||Một bạn viết if (reg & 0x20 == 0) { /* bit 5 đang tắt */ } rồi thử với reg = 0x00. Chuyện gì xảy ra?",
            "options": [
              "The block runs, because bit 5 of 0x00 is off|||Khối lệnh chạy, vì bit 5 của 0x00 đang tắt",
              "The block runs only when reg is exactly 0x20|||Khối lệnh chỉ chạy khi reg đúng bằng 0x20",
              "Compile error: C does not allow & and == in one expression|||Lỗi biên dịch: C không cho trộn & và == trong một biểu thức",
              "The block never runs for any value: == binds tighter than &, so it is reg & (0x20 == 0), that is reg & 0|||Khối lệnh không chạy với bất kỳ giá trị nào: == ưu tiên hơn &, nên thành reg & (0x20 == 0), tức reg & 0"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: 0x20 == 0 is 0, so the test is reg & 0, which is always 0 (demo output above: 0 for 0x00, 0x20 and 0xFF). The code compiles and runs, which is what makes it dangerous. Write (reg & 0x20) == 0. The tempting wrong answer is the first one: it is what the author meant, not what C does.|||Đúng: 0x20 == 0 bằng 0, nên phép thử là reg & 0, luôn bằng 0 (output demo ở trên: 0 với 0x00, 0x20 và 0xFF). Mã vẫn biên dịch và chạy, và chính vì thế nó nguy hiểm. Hãy viết (reg & 0x20) == 0. Đáp án hấp dẫn nhất nhưng SAI là đáp án đầu: đó là điều tác giả MUỐN, không phải điều C làm."
          },
          {
            "question": "ADCSRA currently holds 0x87 (ADEN = 1, ADPS field = 7). You want to change only the 3-bit field ADPS (bits 2..0) to 4 and keep ADEN. Which line does it?|||ADCSRA đang là 0x87 (ADEN = 1, trường ADPS = 7). Bạn muốn chỉ đổi trường ADPS 3 bit (bit 2..0) thành 4 và giữ nguyên ADEN. Dòng nào làm được?",
            "options": [
              "ADCSRA |= 4; — ORs the new value in, ADPS stays 7|||ADCSRA |= 4; — OR giá trị mới vào, ADPS vẫn là 7",
              "ADCSRA = (ADCSRA & ~0x07) | 4; — clear the field first, then OR the new value|||ADCSRA = (ADCSRA & ~0x07) | 4; — xoá trường trước rồi mới OR giá trị mới",
              "ADCSRA = 4; — writes the whole byte, so ADEN is also cleared|||ADCSRA = 4; — ghi cả byte nên ADEN cũng bị xoá",
              "ADCSRA ^= 4; — toggles bit 2, which makes the field 3 instead of 4|||ADCSRA ^= 4; — đảo bit 2, khiến trường thành 3 chứ không phải 4"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: the demo output above shows 0x87 → 0x84 only for the clear-then-OR line. Because 111 OR 100 is still 111, |= 4 changes nothing; = 4 gives 0x04 and switches the ADC off (ADEN = 0); ^= 4 gives 0x83 (field 3). The other three are the trap: each looks like \"the bit trick we just learned\".|||Đúng: output demo ở trên cho thấy 0x87 → 0x84 chỉ với dòng xoá-rồi-OR. Vì 111 OR 100 vẫn là 111, |= 4 không đổi gì; = 4 cho 0x04 và tắt luôn bộ ADC (ADEN = 0); ^= 4 cho 0x83 (trường = 3). Chính ba lựa chọn còn lại mới là cái bẫy: cái nào trông cũng như \"mẹo bit vừa học\"."
          },
          {
            "question": "A sketch has 25 messages of about 40 bytes, printed with Serial.println(\"…\"). The IDE reports static RAM of 1210 of 2048 bytes (example assumption) and the program misbehaves when functions nest deeply. What is the best fix?|||Một sketch có 25 thông báo, mỗi cái khoảng 40 byte, in bằng Serial.println(\"…\"). IDE báo RAM tĩnh 1210 / 2048 byte (giả định ví dụ) và chương trình chạy lạ khi gọi hàm lồng sâu. Cách sửa tốt nhất là gì?",
            "options": [
              "Buy a chip with more Flash, because Flash is what is running out|||Mua chip có nhiều Flash hơn, vì Flash mới là thứ đang thiếu",
              "Lower the clock so the stack needs less memory|||Hạ xung nhịp để ngăn xếp cần ít bộ nhớ hơn",
              "Wrap each text in F(\"…\"): the text stays in Flash only, and static RAM drops by the total text length (about 1000 bytes here)|||Bọc mỗi chuỗi trong F(\"…\"): chuỗi chỉ nằm ở Flash, RAM tĩnh giảm đúng bằng tổng độ dài chuỗi (khoảng 1000 byte ở ví dụ này)",
              "Add a delay() between prints so the RAM can recover|||Thêm delay() giữa các lần in để RAM kịp hồi phục"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: without F() every text is copied from Flash into RAM at start-up (.data); with F() static RAM goes from 1210 to 210 bytes and the space left for stack and heap from 838 to 1838 (demo output above, a model with stated assumptions). Flash use is the same in both cases, which is why \"more Flash\" is the tempting wrong answer: the shortage is SRAM.|||Đúng: không có F() thì mọi chuỗi bị chép từ Flash vào RAM lúc khởi động (.data); có F() thì RAM tĩnh từ 1210 xuống 210 byte và chỗ còn lại cho ngăn xếp và heap từ 838 lên 1838 (output demo ở trên, là mô hình có giả định ghi rõ). Dung lượng Flash dùng ở hai cách là như nhau, nên \"mua thêm Flash\" là đáp án hấp dẫn nhưng SAI: cái thiếu là SRAM."
          },
          {
            "question": "In the model of lesson 5.4, a Flash cell holds 0xF0 and a routine writes 0x0F over it without erasing the page first. What does the cell contain afterwards, and what is the correct way?|||Theo mô hình ở bài 5.4, một ô Flash đang chứa 0xF0 và một đoạn mã ghi 0x0F đè lên mà không xoá trang trước. Ô đó chứa gì sau đó, và cách đúng là gì?",
            "options": [
              "0x00: programming only pulls bits from 1 down to 0, so erase the whole 128-byte page first (back to 0xFF), then write|||0x00: lập trình chỉ kéo bit từ 1 xuống 0, nên phải xoá cả trang 128 byte trước (về 0xFF) rồi mới ghi",
              "0x0F: the new value simply replaces the old one|||0x0F: giá trị mới đơn giản thay thế giá trị cũ",
              "0xFF: the two values are combined with OR|||0xFF: hai giá trị được gộp bằng phép OR",
              "0xF0: the write is refused until the whole chip is erased|||0xF0: lệnh ghi bị từ chối cho tới khi xoá cả chip"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: erase sets every bit to 1 (0xFF), programming can only clear bits, so 0xF0 AND 0x0F = 0x00 (demo output above). That is why a Flash page is erased and rewritten as a whole, and why Flash survives only a limited number of erase/write cycles. The tempting wrong answer is 0x0F: it is how RAM behaves, not Flash.|||Đúng: xoá đặt mọi bit về 1 (0xFF), lập trình chỉ xoá được bit về 0, nên 0xF0 AND 0x0F = 0x00 (output demo ở trên). Vì thế Flash được xoá và ghi lại theo cả trang, và chỉ chịu được số lần xoá/ghi có hạn. Đáp án hấp dẫn nhất nhưng SAI là 0x0F: đó là cách RAM hoạt động, không phải Flash."
          },
          {
            "question": "The code sets TCCR1B = (1 << CS10); TIMSK1 = (1 << TOIE1); sei(); but defines no ISR(TIMER1_OVF_vect). The board prints its start-up banner again and again and loop() never runs. What is happening?|||Mã đặt TCCR1B = (1 << CS10); TIMSK1 = (1 << TOIE1); sei(); nhưng không định nghĩa ISR(TIMER1_OVF_vect). Board in lại dòng khởi động liên tục và loop() không bao giờ chạy. Chuyện gì đang xảy ra?",
            "options": [
              "Brown-out: the supply voltage sags below the threshold every few milliseconds|||Brown-out: điện áp nguồn tụt dưới ngưỡng cứ vài mili-giây một lần",
              "Stack overflow inside setup() wipes the program counter|||Tràn ngăn xếp trong setup() làm hỏng bộ đếm chương trình",
              "The watchdog times out because loop() is too slow|||Watchdog hết giờ vì loop() quá chậm",
              "The empty vector jumps to address 0x0000 at each overflow (4.096 ms at 16 MHz, at most about 244 restarts a second); write the ISR or clear TOIE1|||Ô vector trống nhảy về địa chỉ 0x0000 ở mỗi lần tràn (4,096 ms ở 16 MHz, tối đa khoảng 244 lần khởi động lại mỗi giây); hãy viết ISR hoặc xoá bit TOIE1"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: 65536 ticks at 16 MHz is 4.096 ms, so the timer overflows up to 244.1 times a second (demo output above), and each overflow with an empty vector slot restarts the program from 0x0000 while TOIE1 stays on (peripherals are not reset). Brown-out is the tempting wrong answer because the symptom looks the same; the difference is in MCUSR (no BORF) and in the fact that removing the load changes nothing here.|||Đúng: 65536 nhịp ở 16 MHz là 4,096 ms, nên timer tràn tối đa 244,1 lần mỗi giây (output demo ở trên), và mỗi lần tràn với ô vector trống thì chương trình chạy lại từ 0x0000 trong khi TOIE1 vẫn bật (ngoại vi không bị reset). Brown-out là đáp án hấp dẫn nhưng SAI vì triệu chứng giống hệt; điểm khác nằm ở MCUSR (không có BORF) và ở chỗ bỏ tải đi cũng không đỡ."
          },
          {
            "question": "A mini car built on a bare ATmega328P (no bootloader) resets every time its motor starts. The chip's BODLEVEL fuse is set to 4.3 V (this is not the Arduino Uno default, which is 2.7 V). The reset reason printed at boot is MCUSR = 0x04 (bit 2 is BORF, brown-out). The motor draws from the board's 5 V pin. What is the right diagnosis and fix?|||Một xe mini dùng ATmega328P trần (không có bootloader) cứ khởi động động cơ là board reset. Fuse BODLEVEL của chip đặt ở 4,3 V (không phải mặc định của Arduino Uno, vốn là 2,7 V). Lý do reset in ra lúc boot là MCUSR = 0x04 (bit 2 là BORF, brown-out). Động cơ đang lấy điện từ chân 5 V của board. Chẩn đoán và cách sửa đúng là gì?",
            "options": [
              "A bug in loop(): rewrite the state machine and add delays|||Lỗi trong loop(): viết lại máy trạng thái và thêm delay",
              "Vcc sags below the brown-out threshold under the start-up current: give the motor its own supply with a common GND, add a capacitor and a flyback diode, and drive it through a transistor or driver|||Vcc tụt dưới ngưỡng brown-out vì dòng khởi động: cấp nguồn riêng cho động cơ có chung GND, thêm tụ và diode flyback, điều khiển qua transistor hoặc mạch điều khiển",
              "0x04 means the RESET pin was pulled low, so replace the reset button|||0x04 nghĩa là chân RESET bị kéo xuống thấp, nên hãy thay nút reset",
              "The watchdog fired, so simply disable the watchdog|||Watchdog đã kích hoạt, nên chỉ cần tắt watchdog"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: in the example numbers above (5.0 V source, 1.0 Ω of source plus cable, BODLEVEL fuse = 4.3 V), a 5 Ω load already pulls Vcc to 4.167 V, below the threshold, so the chip is held in reset; and BORF is bit 2 of MCUSR (0x04). Check the threshold first: with the Uno's default 2.7 V the same 4.167 V would not cause a brown-out (the demo shows it), and then the culprit would have to be something else. Never wire a motor straight to a pin: use a transistor/driver and a flyback diode (lessons 2.3, 2.4, 3.4). The tempting wrong answer is the bug-hunt in loop(): the clue is that the reset happens exactly when the load starts. Pin RESET is EXTRF (0x02) and the watchdog is WDRF (0x08), neither is 0x04. Practical note: the Optiboot bootloader of an Uno clears MCUSR at start-up (newer versions copy it to register r2 first), so to print the reset reason you must save MCUSR very early or use a chip without a bootloader, as here.|||Đúng: với số ví dụ ở trên (nguồn 5,0 V, 1,0 Ω gồm nguồn và cáp, fuse BODLEVEL = 4,3 V), tải 5 Ω đã kéo Vcc xuống 4,167 V, dưới ngưỡng, nên chip bị giữ reset; và BORF là bit 2 của MCUSR (0x04). Hãy kiểm ngưỡng trước: với mặc định 2,7 V của Uno thì cùng mức 4,167 V ấy KHÔNG gây brown-out (demo cho thấy), và khi đó thủ phạm phải là thứ khác. Đừng bao giờ nối động cơ thẳng vào chân: dùng transistor/mạch điều khiển và diode flyback (bài 2.3, 2.4, 3.4). Đáp án hấp dẫn nhất nhưng SAI là đi săn lỗi trong loop(): manh mối là reset xảy ra đúng lúc tải khởi động. Chân RESET là EXTRF (0x02) và watchdog là WDRF (0x08), không cái nào là 0x04. Lưu ý thực tế: bootloader Optiboot của Uno xoá MCUSR lúc khởi động (bản mới chép nó vào thanh ghi r2 trước), nên muốn in lý do reset phải lưu MCUSR thật sớm hoặc dùng chip không có bootloader như ở đây."
          }
        ]
      },
    },
  ],
};
