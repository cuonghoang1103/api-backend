/**
 * nhung-iot-chuyen-sau — Chapter 12 — STM32 and professional embedded / Chương 12 — STM32 và nhúng chuyên nghiệp
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-06T05:41. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — STM32 and professional embedded|||Chương 12 — STM32 và nhúng chuyên nghiệp",
  description: "ARM Cortex-M, HAL và thanh ghi, clock tree, DMA, gỡ lỗi SWD.",
  lessons: [
    {
      title: "12.1 — STM32 and ARM Cortex-M: why industry uses them|||12.1 — STM32 và ARM Cortex-M: vì sao công nghiệp dùng",
      slug: "emb-12-1-stm32-cortex-m",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu kiến trúc ARM Cortex-M và lý do công nghiệp chọn STM32, phân biệt các họ F0/G0/F1/F4 qua mã chip, so sánh board Blue Pill với Nucleo (bẫy chip nhái, R10 USB, chân FT), nắm sâu bộ điều khiển ngắt NVIC (ưu tiên lồng nhau, tail-chaining, BASEPRI), và biết chọn đúng giữa AVR, ESP32, STM32 hoặc kiến trúc lai hai chip.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · ARM Cortex-M &amp; STM32 architecture</span>
<h2>Why industry runs on ARM Cortex-M and STM32 — families, Blue Pill vs Nucleo, the NVIC engine, and how it compares to AVR and ESP32</h2>
<p class="lead">Arduino UNO taught you how a microcontroller thinks, and ESP32 gave your projects Wi-Fi, Bluetooth, and FreeRTOS. Yet when you open a real job posting for an automotive, medical, industrial automation, or robotics firmware engineer — including OJT tracks at major software and hardware engineering companies — one architecture dominates the desk: <strong>ARM Cortex-M</strong>, with STMicroelectronics's <strong>STM32</strong> as its most iconic family. By the end of this lesson you will know why companies bet ten-year products on STM32, decode STM32F0/G0/F1/F4 part numbers from sight, avoid the costly Blue Pill traps in favor of Nucleo boards, understand how the hardware <strong>NVIC</strong> interrupt controller achieves deterministic real-time response, and choose cleanly among AVR, ESP32, STM32, and industrial dual-chip designs.</p>

<h3>0. Why industry chooses ARM Cortex-M and STM32 — the story behind the silicon</h3>
<p>↪ <strong>Already covered earlier:</strong> you met the Arduino UNO (ATmega328P) in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 Lesson 2.1</a>, first saw the big chip map (AVR, Xtensa/RISC-V, ARM Cortex-M) in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">lesson 0.3</a>, mastered AVR interrupts in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>, and explored the ESP32 family in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">lesson 11.1</a>. Now we step into the workhorse of professional embedded engineering: <strong>ARM Cortex-M</strong> and <strong>STM32</strong>.</p>
<p><strong>Everyday analogy — the blueprint designer vs the car factories.</strong> Beginners often think "ARM makes STM32 chips." Not quite! <strong>Arm Ltd.</strong> does not own silicon fabs; Arm is the <em>engine architect</em> that designs and licenses standardized 32-bit processor core blueprints — the <strong>Cortex-M</strong> family (M0, M0+, M3, M4, M7, M33). Silicon manufacturers such as <strong>STMicroelectronics (STM32)</strong>, NXP (LPC/i.MX RT), Nordic Semiconductor (nRF52), Texas Instruments (MSPM0/TM4C), Microchip (SAM), Renesas (RA), and Raspberry Pi (RP2040) pay to license that exact engine blueprint, then build their own car around it: Flash memory, SRAM, precision ADCs, motor-control timers, CAN bus, USB, DMA engines, and physical chip packages.</p>
<p>Think about what that single business model means for a firmware engineer and for a factory:</p>
<ul>
<li><strong>Your skills transfer across vendors:</strong> because the CPU instruction set (Thumb/Thumb-2), system registers (<code>SCB</code>, <code>SysTick</code>), interrupt controller (<code>NVIC</code>), and two-wire debugger (<code>SWD</code>) are defined by ARM, learning STM32 simultaneously teaches you the core of Nordic, NXP, TI, Renesas, and Raspberry Pi RP2040!</li>
<li><strong>Long-term industrial supply (longevity):</strong> consumer gadgets change chips every two years, but a factory PLC, smart meter, or industrial drive must stay manufacturable and repairable for a decade or more. STMicroelectronics publishes formal <strong>10-year industrial longevity commitments</strong> on industrial STM32 lines — something hobby-oriented modules rarely guarantee (note: safety-critical automotive ECUs require dedicated AEC-Q100 / ISO 26262-qualified MCU lines, and medical devices are certified at the full product level).</li>
<li><strong>Pin-to-pin scalability:</strong> inside an STM32 family, you can often swap a 64 KB chip for a 512 KB chip in the exact same 64-pin LQFP footprint on your PCB without redrawing the circuit board.</li>
<li><strong>Deterministic real-time hardware:</strong> unlike Wi-Fi SoCs that juggle radio interrupts in the background, an STM32 gives you predictable microsecond timing, high-resolution calibrated ADCs, complementary motor-control PWM timers with hardware dead-time, CAN bus, and rich DMA channels (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>).</li>
</ul>
<p><strong>Real-world incident — the Global Chip Shortage (2020–2023).</strong> Between 2020 and 2023, a worldwide semiconductor supply crisis stretched lead times for popular STM32 chips to more than a year, drove spot-market prices up dramatically, and flooded online marketplaces with counterfeit or remarketed <code>STM32F103</code> parts. Even mainstream alternatives such as <code>STM32G0</code> and <code>STM32F4</code> faced severe shortages, and swapping to another microcontroller still requires reworking vendor peripheral drivers, clock-tree configuration, and often the PCB layout. However, compared with firmware tightly glued to a proprietary 8-bit chip, a team built on <strong>ARM Cortex-M</strong> with clean separation between application logic, ARM's standard <strong>CMSIS</strong> core headers, and vendor hardware abstraction drivers faces a significantly lighter migration when moving to another available Cortex-M family or vendor instead of rewriting the entire codebase from scratch.</p>
<p><strong>Where you encounter STM32 and ARM Cortex-M every day:</strong> drone flight controllers (Betaflight/PX4 running 1–8 kHz PID loops), 3D printer mainboards, electric scooter and inverter washing-machine motor drives, industrial PLC modules, smart meters, and — when paired with product-level certification for medical devices or dedicated AEC-Q100 / ISO 26262 automotive-grade MCUs for vehicle ECUs — the embedded domains students meet during OJT internships.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Application &amp; RTOS</span><span class="lz-v">Your C/C++ state machines, PID control loops, communication protocols, or FreeRTOS tasks (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">lesson 11.4</a>). Written cleanly so it can even be unit-tested on a laptop.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Vendor HAL / LL Drivers</span><span class="lz-v">STMicroelectronics's <code>STM32Cube HAL</code> (high-level portable) or <code>LL</code> (lightweight low-layer) controlling ST-specific peripherals like GPIO, TIM, ADC, UART, CAN, DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · ARM CMSIS Standard</span><span class="lz-v">Common Microcontroller Software Interface Standard (<code>core_cm0plus.h</code>, <code>core_cm3.h</code>, <code>core_cm4.h</code>) — identical C APIs for <code>NVIC</code>, <code>SysTick</code>, <code>SCB</code>, and CPU intrinsics across EVERY Cortex-M chip.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Silicon (ARM Core + ST Peripherals)</span><span class="lz-v">Inside the physical chip die: the licensed ARM Cortex-M CPU + NVIC + SWD debug block sitting right next to ST's Flash, SRAM, clock tree, timers, ADC, and buses.</span></div>
</div>
<p><em>Above (when illustrated): one standardized blue ARM Cortex-M processor core blueprint licensed into four progressively richer silicon packages — from compact entry chips up to flagship motor-control and DSP microcontrollers with hardware floating-point units.</em></p>

<h3>1. STM32 families: F0, G0, F1, and F4 — decoding part numbers and picking the right Cortex-M core</h3>
<p>Opening ST's catalog for the first time feels intimidating because there are over a thousand STM32 part numbers (F0, F1, F2, F3, F4, F7, G0, G4, L0, L4, U5, H7, WB, WL…). The good news: you do <strong>not</strong> need to memorize them all. Mastering four representative families — <strong>F0, G0, F1, and F4</strong> — gives you the complete mental map of the ARM Cortex-M ladder:</p>
<ul>
<li><strong>Cortex-M0 (<code>STM32F0</code>):</strong> the original compact 32-bit entry core (ARMv6-M, 3-stage pipeline, up to 48 MHz on F0, 2-bit NVIC priority = 4 levels, no hardware FPU). Built to replace legacy 8/16-bit chips. Today ST recommends <strong>STM32G0</strong> for new designs.</li>
<li><strong>Cortex-M0+ (<code>STM32G0</code>):</strong> the modern ultra-efficient successor to M0 (ARMv6-M, shorter 2-stage pipeline for lower energy per instruction, up to 64 MHz on G0, single <code>VDD/VSS</code> power pair leaving more usable I/O pins in tiny packages, tighter internal RC oscillator, modern peripherals like USB-C Power Delivery on <code>G071</code>).</li>
<li><strong>Cortex-M3 (<code>STM32F1</code>):</strong> the classic mid-range 32-bit workhorse that launched the STM32 ecosystem in 2007 (ARMv7-M, rich Thumb-2 instruction set, hardware divide, 4-bit NVIC priority = 16 levels + <code>BASEPRI</code>, up to 72 MHz on <code>F103</code>, no hardware FPU). Made world-famous by the cheap "Blue Pill" board, though its peripheral register layout is older than G0/F4.</li>
<li><strong>Cortex-M4F (<code>STM32F4</code>):</strong> everything in Cortex-M3 <strong>plus</strong> a single-precision hardware <strong>FPU</strong> (Floating-Point Unit for 32-bit <code>float</code> math) and <strong>DSP SIMD</strong> instructions (multiply-accumulate in a single cycle), clocked up to 100–180 MHz depending on sub-line (<code>F411</code> 100 MHz, <code>F446</code> 180 MHz). The gold standard for robotics PID loops, drones, audio, and motor control.</li>
</ul>
<p>Compare five real datasheet-verified parts across these four families (sources: STMicroelectronics Datasheets DS9773 <code>STM32F030x8</code>, DS12232 <code>STM32G071xB</code>, DS5319 <code>STM32F103x8</code>, DS10314 <code>STM32F411xE</code>, DS10693 <code>STM32F446xE</code>):</p>
<table>
<thead><tr><th>Part Number</th><th>Family</th><th>ARM Core</th><th>Max Clock</th><th>Hardware FPU</th><th>NVIC Levels</th><th>Flash / SRAM</th><th>Typical Role</th></tr></thead>
<tbody>
<tr><td><code>STM32F030R8T6</code></td><td><strong>F0</strong></td><td>Cortex-M0</td><td>48 MHz</td><td>No</td><td>4 (2-bit)</td><td>64 KB / 8 KB</td><td>Legacy entry-level (migrate to G0)</td></tr>
<tr><td><code>STM32G071RBT6</code></td><td><strong>G0</strong></td><td>Cortex-M0+</td><td>64 MHz</td><td>No</td><td>4 (2-bit)</td><td>128 KB / 36 KB</td><td>Modern entry/low-power (<code>NUCLEO-G071RB</code>)</td></tr>
<tr><td><code>STM32F103C8T6</code></td><td><strong>F1</strong></td><td>Cortex-M3</td><td>72 MHz</td><td>No</td><td>16 (4-bit)</td><td>64 KB / 20 KB</td><td>Classic Blue Pill (legacy registers, many clones)</td></tr>
<tr><td><code>STM32F411CEU6</code></td><td><strong>F4</strong></td><td>Cortex-M4F</td><td>100 MHz</td><td><strong>Yes (32-bit)</strong></td><td>16 (4-bit)</td><td>512 KB / 128 KB</td><td>Compact powerhouse (Black Pill)</td></tr>
<tr><td><code>STM32F446RET6</code></td><td><strong>F4</strong></td><td>Cortex-M4F</td><td>180 MHz</td><td><strong>Yes (32-bit)</strong></td><td>16 (4-bit)</td><td>512 KB / 128 KB</td><td>High-performance motor/CAN/DSP (<code>NUCLEO-F446RE</code>)</td></tr>
</tbody>
</table>

<h4>1.1 How to read an STM32 part number in 10 seconds</h4>
<p>An STM32 name is not random gibberish — it is a structured specification compressed into 13 characters. Take <code>STM32F103C8T6</code> as an example:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">STM32</span><span class="lz-t">Product family</span><span class="lz-d">ST Microelectronics 32-bit ARM Cortex-M microcontroller.</span></div>
<div class="lz-step"><span class="lz-k">F / G</span><span class="lz-t">Series type</span><span class="lz-d"><code>F</code> = Foundation/Mainstream, <code>G</code> = newer Mainstream/Mixed-signal, <code>L/U</code> = Ultra-low-power, <code>H</code> = High-performance.</span></div>
<div class="lz-step"><span class="lz-k">103</span><span class="lz-t">Sub-line</span><span class="lz-d"><code>1</code> = F1 family (Cortex-M3); <code>03</code> = Performance line (USB, CAN, 72 MHz).</span></div>
<div class="lz-step"><span class="lz-k">C</span><span class="lz-t">Pin count</span><span class="lz-d"><code>F</code>=20, <code>K</code>=32, <code>C</code>=48, <code>R</code>=64, <code>V</code>=100, <code>Z</code>=144 pins.</span></div>
<div class="lz-step"><span class="lz-k">8</span><span class="lz-t">Flash size</span><span class="lz-d"><code>4</code>=16 KB, <code>6</code>=32 KB, <code>8</code>=64 KB, <code>B</code>=128 KB, <code>C</code>=256 KB, <code>E</code>=512 KB, <code>G</code>=1024 KB.</span></div>
<div class="lz-step"><span class="lz-k">T6</span><span class="lz-t">Package &amp; Temp</span><span class="lz-d"><code>T</code>=LQFP, <code>U</code>=UFQFPN, <code>P</code>=TSSOP · <code>6</code> = industrial <code>-40..+85 °C</code> (<code>7</code> up to <code>+105 °C</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking STM32F103 for a brand-new product because old tutorials use it, or trusting float math blindly even on Cortex-M4F.</strong> Two traps hit newcomers hard: (1) Many Vietnamese blogs from 2015–2019 still teach <code>STM32F103</code>, yet F1 uses an old GPIO register design (<code>CRL/CRH</code> + <code>AFIO</code> remapping) incompatible with modern STM32 families, its USB and CAN peripherals share the exact same 512-byte packet SRAM (so you <strong>cannot</strong> run USB and CAN simultaneously on F103!), and cheap F103 boards are heavily counterfeited. For a brand-new design, start with <strong>STM32G0</strong> (low cost) or <strong>STM32F4</strong> (performance). (2) Even on an <code>STM32F4</code> with a hardware FPU, the FPU accelerates <strong>single-precision <code>float</code> (32-bit)</strong> — if you write <code>3.14</code> instead of <code>3.14f</code> in C, the compiler silently promotes the math to slow 64-bit software <code>double</code>! And remember the <strong>Ariane 5 Flight 501 (4 June 1996)</strong> disaster: the rocket self-destructed when an unchecked conversion from a 64-bit float into a 16-bit integer overflowed — fast hardware math still demands disciplined fixed-width types (<code>stdint.h</code>) and explicit range checks.</p></div>

<p><strong>Quick C syntax note (Demo 01):</strong> <code>strncmp(part, "STM32", 5)</code> compares only the first 5 characters of a C string (returning <code>0</code> when equal), and <code>char series[4] = {part[6], part[7], part[8], '&#92;0'};</code> builds a null-terminated 3-character string slice ending with the mandatory zero terminator <code>'&#92;0'</code>. Also note carefully that part <code>[3]</code> below uses an <strong>illustrative assumed cycle model</strong> (<code>55 cycles/op</code> software floating-point emulation vs <code>3 cycles/op</code> hardware FPU across 24 <code>float</code> operations at 1 kHz) — real cycle counts depend on compiler flags, wait states, and instruction mix, so always profile with a hardware timer or cycle counter (<code>DWT-&gt;CYCCNT</code> on Cortex-M3/M4) on real silicon.</p>
<p><strong>Step-by-step runnable demo (Demo 01).</strong> Compile and run <code>chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</code> on your laptop to print the F0/G0/F1/F4 datasheet table, decode five STM32 part numbers automatically, and compare software float vs hardware FPU CPU load:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32 chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c -lm</span>
<span class="tok-comment">// Run:     ./chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct {
    const char *part;
    const char *family;
    const char *core;
    uint16_t max_mhz;
    uint8_t has_fpu;
    uint8_t nvic_levels;
    uint16_t flash_kb;
    uint16_t sram_kb;
    const char *status;
} Stm32Spec;

static const Stm32Spec STM32_LIST[] = {
    {"STM32F030R8T6", "F0", "Cortex-M0",   48, 0,  4,  64,   8, "Cu (thay bang G0)"},
    {"STM32G071RBT6", "G0", "Cortex-M0+",  64, 0,  4, 128,  36, "Hien dai, tiet kiem"},
    {"STM32F103C8T6", "F1", "Cortex-M3",   72, 0, 16,  64,  20, "Kinh dien (Blue Pill)"},
    {"STM32F411CEU6", "F4", "Cortex-M4F", 100, 1, 16, 512, 128, "Manh, nho (Black Pill)"},
    {"STM32F446RET6", "F4", "Cortex-M4F", 180, 1, 16, 512, 128, "Hieu nang (Nucleo-64)"}
};

static const char *decode_pins(char c) {
    switch (c) {
        case 'F': return "20 chan";
        case 'G': return "28 chan";
        case 'K': return "32 chan";
        case 'T': return "36 chan";
        case 'C': return "48 chan";
        case 'R': return "64 chan";
        case 'V': return "100 chan";
        case 'Z': return "144 chan";
        default:  return "Khac/tra datasheet";
    }
}

static const char *decode_flash(char c) {
    switch (c) {
        case '4': return "16 KB";
        case '6': return "32 KB";
        case '8': return "64 KB";
        case 'B': return "128 KB";
        case 'C': return "256 KB";
        case 'E': return "512 KB";
        case 'G': return "1024 KB";
        default:  return "Khac/tra datasheet";
    }
}

static const char *decode_pkg(char c) {
    switch (c) {
        case 'P': return "TSSOP";
        case 'T': return "LQFP";
        case 'U': return "UFQFPN";
        case 'H': return "BGA";
        default:  return "Khac";
    }
}

static const char *decode_temp(char c) {
    switch (c) {
        case '6': return "-40..+85 C (cong nghiep)";
        case '7': return "-40..+105 C (mo rong)";
        case '3': return "-40..+125 C (khac nghiet)";
        default:  return "Khac";
    }
}

static void decode_stm32_part(const char *part) {
    if (strncmp(part, "STM32", 5) != 0 || strlen(part) &lt; 13) {
        printf("%-14s -&gt; Ma khong dung khuon 13 ky tu STM32!&#92;n", part);
        return;
    }
    char line_type = part[5];      <span class="tok-comment">// F, G, L, H...</span>
    char series[4] = {part[6], part[7], part[8], '&#92;0'};
    char pin_code  = part[9];
    char fl_code   = part[10];
    char pkg_code  = part[11];
    char tmp_code  = part[12];

    printf("%-14s -&gt; Ho %c%c | Dong %c%s | %-8s | Flash %-7s | Vo %-6s | Nhiet %s&#92;n",
           part, line_type, series[0], line_type, series,
           decode_pins(pin_code), decode_flash(fl_code),
           decode_pkg(pkg_code), decode_temp(tmp_code));
}

int main(void) {
    printf("=== DEMO 01: HO STM32 (F0/G0/F1/F4), GIAI MA TEN CHIP &amp; HIEU NANG FPU ===&#92;n&#92;n");

    printf("[1] Bang thong so datasheet dai dien 4 ho F0, G0, F1, F4&#92;n");
    printf("%-14s | Ho | %-10s | MHz | FPU | NVIC | Flash | SRAM | Vai tro&#92;n",
           "Ma chip", "Loi ARM");
    printf("---------------+----+------------+-----+-----+------+-------+------+------------------------&#92;n");
    const size_t n = sizeof(STM32_LIST) / sizeof(STM32_LIST[0]);
    for (size_t i = 0; i &lt; n; i++) {
        const Stm32Spec *s = &amp;STM32_LIST[i];
        printf("%-14s | %2s | %-10s | %3u | %3s |  %2u  | %3uKB | %3uKB| %s&#92;n",
               s-&gt;part, s-&gt;family, s-&gt;core, s-&gt;max_mhz,
               s-&gt;has_fpu ? "Co" : "Kh", s-&gt;nvic_levels,
               s-&gt;flash_kb, s-&gt;sram_kb, s-&gt;status);
    }

    printf("&#92;n[2] Giai ma tu dong 5 ma chip STM32 pho bien&#92;n");
    const char *samples[] = {
        "STM32F030F4P6", "STM32G071RBT6", "STM32F103C8T6",
        "STM32F411CEU6", "STM32F446RET6"
    };
    for (size_t i = 0; i &lt; 5; i++) {
        decode_stm32_part(samples[i]);
    }

    printf("&#92;n[3] Mo hinh gia dinh minh hoa: vong lap PID + loc bu float 32-bit o tan so 1 kHz&#92;n");
    printf("Gia dinh: 1 chu ky tinh gom 24 phep tinh float (nhan/cong/chia). Khong FPU ~55 chu ky/phep; co FPU ~3 chu ky/phep.&#92;n");
    const uint32_t float_ops_per_tick = 24u;
    const uint32_t tick_hz = 1000u;
    const uint32_t cyc_soft_fp = 55u;
    const uint32_t cyc_hard_fpu = 3u;
    for (size_t i = 0; i &lt; n; i++) {
        const Stm32Spec *s = &amp;STM32_LIST[i];
        uint32_t cyc_per_op = s-&gt;has_fpu ? cyc_hard_fpu : cyc_soft_fp;
        uint32_t cyc_tick = float_ops_per_tick * cyc_per_op;
        double us_tick = (double)cyc_tick / (double)s-&gt;max_mhz;
        double cpu_pct = (double)(cyc_tick * tick_hz) * 100.0 / ((double)s-&gt;max_mhz * 1e6);
        printf("%-14s (%-10s @ %3u MHz) -&gt; %4u chu ky/tick | %5.2f us | chiem %5.3f%% CPU&#92;n",
               s-&gt;part, s-&gt;core, s-&gt;max_mhz, cyc_tick, us_tick, cpu_pct);
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 01: HO STM32 (F0/G0/F1/F4), GIAI MA TEN CHIP &amp; HIEU NANG FPU ===

[1] Bang thong so datasheet dai dien 4 ho F0, G0, F1, F4
Ma chip        | Ho | Loi ARM    | MHz | FPU | NVIC | Flash | SRAM | Vai tro
---------------+----+------------+-----+-----+------+-------+------+------------------------
STM32F030R8T6  | F0 | Cortex-M0  |  48 |  Kh |   4  |  64KB |   8KB| Cu (thay bang G0)
STM32G071RBT6  | G0 | Cortex-M0+ |  64 |  Kh |   4  | 128KB |  36KB| Hien dai, tiet kiem
STM32F103C8T6  | F1 | Cortex-M3  |  72 |  Kh |  16  |  64KB |  20KB| Kinh dien (Blue Pill)
STM32F411CEU6  | F4 | Cortex-M4F | 100 |  Co |  16  | 512KB | 128KB| Manh, nho (Black Pill)
STM32F446RET6  | F4 | Cortex-M4F | 180 |  Co |  16  | 512KB | 128KB| Hieu nang (Nucleo-64)

[2] Giai ma tu dong 5 ma chip STM32 pho bien
STM32F030F4P6  -&gt; Ho F0 | Dong F030 | 20 chan  | Flash 16 KB   | Vo TSSOP  | Nhiet -40..+85 C (cong nghiep)
STM32G071RBT6  -&gt; Ho G0 | Dong G071 | 64 chan  | Flash 128 KB  | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)
STM32F103C8T6  -&gt; Ho F1 | Dong F103 | 48 chan  | Flash 64 KB   | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)
STM32F411CEU6  -&gt; Ho F4 | Dong F411 | 48 chan  | Flash 512 KB  | Vo UFQFPN | Nhiet -40..+85 C (cong nghiep)
STM32F446RET6  -&gt; Ho F4 | Dong F446 | 64 chan  | Flash 512 KB  | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)

[3] Mo hinh gia dinh minh hoa: vong lap PID + loc bu float 32-bit o tan so 1 kHz
Gia dinh: 1 chu ky tinh gom 24 phep tinh float (nhan/cong/chia). Khong FPU ~55 chu ky/phep; co FPU ~3 chu ky/phep.
STM32F030R8T6  (Cortex-M0  @  48 MHz) -&gt; 1320 chu ky/tick | 27.50 us | chiem 2.750% CPU
STM32G071RBT6  (Cortex-M0+ @  64 MHz) -&gt; 1320 chu ky/tick | 20.62 us | chiem 2.062% CPU
STM32F103C8T6  (Cortex-M3  @  72 MHz) -&gt; 1320 chu ky/tick | 18.33 us | chiem 1.833% CPU
STM32F411CEU6  (Cortex-M4F @ 100 MHz) -&gt;   72 chu ky/tick |  0.72 us | chiem 0.072% CPU
STM32F446RET6  (Cortex-M4F @ 180 MHz) -&gt;   72 chu ky/tick |  0.40 us | chiem 0.040% CPU</div>
<p><em>(Output note: ASCII Vietnamese labels: <code>Co/Kh</code> = Yes/No, <code>chan</code> = pins, <code>Vo</code> = package, <code>chu ky/tick</code> = cycles/tick.)</em> Look at the dramatic jump in part <code>[3]</code>: under this illustrative 24-op <code>float</code> model, adding a hardware FPU slashes per-tick compute time from <code>18.33 &mu;s</code> on <code>STM32F103</code> down to <code>0.40 &mu;s</code> on <code>STM32F446</code> — over <strong>45&times; faster</strong>! At a 20 kHz brushless motor control loop (<code>50 &mu;s</code> per period), software floating-point eats more than half of an <code>STM32F0</code>'s entire CPU, whereas <code>STM32F446</code> spends under <code>1%</code>!</p>

<h3>2. STM32 development boards: Blue Pill vs Nucleo — why the cheaper board often costs you a week</h3>
<p>When you eventually buy your first STM32 board (remember: right now you do <em>not</em> need hardware yet — everything in this chapter can be practiced on your laptop and in Wokwi!), you will immediately meet two famous names: the tiny blue <strong>Blue Pill</strong> and ST's official white <strong>Nucleo</strong> board (plus the compact Black Pill <code>STM32F411</code>).</p>
<p><strong>Everyday analogy.</strong> Buying a <strong>Blue Pill</strong> is like buying a bare motorbike frame off an auction site: cheap, compact, fits in your backpack — but there is no speedometer, no diagnostic port, you have to wire up an external tool just to start it, and half the time the engine block stamped "genuine" turns out to be an unannounced clone. Buying an official <strong>STM32 Nucleo</strong> is like getting a factory engineering test vehicle: guaranteed authentic silicon, a built-in diagnostic scanner (<strong>ST-Link</strong>) permanently wired on the top half that plugs straight into your laptop via one USB cable, a built-in USB-to-UART console (Virtual COM Port), and dual mounting racks so your existing Arduino shields plug right in.</p>
<p><em>Above (when illustrated): Blue Pill on the left (narrow blue board tethered by four jumper wires to an external silver ST-Link USB dongle) vs official white STM32 Nucleo-64 on the right (built-in snap-off ST-Link debugger, reset and user buttons, and dual Arduino + Morpho pin headers).</em></p>

<table>
<thead><tr><th>Feature</th><th>Blue Pill (<code>STM32F103C8T6</code>)</th><th>Black Pill (<code>STM32F411CEU6</code>)</th><th>STM32 Nucleo-64 (e.g. <code>NUCLEO-F446RE</code>, <code>NUCLEO-G071RB</code>)</th></tr></thead>
<tbody>
<tr><td><strong>Manufacturer</strong></td><td>Third-party generic clones</td><td>Third-party (commonly WeAct Studio)</td><td><strong>Official STMicroelectronics</strong></td></tr>
<tr><td><strong>Built-in Debugger</strong></td><td><strong>None</strong> — must buy external ST-Link V2 + wire 4 pins</td><td><strong>None</strong> — USB DFU flash built-in, SWD needs ST-Link</td><td><strong>Built-in ST-Link</strong> (flash + live SWD debug + UART VCP over 1 USB!)</td></tr>
<tr><td><strong>Silicon Authenticity</strong></td><td>High risk of <strong>clone chips</strong> (<code>CS32/CKS32/GD32</code>)</td><td>Generally authentic ST if bought from reputable seller</td><td><strong>100% genuine ST silicon</strong> + verified schematics</td></tr>
<tr><td><strong>Header Compatibility</strong></td><td>Breadboard 2&times;20 pins</td><td>Breadboard 2&times;20 pins + USB-C</td><td><strong>Arduino UNO R3</strong> shield headers + full <strong>ST Morpho</strong> headers</td></tr>
<tr><td><strong>On-board LED &amp; Quirks</strong></td><td><code>PC13</code> active-LOW (weak drive); infamous wrong <code>R10</code> USB resistor</td><td><code>PC13</code> active-LOW; clean USB-C</td><td>Clean <code>PA5</code> (active-HIGH on most Nucleo-64) + User button <code>PC13</code></td></tr>
<tr><td><strong>Best For</strong></td><td>Tiny breadboard hack if you already own an ST-Link and test the chip</td><td>Compact high-speed robotics/PID with USB-C</td><td><strong>Best first STM32 board</strong> for learning, labs, and company bring-up</td></tr>
</tbody>
</table>

<h4>2.1 Four real-world Blue Pill traps — explained with physics and registers</h4>
<ol>
<li><strong>Counterfeit / clone chips:</strong> during the 2020–2023 chip shortage, factories soldered pin-compatible clones (<code>CS32F103</code>, <code>CKS32F103</code>, <code>GD32F103</code>) onto Blue Pills while laser-marking them <code>STM32F103C8T6</code>. Genuine STM32F103 Cortex-M3 chips report SWD Debug Port <code>IDCODE = 0x1BA01477</code>; many clones report <code>0x2BA01477</code>, causing OpenOCD or STM32CubeIDE to refuse flashing with an ID mismatch error — or worse, subtle ADC/I2C bugs hours into debugging!</li>
<li><strong>The infamous <code>R10 = 10 k&Omega;</code> USB pull-up bug:</strong> USB 2.0 Full-Speed tells the PC "I am plugged in!" by pulling the <code>D+</code> wire (<code>PA12</code>) up to <code>3.3 V</code> through a <strong><code>1.5 k&Omega;</code></strong> resistor against the PC host's <code>15 k&Omega;</code> pull-down resistor. Many cheap Blue Pill factories accidentally soldered <strong><code>10 k&Omega;</code></strong> (<code>103</code>) at <code>R10</code>! Apply the voltage divider from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>: <code>V_D+ = 3.3 &times; 15 / (15 + 10) = 1.98 V</code> — <strong>below the USB 2.0 minimum <code>V_IH = 2.0 V</code> threshold</strong>! That single wrong resistor explains why thousands of beginners' Blue Pills refuse to enumerate over USB.</li>
<li><strong>No built-in debugger:</strong> plugging a Blue Pill's micro-USB cable into your laptop does <em>not</em> let you upload code out of the box (no factory USB DFU bootloader on F103!). You must wire a separate 4-pin <strong>ST-Link V2</strong> (<code>SWDIO, SWCLK, GND, 3.3V</code>) or play the <code>BOOT0 = 1</code> jumper + USB-UART dongle game. On a Nucleo board, ST-Link is already soldered onto the snap-off upper section — one USB cable gives you power, flashing, breakpoints (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">lesson 12.5</a>), and a serial console simultaneously!</li>
<li><strong><code>PC13</code> active-LOW LED with weak backup-domain drive:</strong> on Blue Pill, the LED connects from <code>3.3 V</code> through a resistor into <code>PC13</code>, so writing <code>0</code> turns it <strong>ON</strong> and writing <code>1</code> turns it <strong>OFF</strong> — and per the STM32F103 datasheet, <code>PC13/PC14/PC15</code> sit in the low-power backup domain limited to only <strong>~3 mA</strong> sink/source!</li>
</ol>

<div class="callout danger"><p><strong>Electrical safety — STM32 3.3 V logic, <code>FT</code> (5 V-tolerant) pins, current limits &amp; heavy loads!</strong> Every STM32 runs on <strong><code>3.3 V</code></strong> (<code>VDD</code> operating range: <strong>F1: 2.0–3.6 V; G0: 1.7–3.6 V; F4: ~1.7/1.8–3.6 V</strong> depending on the exact part and power-supervisor configuration). Unlike ESP32 (strictly 3.3 V on every pin), many STM32 digital pins are marked <strong><code>FT</code> (Five-volt Tolerant)</strong> in the datasheet pinout table — meaning they safely accept <code>5 V</code> digital <em>inputs</em> <strong>only when the chip is powered (<code>VDD = 3.3 V</code>) AND internal pull-up/pull-down resistors are DISABLED</strong> (do <strong>not</strong> enable <code>INPUT_PULLUP</code> / <code>INPUT_PULLDOWN</code>, because datasheet limits allow exceeding <code>VDD + 0.3 V</code> only with internal pulls turned off; and the pin still outputs <code>3.3 V</code>!). Meanwhile, pins marked <code>TC</code> or <code>TT</code> (standard 3.3 V only — including <em>every</em> ADC pin and <code>PB5</code> on <code>STM32F103C8</code>!) are <strong>NOT</strong> 5 V tolerant and will burn if fed 5 V! <strong>Current limits:</strong> absolute maximum per STM32 GPIO pin is typically <strong>&plusmn;25 mA</strong> (check exact datasheet, e.g., STM32F103 DS5319 Table 6; total package <code>I_VDD</code> limit ~120–150 mA), and good engineering keeps each pin <strong>&le; 8–10 mA</strong>. Never wire relay coils, solenoids, or DC motors directly to STM32 pins (use a MOSFET/BJT driver + flyback diode, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>), protect boards against static discharge (ESD), handle LiPo batteries carefully, and <strong>never touch 220 V AC mains</strong> without opto-isolation and qualified supervision (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing "<code>FT</code> (5 V-tolerant) means I can feed 5 V freely into any pin, with pull-ups on, unpowered, or in ADC mode!"</strong> This mistake fries Nucleo and Blue Pill boards every semester. Check three datasheet rules before putting <code>5 V</code> on an STM32 pin: (1) Always verify the exact part's pinout table first — on <code>STM32F103C8</code> (DS5319), <em>none</em> of the ADC pins (<code>PA0..PA7</code>, <code>PB0</code>, <code>PB1</code>) and not even <code>PB5</code> are <code>FT</code>; (2) Even on an actual <code>FT</code> pin (such as <code>PA10</code> or <code>PB6</code> on <code>F103C8</code>), 5 V tolerance applies <strong>ONLY in digital input mode when the chip is powered (<code>VDD = 3.3 V</code>) and internal pull-up/pull-down resistors are turned OFF</strong> (no <code>INPUT_PULLUP</code> / <code>INPUT_PULLDOWN</code>); (3) On newer families where an ADC-capable pin is marked <code>FT</code> in digital mode (for example <code>PB0</code> on <code>STM32F446</code>/<code>F411</code>), the instant you configure it as an <strong>Analog / ADC channel</strong>, the internal analog switch connects to the <code>VDDA</code> (<code>3.3 V</code>) rail — feeding <code>5 V</code> clips readings at <code>4095</code> and injects destructive current into <code>VDDA</code>! Always use a voltage divider (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>) to keep every analog sensor strictly within <code>0..3.3 V</code>.</p></div>

<p><strong>Inside the chip — the universal ARM <code>SCB-&gt;CPUID</code> register at <code>0xE000ED00</code>.</strong> Every ARM Cortex-M chip on Earth — whether STM32F0, G0, F1, F4, NXP, Nordic, or Raspberry Pi RP2040 — exposes a read-only 32-bit identity register at address <strong><code>0xE000ED00</code></strong>. Bits <code>[31:24]</code> hold the Implementer (<code>0x41</code> = ASCII <code>'A'</code> for ARM) and bits <code>[15:4]</code> hold the 12-bit Part Number (<code>0xC20</code> = M0, <code>0xC60</code> = M0+, <code>0xC23</code> = M3, <code>0xC24</code> = M4). You will read this exact address live on a simulated Cortex-M0+ chip in the 🔌 Wokwi section below!</p>
<p><strong>Step-by-step runnable demo (Demo 02).</strong> Compile and run <code>chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</code> to decode ARM <code>CPUID</code> bitfields, check Blue Pill SWD <code>IDCODE</code> &amp; the <code>R10</code> USB voltage divider, and lint six STM32 pin-wiring cases:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c -lm</span>
<span class="tok-comment">// Run:     ./chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// Decode ARM SCB-&gt;CPUID register (fixed address 0xE000ED00 on every ARM Cortex-M)</span>
static void decode_cpuid(const char *label, uint32_t cpuid) {
    uint32_t impl = (cpuid &gt;&gt; 24) &amp; 0xFFu;
    uint32_t var  = (cpuid &gt;&gt; 20) &amp; 0x0Fu;
    uint32_t arch = (cpuid &gt;&gt; 16) &amp; 0x0Fu;
    uint32_t part = (cpuid &gt;&gt;  4) &amp; 0xFFFu;
    uint32_t rev  =  cpuid        &amp; 0x0Fu;

    const char *core_name = "Khac";
    if (part == 0xC20u) core_name = "Cortex-M0";
    else if (part == 0xC60u) core_name = "Cortex-M0+";
    else if (part == 0xC23u) core_name = "Cortex-M3";
    else if (part == 0xC24u) core_name = "Cortex-M4";

    printf("%-18s | CPUID=0x%08X | Impl=0x%02X (%s) | Arch=0x%X | Part=0x%03X (%-10s) | r%up%u&#92;n",
           label, cpuid, impl, (impl == 0x41u ? "ARM" : "Khac"), arch, part, core_name, var, rev);
}

static void check_swd_idcode(const char *board, uint32_t idcode) {
    const char *verdict;
    if (idcode == 0x1BA01477u) {
        verdict = "KHOP STM32F103 chinh hang (SW-DP v1)";
    } else if (idcode == 0x2BA01477u) {
        verdict = "CANH BAO: dau hieu chip nhai pho bien (VD: CS32/CKS32)!";
    } else {
        verdict = "IDCODE khac -- tra dung datasheet ho chip";
    }
    printf("%-22s | IDCODE=0x%08X -&gt; %s&#92;n", board, idcode, verdict);
}

typedef enum { PIN_FT, PIN_TC_3V3_ONLY } PinType;
typedef enum { MODE_DIGITAL_IN, MODE_ANALOG_ADC, MODE_DIGITAL_OUT } PinMode;

static void lint_stm32_pin(const char *pin, PinType ptype, PinMode mode,
                           double ext_v, double load_ma) {
    const char *status = "AN TOAN";
    const char *reason = "Nam trong gioi han datasheet.";

    if (mode == MODE_DIGITAL_OUT) {
        if (load_ma &gt; 25.0) {
            status = "NGUY HIEM";
            reason = "Vuot muc tuyet doi 25 mA/chan -- phai dung MOSFET/BJT!";
        } else if (load_ma &gt; 10.0) {
            status = "CANH BAO";
            reason = "Chay duoc nhung nen giu &lt;= 8..10 mA de tranh sut ap/nong chip.";
        }
    } else if (mode == MODE_ANALOG_ADC) {
        if (ext_v &gt; 3.3) {
            status = "NGUY HIEM";
            reason = "Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).";
        }
    } else { <span class="tok-comment">// MODE_DIGITAL_IN</span>
        if (ext_v &gt; 5.5) {
            status = "NGUY HIEM";
            reason = "Vuot ca muc chan FT -- bat buoc chia ap hoac cach ly!";
        } else if (ext_v &gt; 3.6 &amp;&amp; ptype == PIN_TC_3V3_ONLY) {
            status = "NGUY HIEM";
            reason = "Chan 3.3 V thuong (TC/TT) KHONG chiu 5 V -- chay diode bao ve!";
        } else if (ext_v &gt; 3.6 &amp;&amp; ptype == PIN_FT) {
            status = "AN TOAN (FT)";
            reason = "Chan FT chiu 5 V so khi VDD = 3.3 V va TAT pull-up/pull-down noi.";
        }
    }

    const char *mstr = (mode == MODE_DIGITAL_IN) ? "DigIn " :
                       (mode == MODE_ANALOG_ADC) ? "ADC   " : "DigOut";
    printf("%-18s | %-4s | %s | V=%4.1fV I=%5.1fmA -&gt; %-13s | %s&#92;n",
           pin, (ptype == PIN_FT ? "FT" : "3V3"), mstr, ext_v, load_ma, status, reason);
}

int main(void) {
    printf("=== DEMO 02: GIAI MA CPUID, BAY BLUE PILL (CLONE &amp; R10) VA CHAN FT 5V ===&#92;n&#92;n");

    printf("[1] Giai ma thanh ghi ARM SCB-&gt;CPUID tai dia chi co dinh 0xE000ED00&#92;n");
    decode_cpuid("STM32F0 (F030)",    0x410CC200u);
    decode_cpuid("STM32G0 / RP2040",  0x410CC601u);
    decode_cpuid("STM32F1 (F103)",    0x411FC231u);
    decode_cpuid("STM32F4 (F446)",    0x410FC241u);

    printf("&#92;n[2] Kiem tra SWD DP IDCODE (phan biet STM32F103 that vs chip clone tren Blue Pill)&#92;n");
    check_swd_idcode("Nucleo / F103 that", 0x1BA01477u);
    check_swd_idcode("Blue Pill gia re",   0x2BA01477u);

    printf("&#92;n[3] Bay dien tro keo R10 tren chan USB D+ (PA12) cua Blue Pill (chia ap voi R_host = 15 kOhm)&#92;n");
    printf("Cong thuc: V_D+ = 3.3 V * 15 kOhm / (15 kOhm + R10) | Nguong VIH toi thieu USB = 2.00 V&#92;n");
    const double r10_vals[] = {1.5, 4.7, 10.0};
    for (size_t i = 0; i &lt; 3; i++) {
        double r10 = r10_vals[i];
        double v_dp = 3.3 * 15.0 / (15.0 + r10);
        const char *verdict = (v_dp &gt;= 2.8) ? "DAT CHUAN USB" :
                              (v_dp &gt;= 2.0) ? "CHAP CHON (bien thap)" :
                                              "LOI! Duoi 2.0V -- PC khong nhan USB!";
        printf("R10 = %4.1f kOhm -&gt; V_D+ = %.2f V -&gt; %s&#92;n", r10, v_dp, verdict);
    }

    printf("&#92;n[4] Bo kiem an toan chan STM32 (F103C8 DS5319; rieng PB0 ghi ro vi du F4 FT nhung o ADC)&#92;n");
    <span class="tok-comment">// Datasheet STM32F103C8 (DS5319): PA10 (USART1_RX) is FT; PA0, PA4, PA5, PB0, PB1, PB5 are NOT FT!</span>
    <span class="tok-comment">// On F103C8 no ADC pin is FT; the "FT in ADC mode" case explicitly illustrates PB0 on STM32F4 (e.g. F446/F411).</span>
    lint_stm32_pin("PA10 (USART1_RX)", PIN_FT,          MODE_DIGITAL_IN,  5.0,   0.0);
    lint_stm32_pin("PA0 (F103 ADC0)",  PIN_TC_3V3_ONLY, MODE_ANALOG_ADC,  5.0,   0.0);
    lint_stm32_pin("PB0 (F4 FT-&gt;ADC)", PIN_FT,          MODE_ANALOG_ADC,  5.0,   0.0);
    lint_stm32_pin("PA4 (F103 3V3)",   PIN_TC_3V3_ONLY, MODE_DIGITAL_IN,  5.0,   0.0);
    lint_stm32_pin("PA5 (LED 330R)",   PIN_TC_3V3_ONLY, MODE_DIGITAL_OUT, 3.3,   4.0);
    lint_stm32_pin("PB5 (relay F103)", PIN_TC_3V3_ONLY, MODE_DIGITAL_OUT, 3.3,  70.0);

    return 0;
}</code></pre>
<div class="out">=== DEMO 02: GIAI MA CPUID, BAY BLUE PILL (CLONE &amp; R10) VA CHAN FT 5V ===

[1] Giai ma thanh ghi ARM SCB-&gt;CPUID tai dia chi co dinh 0xE000ED00
STM32F0 (F030)     | CPUID=0x410CC200 | Impl=0x41 (ARM) | Arch=0xC | Part=0xC20 (Cortex-M0 ) | r0p0
STM32G0 / RP2040   | CPUID=0x410CC601 | Impl=0x41 (ARM) | Arch=0xC | Part=0xC60 (Cortex-M0+) | r0p1
STM32F1 (F103)     | CPUID=0x411FC231 | Impl=0x41 (ARM) | Arch=0xF | Part=0xC23 (Cortex-M3 ) | r1p1
STM32F4 (F446)     | CPUID=0x410FC241 | Impl=0x41 (ARM) | Arch=0xF | Part=0xC24 (Cortex-M4 ) | r0p1

[2] Kiem tra SWD DP IDCODE (phan biet STM32F103 that vs chip clone tren Blue Pill)
Nucleo / F103 that     | IDCODE=0x1BA01477 -&gt; KHOP STM32F103 chinh hang (SW-DP v1)
Blue Pill gia re       | IDCODE=0x2BA01477 -&gt; CANH BAO: dau hieu chip nhai pho bien (VD: CS32/CKS32)!

[3] Bay dien tro keo R10 tren chan USB D+ (PA12) cua Blue Pill (chia ap voi R_host = 15 kOhm)
Cong thuc: V_D+ = 3.3 V * 15 kOhm / (15 kOhm + R10) | Nguong VIH toi thieu USB = 2.00 V
R10 =  1.5 kOhm -&gt; V_D+ = 3.00 V -&gt; DAT CHUAN USB
R10 =  4.7 kOhm -&gt; V_D+ = 2.51 V -&gt; CHAP CHON (bien thap)
R10 = 10.0 kOhm -&gt; V_D+ = 1.98 V -&gt; LOI! Duoi 2.0V -- PC khong nhan USB!

[4] Bo kiem an toan chan STM32 (F103C8 DS5319; rieng PB0 ghi ro vi du F4 FT nhung o ADC)
PA10 (USART1_RX)   | FT   | DigIn  | V= 5.0V I=  0.0mA -&gt; AN TOAN (FT)  | Chan FT chiu 5 V so khi VDD = 3.3 V va TAT pull-up/pull-down noi.
PA0 (F103 ADC0)    | 3V3  | ADC    | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).
PB0 (F4 FT-&gt;ADC)   | FT   | ADC    | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).
PA4 (F103 3V3)     | 3V3  | DigIn  | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Chan 3.3 V thuong (TC/TT) KHONG chiu 5 V -- chay diode bao ve!
PA5 (LED 330R)     | 3V3  | DigOut | V= 3.3V I=  4.0mA -&gt; AN TOAN       | Nam trong gioi han datasheet.
PB5 (relay F103)   | 3V3  | DigOut | V= 3.3V I= 70.0mA -&gt; NGUY HIEM     | Vuot muc tuyet doi 25 mA/chan -- phai dung MOSFET/BJT!</div>

<h3>3. Inside the chip: the NVIC interrupt controller — the real-time heart of ARM Cortex-M</h3>
<p>↪ <strong>Already covered earlier:</strong> you first learned <code>attachInterrupt()</code> on Arduino UNO in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 Lesson 8.2</a>, then dived deep into AVR's <code>SREG</code>, <code>cli()/sei()</code>, and interrupt vector table in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>. Remember AVR's big limitation: the moment ATmega328P enters <em>any</em> ISR, hardware clears the global <code>I</code> bit to <code>0</code>. If a slow UART byte interrupt is running and an urgent motor over-current emergency pin triggers, the emergency has to sit in line until the UART ISR finishes!</p>
<p><strong>Everyday analogy — single-chair barbershop vs hospital ER triage.</strong> AVR's interrupt hardware is a <em>single-chair barbershop</em>: once a customer sits in the chair, everybody else waits outside regardless of urgency. ARM Cortex-M's <strong>NVIC (Nested Vectored Interrupt Controller)</strong> is a <em>hospital ER triage desk built directly in silicon</em>: every interrupt source carries a numeric urgency badge. If a routine Priority 5 task (UART byte) is on the table when a Priority 0 emergency (motor over-current shutoff) bursts through the doors, the NVIC <strong>freezes the Priority 5 work automatically in hardware</strong>, handles Priority 0 immediately, and then drops straight back to the exact instruction where Priority 5 paused!</p>
<p><em>Above (when illustrated): top panel — flat AVR interrupt handling blocking a red urgent event behind a long blue routine ISR; bottom panel — Cortex-M NVIC immediately preempting the blue ISR to execute the red emergency, resuming the blue ISR, then tail-chaining directly into a pending amber ISR with zero wasted unstack/restack gap.</em></p>

<h4>3.1 Where NVIC lives in the fixed ARM Cortex-M 4 GB memory map</h4>
<p>Every ARM Cortex-M chip — F0, G0, F1, F4, or RP2040 — follows the exact same 32-bit (4 GB) architectural memory map; here are the <strong>four most important regions</strong> you work with every day:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Code Region · <code>0x0000_0000</code> &ndash; <code>0x1FFF_FFFF</code></div><div class="lz-nsub">Holds your vector table and program instructions. On STM32, physical Flash starts at <code>0x0800_0000</code> and is aliased to <code>0x0000_0000</code> at boot according to the <code>BOOT0</code> pin.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SRAM Region · <code>0x2000_0000</code> &ndash; <code>0x3FFF_FFFF</code></div><div class="lz-nsub">Your <code>.data</code>, <code>.bss</code>, heap, and hardware stack (growing downward from top of SRAM; the initial Stack Pointer sits in word 0 of the vector table!).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Peripheral Region · <code>0x4000_0000</code> &ndash; <code>0x5FFF_FFFF</code></div><div class="lz-nsub">Vendor-specific memory-mapped I/O: ST's <code>GPIOA..GPIOG</code>, <code>TIM1..TIM14</code>, <code>ADC</code>, <code>USART</code>, <code>CAN</code>, <code>DMA</code>, and <code>RCC</code> clock controller (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">lesson 12.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">System Region (<code>0xE000_0000</code> &ndash; <code>0xFFFF_FFFF</code>) · Private Peripheral Bus (PPB) <code>0xE000_0000</code> &ndash; <code>0xE00F_FFFF</code></div><div class="lz-nsub">Inside the System region, the PPB hosts ARM-defined core blocks at identical addresses across all Cortex-M vendors: <strong>SysTick</strong> (<code>0xE000E010</code>), <strong>NVIC</strong> (<code>ISER</code> at <code>0xE000E100</code>, <code>ICER</code> at <code>0xE000E180</code>, <code>IPR</code> at <code>0xE000E400</code>), and <strong>SCB</strong> (<code>CPUID</code> at <code>0xE000ED00</code>, <code>AIRCR</code> at <code>0xE000ED0C</code>).</div></div></div>
</div>
<p><em>Complete 4 GB map note:</em> sitting between Peripherals and the System region, the ARMv6-M/v7-M specification also defines <strong>External RAM</strong> (<code>0x6000_0000</code> &ndash; <code>0x9FFF_FFFF</code>, used for external SDRAM/PSRAM on larger MCUs with FSMC/FMC) and <strong>External Device</strong> (<code>0xA000_0000</code> &ndash; <code>0xDFFF_FFFF</code>, for external memory-mapped devices), plus vendor-specific System addresses (<code>0xE010_0000</code> &ndash; <code>0xFFFF_FFFF</code>).</p>

<h4>3.2 Five hardware superpowers of NVIC</h4>
<ol>
<li><strong>Lower number = HIGHER urgency:</strong> Priority <strong><code>0</code></strong> is the most urgent configurable level; Priority <strong><code>15</code></strong> (on STM32 Cortex-M3/M4 with 4 priority bits) or <strong><code>3</code></strong> (on STM32 Cortex-M0/M0+ with 2 priority bits) is the least urgent! Internally, STM32 stores those 4 bits in the <strong>upper nibble <code>[7:4]</code></strong> of each 8-bit <code>NVIC-&gt;IP[n]</code> register (so priority <code>5</code> is written as <code>0x50</code> — CMSIS <code>NVIC_SetPriority()</code> shifts it for you!).</li>
<li><strong>Preemption Priority vs Subpriority (Cortex-M3/M4):</strong> via <code>SCB-&gt;AIRCR</code> (<code>PRIGROUP</code>), you can split the 4 priority bits into <em>Preemption</em> bits (which decide whether IRQ A can interrupt a currently running IRQ B) and <em>Subpriority</em> bits (which ONLY break ties when two IRQs in the same preemption group are pending at the exact same instant — a better Subpriority NEVER interrupts an already-running ISR!). FreeRTOS strongly recommends <strong><code>NVIC_PRIORITYGROUP_4</code></strong> (all 4 bits = Preemption, 0 bits = Subpriority) so nesting behavior stays crystal clear.</li>
<li><strong>Hardware Auto-Stacking (plain C ISRs!):</strong> when an interrupt fires on Cortex-M, silicon automatically pushes 8 core registers (<code>R0, R1, R2, R3, R12, LR, PC, xPSR</code> — 32 bytes) onto the stack in parallel while fetching the vector address! Because those match the ARM C calling convention's caller-saved registers, an STM32 ISR is just an ordinary C function like <code>void EXTI0_IRQHandler(void)</code> — no AVR-style <code>ISR(...)</code> compiler prologue needed!</li>
<li><strong>Tail-Chaining &amp; Late-Arrival:</strong> on Cortex-M3/M4, entering an ISR takes <strong>12 clock cycles</strong> (zero-wait-state) and exiting takes <strong>12 cycles</strong>. If a second interrupt is already pending when ISR #1 finishes, NVIC does <em>not</em> waste 12 cycles popping registers only to push them again for 12 cycles — it jumps straight from ISR #1 to ISR #2 in just <strong>6 cycles (tail-chaining)</strong>! And if a higher-priority IRQ arrives while hardware is still stacking registers for a lower-priority IRQ, NVIC pivots mid-flight to run the urgent one first (<strong>late-arrival</strong>).</li>
<li><strong><code>PRIMASK</code> vs <code>BASEPRI</code> (selective critical sections):</strong> a <em>critical section</em> (a short code block updating shared data that must not be interrupted mid-way) can be protected by setting <code>PRIMASK = 1</code> (<code>__disable_irq()</code>), which shuts off ALL configurable interrupts — just like AVR's <code>cli()</code>. On Cortex-M3/M4 (STM32F1/F4), <strong><code>BASEPRI</code></strong> lets you block only interrupts with priority number <code>&ge; threshold</code>! For example, in STM32CubeMX / FreeRTOS configurations, you pick the unshifted priority level in <code>configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY</code> (e.g., <code>5</code>), while FreeRTOS derives the <strong>left-shifted</strong> register value <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code> (<code>5 &lt;&lt; 4 = 0x50</code> on 4-bit STM32 NVIC) and writes that shifted byte into <code>BASEPRI</code> during kernel critical sections (writing unshifted <code>5</code> directly into <code>BASEPRI</code> puts <code>0</code> in the implemented upper 4 bits <code>[7:4]</code> and accidentally disables masking!). With <code>BASEPRI = 0x50</code>, levels <code>5..15</code> pause cleanly, while a life-critical <code>prio = 0</code> motor over-current shutoff STILL fires with zero jitter! Remember <strong>Mars Pathfinder (1997)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>) where priority inversion triggered repeated resets — clean priority layering plus short critical sections prevents both starvation and missed hard deadlines.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Routine ISR active</span><span class="lz-d"><code>UART_RX_IRQ</code> (Priority <code>5</code>) is executing in <strong>Handler Mode</strong> (the CPU's dedicated privileged mode for running exceptions/ISRs, separate from Thread Mode used by <code>main()</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Urgent IRQ arrives</span><span class="lz-d"><code>MOTOR_ESTOP</code> (Priority <code>0</code>) triggers; NVIC compares <code>0 &lt; 5</code> and preempts immediately.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hardware stacking</span><span class="lz-d">Silicon pushes 8 registers (<code>R0-R3, R12, LR, PC, xPSR</code>) and fetches the vector in 12 cycles (M3/M4).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Emergency runs &amp; returns</span><span class="lz-d"><code>MOTOR_ESTOP</code> cuts motor PWM, exits via <strong><code>EXC_RETURN</code></strong> (a special magic code placed in <code>LR</code> by hardware telling the CPU to unstack the 8 registers and leave the interrupt — here <code>0xFFFFFFF1</code> to return to Handler mode, i.e. the preempted ISR; when an ISR returns to <code>main()</code> in Thread mode using the Main Stack Pointer <code>MSP</code>, it is <code>0xFFFFFFF9</code>; both values apply when no FPU frame is stacked), and hardware restores <code>UART_RX_IRQ</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Tail-chain next IRQ</span><span class="lz-d">If another IRQ is waiting when <code>UART_RX_IRQ</code> ends, NVIC chains straight into it in 6 cycles instead of 24!</span></div>
</div>

<p>Compare how AVR vs ARM Cortex-M CMSIS configures interrupts in C <em>(firmware syntax illustration for real STM32/AVR toolchains — not run locally; see Demo 03 below for the exact runnable NVIC simulation)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">// --- AVR (ATmega328P): flat interrupts, compiler macro required ---</span>
<span class="tok-comment">// ISR(INT0_vect) { ... }   // global I=0: blocks ALL other interrupts</span>
<span class="tok-comment">// cli(); /* critical section blocks EVERYTHING */ sei();</span>

<span class="tok-comment">// --- ARM Cortex-M3/M4 (STM32 via ARM CMSIS standard headers) ---</span>
<span class="tok-comment">// Ordinary C function! Hardware automatically stacks R0-R3, R12, LR, PC, xPSR:</span>
void EXTI0_IRQHandler(void) {
    <span class="tok-comment">// Clear EXTI line 0 pending flag + handle emergency stop (prio 0)</span>
}

static void configure_nvic_example(void) {
    <span class="tok-comment">// Lower number = HIGHER urgency! Motor E-Stop (0) preempts UART (5)</span>
    NVIC_SetPriorityGrouping(3u);           <span class="tok-comment">// PRIGROUP = 4-bit preemption, 0-bit sub</span>
    NVIC_SetPriority(EXTI0_IRQn, 0u);       <span class="tok-comment">// Highest configurable urgency</span>
    NVIC_SetPriority(USART1_IRQn, 5u);      <span class="tok-comment">// Lower urgency</span>
    NVIC_EnableIRQ(EXTI0_IRQn);
    NVIC_EnableIRQ(USART1_IRQn);

    <span class="tok-comment">// Selective critical section (Cortex-M3/M4 only): shift level 5 -&gt; 0x50 (= configMAX_SYSCALL_INTERRUPT_PRIORITY)</span>
    __set_BASEPRI(5u &lt;&lt; (8u - __NVIC_PRIO_BITS));
    <span class="tok-comment">// ... update shared queue safely ...</span>
    __set_BASEPRI(0u);                      <span class="tok-comment">// 0 disables BASEPRI masking (all IRQs open)</span>
}</code></pre>

<h4>3.3 Vector table name binding, Enable/Pending states, and clearing peripheral flags</h4>
<p>Three practical wiring details trip up almost every beginner moving from Arduino to STM32 interrupts:</p>
<ul>
<li><strong>The vector table binds ISRs by exact function NAME:</strong> in ST's startup assembly file (<code>startup_stm32xxxx.s</code>), every slot in the interrupt vector table points to a fixed symbol name (such as <code>EXTI0_IRQHandler</code> or <code>USART1_IRQHandler</code>) defined as a <code>.weak</code> alias to <code>Default_Handler</code> (an infinite loop <code>b .</code>). If you mistype even one character — for instance writing <code>EXTIO_IRQHandler</code> (letter <code>O</code> instead of zero <code>0</code>) or <code>EXTI0_Handler</code> — the project still <strong>compiles and links with zero errors</strong>, but the vector table stays pointed at <code>Default_Handler</code>! The instant the button is pressed, the CPU jumps into <code>Default_Handler</code> and freezes forever.</li>
<li><strong>Two switches to enable + the Pending/Active lifecycle:</strong> enabling an interrupt requires turning it on at <em>both</em> the peripheral (e.g., <code>EXTI-&gt;IMR</code> or <code>USART_CR1_RXNEIE</code>) and the NVIC channel (<code>NVIC_EnableIRQ()</code> sets the bit in <code>NVIC-&gt;ISER</code>). When a hardware event occurs, the peripheral latches its status flag and asserts the IRQ line; NVIC sets the channel's <strong>Pending</strong> bit (<code>NVIC-&gt;ISPR</code>). Once the CPU enters the ISR, NVIC moves the channel to <strong>Active</strong> and clears its own pending latch.</li>
<li><strong>You MUST clear the peripheral flag inside the ISR:</strong> NVIC does <em>not</em> clear the peripheral's own status bit (such as <code>EXTI-&gt;PR</code> or <code>TIM-&gt;SR</code>). If your ISR returns without clearing that peripheral flag (for example writing <code>1</code> to the bit in <code>EXTI-&gt;PR</code>, or reading <code>USART-&gt;DR</code> to clear <code>RXNE</code>), the peripheral keeps asserting the IRQ line, NVIC immediately re-pends it, and your ISR fires back-to-back forever — completely starving <code>main()</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — four NVIC bugs that crash real STM32 + FreeRTOS projects.</strong> (1) <strong>Backwards priority numbers:</strong> writing <code>NVIC_SetPriority(EMERGENCY_IRQ, 15)</code> thinking "15 is highest" puts your emergency shutoff at the <em>dead bottom</em>! Remember: <strong>0 is highest urgency</strong>. (2) <strong>Assuming <code>BASEPRI</code> works on STM32F0/G0:</strong> Cortex-M0 and M0+ do <strong>not</strong> have a <code>BASEPRI</code> register — only <code>PRIMASK</code> (all-or-nothing), and only 2 priority bits (levels <code>0..3</code>). (3) <strong>Confusing the two FreeRTOS priority macros or violating the <code>FromISR</code> threshold:</strong> on Cortex-M3/M4, <code>configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY</code> holds the unshifted level (e.g., <code>5</code>), whereas <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code> holds the <em>left-shifted</em> byte written to <code>BASEPRI</code> (<code>0x50</code> — putting raw <code>5</code> here disables masking!). Any ISR numerically smaller (more urgent) than level <code>5</code> (e.g., <code>prio = 0</code>) can NEVER be masked by FreeRTOS — calling <code>xQueueSendFromISR()</code> from it corrupts FreeRTOS kernel lists and triggers an assert or <strong>HardFault</strong> (Cortex-M's catch-all fatal hardware exception raised on illegal memory access, invalid instructions, or corrupted stack/kernel state). Keep <code>prio 0..4</code> strictly pure bare-metal hardware actions, and set every FreeRTOS-calling ISR to <code>prio &ge; 5</code>. (4) <strong>Forgetting <code>NVIC_SetPriority()</code> after reset:</strong> after power-on reset, every NVIC priority register defaults to <strong><code>0</code> (highest urgency)</strong>! Enabling an IRQ that calls <code>...FromISR()</code> without explicitly calling <code>NVIC_SetPriority()</code> leaves it at Priority <code>0</code> and immediately violates FreeRTOS's threshold.</p></div>

<p><strong>Step-by-step runnable demo (Demo 03).</strong> Compile and run <code>chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</code> on your laptop to watch NVIC 4-bit priority encoding, nested preemption vs same-preemption subpriority, tail-chaining savings, and <code>BASEPRI</code> selective masking live:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// STM32 Cortex-M3/M4 implements the upper 4 bits [7:4] of each NVIC-&gt;IP[n] byte</span>
static uint8_t encode_ip_reg(uint8_t prio_0_to_15) {
    return (uint8_t)((prio_0_to_15 &amp; 0x0Fu) &lt;&lt; 4);
}

static void decode_priority_group(uint8_t prio_4bit, uint8_t preempt_bits,
                                  uint8_t *out_preempt, uint8_t *out_sub) {
    uint8_t sub_bits = (uint8_t)(4u - preempt_bits);
    *out_preempt = (uint8_t)((prio_4bit &amp; 0x0Fu) &gt;&gt; sub_bits);
    *out_sub     = (uint8_t)(prio_4bit &amp; ((1u &lt;&lt; sub_bits) - 1u));
}

typedef struct {
    const char *name;
    uint8_t prio;      <span class="tok-comment">// 0..15 (smaller = more urgent)</span>
    int arrive_us;
    int dur_us;
} IrqEvent;

static int can_preempt(uint8_t new_prio, uint8_t cur_prio, uint8_t preempt_bits) {
    uint8_t new_p, new_s, cur_p, cur_s;
    decode_priority_group(new_prio, preempt_bits, &amp;new_p, &amp;new_s);
    decode_priority_group(cur_prio, preempt_bits, &amp;cur_p, &amp;cur_s);
    return (new_p &lt; cur_p); <span class="tok-comment">// Preempts ONLY if Preemption Priority is strictly smaller!</span>
}

static void simulate_preemption(const char *title, int allow_nesting, uint8_t preempt_bits,
                                IrqEvent low_irq, IrqEvent hi_irq) {
    printf("%s&#92;n", title);
    int hi_wait_us = 0;
    if (!allow_nesting || !can_preempt(hi_irq.prio, low_irq.prio, preempt_bits)) {
        int low_end = low_irq.arrive_us + low_irq.dur_us;
        hi_wait_us = low_end - hi_irq.arrive_us;
        printf("  t=%2dus: %s (prio=%u) bat dau chay&#92;n", low_irq.arrive_us, low_irq.name, low_irq.prio);
        printf("  t=%2dus: %s (prio=%u) den -&gt; BI CHAN cho (khong ngat long)&#92;n",
               hi_irq.arrive_us, hi_irq.name, hi_irq.prio);
        printf("  t=%2dus: %s xong -&gt; %s moi duoc chay (TRE %d us!)&#92;n",
               low_end, low_irq.name, hi_irq.name, hi_wait_us);
    } else {
        int part1 = hi_irq.arrive_us - low_irq.arrive_us;
        int part2 = low_irq.dur_us - part1;
        int hi_end = hi_irq.arrive_us + hi_irq.dur_us;
        int low_end = hi_end + part2;
        printf("  t=%2dus: %s (prio=%u) bat dau chay&#92;n", low_irq.arrive_us, low_irq.name, low_irq.prio);
        printf("  t=%2dus: %s (prio=%u) den -&gt; NGAT LONG NGAY (phan cung cat 8 thanh ghi)&#92;n",
               hi_irq.arrive_us, hi_irq.name, hi_irq.prio);
        printf("  t=%2dus: %s xong (tre ~0 us!) -&gt; khoi phuc %s chay not %d us (xong luc t=%dus)&#92;n",
               hi_end, hi_irq.name, low_irq.name, part2, low_end);
    }
}

static void check_basepri(uint8_t basepri_level, const IrqEvent *list, size_t n) {
    uint8_t reg_val = encode_ip_reg(basepri_level);
    printf("Dat BASEPRI = muc %u (ghi thanh ghi 0x%02X): chan moi ngat co prio &gt;= %u&#92;n",
           basepri_level, reg_val, basepri_level);
    for (size_t i = 0; i &lt; n; i++) {
        int allowed = (basepri_level == 0) || (list[i].prio &lt; basepri_level);
        printf("  %-22s (prio=%2u, IP=0x%02X) -&gt; %s&#92;n",
               list[i].name, list[i].prio, encode_ip_reg(list[i].prio),
               allowed ? "VAN CHAY NGAY (vuot qua BASEPRI)" : "BI CHE (cho thoat vung gang)");
    }
}

int main(void) {
    printf("=== DEMO 03: MO PHONG NVIC CORTEX-M (NGAT LONG, SUBPRIORITY, TAIL-CHAINING, BASEPRI) ===&#92;n&#92;n");

    printf("[1] Chia nhom uu tien 4-bit tren STM32 Cortex-M3/M4 (PRIGROUP = 2 bit Preempt / 2 bit Sub)&#92;n");
    const uint8_t sample_prios[] = {0, 4, 5, 8, 15};
    for (size_t i = 0; i &lt; 5; i++) {
        uint8_t p, s;
        decode_priority_group(sample_prios[i], 2u, &amp;p, &amp;s);
        printf("  Prio=%2u -&gt; NVIC-&gt;IP=0x%02X | Preempt=%u, Sub=%u&#92;n",
               sample_prios[i], encode_ip_reg(sample_prios[i]), p, s);
    }

    printf("&#92;n[2] So sanh 3 kich ban: AVR phang vs NVIC ngat long vs cung Preemption (khac Subpriority)&#92;n");
    IrqEvent uart_rx   = {"UART_RX_IRQ",    5, 0, 30};
    IrqEvent e_stop    = {"MOTOR_ESTOP",    0, 5,  6};
    IrqEvent sensor_b  = {"I2C_SENSOR_B",   4, 5,  8};
    simulate_preemption("Kich ban A (kieu AVR, mac dinh khong ngat long):", 0, 4, uart_rx, e_stop);
    simulate_preemption("Kich ban B (STM32 NVIC, PRIGROUP=4 bit Preempt):", 1, 4, uart_rx, e_stop);
    simulate_preemption("Kich ban C (PRIGROUP=2/2: prio=4 [P=1,S=0] den khi prio=5 [P=1,S=1] dang chay):",
                        1, 2, uart_rx, sensor_b);

    printf("&#92;n[3] Tail-chaining (Cortex-M3/M4: 12 chu ky vao + 12 chu ky ra vs 6 chu ky chuyen thang)&#92;n");
    const uint32_t mhz = 72u;
    const uint32_t naive_cyc = 12u + 12u;
    const uint32_t tail_cyc  = 6u;
    printf("  Chuyen giua 2 ISR lien tiep @ %u MHz: Thuong = %u chu ky (%.3f us) | Tail-chain = %u chu ky (%.3f us) -&gt; tiet kiem %u chu ky!&#92;n",
           mhz, naive_cyc, (double)naive_cyc / mhz, tail_cyc, (double)tail_cyc / mhz, naive_cyc - tail_cyc);

    printf("&#92;n[4] Che ngat chon loc bang BASEPRI (chi co tren Cortex-M3/M4, KHONG co tren M0/M0+)&#92;n");
    IrqEvent irqs[] = {
        {"MOTOR_OVERCURRENT", 0, 0, 2},
        {"ENCODER_TIM1",      2, 0, 3},
        {"FREERTOS_SYSTICK",  5, 0, 4},
        {"UART_LOG_TX",       9, 0, 5}
    };
    check_basepri(5u, irqs, 4u);

    return 0;
}</code></pre>
<div class="out">=== DEMO 03: MO PHONG NVIC CORTEX-M (NGAT LONG, SUBPRIORITY, TAIL-CHAINING, BASEPRI) ===

[1] Chia nhom uu tien 4-bit tren STM32 Cortex-M3/M4 (PRIGROUP = 2 bit Preempt / 2 bit Sub)
  Prio= 0 -&gt; NVIC-&gt;IP=0x00 | Preempt=0, Sub=0
  Prio= 4 -&gt; NVIC-&gt;IP=0x40 | Preempt=1, Sub=0
  Prio= 5 -&gt; NVIC-&gt;IP=0x50 | Preempt=1, Sub=1
  Prio= 8 -&gt; NVIC-&gt;IP=0x80 | Preempt=2, Sub=0
  Prio=15 -&gt; NVIC-&gt;IP=0xF0 | Preempt=3, Sub=3

[2] So sanh 3 kich ban: AVR phang vs NVIC ngat long vs cung Preemption (khac Subpriority)
Kich ban A (kieu AVR, mac dinh khong ngat long):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: MOTOR_ESTOP (prio=0) den -&gt; BI CHAN cho (khong ngat long)
  t=30us: UART_RX_IRQ xong -&gt; MOTOR_ESTOP moi duoc chay (TRE 25 us!)
Kich ban B (STM32 NVIC, PRIGROUP=4 bit Preempt):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: MOTOR_ESTOP (prio=0) den -&gt; NGAT LONG NGAY (phan cung cat 8 thanh ghi)
  t=11us: MOTOR_ESTOP xong (tre ~0 us!) -&gt; khoi phuc UART_RX_IRQ chay not 25 us (xong luc t=36us)
Kich ban C (PRIGROUP=2/2: prio=4 [P=1,S=0] den khi prio=5 [P=1,S=1] dang chay):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: I2C_SENSOR_B (prio=4) den -&gt; BI CHAN cho (khong ngat long)
  t=30us: UART_RX_IRQ xong -&gt; I2C_SENSOR_B moi duoc chay (TRE 25 us!)

[3] Tail-chaining (Cortex-M3/M4: 12 chu ky vao + 12 chu ky ra vs 6 chu ky chuyen thang)
  Chuyen giua 2 ISR lien tiep @ 72 MHz: Thuong = 24 chu ky (0.333 us) | Tail-chain = 6 chu ky (0.083 us) -&gt; tiet kiem 18 chu ky!

[4] Che ngat chon loc bang BASEPRI (chi co tren Cortex-M3/M4, KHONG co tren M0/M0+)
Dat BASEPRI = muc 5 (ghi thanh ghi 0x50): chan moi ngat co prio &gt;= 5
  MOTOR_OVERCURRENT      (prio= 0, IP=0x00) -&gt; VAN CHAY NGAY (vuot qua BASEPRI)
  ENCODER_TIM1           (prio= 2, IP=0x20) -&gt; VAN CHAY NGAY (vuot qua BASEPRI)
  FREERTOS_SYSTICK       (prio= 5, IP=0x50) -&gt; BI CHE (cho thoat vung gang)
  UART_LOG_TX            (prio= 9, IP=0x90) -&gt; BI CHE (cho thoat vung gang)</div>

<h3>4. Honest comparison: STM32 vs AVR (Arduino UNO) vs ESP32 — and the dual-chip architecture</h3>
<p>No single microcontroller wins every job. Senior engineers never argue "STM32 is better than ESP32" in the abstract — they compare the concrete hardware trade-offs side by side:</p>
<table>
<thead><tr><th>Criterion</th><th>AVR (<code>ATmega328P</code> / UNO)</th><th>ESP32 / ESP32-C3</th><th>STM32 (<code>G0</code> / <code>F1</code> / <code>F4</code>)</th></tr></thead>
<tbody>
<tr><td><strong>CPU &amp; Width</strong></td><td>8-bit AVR (16 MHz)</td><td>32-bit Xtensa LX6/LX7 (240 MHz) or RISC-V C3 (160 MHz)</td><td>32-bit ARM Cortex-M0/M0+/M3/M4F (48–180 MHz)</td></tr>
<tr><td><strong>Memory</strong></td><td>32 KB Flash · 2 KB SRAM</td><td>4–16 MB external SPI Flash · 400–520 KB SRAM</td><td>16 KB–1 MB internal Flash · 8–128+ KB SRAM (zero-wait/ART)</td></tr>
<tr><td><strong>Built-in Wi-Fi / BLE</strong></td><td>No</td><td><strong>Yes (Wi-Fi + BLE built in!)</strong></td><td>Not on F0/G0/F1/F4 (needs external radio or STM32WB/WL)</td></tr>
<tr><td><strong>Interrupt Controller</strong></td><td>Flat (no hardware nesting)</td><td>Multi-level + dual-core RTOS (Wi-Fi IRQs active!)</td><td><strong>ARM NVIC</strong> (nested priorities, tail-chaining, <code>BASEPRI</code> on M3/M4)</td></tr>
<tr><td><strong>ADC &amp; Real-Time Timers</strong></td><td>10-bit ADC · 3 basic timers</td><td>12-bit ADC (nonlinear, ADC2 conflicts with Wi-Fi)</td><td><strong>Calibrated 12-bit ADC + DMA</strong> · advanced motor PWM timers with dead-time + hardware encoder</td></tr>
<tr><td><strong>Hardware Debugging</strong></td><td>None on UNO (<code>Serial.print</code>)</td><td>JTAG (needs adapter on classic ESP32; USB-JTAG on S3/C3)</td><td><strong>2-wire SWD</strong> on every chip (built into every Nucleo!)</td></tr>
<tr><td><strong>5 V Logic Tolerance</strong></td><td>Native 5 V</td><td>Strictly 3.3 V (NOT 5 V tolerant)</td><td>3.3 V core + many <strong><code>FT</code> 5 V-tolerant digital inputs</strong> (powered, pulls OFF, never ADC!)</td></tr>
<tr><td><strong>Industrial Longevity</strong></td><td>Long (legacy 8-bit)</td><td>Strong IoT ecosystem, shorter consumer-driven cycles</td><td><strong>10-year industrial longevity</strong> (industrial grade; automotive ECUs need AEC-Q100/ISO 26262 MCU lines; medical devices are certified at product level)</td></tr>
</tbody>
</table>

<p><strong>"What if...?" — why real commercial products often combine BOTH STM32 and ESP32!</strong></p>
<ul>
<li><em>What if you try to run a 3-phase brushless motor at 20 kHz PWM AND a TLS + MQTT Wi-Fi dashboard on a single ESP32?</em> Wi-Fi radio bursts consume high current spikes, steal Core 0 CPU cycles, and block ADC2 — introducing microsecond jitter right where your motor inverter needs iron-clad determinism.</li>
<li><em>What if you try to connect a standalone STM32F4 directly to your Node.js + PostgreSQL server on <code>cuongthai.com</code> over Wi-Fi?</em> Classic STM32F0/G0/F1/F4 chips have <strong>no Wi-Fi radio</strong>; adding an external Wi-Fi chip means extra RF design and certification.</li>
<li><strong>The industrial solution — Dual-Chip Split (and the Jeep Cherokee 2015 security lesson):</strong> in 2015, security researchers Charlie Miller and Chris Valasek remotely hijacked a <strong>Jeep Cherokee</strong> via its wireless Uconnect infotainment unit, forcing Fiat Chrysler to recall roughly <strong>1.4 million vehicles</strong>. Crucially, the Jeep <em>already</em> had a separate microcontroller (a Renesas V850) sitting on the CAN bus — yet the attackers broke past that boundary by reflashing the V850's firmware from Uconnect! Modern smart EV chargers, commercial robots, and self-driving mini cars pair an <strong>STM32</strong> (for hard real-time actuation, sensors, CAN bus, and Priority-0 emergency stops) with an <strong>ESP32-C3/S3</strong> (dedicated to Wi-Fi/BLE, TLS, MQTT, and OTA) connected over a narrow UART/SPI link. Splitting into two chips <strong>reduces</strong> risk and isolates radio jitter, but it is not magic by itself: the STM32 must validate every incoming command (CRC, bounds checks, watchdog timeout) and the network chip must <strong>never</strong> be allowed to reflash STM32 firmware without cryptographic digital signature verification and hardware Secure Boot!</li>
</ul>

<p><strong>Step-by-step runnable demo (Demo 04).</strong> Run <code>node chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</code> to evaluate seven realistic hardware scenarios across AVR, ESP32, STM32G0, STM32F4, and the Dual-Chip architecture:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</span>
<span class="tok-comment">// Run: node chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</span>

const scenarios = [
  {
    name: '1) Den giao thong 6 LED + 1 nut bam (lab IOT102)',
    needWifi: false, needHardRealtime: false, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: false, needUltraSimple: true,
  },
  {
    name: '2) O cam thong minh MQTT -&gt; backend Node.js cuongthai.com',
    needWifi: true, needHardRealtime: false, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: false, needUltraSimple: false,
  },
  {
    name: '3) Bo dieu khien dong co BLDC 3 pha (PWM 20 kHz + dead-time + ADC sach)',
    needWifi: false, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '4) Cam bien cua chay pin cuc ao / mach gia re thay 8-bit',
    needWifi: false, needHardRealtime: true, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '5) Bo ghi du lieu CAN bus trong o to / nha may (khong can Wi-Fi)',
    needWifi: false, needHardRealtime: true, needFpuDsp: false,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '6) Robot can bang 2 banh (PID + loc bu 1 kHz, khong can mang)',
    needWifi: false, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: false, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '7) Xe tu lai mini / Tram sac EV (dong co chinh xac + Wi-Fi/TLS/OTA)',
    needWifi: true, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
];

function recommendPlatform(s) {
  if (s.needWifi &amp;&amp; (s.needHardRealtime || s.needIndustrialBus)) {
    return {
      pick: 'LAI HAI CHIP: STM32F4/G0 + ESP32-C3/S3',
      why: 'STM32 lo dieu khien thoi gian thuc/an toan; ESP32 lo Wi-Fi/TLS/MQTT/OTA tach biet.',
    };
  }
  if (s.needWifi) {
    return {
      pick: 'ESP32 / ESP32-C3',
      why: 'Tich hop san Wi-Fi + BLE + Flash lon + TLS, toi uu chi phi va toc do ra san pham IoT.',
    };
  }
  if (s.needFpuDsp) {
    return {
      pick: 'STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)',
      why: 'Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.',
    };
  }
  if (s.needIndustrialBus) {
    return {
      pick: 'STM32F4 (vd NUCLEO-F446RE co 2x CAN) hoac STM32G0B1 (co FDCAN)',
      why: 'Ho tro CAN/FDCAN cong nghiep tich hop san, NVIC uu tien cung va SWD; luu y STM32G071 khong co CAN.',
    };
  }
  if (s.needHardRealtime || s.needSwdDebug) {
    return {
      pick: 'STM32G0 (Cortex-M0+, vd NUCLEO-G071RB)',
      why: '32-bit hien dai, it dien, NVIC + DMA + SWD, thay the sach se ca AVR lan F0/F1 cu.',
    };
  }
  return {
    pick: 'AVR (ATmega328P / Arduino UNO)',
    why: 'Cuc ky don gian, 5V truc tiep, hoc nhanh va du dung cho mach nho khong can mang.',
  };
}

console.log('=== DEMO 04: MA TRAN CHON NEN TANG AVR vs ESP32 vs STM32 (+ LAI HAI CHIP) ===&#92;n');
for (const s of scenarios) {
  const res = recommendPlatform(s);
  console.log(&#96;&#36;{s.name}&#96;);
  console.log(&#96;  -&gt; Chon: &#36;{res.pick}&#96;);
  console.log(&#96;  -&gt; Ly do: &#36;{res.why}&#92;n&#96;);
}

console.log('[Tom tat kien truc lai 2 chip (VD: Xe tu lai mini / Tram sac cong nghiep)]');
const split = [
  ['Tang thoi gian thuc (STM32F4)', 'PID dong co 1 kHz, doc encoder, ADC dong dien, CAN bus, ngat E-STOP prio=0'],
  ['Tang ket noi mang (ESP32-C3)',  'Wi-Fi/BLE, ma hoa TLS, MQTT gui telemetry ve Node.js + PostgreSQL, OTA'],
  ['Giao tiep giua 2 chip',         'UART/SPI kiem CRC + gioi han bien + watchdog; chi giam rui ro, cam nap lai STM32 neu thieu chu ky so/Secure Boot'],
];
for (const [layer, role] of split) {
  console.log(&#96;  - &#36;{layer.padEnd(30)} : &#36;{role}&#96;);
}</code></pre>
<div class="out">=== DEMO 04: MA TRAN CHON NEN TANG AVR vs ESP32 vs STM32 (+ LAI HAI CHIP) ===

1) Den giao thong 6 LED + 1 nut bam (lab IOT102)
  -&gt; Chon: AVR (ATmega328P / Arduino UNO)
  -&gt; Ly do: Cuc ky don gian, 5V truc tiep, hoc nhanh va du dung cho mach nho khong can mang.

2) O cam thong minh MQTT -&gt; backend Node.js cuongthai.com
  -&gt; Chon: ESP32 / ESP32-C3
  -&gt; Ly do: Tich hop san Wi-Fi + BLE + Flash lon + TLS, toi uu chi phi va toc do ra san pham IoT.

3) Bo dieu khien dong co BLDC 3 pha (PWM 20 kHz + dead-time + ADC sach)
  -&gt; Chon: STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)
  -&gt; Ly do: Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.

4) Cam bien cua chay pin cuc ao / mach gia re thay 8-bit
  -&gt; Chon: STM32G0 (Cortex-M0+, vd NUCLEO-G071RB)
  -&gt; Ly do: 32-bit hien dai, it dien, NVIC + DMA + SWD, thay the sach se ca AVR lan F0/F1 cu.

5) Bo ghi du lieu CAN bus trong o to / nha may (khong can Wi-Fi)
  -&gt; Chon: STM32F4 (vd NUCLEO-F446RE co 2x CAN) hoac STM32G0B1 (co FDCAN)
  -&gt; Ly do: Ho tro CAN/FDCAN cong nghiep tich hop san, NVIC uu tien cung va SWD; luu y STM32G071 khong co CAN.

6) Robot can bang 2 banh (PID + loc bu 1 kHz, khong can mang)
  -&gt; Chon: STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)
  -&gt; Ly do: Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.

7) Xe tu lai mini / Tram sac EV (dong co chinh xac + Wi-Fi/TLS/OTA)
  -&gt; Chon: LAI HAI CHIP: STM32F4/G0 + ESP32-C3/S3
  -&gt; Ly do: STM32 lo dieu khien thoi gian thuc/an toan; ESP32 lo Wi-Fi/TLS/MQTT/OTA tach biet.

[Tom tat kien truc lai 2 chip (VD: Xe tu lai mini / Tram sac cong nghiep)]
  - Tang thoi gian thuc (STM32F4)  : PID dong co 1 kHz, doc encoder, ADC dong dien, CAN bus, ngat E-STOP prio=0
  - Tang ket noi mang (ESP32-C3)   : Wi-Fi/BLE, ma hoa TLS, MQTT gui telemetry ve Node.js + PostgreSQL, OTA
  - Giao tiep giua 2 chip          : UART/SPI kiem CRC + gioi han bien + watchdog; chi giam rui ro, cam nap lai STM32 neu thieu chu ky so/Secure Boot</div>

<h3>🔌 Try it in a simulator</h3>
<p>You do <strong>not</strong> need a physical Nucleo or Blue Pill to inspect real ARM Cortex-M silicon registers! Open a fresh <strong>Wokwi Raspberry Pi Pico</strong> project at <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a> (runs immediately in your browser with <strong>no login required</strong>; you only need an account if you want to save or share). Why Pi Pico in an STM32 lesson? Because Raspberry Pi's RP2040 runs the <strong>exact same ARM Cortex-M0+ CPU core</strong> as <code>STM32G0</code> — proving live in front of your eyes that <code>SCB-&gt;CPUID</code> (<code>0xE000ED00</code>) and <code>NVIC-&gt;ISER[0]</code> (<code>0xE000E100</code>) are standardized ARM hardware blocks across vendors! (Wokwi also provides STM32 Nucleo templates documented at <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a>, which we will use for STM32 HAL and bare-register labs starting in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>.)</p>
<p><strong>Wiring table (add 1 LED, 1 resistor 220 &Omega;, and 1 Pushbutton via the <code>+</code> button; leave <code>GP0/GP1</code> untouched for Wokwi's Serial Monitor):</strong></p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>&rArr;</th><th>Pi Pico (ARM Cortex-M0+) Pin</th></tr></thead>
<tbody>
<tr><td>LED (Anode, long leg)</td><td>A</td><td>&rArr;</td><td><code>GP15</code> (via 220 &Omega; resistor)</td></tr>
<tr><td>LED (Cathode, flat side)</td><td>C</td><td>&rArr;</td><td><code>GND</code></td></tr>
<tr><td>Pushbutton (side 1)</td><td>1.l</td><td>&rArr;</td><td><code>GP14</code> (configured <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Pushbutton (side 2)</td><td>2.r</td><td>&rArr;</td><td><code>GND</code></td></tr>
</tbody>
</table>
<p>Paste the sketch below into Wokwi's editor <em>(this firmware runs on Wokwi/ARM Cortex-M hardware — not locally; its <code>CPUID</code> bitfield decoder uses the exact same bit-shift logic verified in Demo 02 above; keep <code>Serial1</code> as in Wokwi's default Pi Pico template where <code>GP0/GP1</code> wire to the Serial Monitor)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Runs on Wokwi Raspberry Pi Pico (ARM Cortex-M0+): https://wokwi.com/projects/new/pi-pico</span>
<span class="tok-comment">// Reads real ARM Cortex-M SCB-&gt;CPUID (0xE000ED00) &amp; NVIC-&gt;ISER[0] (0xE000E100)</span>
#include &lt;stdint.h&gt;

static const int PIN_LED = 15;
static const int PIN_BTN = 14;

volatile uint32_t g_irq_count = 0;
volatile uint32_t g_last_ms   = 0;

void onButtonFall() {
  uint32_t now = millis();
  if (now - g_last_ms &gt;= 40u) {   <span class="tok-comment">// simple 40 ms debounce</span>
    g_last_ms = now;
    g_irq_count++;
  }
}

void setup() {
  Serial1.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);

  <span class="tok-comment">// Read ARM Cortex-M standard hardware registers (identical addresses on STM32!)</span>
  const volatile uint32_t *SCB_CPUID = (const volatile uint32_t *)0xE000ED00u;
  const volatile uint32_t *NVIC_ISER = (const volatile uint32_t *)0xE000E100u;

  uint32_t cpuid = *SCB_CPUID;
  uint32_t impl  = (cpuid &gt;&gt; 24) &amp; 0xFFu;
  uint32_t part  = (cpuid &gt;&gt;  4) &amp; 0xFFFu;
  uint32_t iser_before = *NVIC_ISER;

  attachInterrupt(digitalPinToInterrupt(PIN_BTN), onButtonFall, FALLING);
  uint32_t iser_after = *NVIC_ISER;

  Serial1.println("=== ARM Cortex-M Live Register Inspection (Wokwi) ===");
  Serial1.print("SCB-&gt;CPUID (0xE000ED00) = 0x"); Serial1.println(cpuid, HEX);
  Serial1.print("Implementer = 0x"); Serial1.print(impl, HEX);
  Serial1.println(impl == 0x41u ? " (ARM)" : " (Other)");
  Serial1.print("PartNo      = 0x"); Serial1.print(part, HEX);
  Serial1.println(part == 0xC60u ? " (Cortex-M0+, same core as STM32G0!)" : "");
  Serial1.print("sizeof(int) = "); Serial1.print(sizeof(int));
  Serial1.print(" bytes | sizeof(void*) = "); Serial1.print(sizeof(void *));
  Serial1.println(" bytes (32-bit vs UNO's 2 bytes!)");
  Serial1.print("NVIC-&gt;ISER[0] before attachInterrupt = 0x"); Serial1.println(iser_before, HEX);
  Serial1.print("NVIC-&gt;ISER[0] after  attachInterrupt = 0x"); Serial1.println(iser_after, HEX);
}

void loop() {
  static uint32_t prev_count = 0;
  noInterrupts();
  uint32_t cur = g_irq_count;
  interrupts();

  if (cur != prev_count) {
    prev_count = cur;
    digitalWrite(PIN_LED, (cur &amp; 1u) ? HIGH : LOW);
    Serial1.print("NVIC button IRQ #");
    Serial1.println(cur);
  }
}</code></pre>
<p><strong>What you will see:</strong> click <strong>Start Simulation</strong>. In the Serial Monitor at the bottom, you will see <code>SCB-&gt;CPUID</code> print a 32-bit hex word whose Implementer decodes to <code>0x41 (ARM)</code> and PartNo decodes to <code>0xC60 (Cortex-M0+)</code> — the exact same ARM core architecture inside <code>STM32G0</code> — alongside <code>sizeof(int) = 4 bytes</code> (double the UNO's 2-byte <code>int</code>) and live <code>NVIC-&gt;ISER[0]</code> enable bitmasks. Every time you click the pushbutton, the NVIC triggers <code>onButtonFall()</code>, toggles the LED on <code>GP15</code>, and prints the incremented IRQ count.</p>

<h3>How it works in industry</h3>
<ul>
<li><strong>BOM &amp; longevity review before writing one line of code:</strong> hardware leads verify ST's 10-year longevity table, check authorized distributors (never buying unverified Blue Pill F103 parts), and pick modern families (<code>STM32G0</code>, <code>STM32F4</code>, <code>STM32G4</code>, <code>STM32H7</code>) with pin-compatible Flash upgrade paths.</li>
<li><strong>Nucleo bring-up + SWD from day one:</strong> engineers prototype on official Nucleo boards using the built-in ST-Link for live breakpoints, register inspection, and Fault analysis (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">lesson 12.5</a>) — never relying solely on <code>printf</code> debugging.</li>
<li><strong>Centralized NVIC Priority Table &amp; MISRA C:</strong> production repositories keep all interrupt priorities in a single audited header (<code>irq_priorities.h</code>) so safety/motor ISRs sit above RTOS masking thresholds while comms/logging sit below. Code is checked with static analyzers against <strong>MISRA C</strong> (a strict C coding-safety standard originally created for automotive systems that bans undefined behavior, unsafe casts, and hidden overflows) and host-compiled unit tests — the exact pattern you just ran in Demos 01–03!</li>
<li><strong>Dual-chip telemetry pipelines:</strong> in industrial IoT gateways and smart mobility products, STM32 executes deterministic control loops while an ESP32/cellular modem forwards JSON/MQTT telemetry securely to a backend stack like Node.js + PostgreSQL (<a href="/courses/nodejs">Node.js course</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why do industrial, robotics, and motor-control teams pick ARM Cortex-M (STM32) instead of Arduino AVR or ESP32?"</strong><br><em>Concise answer:</em> Cortex-M offers deterministic hard real-time execution without Wi-Fi RF jitter, hardware nested priorities via NVIC (plus <code>BASEPRI</code> on M3/M4), calibrated 12-bit ADCs + DMA, advanced complementary PWM motor timers + CAN bus, mandatory 2-wire SWD hardware debugging, CMSIS portability across vendors, and 10-year industrial longevity commitments (note: general-purpose STM32 is industrial grade; automotive ECUs require AEC-Q100 / ISO 26262-qualified MCU lines, and medical devices are certified at the full product level).</li>
<li><strong>"In Cortex-M3/M4 NVIC, which is more urgent: Priority 0 or Priority 5? How do Preemption Priority, Subpriority, and <code>BASEPRI</code> differ?"</strong><br><em>Concise answer:</em> Lower number = higher urgency, so <strong>Priority 0 beats Priority 5</strong>. A strictly smaller <em>Preemption Priority</em> interrupts an already-running ISR immediately; <em>Subpriority</em> only breaks ties when two interrupts are pending simultaneously and never preempts a running ISR. <code>PRIMASK</code> masks all configurable IRQs, whereas <code>BASEPRI</code> (M3/M4 only, absent on M0/M0+) selectively masks only IRQs with priority number &ge; threshold so critical hardware ISRs stay alive during RTOS critical sections.</li>
<li><strong>"Why shouldn't a team ship a product based on a cheap Blue Pill, and can you connect a 5 V sensor to an STM32 <code>FT</code> pin in ADC mode?"</strong><br><em>Concise answer:</em> Cheap Blue Pills use legacy <code>STM32F103</code> with rampant clone chips (SWD <code>IDCODE</code> mismatches and errata), often ship with a wrong <code>10 k&Omega;</code> USB <code>R10</code> pull-up resistor, and lack a built-in ST-Link debugger (unlike official Nucleo boards). And <strong>no</strong> — <code>FT</code> (5 V-tolerant) applies strictly to digital input mode when the chip is powered (<code>VDD = 3.3 V</code>) and internal pull-up/pull-down resistors are disabled (no <code>INPUT_PULLUP</code>/<code>INPUT_PULLDOWN</code>); in ADC analog mode, maximum input voltage is <code>VDDA</code> (3.3 V), so 5 V requires a voltage divider.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Next in Chapter 12:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Lesson 12.2 — STM32CubeIDE and HAL vs bare registers (CMSIS)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">Lesson 12.3 — Clock tree &amp; peripheral clocks</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4 — DMA</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Lesson 12.5 — Debugging with SWD</a>.</li>
<li><strong>Foundations &amp; cross-course links:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Lesson 7.3 (Interrupts &amp; ISR)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Lesson 11.1 (ESP32 family)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Lesson 11.4 (FreeRTOS)</a> · <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization &amp; Architecture</a> · <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> · <a href="/courses/nodejs">Node.js Backend</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Decode a new chip &amp; stress-test FPU at 20 kHz (Demo 01):</strong> open <code>chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</code>, call <code>decode_stm32_part("STM32F407VGT6")</code> inside <code>main()</code>, and change <code>tick_hz</code> from <code>1000u</code> to <code>20000u</code> (a 20 kHz motor-control loop). Recompile and run.</li>
<li><strong>Test Blue Pill <code>R10</code> fix &amp; STM32F103 pin safety (Demo 02):</strong> in <code>chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</code>, add <code>2.2</code> k&Omega; to <code>r10_vals[]</code> (update loop bound to 4) and add two linter calls matching the STM32F103C8 datasheet (DS5319): <code>lint_stm32_pin("PB6 (I2C1_SCL)", PIN_FT, MODE_DIGITAL_IN, 5.0, 0.0)</code> and <code>lint_stm32_pin("PB1 (F103 ADC9)", PIN_TC_3V3_ONLY, MODE_ANALOG_ADC, 3.8, 0.0)</code> (note that <code>PB1</code> on F103C8 is standard 3.3 V, <em>not</em> <code>FT</code>!). Recompile and run.</li>
<li><strong>Experiment with <code>PRIGROUP</code> &amp; <code>BASEPRI</code> (Demo 03):</strong> in <code>chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</code>, change Scenario C's <code>preempt_bits</code> from <code>2</code> to <code>4</code>, and change <code>check_basepri(5u, irqs, 4u)</code> to <code>check_basepri(2u, irqs, 4u)</code>. Recompile and observe what changes!</li>
<li><strong>Inspect live ARM Cortex-M silicon in Wokwi:</strong> open <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a>, wire the LED + 220 &Omega; on <code>GP15</code> and Pushbutton on <code>GP14</code>, paste the sketch from 🔌 above, and press Start Simulation.</li>
</ol>
<p><strong>Done when:</strong> (1) Demo 01 decodes <code>STM32F407VGT6</code> as <code>Ho F4 | Dong F407 | 100 chan | Flash 1024 KB | Vo LQFP</code> and at 20 kHz reports <code>55.000% CPU</code> on <code>STM32F030R8T6</code> vs only <code>0.800% CPU</code> on <code>STM32F446RET6</code>; (2) Demo 02 prints <code>V_D+ = 2.88 V -&gt; DAT CHUAN USB</code> for <code>R10 = 2.2 kOhm</code>, marks <code>PB6 (I2C1_SCL)</code> as <code>AN TOAN (FT)</code>, and flags <code>PB1 (F103 ADC9)</code> (<code>3V3</code>, <code>ADC</code>) at <code>3.8 V</code> as <code>NGUY HIEM</code>; (3) Demo 03 shows <code>I2C_SENSOR_B</code> preempting <code>UART_RX_IRQ</code> immediately (<code>NGAT LONG NGAY</code>) with <code>preempt_bits=4</code>, and with <code>BASEPRI=2</code> (<code>0x20</code>) only <code>MOTOR_OVERCURRENT (prio=0)</code> still fires while <code>ENCODER_TIM1 (prio=2)</code> becomes <code>BI CHE</code>; (4) Wokwi Serial Monitor prints <code>Impl=0x41 (ARM)</code>, <code>Part=0xC60</code>, <code>sizeof(int) = 4</code>, and each button click toggles the LED and increments the IRQ counter.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ARM Cortex-M</span><span class="v">Standardized 32-bit microcontroller CPU core family (M0/M0+/M3/M4/M7/M33) designed by Arm and licensed to ST, NXP, Nordic, TI, and Raspberry Pi.</span></div>
<div class="kv"><span class="k">CMSIS</span><span class="v">ARM's vendor-neutral C header standard giving uniform access to NVIC, SysTick, SCB, and CPU intrinsics across every Cortex-M chip.</span></div>
<div class="kv"><span class="k">NVIC</span><span class="v">Nested Vectored Interrupt Controller — Cortex-M hardware engine supporting priority preemption (0 = highest), auto-stacking, tail-chaining, and BASEPRI.</span></div>
<div class="kv"><span class="k">Preemption vs Subpriority</span><span class="v">Preemption Priority allows interrupting an active ISR; Subpriority only breaks ties among simultaneously pending IRQs in the same preemption group.</span></div>
<div class="kv"><span class="k">Tail-chaining</span><span class="v">Hardware shortcut switching directly between two back-to-back ISRs in 6 cycles (Cortex-M3/M4) by skipping redundant unstack/restack steps.</span></div>
<div class="kv"><span class="k">BASEPRI</span><span class="v">Cortex-M3/M4 register that masks only interrupts with priority number &ge; threshold, keeping ultra-critical safety IRQs live during RTOS critical sections.</span></div>
<div class="kv"><span class="k">STM32 Nucleo &amp; ST-Link</span><span class="v">Official ST development board featuring authentic silicon, Arduino + Morpho headers, and a built-in ST-Link SWD hardware debugger over one USB cable.</span></div>
<div class="kv"><span class="k">FT (Five-volt Tolerant)</span><span class="v">STM32 pin rating allowing 5 V digital inputs ONLY when powered (VDD = 3.3 V) with internal pull-up/pull-down disabled (no INPUT_PULLUP/PULLDOWN) — NEVER in Analog/ADC mode.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>ARM designs the core, ST builds the silicon:</strong> learning ARM Cortex-M (memory map, CMSIS, NVIC, SWD) transfers directly across STM32, NXP, Nordic, TI, and Raspberry Pi RP2040.</li>
<li><strong>Pick modern STM32 families with open eyes:</strong> <code>STM32G0</code> (Cortex-M0+, 64 MHz) replaces legacy <code>F0</code> and many <code>F1</code> roles; <code>STM32F4</code> (Cortex-M4F, up to 180 MHz) adds hardware single-precision FPU and DSP for motor control and robotics.</li>
<li><strong>Start on official Nucleo, beware cheap Blue Pills:</strong> Nucleo guarantees genuine silicon plus built-in ST-Link SWD debugging and VCP UART over one USB cable, avoiding Blue Pill's counterfeit chips, missing debugger, and <code>R10 = 10 k&Omega;</code> USB bug.</li>
<li><strong>Respect 3.3 V &amp; the <code>FT</code> pin rules:</strong> <code>FT</code> pins accept 5 V only in digital input mode when the chip is powered (<code>VDD = 3.3 V</code>) and internal pull-up/pull-down resistors are disabled (no <code>INPUT_PULLUP</code>/<code>INPUT_PULLDOWN</code>); ADC mode maxes out at <code>VDDA</code> (3.3 V), and GPIO pins must never directly drive motors, relays, or 220 V AC loads.</li>
<li><strong>NVIC makes Cortex-M deterministic:</strong> lower priority number = higher urgency (0 beats 5), hardware auto-stacks 8 registers (plain C ISRs), tail-chaining cuts back-to-back switch overhead to 6 cycles on M3/M4, and <code>BASEPRI</code> enables selective critical sections.</li>
<li><strong>Choose the right tool (or pair two):</strong> AVR for ultra-simple 5 V learning, ESP32 for Wi-Fi/BLE IoT nodes, STM32 for hard real-time control/CAN/precision ADC, and <strong>STM32 + ESP32</strong> together when a real product needs both safety-critical control and cloud connectivity.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STMicroelectronics Official STM32CubeF4 Repository</span><span class="lc-sub">Official ARM CMSIS headers, STM32F4 HAL/LL drivers, and Nucleo-F446RE example projects straight from ST.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi ARM Cortex-M0+ Simulator (Raspberry Pi Pico)</span><span class="lc-sub">Run the live CPUID (0xE000ED00) and NVIC (0xE000E100) inspection lab right in your browser with no login required.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi Official Documentation</span><span class="lc-sub">Reference for Wokwi simulator boards, including Raspberry Pi Pico and STM32 Nucleo templates used in Chapter 12.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP32 Series Datasheet</span><span class="lc-sub">Official ESP32 hardware specs for side-by-side comparison with STM32 families (Wi-Fi/BLE, ADC2, 3.3 V limits).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet</span><span class="lc-sub">Official 8-bit AVR reference to contrast flat interrupts and 2 KB SRAM against 32-bit ARM Cortex-M.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Kiến trúc ARM Cortex-M &amp; STM32</span>
<h2>Vì sao công nghiệp chạy bằng ARM Cortex-M và STM32 — các họ chip, Blue Pill hay Nucleo, bộ ngắt NVIC, và so sánh với AVR, ESP32</h2>
<p class="lead">Arduino UNO đã dạy bạn cách một vi điều khiển suy nghĩ, còn ESP32 mở cánh cửa Wi-Fi, Bluetooth và FreeRTOS. Nhưng khi bạn mở tin tuyển dụng kỹ sư firmware (phần mềm nhúng) ngành ô tô, thiết bị y tế, tự động hoá nhà máy hay robot — kể cả các dự án OJT ở những công ty phần mềm và phần cứng lớn — một cái tên áp đảo gần như tuyệt đối: <strong>ARM Cortex-M</strong>, với họ chip <strong>STM32</strong> của STMicroelectronics làm đại diện kinh điển nhất. Học xong bài này bạn sẽ hiểu vì sao doanh nghiệp dám đặt cược sản phẩm chạy 10 năm vào STM32, tự giải mã được tên chip họ F0/G0/F1/F4 chỉ trong vài giây, tránh trọn vẹn các cái bẫy đắt giá của board Blue Pill để hiểu giá trị của Nucleo, nắm tận gốc bộ điều khiển ngắt phần cứng <strong>NVIC</strong> tạo nên tính thời gian thực, và chọn chuẩn xác giữa AVR, ESP32, STM32 hoặc kiến trúc lai hai chip.</p>

<h3>0. Vì sao công nghiệp chọn ARM Cortex-M và STM32 — câu chuyện đằng sau con chip</h3>
<p>↪ <strong>Đã học ở bài trước:</strong> bạn đã làm quen Arduino UNO (ATmega328P) ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 Bài 2.1</a>, nhìn bản đồ các họ chip (AVR, Xtensa/RISC-V, ARM Cortex-M) ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">bài 0.3</a>, nắm sâu cơ chế ngắt AVR ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>, và mổ xẻ họ ESP32 ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">bài 11.1</a>. Giờ ta bước vào "con ngựa thồ" của thế giới nhúng chuyên nghiệp: <strong>ARM Cortex-M</strong> và <strong>STM32</strong>.</p>
<p><strong>Liên tưởng đời thường — kiến trúc sư vẽ động cơ vs các hãng lắp ráp ô tô.</strong> Người mới hay nhầm "ARM là hãng sản xuất chip STM32". Không phải! <strong>Arm Ltd.</strong> không sở hữu nhà máy đúc silic (fab); Arm đóng vai <em>kiến trúc sư động cơ</em> chuyên thiết kế rồi bán bản quyền lõi xử lý 32 bit chuẩn hoá (<strong>Core IP</strong> — tài sản trí tuệ lõi xử lý) mang tên <strong>Cortex-M</strong> (M0, M0+, M3, M4, M7, M33). Các hãng bán dẫn như <strong>STMicroelectronics (STM32)</strong>, NXP (LPC/i.MX RT), Nordic Semiconductor (nRF52), Texas Instruments (MSPM0/TM4C), Microchip (SAM), Renesas (RA) và Raspberry Pi (RP2040) mua bản quyền đúng bản vẽ động cơ đó, rồi tự thiết kế "chiếc xe" bao quanh: bộ nhớ Flash, SRAM, bộ chuyển đổi ADC chính xác, timer điều khiển động cơ, bus CAN, USB, kênh truyền DMA và vỏ đóng gói chip.</p>
<p>Hãy thấy sức mạnh của mô hình kinh doanh này với cả kỹ sư lẫn nhà máy sản xuất:</p>
<ul>
<li><strong>Kỹ năng mang theo được qua nhiều hãng chip:</strong> vì tập lệnh CPU (Thumb/Thumb-2), thanh ghi hệ thống (<code>SCB</code>, <code>SysTick</code>), bộ điều khiển ngắt (<code>NVIC</code>) và chuẩn gỡ lỗi hai dây (<code>SWD</code> — Serial Wire Debug) đều do ARM quy định chung, nên học kỹ STM32 đồng nghĩa bạn hiểu sẵn phần lõi của Nordic, NXP, TI, Renesas lẫn Raspberry Pi RP2040!</li>
<li><strong>Cam kết vòng đời công nghiệp dài hạn (longevity — tuổi thọ cung ứng):</strong> đồ điện tử tiêu dùng đổi chip sau 2 năm, nhưng bộ điều khiển dây chuyền nhà máy, công tơ điện hay biến tần công nghiệp phải sản xuất và bảo hành suốt 10 năm trở lên. STMicroelectronics công bố cam kết <strong>vòng đời cung ứng 10 năm</strong> cho các dòng STM32 cấp công nghiệp — điều mà các module chơi phong trào hiếm khi bảo đảm (lưu ý: ECU ô tô an toàn cần dòng MCU đạt chuẩn AEC-Q100/ISO 26262 riêng, còn thiết bị y tế được chứng nhận ở mức sản phẩm hoàn chỉnh).</li>
<li><strong>Nâng cấp giữ nguyên sơ đồ chân (pin-to-pin compatible — tương thích chân):</strong> trong cùng một họ STM32, nhiều khi bạn thay chip Flash 64 KB lên 512 KB cùng vỏ LQFP 64 chân mà không cần vẽ lại mạch in PCB.</li>
<li><strong>Phần cứng thời gian thực xác định (deterministic real-time — đúng hạn tuyệt đối):</strong> không bị sóng Wi-Fi chen ngang chiếm CPU bất ngờ, STM32 cho nhịp micro-giây cực đều, ADC 12 bit hiệu chuẩn sạch, timer động cơ xuất PWM bù kèm thời gian chết (dead-time — khoảng trễ chống chập cầu H), bus CAN và hệ thống DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>).</li>
</ul>
<p><strong>Sự cố lịch sử có thật — Khủng hoảng thiếu chip toàn cầu (2020–2023).</strong> Trong giai đoạn 2020–2023, đứt gãy chuỗi cung ứng bán dẫn khiến thời gian đặt hàng nhiều mã STM32 kéo dài hơn một năm, giá thị trường tự do tăng mạnh và thị trường tràn ngập chip <code>STM32F103</code> nhái hoặc mài lại chữ. Ngay cả các lựa chọn phổ biến như <code>STM32G0</code> và <code>STM32F4</code> thời điểm đó cũng khan hàng, và khi buộc phải đổi sang chip khác, kỹ sư vẫn phải sửa driver ngoại vi của hãng, cấu hình lại cây xung nhịp (clock tree) và thường phải sửa cả mạch in PCB. Tuy vậy, so với firmware dính chặt vào một dòng vi điều khiển 8 bit độc quyền, nếu đội ngũ xây trên nền <strong>ARM Cortex-M</strong> và tách lớp sạch giữa logic ứng dụng, lớp tiêu chuẩn <strong>CMSIS</strong> của ARM và lớp trừu tượng phần cứng thì việc chuyển sang họ hoặc hãng Cortex-M khác nhẹ nhàng hơn rất nhiều thay vì phải viết lại từ đầu.</p>
<p><strong>Bạn gặp STM32 và ARM Cortex-M mỗi ngày ở đâu?</strong> Mạch điều khiển bay drone (Betaflight/PX4 chạy vòng PID 1–8 kHz), bo mạch máy in 3D, mạch biến tần điều khiển động cơ máy giặt/xe máy điện, module PLC công nghiệp, công tơ thông minh — và khi đi cùng quy trình chứng nhận ở mức sản phẩm cho thiết bị y tế hay dòng MCU đạt chuẩn AEC-Q100/ISO 26262 riêng cho hộp điều khiển ô tô (ECU), đây chính là các mảng nhúng sinh viên IT hay gặp khi đi thực tập OJT.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng &amp; RTOS</span><span class="lz-v">Máy trạng thái C/C++, vòng điều khiển PID, giao thức truyền thông hoặc các task FreeRTOS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">bài 11.4</a>). Tách sạch phần cứng để chạy unit test ngay trên laptop.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · HAL / LL của hãng ST</span><span class="lz-v">Thư viện <code>STM32Cube HAL</code> (Hardware Abstraction Layer — lớp trừu tượng phần cứng, dễ mang đi) hoặc <code>LL</code> (Low-Layer — lớp thấp siêu gọn) điều khiển ngoại vi riêng của ST như GPIO, TIM, ADC, UART, CAN, DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Chuẩn ARM CMSIS</span><span class="lz-v">Common Microcontroller Software Interface Standard (Chuẩn giao diện phần mềm vi điều khiển chung: <code>core_cm0plus.h</code>, <code>core_cm3.h</code>, <code>core_cm4.h</code>) — hàm C đồng nhất cho <code>NVIC</code>, <code>SysTick</code>, <code>SCB</code> trên MỌI chip Cortex-M.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Silic (Lõi ARM + Ngoại vi ST)</span><span class="lz-v">Bên trong miếng die vật lý: lõi CPU ARM Cortex-M + NVIC + khối gỡ lỗi SWD nằm cạnh bộ nhớ Flash, SRAM, cây xung nhịp, timer, ADC và các bus của ST.</span></div>
</div>
<p><em>Hình trên (khi hiển thị ảnh): một bản thiết kế lõi ARM Cortex-M màu xanh chuẩn hoá được cấp phép gắn vào bốn con chip silic có độ phức tạp và tập ngoại vi tăng dần từ trái sang phải — từ chip nhỏ gọn phổ thông tới chip hiệu năng cao có bộ tính số thực phần cứng và ngoại vi động cơ.</em></p>

<h3>1. Các họ STM32: F0, G0, F1 và F4 — cách đọc mã chip và chọn đúng lõi Cortex-M</h3>
<p>Mở danh mục chip của ST lần đầu rất dễ choáng vì có hơn một nghìn mã STM32 (F0, F1, F2, F3, F4, F7, G0, G4, L0, L4, U5, H7, WB, WL…). Tin vui là bạn <strong>không</strong> cần thuộc hết! Chỉ cần nắm chắc bốn họ tiêu biểu — <strong>F0, G0, F1 và F4</strong> — là bạn hiểu trọn nấc thang ARM Cortex-M:</p>
<ul>
<li><strong>Cortex-M0 (<code>STM32F0</code>):</strong> lõi 32 bit phổ thông đời đầu (ARMv6-M, đường ống lệnh 3 tầng, tối đa 48 MHz trên F0, NVIC 2 bit = 4 mức ưu tiên, không có FPU phần cứng). Ra đời để thay thế chip 8/16 bit cũ. Hiện tại chính ST khuyên dùng <strong>STM32G0</strong> cho mọi thiết kế mới.</li>
<li><strong>Cortex-M0+ (<code>STM32G0</code>):</strong> hậu duệ hiện đại siêu tiết kiệm điện thay cho M0 (ARMv6-M, đường ống 2 tầng gọn hơn nên tốn ít điện năng hơn cho mỗi lệnh, tối đa 64 MHz trên G0, gom nguồn về một cặp chân <code>VDD/VSS</code> giúp dư thêm chân I/O trên vỏ nhỏ, bộ dao động nội chính xác hơn, thêm ngoại vi mới như USB-C Power Delivery trên <code>G071</code>).</li>
<li><strong>Cortex-M3 (<code>STM32F1</code>):</strong> chiến mã 32 bit kinh điển khai sinh hệ sinh thái STM32 năm 2007 (ARMv7-M, tập lệnh Thumb-2 đầy đủ, có lệnh chia phần cứng, NVIC 4 bit = 16 mức ưu tiên + thanh ghi <code>BASEPRI</code>, tối đa 72 MHz trên <code>F103</code>, chưa có FPU phần cứng). Nổi tiếng toàn cầu nhờ board "Blue Pill", nhưng cấu trúc thanh ghi ngoại vi đã cũ hơn G0/F4.</li>
<li><strong>Cortex-M4F (<code>STM32F4</code>):</strong> mang trọn sức mạnh của Cortex-M3 <strong>cộng thêm</strong> bộ tính số thực dấu phẩy động phần cứng 32 bit <strong>FPU</strong> (Floating-Point Unit — tăng tốc kiểu <code>float</code>) và tập lệnh <strong>DSP SIMD</strong> (Digital Signal Processing — xử lý tín hiệu số, nhân-cộng gộp trong một nhịp xung), chạy tới 100–180 MHz tuỳ dòng (<code>F411</code> 100 MHz, <code>F446</code> 180 MHz). Đây là lựa chọn vàng cho vòng PID robot, drone, xử lý âm thanh và điều khiển động cơ.</li>
</ul>
<p>Đối chiếu năm mã chip thật trích từ datasheet chính hãng STMicroelectronics (DS9773 <code>STM32F030x8</code>, DS12232 <code>STM32G071xB</code>, DS5319 <code>STM32F103x8</code>, DS10314 <code>STM32F411xE</code>, DS10693 <code>STM32F446xE</code>):</p>
<table>
<thead><tr><th>Mã chip</th><th>Họ</th><th>Lõi ARM</th><th>Xung tối đa</th><th>FPU phần cứng</th><th>Mức NVIC</th><th>Flash / SRAM</th><th>Vai trò thực tế</th></tr></thead>
<tbody>
<tr><td><code>STM32F030R8T6</code></td><td><strong>F0</strong></td><td>Cortex-M0</td><td>48 MHz</td><td>Không</td><td>4 (2 bit)</td><td>64 KB / 8 KB</td><td>Phổ thông đời cũ (nên chuyển sang G0)</td></tr>
<tr><td><code>STM32G071RBT6</code></td><td><strong>G0</strong></td><td>Cortex-M0+</td><td>64 MHz</td><td>Không</td><td>4 (2 bit)</td><td>128 KB / 36 KB</td><td>Phổ thông hiện đại, ít điện (<code>NUCLEO-G071RB</code>)</td></tr>
<tr><td><code>STM32F103C8T6</code></td><td><strong>F1</strong></td><td>Cortex-M3</td><td>72 MHz</td><td>Không</td><td>16 (4 bit)</td><td>64 KB / 20 KB</td><td>Kinh điển trên Blue Pill (thanh ghi cũ, nhiều chip nhái)</td></tr>
<tr><td><code>STM32F411CEU6</code></td><td><strong>F4</strong></td><td>Cortex-M4F</td><td>100 MHz</td><td><strong>Có (32 bit)</strong></td><td>16 (4 bit)</td><td>512 KB / 128 KB</td><td>Gọn mà mạnh (Black Pill)</td></tr>
<tr><td><code>STM32F446RET6</code></td><td><strong>F4</strong></td><td>Cortex-M4F</td><td>180 MHz</td><td><strong>Có (32 bit)</strong></td><td>16 (4 bit)</td><td>512 KB / 128 KB</td><td>Hiệu năng cao, động cơ/CAN/DSP (<code>NUCLEO-F446RE</code>)</td></tr>
</tbody>
</table>

<h4>1.1 Cách đọc mã chip STM32 trong 10 giây</h4>
<p>Tên chip STM32 không phải chuỗi ký tự ngẫu nhiên — nó là bảng thông số nén gọn trong 13 ký tự. Lấy <code>STM32F103C8T6</code> làm ví dụ:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">STM32</span><span class="lz-t">Tên dòng sản phẩm</span><span class="lz-d">Vi điều khiển 32 bit ARM Cortex-M của hãng STMicroelectronics.</span></div>
<div class="lz-step"><span class="lz-k">F / G</span><span class="lz-t">Nhóm tính năng</span><span class="lz-d"><code>F</code> = phổ thông/nền tảng, <code>G</code> = phổ thông/tín hiệu hỗn hợp thế hệ mới, <code>L/U</code> = siêu tiết kiệm điện, <code>H</code> = siêu hiệu năng.</span></div>
<div class="lz-step"><span class="lz-k">103</span><span class="lz-t">Dòng con</span><span class="lz-d">Số <code>1</code> = họ F1 (Cortex-M3); <code>03</code> = dòng Performance (có USB, CAN, 72 MHz).</span></div>
<div class="lz-step"><span class="lz-k">C</span><span class="lz-t">Số chân vỏ</span><span class="lz-d"><code>F</code>=20, <code>K</code>=32, <code>C</code>=48, <code>R</code>=64, <code>V</code>=100, <code>Z</code>=144 chân.</span></div>
<div class="lz-step"><span class="lz-k">8</span><span class="lz-t">Dung lượng Flash</span><span class="lz-d"><code>4</code>=16 KB, <code>6</code>=32 KB, <code>8</code>=64 KB, <code>B</code>=128 KB, <code>C</code>=256 KB, <code>E</code>=512 KB, <code>G</code>=1024 KB.</span></div>
<div class="lz-step"><span class="lz-k">T6</span><span class="lz-t">Kiểu vỏ &amp; nhiệt độ</span><span class="lz-d"><code>T</code>=LQFP, <code>U</code>=UFQFPN, <code>P</code>=TSSOP · <code>6</code> = dải công nghiệp <code>-40..+85 °C</code> (<code>7</code> tới <code>+105 °C</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn STM32F103 cho sản phẩm mới chỉ vì bài hướng dẫn cũ dùng nó, hoặc chủ quan với số thực dù đã có FPU.</strong> Hai cú ngã kinh điển: (1) Nhiều bài tiếng Việt từ 2015–2019 chỉ dạy <code>STM32F103</code>, nhưng F1 dùng kiểu thanh ghi GPIO cũ (<code>CRL/CRH</code> + <code>AFIO</code>) khác hẳn các họ STM32 mới, ngoại vi USB và CAN trên F103 dùng chung đúng một vùng SRAM đệm 512 byte (nên <strong>không thể</strong> chạy đồng thời USB và CAN!), và thị trường F103 đầy chip nhái. Với thiết kế mới, hãy chọn <strong>STM32G0</strong> (tiết kiệm) hoặc <strong>STM32F4</strong> (hiệu năng). (2) Ngay cả trên <code>STM32F4</code> có FPU phần cứng, FPU chỉ tăng tốc kiểu <strong><code>float</code> 32 bit (độ chính xác đơn)</strong> — nếu bạn viết hằng số <code>3.14</code> thay vì <code>3.14f</code> trong C, trình biên dịch âm thầm nâng phép tính lên kiểu <code>double</code> 64 bit giả lập bằng phần mềm chậm gấp chục lần! Và nhớ sự cố <strong>tên lửa Ariane 5 chuyến bay 501 (4/6/1996)</strong>: tên lửa tự huỷ chỉ vì lỗi tràn khi ép kiểu số thực 64 bit sang số nguyên 16 bit không kiểm tra biên — phần cứng tính nhanh vẫn bắt buộc phải dùng kiểu nguyên chuẩn <code>stdint.h</code> và kiểm tra tràn cẩn thận.</p></div>

<p><strong>Chú giải cú pháp C nhanh (Demo 01):</strong> hàm <code>strncmp(part, "STM32", 5)</code> chỉ so sánh đúng 5 ký tự đầu của chuỗi C (trả về <code>0</code> nếu giống hệt), còn <code>char series[4] = {part[6], part[7], part[8], '&#92;0'};</code> cắt lấy 3 ký tự mã dòng rồi gắn ký tự kết thúc chuỗi bắt buộc <code>'&#92;0'</code>. Lưu ý quan trọng: mục <code>[3]</code> trong Demo 01 dùng <strong>mô hình giả định minh hoạ</strong> (giả định <code>55 chu kỳ/phép</code> khi giả lập số thực bằng phần mềm vs <code>3 chu kỳ/phép</code> khi có FPU phần cứng cho 24 phép tính <code>float</code> ở tần số 1 kHz) — con số thật trên mạch phụ thuộc cờ tối ưu biên dịch và bộ nhớ chờ (wait state), nên khi làm thật bạn luôn đo bằng timer phần cứng hoặc bộ đếm chu kỳ <code>DWT-&gt;CYCCNT</code>.</p>
<p><strong>Chạy thử từng bước (Demo 01).</strong> Biên dịch và chạy <code>chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</code> trên máy tính để xem bảng datasheet 4 họ F0/G0/F1/F4, giải mã tự động 5 mã chip STM32 và so sánh tải CPU khi có/không có FPU:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32 chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c -lm</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct {
    const char *part;
    const char *family;
    const char *core;
    uint16_t max_mhz;
    uint8_t has_fpu;
    uint8_t nvic_levels;
    uint16_t flash_kb;
    uint16_t sram_kb;
    const char *status;
} Stm32Spec;

static const Stm32Spec STM32_LIST[] = {
    {"STM32F030R8T6", "F0", "Cortex-M0",   48, 0,  4,  64,   8, "Cu (thay bang G0)"},
    {"STM32G071RBT6", "G0", "Cortex-M0+",  64, 0,  4, 128,  36, "Hien dai, tiet kiem"},
    {"STM32F103C8T6", "F1", "Cortex-M3",   72, 0, 16,  64,  20, "Kinh dien (Blue Pill)"},
    {"STM32F411CEU6", "F4", "Cortex-M4F", 100, 1, 16, 512, 128, "Manh, nho (Black Pill)"},
    {"STM32F446RET6", "F4", "Cortex-M4F", 180, 1, 16, 512, 128, "Hieu nang (Nucleo-64)"}
};

static const char *decode_pins(char c) {
    switch (c) {
        case 'F': return "20 chan";
        case 'G': return "28 chan";
        case 'K': return "32 chan";
        case 'T': return "36 chan";
        case 'C': return "48 chan";
        case 'R': return "64 chan";
        case 'V': return "100 chan";
        case 'Z': return "144 chan";
        default:  return "Khac/tra datasheet";
    }
}

static const char *decode_flash(char c) {
    switch (c) {
        case '4': return "16 KB";
        case '6': return "32 KB";
        case '8': return "64 KB";
        case 'B': return "128 KB";
        case 'C': return "256 KB";
        case 'E': return "512 KB";
        case 'G': return "1024 KB";
        default:  return "Khac/tra datasheet";
    }
}

static const char *decode_pkg(char c) {
    switch (c) {
        case 'P': return "TSSOP";
        case 'T': return "LQFP";
        case 'U': return "UFQFPN";
        case 'H': return "BGA";
        default:  return "Khac";
    }
}

static const char *decode_temp(char c) {
    switch (c) {
        case '6': return "-40..+85 C (cong nghiep)";
        case '7': return "-40..+105 C (mo rong)";
        case '3': return "-40..+125 C (khac nghiet)";
        default:  return "Khac";
    }
}

static void decode_stm32_part(const char *part) {
    if (strncmp(part, "STM32", 5) != 0 || strlen(part) &lt; 13) {
        printf("%-14s -&gt; Ma khong dung khuon 13 ky tu STM32!&#92;n", part);
        return;
    }
    char line_type = part[5];      <span class="tok-comment">// F, G, L, H...</span>
    char series[4] = {part[6], part[7], part[8], '&#92;0'};
    char pin_code  = part[9];
    char fl_code   = part[10];
    char pkg_code  = part[11];
    char tmp_code  = part[12];

    printf("%-14s -&gt; Ho %c%c | Dong %c%s | %-8s | Flash %-7s | Vo %-6s | Nhiet %s&#92;n",
           part, line_type, series[0], line_type, series,
           decode_pins(pin_code), decode_flash(fl_code),
           decode_pkg(pkg_code), decode_temp(tmp_code));
}

int main(void) {
    printf("=== DEMO 01: HO STM32 (F0/G0/F1/F4), GIAI MA TEN CHIP &amp; HIEU NANG FPU ===&#92;n&#92;n");

    printf("[1] Bang thong so datasheet dai dien 4 ho F0, G0, F1, F4&#92;n");
    printf("%-14s | Ho | %-10s | MHz | FPU | NVIC | Flash | SRAM | Vai tro&#92;n",
           "Ma chip", "Loi ARM");
    printf("---------------+----+------------+-----+-----+------+-------+------+------------------------&#92;n");
    const size_t n = sizeof(STM32_LIST) / sizeof(STM32_LIST[0]);
    for (size_t i = 0; i &lt; n; i++) {
        const Stm32Spec *s = &amp;STM32_LIST[i];
        printf("%-14s | %2s | %-10s | %3u | %3s |  %2u  | %3uKB | %3uKB| %s&#92;n",
               s-&gt;part, s-&gt;family, s-&gt;core, s-&gt;max_mhz,
               s-&gt;has_fpu ? "Co" : "Kh", s-&gt;nvic_levels,
               s-&gt;flash_kb, s-&gt;sram_kb, s-&gt;status);
    }

    printf("&#92;n[2] Giai ma tu dong 5 ma chip STM32 pho bien&#92;n");
    const char *samples[] = {
        "STM32F030F4P6", "STM32G071RBT6", "STM32F103C8T6",
        "STM32F411CEU6", "STM32F446RET6"
    };
    for (size_t i = 0; i &lt; 5; i++) {
        decode_stm32_part(samples[i]);
    }

    printf("&#92;n[3] Mo hinh gia dinh minh hoa: vong lap PID + loc bu float 32-bit o tan so 1 kHz&#92;n");
    printf("Gia dinh: 1 chu ky tinh gom 24 phep tinh float (nhan/cong/chia). Khong FPU ~55 chu ky/phep; co FPU ~3 chu ky/phep.&#92;n");
    const uint32_t float_ops_per_tick = 24u;
    const uint32_t tick_hz = 1000u;
    const uint32_t cyc_soft_fp = 55u;
    const uint32_t cyc_hard_fpu = 3u;
    for (size_t i = 0; i &lt; n; i++) {
        const Stm32Spec *s = &amp;STM32_LIST[i];
        uint32_t cyc_per_op = s-&gt;has_fpu ? cyc_hard_fpu : cyc_soft_fp;
        uint32_t cyc_tick = float_ops_per_tick * cyc_per_op;
        double us_tick = (double)cyc_tick / (double)s-&gt;max_mhz;
        double cpu_pct = (double)(cyc_tick * tick_hz) * 100.0 / ((double)s-&gt;max_mhz * 1e6);
        printf("%-14s (%-10s @ %3u MHz) -&gt; %4u chu ky/tick | %5.2f us | chiem %5.3f%% CPU&#92;n",
               s-&gt;part, s-&gt;core, s-&gt;max_mhz, cyc_tick, us_tick, cpu_pct);
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 01: HO STM32 (F0/G0/F1/F4), GIAI MA TEN CHIP &amp; HIEU NANG FPU ===

[1] Bang thong so datasheet dai dien 4 ho F0, G0, F1, F4
Ma chip        | Ho | Loi ARM    | MHz | FPU | NVIC | Flash | SRAM | Vai tro
---------------+----+------------+-----+-----+------+-------+------+------------------------
STM32F030R8T6  | F0 | Cortex-M0  |  48 |  Kh |   4  |  64KB |   8KB| Cu (thay bang G0)
STM32G071RBT6  | G0 | Cortex-M0+ |  64 |  Kh |   4  | 128KB |  36KB| Hien dai, tiet kiem
STM32F103C8T6  | F1 | Cortex-M3  |  72 |  Kh |  16  |  64KB |  20KB| Kinh dien (Blue Pill)
STM32F411CEU6  | F4 | Cortex-M4F | 100 |  Co |  16  | 512KB | 128KB| Manh, nho (Black Pill)
STM32F446RET6  | F4 | Cortex-M4F | 180 |  Co |  16  | 512KB | 128KB| Hieu nang (Nucleo-64)

[2] Giai ma tu dong 5 ma chip STM32 pho bien
STM32F030F4P6  -&gt; Ho F0 | Dong F030 | 20 chan  | Flash 16 KB   | Vo TSSOP  | Nhiet -40..+85 C (cong nghiep)
STM32G071RBT6  -&gt; Ho G0 | Dong G071 | 64 chan  | Flash 128 KB  | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)
STM32F103C8T6  -&gt; Ho F1 | Dong F103 | 48 chan  | Flash 64 KB   | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)
STM32F411CEU6  -&gt; Ho F4 | Dong F411 | 48 chan  | Flash 512 KB  | Vo UFQFPN | Nhiet -40..+85 C (cong nghiep)
STM32F446RET6  -&gt; Ho F4 | Dong F446 | 64 chan  | Flash 512 KB  | Vo LQFP   | Nhiet -40..+85 C (cong nghiep)

[3] Mo hinh gia dinh minh hoa: vong lap PID + loc bu float 32-bit o tan so 1 kHz
Gia dinh: 1 chu ky tinh gom 24 phep tinh float (nhan/cong/chia). Khong FPU ~55 chu ky/phep; co FPU ~3 chu ky/phep.
STM32F030R8T6  (Cortex-M0  @  48 MHz) -&gt; 1320 chu ky/tick | 27.50 us | chiem 2.750% CPU
STM32G071RBT6  (Cortex-M0+ @  64 MHz) -&gt; 1320 chu ky/tick | 20.62 us | chiem 2.062% CPU
STM32F103C8T6  (Cortex-M3  @  72 MHz) -&gt; 1320 chu ky/tick | 18.33 us | chiem 1.833% CPU
STM32F411CEU6  (Cortex-M4F @ 100 MHz) -&gt;   72 chu ky/tick |  0.72 us | chiem 0.072% CPU
STM32F446RET6  (Cortex-M4F @ 180 MHz) -&gt;   72 chu ky/tick |  0.40 us | chiem 0.040% CPU</div>
<p>Nhìn cú nhảy ở mục <code>[3]</code>: trong mô hình minh hoạ 24 phép tính <code>float</code> mỗi nhịp, có thêm FPU phần cứng kéo thời gian tính từ <code>18,33 &mu;s</code> trên <code>STM32F103</code> xuống còn <code>0,40 &mu;s</code> trên <code>STM32F446</code> — nhanh gấp hơn <strong>45 lần</strong>! Nếu nâng vòng điều khiển động cơ không chổi than lên 20 kHz (mỗi chu kỳ chỉ có <code>50 &mu;s</code>), tính số thực bằng phần mềm ngốn quá nửa CPU của <code>STM32F0</code>, trong khi <code>STM32F446</code> tốn chưa tới <code>1%</code>!</p>

<h3>2. Board phát triển STM32: Blue Pill hay Nucleo — chọn sai tốn cả tuần gỡ lỗi</h3>
<p>Khi nào sau này bạn muốn mua board STM32 thật để nghịch (nhắc lại: ngay lúc này bạn <em>chưa cần mua phần cứng</em> — toàn bộ bài này làm sạch sẽ trên máy tính và Wokwi!), bạn sẽ đụng ngay hai cái tên nổi tiếng nhất: board xanh nhỏ xíu <strong>Blue Pill</strong> và board trắng chính hãng ST mang tên <strong>Nucleo</strong> (cùng "người anh em" gọn mạnh là Black Pill <code>STM32F411</code>).</p>
<p><strong>Liên tưởng đời thường.</strong> Mua một board <strong>Blue Pill</strong> giống mua một bộ khung xe máy tháo rời ngoài chợ: rẻ, nhỏ gọn bỏ túi được — nhưng không có đồng hồ công-tơ-mét, không có cổng chẩn đoán lỗi, muốn khởi động phải câu thêm cục kích rời bằng dây ngoài, và rất dễ dính lốc máy "nhái" dập chữ y như thật. Còn mua một board <strong>STM32 Nucleo</strong> chính hãng giống cầm chiếc xe thử nghiệm của nhà máy: 100% chip chính hãng ST, tích hợp sẵn máy chẩn đoán <strong>ST-Link</strong> ngay ở phần đầu trên (chỉ cắm đúng một sợi cáp USB là vừa cấp nguồn, vừa nạp code, vừa đặt breakpoint gỡ lỗi, vừa có cổng Serial), lại có sẵn hai hàng chân cắm khớp cả shield Arduino UNO bạn từng học ở IOT102!</p>
<p><em>Hình trên (khi hiển thị ảnh): bên trái là board Blue Pill (mạch xanh nhỏ hẹp phải câu 4 sợi dây cắm sang cục nạp ST-Link rời bên ngoài); bên phải là board STM32 Nucleo-64 trắng chính hãng (tích hợp sẵn mạch ST-Link có rãnh bẻ ở đầu trên, nút Reset/User, và hai lớp hàng chân Arduino + ST Morpho).</em></p>

<table>
<thead><tr><th>Tiêu chí</th><th>Blue Pill (<code>STM32F103C8T6</code>)</th><th>Black Pill (<code>STM32F411CEU6</code>)</th><th>STM32 Nucleo-64 (vd <code>NUCLEO-F446RE</code>, <code>NUCLEO-G071RB</code>)</th></tr></thead>
<tbody>
<tr><td><strong>Nhà sản xuất</strong></td><td>Bên thứ ba làm đại trà</td><td>Bên thứ ba (phổ biến nhất là WeAct Studio)</td><td><strong>Chính hãng STMicroelectronics</strong></td></tr>
<tr><td><strong>Mạch nạp / gỡ lỗi tích hợp</strong></td><td><strong>Không có</strong> — phải mua rời ST-Link V2 + câu 4 dây</td><td><strong>Không có</strong> — nạp USB DFU sẵn, nhưng debug SWD vẫn cần ST-Link rời</td><td><strong>Tích hợp sẵn ST-Link</strong> (nạp + gỡ lỗi SWD + UART VCP trên đúng 1 dây USB!)</td></tr>
<tr><td><strong>Độ tin cậy con chip</strong></td><td>Rủi ro cao dính <strong>chip nhái</strong> (<code>CS32/CKS32/GD32</code>)</td><td>Thường là chip ST thật nếu mua chỗ uy tín</td><td><strong>100% chip ST thật</strong> + sơ đồ nguyên lý chuẩn</td></tr>
<tr><td><strong>Hàng chân mở rộng</strong></td><td>2&times;20 chân cắm breadboard</td><td>2&times;20 chân breadboard + cổng USB-C</td><td>Hàng chân chuẩn <strong>Arduino UNO R3</strong> + hàng <strong>ST Morpho</strong> đủ mọi chân</td></tr>
<tr><td><strong>LED trên board &amp; tật riêng</strong></td><td><code>PC13</code> tích cực mức THẤP (dòng yếu); hay hàn sai trở <code>R10</code> USB</td><td><code>PC13</code> tích cực mức THẤP; cổng USB-C sạch</td><td><code>PA5</code> tích cực mức CAO (đa số Nucleo-64) + nút User <code>PC13</code></td></tr>
<tr><td><strong>Hợp việc gì nhất?</strong></td><td>Mạch nhỏ giá rẻ khi bạn đã có ST-Link và biết kiểm chip</td><td>Robot/PID cần nhỏ gọn, mạnh, USB-C</td><td><strong>Board STM32 đầu tiên TỐT NHẤT</strong> để học, làm đồ án và thử nghiệm ở công ty</td></tr>
</tbody>
</table>

<h4>2.1 Bốn cái bẫy thực tế của Blue Pill — giải thích bằng vật lý và thanh ghi</h4>
<ol>
<li><strong>Chip nhái / chip giả (counterfeit / clone):</strong> từ đợt thiếu chip 2020–2023, nhiều xưởng hàn các chip nhái tương thích chân (<code>CS32F103</code>, <code>CKS32F103</code>, <code>GD32F103</code>) lên Blue Pill rồi khắc laser nhãn <code>STM32F103C8T6</code>. Khi cắm mạch nạp SWD, chip STM32F103 thật trả về mã nhận diện cổng gỡ lỗi <code>IDCODE = 0x1BA01477</code>; rất nhiều chip nhái trả về <code>0x2BA01477</code> làm OpenOCD hay STM32CubeIDE báo lỗi từ chối nạp — hoặc tệ hơn là nạp được nhưng dính lỗi lạ ở ADC/I2C khiến bạn mất cả tuần tìm lỗi vô ích!</li>
<li><strong>Cái bẫy điện trở kéo USB <code>R10 = 10 k&Omega;</code> khét tiếng:</strong> chuẩn USB 2.0 Full-Speed báo với máy tính "tôi vừa cắm vào!" bằng cách kéo dây <code>D+</code> (chân <code>PA12</code>) lên <code>3,3 V</code> qua điện trở <strong><code>1,5 k&Omega;</code></strong>, tạo cầu chia áp với điện trở kéo xuống <code>15 k&Omega;</code> trong cổng USB máy tính. Nhiều lô Blue Pill giá rẻ hàn nhầm trở <strong><code>10 k&Omega;</code></strong> (ghi mã <code>103</code>) vào vị trí <code>R10</code>! Áp công thức cầu chia áp từ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>: <code>V_D+ = 3,3 &times; 15 / (15 + 10) = 1,98 V</code> — <strong>thấp hơn ngưỡng nhận mức CAO tối thiểu <code>V_IH = 2,0 V</code> của USB</strong>! Đúng một con điện trở sai lý giải vì sao hàng nghìn bạn cắm Blue Pill vào laptop mà máy tính im re không nhận cổng USB.</li>
<li><strong>Không có mạch gỡ lỗi đi kèm:</strong> cắm cáp micro-USB của Blue Pill vào laptop KHÔNG tự nạp code được ngay (F103 không có USB DFU bootloader từ nhà máy!). Bạn phải nối 4 dây từ cục <strong>ST-Link V2</strong> rời (<code>SWDIO, SWCLK, GND, 3.3V</code>) hoặc gạt jumper <code>BOOT0 = 1</code> + cắm mạch USB-UART. Trên Nucleo, ST-Link đã hàn sẵn trên nửa trên (có rãnh để bẻ rời khi cần) — một sợi USB duy nhất cấp nguồn, nạp code, đặt breakpoint (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">bài 12.5</a>) và mở Serial Monitor!</li>
<li><strong>Đèn LED <code>PC13</code> tích cực mức THẤP (active-LOW) và dòng rất yếu:</strong> trên Blue Pill, LED nối từ <code>3,3 V</code> qua điện trở vào <code>PC13</code>, nên ghi mức <code>0</code> đèn mới <strong>SÁNG</strong>, ghi <code>1</code> đèn <strong>TẮT</strong> — hơn nữa theo datasheet STM32F103, ba chân <code>PC13/PC14/PC15</code> thuộc vùng nguồn dự phòng (backup domain) chỉ chịu dòng khoảng <strong>~3 mA</strong>!</li>
</ol>

<div class="callout danger"><p><strong>An toàn điện — mức logic 3,3 V của STM32, chân <code>FT</code> chịu 5 V, giới hạn dòng và tải công suất lớn!</strong> Mọi chip STM32 chạy nguồn <strong><code>3,3 V</code></strong> (dải <code>VDD</code> hoạt động: <strong>F1: 2,0–3,6 V; G0: 1,7–3,6 V; F4: khoảng 1,7/1,8–3,6 V tuỳ chip</strong> và cấu hình giám sát nguồn). Khác ESP32 (mọi chân cấm tuyệt đối 5 V), nhiều chân số của STM32 được ghi chữ <strong><code>FT</code> (Five-volt Tolerant — chịu được áp 5 V)</strong> trong bảng chân datasheet — nghĩa là chúng chỉ nhận an toàn tín hiệu <em>ngõ vào số</em> <code>5 V</code> <strong>khi chip đang có nguồn (<code>VDD = 3,3 V</code>) VÀ đã TẮT điện trở kéo lên/xuống nội</strong> (tuyệt đối không bật <code>INPUT_PULLUP</code> / <code>INPUT_PULLDOWN</code>, vì giới hạn datasheet chỉ cho phép áp vào vượt <code>VDD + 0,3 V</code> khi tắt pull nội; còn khi xuất ra chân vẫn ở mức <code>3,3 V</code>!). Trong khi đó, các chân ghi <code>TC</code> hay <code>TT</code> (chân 3,3 V thường — bao gồm <em>mọi</em> chân ADC và cả <code>PB5</code> trên <code>STM32F103C8</code>!) <strong>KHÔNG</strong> chịu được 5 V — đưa 5 V vào là cháy ngay! <strong>Giới hạn dòng:</strong> mức tối đa tuyệt đối mỗi chân GPIO STM32 thường là <strong>&plusmn;25 mA</strong> (xem đúng datasheet, vd STM32F103 DS5319 Bảng 6; tổng dòng cả chip <code>I_VDD</code> giới hạn ~120–150 mA), thực tế nên giữ mỗi chân <strong>&le; 8–10 mA</strong>. Tuyệt đối không nối thẳng cuộn dây relay, van điện từ hay động cơ DC vào chân STM32 (phải qua MOSFET/BJT + diode dập xung, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>), chú ý chống tĩnh điện (ESD) và an toàn pin LiPo, và <strong>tuyệt đối không tự đụng điện lưới 220 V AC</strong> khi chưa có module relay cách ly quang và người hướng dẫn (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "chân <code>FT</code> chịu được 5 V nghĩa là cắm 5 V tuỳ ý, kể cả khi bật pull-up, chưa cấp nguồn, hay đang ở chế độ ADC!"</strong> Lỗi này đốt hỏng hàng loạt board Nucleo và Blue Pill mỗi học kỳ. Hãy kiểm đủ ba quy tắc datasheet trước khi đưa <code>5 V</code> vào chân STM32: (1) Luôn tra đúng bảng chân của đúng mã chip — trên <code>STM32F103C8</code> (DS5319), <em>không có bất kỳ</em> chân ADC nào (<code>PA0..PA7</code>, <code>PB0</code>, <code>PB1</code>) và cả <code>PB5</code> là <code>FT</code>; (2) Ngay cả với chân thực sự là <code>FT</code> (như <code>PA10</code> hay <code>PB6</code> trên <code>F103C8</code>), khả năng chịu 5 V <strong>CHỈ áp dụng ở chế độ ngõ vào SỐ khi chip đang có nguồn (<code>VDD = 3,3 V</code>) và đã TẮT điện trở kéo lên/xuống nội</strong> (không bật <code>INPUT_PULLUP</code> / <code>INPUT_PULLDOWN</code>); (3) Trên các họ mới hơn nơi một chân có ADC lại được ghi <code>FT</code> ở chế độ số (ví dụ <code>PB0</code> trên <code>STM32F446</code>/<code>F411</code>), ngay khoảnh khắc bạn chuyển chân đó sang chế độ <strong>tương tự / ADC</strong>, công tắc analog bên trong nối thẳng sang đường nguồn <code>VDDA</code> (<code>3,3 V</code>) — đưa <code>5 V</code> vào làm kết quả bão hoà cứng ở <code>4095</code> và bơm dòng phá hỏng khối ADC! Với mọi cảm biến analog 5 V, luôn dùng cầu chia áp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>) hạ xuống nằm gọn trong <code>0..3,3 V</code>.</p></div>

<p><strong>Góc bên trong chip — thanh ghi căn cước ARM <code>SCB-&gt;CPUID</code> ở địa chỉ <code>0xE000ED00</code>.</strong> Mọi chip ARM Cortex-M trên thế giới — dù là STM32F0, G0, F1, F4, NXP, Nordic hay Raspberry Pi RP2040 — đều đặt một thanh ghi căn cước 32 bit chỉ-đọc ở đúng địa chỉ <strong><code>0xE000ED00</code></strong>. Các bit <code>[31:24]</code> ghi tên nhà thiết kế lõi (<code>0x41</code> = mã ASCII chữ <code>'A'</code> của ARM) và các bit <code>[15:4]</code> ghi mã lõi 12 bit (<code>0xC20</code> = M0, <code>0xC60</code> = M0+, <code>0xC23</code> = M3, <code>0xC24</code> = M4). Lát nữa ở mục 🔌 Wokwi bạn sẽ tự tay đọc sống địa chỉ này trên một chip Cortex-M0+ mô phỏng!</p>
<p><strong>Chạy thử từng bước (Demo 02).</strong> Biên dịch và chạy <code>chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</code> để giải mã thanh ghi <code>CPUID</code>, kiểm tra <code>IDCODE</code> chip thật/nhái, tính cầu chia áp bẫy trở <code>R10</code> của Blue Pill và chạy bộ kiểm an toàn chân <code>FT</code>:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c -lm</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// Giai ma thanh ghi SCB-&gt;CPUID (dia chi co dinh 0xE000ED00 tren moi ARM Cortex-M)</span>
static void decode_cpuid(const char *label, uint32_t cpuid) {
    uint32_t impl = (cpuid &gt;&gt; 24) &amp; 0xFFu;
    uint32_t var  = (cpuid &gt;&gt; 20) &amp; 0x0Fu;
    uint32_t arch = (cpuid &gt;&gt; 16) &amp; 0x0Fu;
    uint32_t part = (cpuid &gt;&gt;  4) &amp; 0xFFFu;
    uint32_t rev  =  cpuid        &amp; 0x0Fu;

    const char *core_name = "Khac";
    if (part == 0xC20u) core_name = "Cortex-M0";
    else if (part == 0xC60u) core_name = "Cortex-M0+";
    else if (part == 0xC23u) core_name = "Cortex-M3";
    else if (part == 0xC24u) core_name = "Cortex-M4";

    printf("%-18s | CPUID=0x%08X | Impl=0x%02X (%s) | Arch=0x%X | Part=0x%03X (%-10s) | r%up%u&#92;n",
           label, cpuid, impl, (impl == 0x41u ? "ARM" : "Khac"), arch, part, core_name, var, rev);
}

static void check_swd_idcode(const char *board, uint32_t idcode) {
    const char *verdict;
    if (idcode == 0x1BA01477u) {
        verdict = "KHOP STM32F103 chinh hang (SW-DP v1)";
    } else if (idcode == 0x2BA01477u) {
        verdict = "CANH BAO: dau hieu chip nhai pho bien (VD: CS32/CKS32)!";
    } else {
        verdict = "IDCODE khac -- tra dung datasheet ho chip";
    }
    printf("%-22s | IDCODE=0x%08X -&gt; %s&#92;n", board, idcode, verdict);
}

typedef enum { PIN_FT, PIN_TC_3V3_ONLY } PinType;
typedef enum { MODE_DIGITAL_IN, MODE_ANALOG_ADC, MODE_DIGITAL_OUT } PinMode;

static void lint_stm32_pin(const char *pin, PinType ptype, PinMode mode,
                           double ext_v, double load_ma) {
    const char *status = "AN TOAN";
    const char *reason = "Nam trong gioi han datasheet.";

    if (mode == MODE_DIGITAL_OUT) {
        if (load_ma &gt; 25.0) {
            status = "NGUY HIEM";
            reason = "Vuot muc tuyet doi 25 mA/chan -- phai dung MOSFET/BJT!";
        } else if (load_ma &gt; 10.0) {
            status = "CANH BAO";
            reason = "Chay duoc nhung nen giu &lt;= 8..10 mA de tranh sut ap/nong chip.";
        }
    } else if (mode == MODE_ANALOG_ADC) {
        if (ext_v &gt; 3.3) {
            status = "NGUY HIEM";
            reason = "Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).";
        }
    } else { <span class="tok-comment">// MODE_DIGITAL_IN</span>
        if (ext_v &gt; 5.5) {
            status = "NGUY HIEM";
            reason = "Vuot ca muc chan FT -- bat buoc chia ap hoac cach ly!";
        } else if (ext_v &gt; 3.6 &amp;&amp; ptype == PIN_TC_3V3_ONLY) {
            status = "NGUY HIEM";
            reason = "Chan 3.3 V thuong (TC/TT) KHONG chiu 5 V -- chay diode bao ve!";
        } else if (ext_v &gt; 3.6 &amp;&amp; ptype == PIN_FT) {
            status = "AN TOAN (FT)";
            reason = "Chan FT chiu 5 V so khi VDD = 3.3 V va TAT pull-up/pull-down noi.";
        }
    }

    const char *mstr = (mode == MODE_DIGITAL_IN) ? "DigIn " :
                       (mode == MODE_ANALOG_ADC) ? "ADC   " : "DigOut";
    printf("%-18s | %-4s | %s | V=%4.1fV I=%5.1fmA -&gt; %-13s | %s&#92;n",
           pin, (ptype == PIN_FT ? "FT" : "3V3"), mstr, ext_v, load_ma, status, reason);
}

int main(void) {
    printf("=== DEMO 02: GIAI MA CPUID, BAY BLUE PILL (CLONE &amp; R10) VA CHAN FT 5V ===&#92;n&#92;n");

    printf("[1] Giai ma thanh ghi ARM SCB-&gt;CPUID tai dia chi co dinh 0xE000ED00&#92;n");
    decode_cpuid("STM32F0 (F030)",    0x410CC200u);
    decode_cpuid("STM32G0 / RP2040",  0x410CC601u);
    decode_cpuid("STM32F1 (F103)",    0x411FC231u);
    decode_cpuid("STM32F4 (F446)",    0x410FC241u);

    printf("&#92;n[2] Kiem tra SWD DP IDCODE (phan biet STM32F103 that vs chip clone tren Blue Pill)&#92;n");
    check_swd_idcode("Nucleo / F103 that", 0x1BA01477u);
    check_swd_idcode("Blue Pill gia re",   0x2BA01477u);

    printf("&#92;n[3] Bay dien tro keo R10 tren chan USB D+ (PA12) cua Blue Pill (chia ap voi R_host = 15 kOhm)&#92;n");
    printf("Cong thuc: V_D+ = 3.3 V * 15 kOhm / (15 kOhm + R10) | Nguong VIH toi thieu USB = 2.00 V&#92;n");
    const double r10_vals[] = {1.5, 4.7, 10.0};
    for (size_t i = 0; i &lt; 3; i++) {
        double r10 = r10_vals[i];
        double v_dp = 3.3 * 15.0 / (15.0 + r10);
        const char *verdict = (v_dp &gt;= 2.8) ? "DAT CHUAN USB" :
                              (v_dp &gt;= 2.0) ? "CHAP CHON (bien thap)" :
                                              "LOI! Duoi 2.0V -- PC khong nhan USB!";
        printf("R10 = %4.1f kOhm -&gt; V_D+ = %.2f V -&gt; %s&#92;n", r10, v_dp, verdict);
    }

    printf("&#92;n[4] Bo kiem an toan chan STM32 (F103C8 DS5319; rieng PB0 ghi ro vi du F4 FT nhung o ADC)&#92;n");
    <span class="tok-comment">// Luu y datasheet STM32F103C8 (DS5319): PA10 (USART1_RX) la FT; PA0, PA4, PA5, PB0, PB1, PB5 KHONG phai FT!</span>
    <span class="tok-comment">// Tren F103C8 moi chan ADC deu la 3.3V thuong; vi du "FT nhung che do ADC" dung PB0 tren STM32F4 (vd F446/F411).</span>
    lint_stm32_pin("PA10 (USART1_RX)", PIN_FT,          MODE_DIGITAL_IN,  5.0,   0.0);
    lint_stm32_pin("PA0 (F103 ADC0)",  PIN_TC_3V3_ONLY, MODE_ANALOG_ADC,  5.0,   0.0);
    lint_stm32_pin("PB0 (F4 FT-&gt;ADC)", PIN_FT,          MODE_ANALOG_ADC,  5.0,   0.0);
    lint_stm32_pin("PA4 (F103 3V3)",   PIN_TC_3V3_ONLY, MODE_DIGITAL_IN,  5.0,   0.0);
    lint_stm32_pin("PA5 (LED 330R)",   PIN_TC_3V3_ONLY, MODE_DIGITAL_OUT, 3.3,   4.0);
    lint_stm32_pin("PB5 (relay F103)", PIN_TC_3V3_ONLY, MODE_DIGITAL_OUT, 3.3,  70.0);

    return 0;
}</code></pre>
<div class="out">=== DEMO 02: GIAI MA CPUID, BAY BLUE PILL (CLONE &amp; R10) VA CHAN FT 5V ===

[1] Giai ma thanh ghi ARM SCB-&gt;CPUID tai dia chi co dinh 0xE000ED00
STM32F0 (F030)     | CPUID=0x410CC200 | Impl=0x41 (ARM) | Arch=0xC | Part=0xC20 (Cortex-M0 ) | r0p0
STM32G0 / RP2040   | CPUID=0x410CC601 | Impl=0x41 (ARM) | Arch=0xC | Part=0xC60 (Cortex-M0+) | r0p1
STM32F1 (F103)     | CPUID=0x411FC231 | Impl=0x41 (ARM) | Arch=0xF | Part=0xC23 (Cortex-M3 ) | r1p1
STM32F4 (F446)     | CPUID=0x410FC241 | Impl=0x41 (ARM) | Arch=0xF | Part=0xC24 (Cortex-M4 ) | r0p1

[2] Kiem tra SWD DP IDCODE (phan biet STM32F103 that vs chip clone tren Blue Pill)
Nucleo / F103 that     | IDCODE=0x1BA01477 -&gt; KHOP STM32F103 chinh hang (SW-DP v1)
Blue Pill gia re       | IDCODE=0x2BA01477 -&gt; CANH BAO: dau hieu chip nhai pho bien (VD: CS32/CKS32)!

[3] Bay dien tro keo R10 tren chan USB D+ (PA12) cua Blue Pill (chia ap voi R_host = 15 kOhm)
Cong thuc: V_D+ = 3.3 V * 15 kOhm / (15 kOhm + R10) | Nguong VIH toi thieu USB = 2.00 V
R10 =  1.5 kOhm -&gt; V_D+ = 3.00 V -&gt; DAT CHUAN USB
R10 =  4.7 kOhm -&gt; V_D+ = 2.51 V -&gt; CHAP CHON (bien thap)
R10 = 10.0 kOhm -&gt; V_D+ = 1.98 V -&gt; LOI! Duoi 2.0V -- PC khong nhan USB!

[4] Bo kiem an toan chan STM32 (F103C8 DS5319; rieng PB0 ghi ro vi du F4 FT nhung o ADC)
PA10 (USART1_RX)   | FT   | DigIn  | V= 5.0V I=  0.0mA -&gt; AN TOAN (FT)  | Chan FT chiu 5 V so khi VDD = 3.3 V va TAT pull-up/pull-down noi.
PA0 (F103 ADC0)    | 3V3  | ADC    | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).
PB0 (F4 FT-&gt;ADC)   | FT   | ADC    | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Che do ADC KHONG chiu 5V du la chan FT! Max = VDDA (3.3 V).
PA4 (F103 3V3)     | 3V3  | DigIn  | V= 5.0V I=  0.0mA -&gt; NGUY HIEM     | Chan 3.3 V thuong (TC/TT) KHONG chiu 5 V -- chay diode bao ve!
PA5 (LED 330R)     | 3V3  | DigOut | V= 3.3V I=  4.0mA -&gt; AN TOAN       | Nam trong gioi han datasheet.
PB5 (relay F103)   | 3V3  | DigOut | V= 3.3V I= 70.0mA -&gt; NGUY HIEM     | Vuot muc tuyet doi 25 mA/chan -- phai dung MOSFET/BJT!</div>

<h3>3. Bên trong chip: bộ điều khiển ngắt NVIC — trái tim thời gian thực của ARM Cortex-M</h3>
<p>↪ <strong>Đã học ở bài trước:</strong> bạn đã biết gọi <code>attachInterrupt()</code> trên Arduino UNO ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 Bài 8.2</a>, rồi đi sâu vào thanh ghi <code>SREG</code>, lệnh <code>cli()/sei()</code> và bảng vector ngắt AVR ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>. Hãy nhớ giới hạn lớn của AVR: hễ ATmega328P bước vào <em>bất kỳ</em> hàm ISR nào, phần cứng tự xoá cờ ngắt toàn cục <code>I = 0</code>. Nếu một ngắt đọc byte UART chậm đang chạy mà đúng lúc đó chân báo quá dòng động cơ (dừng khẩn cấp) kích hoạt, sự cố khẩn cấp đành xếp hàng đứng chờ ngắt UART chạy xong!</p>
<p><strong>Liên tưởng đời thường — tiệm cắt tóc một ghế vs bàn phân loại cấp cứu bệnh viện.</strong> Bộ ngắt của AVR giống <em>tiệm cắt tóc một ghế</em>: đã có khách ngồi lên ghế thì dù trưởng phòng cứu hoả chạy tới cũng phải đứng chờ bên ngoài. Còn <strong>NVIC (Nested Vectored Interrupt Controller — Bộ điều khiển ngắt vector lồng nhau)</strong> trên ARM Cortex-M giống <em>bàn điều phối phòng cấp cứu gắn thẳng trong silic</em>: mỗi nguồn ngắt đeo một thẻ số độ khẩn cấp. Nếu ca thường ưu tiên 5 (nhận byte UART) đang nằm trên bàn mà ca cấp cứu ưu tiên 0 (ngắt khẩn quá dòng động cơ) ập vào, NVIC <strong>tự động đóng băng ca ưu tiên 5 bằng phần cứng</strong>, xử lý ngay ca ưu tiên 0, rồi thả tay quay lại đúng dòng lệnh đang dang dở của ca ưu tiên 5!</p>
<p><em>Hình trên (khi hiển thị ảnh): khung trên — kiểu ngắt phẳng như AVR làm sự kiện khẩn màu đỏ bị kẹt đứng chờ ngắt thường màu xanh chạy hết; khung dưới — NVIC của Cortex-M lập tức ngắt lồng nhảy lên xử lý sự kiện đỏ, quay lại chạy nốt ngắt xanh, rồi chuyển nối đuôi (tail-chaining) thẳng sang ngắt màu hổ phách đang chờ mà không tốn khoảng trống cất/lấy thanh ghi thừa.</em></p>

<h4>3.1 NVIC nằm ở đâu trên bản đồ bộ nhớ 4 GB chuẩn của mọi chip ARM Cortex-M?</h4>
<p>Mọi chip ARM Cortex-M — từ F0, G0, F1, F4 tới RP2040 — đều dùng chung một bản đồ địa chỉ 32 bit (4 GB); dưới đây là <strong>bốn vùng quan trọng nhất</strong> bạn làm việc hằng ngày:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Mã lệnh (Code) · <code>0x0000_0000</code> &ndash; <code>0x1FFF_FFFF</code></div><div class="lz-nsub">Chứa bảng vector ngắt và mã chương trình. Trên STM32, Flash vật lý nằm ở <code>0x0800_0000</code> và được ánh xạ (alias) về <code>0x0000_0000</code> khi khởi động tuỳ chân <code>BOOT0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vùng SRAM · <code>0x2000_0000</code> &ndash; <code>0x3FFF_FFFF</code></div><div class="lz-nsub">Chứa biến <code>.data</code>, <code>.bss</code>, heap và ngăn xếp stack phần cứng (phát triển từ đỉnh SRAM đi xuống; con trỏ Stack đầu tiên nằm ngay ở từ nhớ 0 của bảng vector!).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Ngoại vi (Peripherals) · <code>0x4000_0000</code> &ndash; <code>0x5FFF_FFFF</code></div><div class="lz-nsub">Thanh ghi vào/ra ánh xạ bộ nhớ riêng của từng hãng: <code>GPIOA..GPIOG</code>, <code>TIM1..TIM14</code>, <code>ADC</code>, <code>USART</code>, <code>CAN</code>, <code>DMA</code> và bộ điều khiển xung nhịp <code>RCC</code> của ST (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">bài 12.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Hệ thống (System, <code>0xE000_0000</code> &ndash; <code>0xFFFF_FFFF</code>) · Bus Ngoại vi Lõi (Private Peripheral Bus — PPB) <code>0xE000_0000</code> &ndash; <code>0xE00F_FFFF</code></div><div class="lz-nsub">Nằm trong vùng System, PPB chứa các khối lõi chuẩn ARM có địa chỉ GIỐNG HỆT NHAU trên mọi hãng Cortex-M: <strong>SysTick</strong> (<code>0xE000E010</code>), <strong>NVIC</strong> (<code>ISER</code> ở <code>0xE000E100</code>, <code>ICER</code> ở <code>0xE000E180</code>, <code>IPR</code> ở <code>0xE000E400</code>), và <strong>SCB</strong> (<code>CPUID</code> ở <code>0xE000ED00</code>, <code>AIRCR</code> ở <code>0xE000ED0C</code>).</div></div></div>
</div>
<p><em>Ghi chú bản đồ 4 GB đầy đủ:</em> nằm giữa vùng Ngoại vi và vùng Hệ thống, kiến trúc ARMv6-M/v7-M còn định nghĩa vùng <strong>External RAM</strong> (<code>0x6000_0000</code> &ndash; <code>0x9FFF_FFFF</code>, gắn SDRAM/PSRAM ngoài trên các dòng lớn có bộ điều khiển FSMC/FMC) và vùng <strong>External Device</strong> (<code>0xA000_0000</code> &ndash; <code>0xDFFF_FFFF</code>, cho thiết bị ngoài ánh xạ bộ nhớ), cùng phần địa chỉ System dành riêng cho hãng (<code>0xE010_0000</code> &ndash; <code>0xFFFF_FFFF</code>).</p>

<h4>3.2 Năm năng lực phần cứng khiến NVIC trở thành chuẩn công nghiệp</h4>
<ol>
<li><strong>Số CÀNG NHỎ thì độ khẩn cấp CÀNG CAO:</strong> mức ưu tiên <strong><code>0</code></strong> là khẩn cấp nhất trong các ngắt cấu hình được; mức <strong><code>15</code></strong> (trên STM32 Cortex-M3/M4 dùng 4 bit ưu tiên) hoặc <strong><code>3</code></strong> (trên STM32 Cortex-M0/M0+ dùng 2 bit ưu tiên) là thấp nhất! Bên trong phần cứng, STM32 cất 4 bit này vào <strong>4 bit cao nhất <code>[7:4]</code></strong> của mỗi byte <code>NVIC-&gt;IP[n]</code> (nên mức <code>5</code> ghi ra thành <code>0x50</code> — hàm chuẩn <code>NVIC_SetPriority()</code> tự dịch bit hộ bạn!).</li>
<li><strong>Ưu tiên chiếm quyền (Preemption Priority) vs Ưu tiên phụ (Subpriority) trên Cortex-M3/M4:</strong> qua thanh ghi <code>SCB-&gt;AIRCR</code> (trường <code>PRIGROUP</code>), bạn chia 4 bit ưu tiên thành nhóm bit <em>Preemption</em> (quyết định ngắt A có được cắt ngang nhảy lồng lên ngắt B đang chạy hay không) và nhóm bit <em>Subpriority</em> (CHỈ dùng để phân thắng bại khi hai ngắt cùng nhóm Preemption đang cùng đứng chờ một lúc — Subpriority tốt hơn KHÔNG BAO GIỜ cắt ngang một ISR đang chạy!). Với FreeRTOS, quy ước chuẩn là <strong><code>NVIC_PRIORITYGROUP_4</code></strong> (cả 4 bit làm Preemption, 0 bit Subpriority) để quy tắc lồng ngắt rõ ràng tuyệt đối.</li>
<li><strong>Phần cứng tự cất ngữ cảnh (Hardware Auto-Stacking — ISR là hàm C bình thường!):</strong> khi có ngắt trên Cortex-M, mạch silic tự đẩy 8 thanh ghi lõi (<code>R0, R1, R2, R3, R12, LR, PC, xPSR</code> — 32 byte) vào stack song song với việc đọc địa chỉ vector! Vì đúng 8 thanh ghi này khớp quy ước gọi hàm C của ARM, nên hàm ISR trên STM32 chỉ là một hàm C bình thường kiểu <code>void EXTI0_IRQHandler(void)</code> — không cần macro mở đầu kiểu <code>ISR(...)</code> như trên AVR!</li>
<li><strong>Nối đuôi ngắt (Tail-Chaining) &amp; Đổi hướng phút chót (Late-Arrival):</strong> trên Cortex-M3/M4, nhảy vào một ISR mất <strong>12 chu kỳ xung nhịp</strong> (bộ nhớ không chờ) và thoát ra mất <strong>12 chu kỳ</strong>. Nếu khi ISR #1 vừa xong đã có ISR #2 đứng chờ sẵn, NVIC KHÔNG phí 12 chu kỳ lôi thanh ghi ra rồi lại mất 12 chu kỳ nhét ngược vào — nó chuyển thẳng từ ISR #1 sang ISR #2 chỉ trong <strong>6 chu kỳ (tail-chaining)</strong>! Còn nếu một ngắt khẩn hơn ập tới đúng lúc phần cứng đang đẩy stack cho ngắt thường, NVIC xoay mũi lái ngay giữa chừng sang chạy ngắt khẩn trước (<strong>late-arrival</strong>).</li>
<li><strong><code>PRIMASK</code> vs <code>BASEPRI</code> (vùng găng chọn lọc):</strong> một <em>vùng găng</em> (critical section — đoạn mã ngắn đang cập nhật dữ liệu dùng chung, không được để ngắt chen ngang giữa chừng) có thể được bảo vệ bằng cách đặt <code>PRIMASK = 1</code> (<code>__disable_irq()</code>) để khoá toàn bộ ngắt cấu hình được — giống <code>cli()</code> của AVR. Riêng trên Cortex-M3/M4 (STM32F1/F4), thanh ghi <strong><code>BASEPRI</code></strong> cho phép bạn chỉ che những ngắt có số ưu tiên <code>&ge; ngưỡng</code>! Ví dụ trong cấu hình mẫu STM32CubeMX / FreeRTOS, bạn chọn mức chưa dịch bit trong <code>configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY</code> (vd <code>5</code>), còn FreeRTOS tự tính ra giá trị <strong>đã dịch trái sang 4 bit cao</strong> là <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code> (<code>5 &lt;&lt; 4 = 0x50</code> trên NVIC 4 bit của STM32) để ghi vào <code>BASEPRI</code> lúc vào vùng găng nhân (nếu ghi thẳng số <code>5</code> chưa dịch vào <code>BASEPRI</code> thì 4 bit cao <code>[7:4]</code> thành <code>0</code> và vô tình tắt sạch cơ chế che ngắt!). Với <code>BASEPRI = 0x50</code>, các ngắt mức <code>5..15</code> tạm dừng an toàn, còn ngắt sống còn mức <code>0</code> (quá dòng động cơ) VẪN nổ ngay lập tức không trễ một nhịp! Nhớ vụ <strong>Mars Pathfinder (1997)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>) bị reset liên tục do đảo ngược ưu tiên — phân tầng ưu tiên NVIC rõ ràng kèm vùng găng siêu ngắn giúp vừa không lỡ hạn cứng vừa không làm đói tác vụ.</li>
</ol>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">ISR thường đang chạy</span><span class="lz-d"><code>UART_RX_IRQ</code> (ưu tiên <code>5</code>) đang thực thi ở <strong>Handler Mode</strong> (chế độ đặc quyền riêng của CPU dùng để chạy ngắt/ngoại lệ, tách biệt với Thread Mode chạy hàm <code>main()</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ngắt khẩn ập tới</span><span class="lz-d"><code>MOTOR_ESTOP</code> (ưu tiên <code>0</code>) kích hoạt; NVIC so <code>0 &lt; 5</code> và ra lệnh chiếm quyền ngay.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần cứng tự cất stack</span><span class="lz-d">Silic đẩy 8 thanh ghi (<code>R0-R3, R12, LR, PC, xPSR</code>) và nạp vector chỉ trong 12 chu kỳ (M3/M4).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xử lý khẩn &amp; quay về</span><span class="lz-d"><code>MOTOR_ESTOP</code> cắt PWM động cơ, thoát bằng <strong><code>EXC_RETURN</code></strong> (mã đặc biệt do phần cứng ghi sẵn vào thanh ghi <code>LR</code> để báo CPU tự lấy lại 8 thanh ghi và rời khỏi ngắt — ở đây là <code>0xFFFFFFF1</code> để quay về Handler mode, tức ISR bị ngắt ngang; khi ISR trở về <code>main()</code> ở Thread mode dùng con trỏ ngăn xếp chính <code>MSP</code> thì là <code>0xFFFFFFF9</code>; hai giá trị này áp dụng khi không có khung FPU), phần cứng trả lại ngữ cảnh cho <code>UART_RX_IRQ</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nối đuôi ngắt kế tiếp</span><span class="lz-d">Nếu có ngắt khác chờ sẵn lúc <code>UART_RX_IRQ</code> xong, NVIC nối đuôi thẳng trong 6 chu kỳ thay vì 24!</span></div>
</div>

<p>So sánh trực diện cách viết ngắt giữa AVR và chuẩn ARM Cortex-M CMSIS bằng C <em>(đoạn mã firmware minh hoạ cú pháp cho trình biên dịch STM32/AVR — không chạy trực tiếp trên laptop; xem Demo 03 bên dưới chạy mô phỏng đúng cơ chế NVIC này)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">// --- AVR (ATmega328P): ngat phang, bat buoc dung macro trinh bien dich ---</span>
<span class="tok-comment">// ISR(INT0_vect) { ... }   // co toan cuc I=0: chan MOI ngat khac</span>
<span class="tok-comment">// cli(); /* vung gang chan TAT CA ngat */ sei();</span>

<span class="tok-comment">// --- ARM Cortex-M3/M4 (STM32 dung header chuan ARM CMSIS) ---</span>
<span class="tok-comment">// Ham C binh thuong! Phan cung tu cat R0-R3, R12, LR, PC, xPSR vao stack:</span>
void EXTI0_IRQHandler(void) {
    <span class="tok-comment">// Xoa co ngat EXTI0 + xu ly dung khan cap dong co (uu tien 0)</span>
}

static void configure_nvic_example(void) {
    <span class="tok-comment">// So CANG NHO = CANG KHAN CAP! Motor E-Stop (0) ngat long len UART (5)</span>
    NVIC_SetPriorityGrouping(3u);           <span class="tok-comment">// PRIGROUP = 4 bit Preemption, 0 bit Sub</span>
    NVIC_SetPriority(EXTI0_IRQn, 0u);       <span class="tok-comment">// Khan cap cao nhat cau hinh duoc</span>
    NVIC_SetPriority(USART1_IRQn, 5u);      <span class="tok-comment">// Uu tien thap hon</span>
    NVIC_EnableIRQ(EXTI0_IRQn);
    NVIC_EnableIRQ(USART1_IRQn);

    <span class="tok-comment">// Vung gang chon loc (chi Cortex-M3/M4): dich muc 5 -&gt; 0x50 (= configMAX_SYSCALL_INTERRUPT_PRIORITY)</span>
    __set_BASEPRI(5u &lt;&lt; (8u - __NVIC_PRIO_BITS));
    <span class="tok-comment">// ... cap nhat hang doi dung chung an toan ...</span>
    __set_BASEPRI(0u);                      <span class="tok-comment">// Ghi 0 de tat mat na BASEPRI (mo lai moi ngat)</span>
}</code></pre>

<h4>3.3 Gắn ISR theo tên trong bảng vector, trạng thái Enable/Pending và bắt buộc xoá cờ ngoại vi</h4>
<p>Ba chi tiết thực chiến dưới đây khiến hầu như người mới nào chuyển từ Arduino sang STM32 cũng từng vấp ít nhất một lần:</p>
<ul>
<li><strong>Bảng vector gắn hàm ISR theo đúng TÊN:</strong> trong tệp khởi động hợp ngữ của ST (<code>startup_stm32xxxx.s</code>), mỗi ô của bảng vector trỏ vào một tên hàm cố định (như <code>EXTI0_IRQHandler</code> hay <code>USART1_IRQHandler</code>) được khai báo là bí danh yếu (<code>.weak</code>) trỏ về <code>Default_Handler</code> (một vòng lặp vô hạn <code>b .</code>). Nếu bạn gõ sai chỉ một ký tự — ví dụ viết <code>EXTIO_IRQHandler</code> (chữ <code>O</code> thay vì số <code>0</code>) hoặc <code>EXTI0_Handler</code> — chương trình vẫn <strong>biên dịch và liên kết không báo một lỗi nào</strong>, nhưng bảng vector vẫn trỏ vào <code>Default_Handler</code>! Ngay giây phút nút bấm được nhấn, CPU nhảy vào <code>Default_Handler</code> và đứng treo vĩnh viễn.</li>
<li><strong>Hai công tắc bật ngắt (Enable) + vòng đời Pending/Active:</strong> muốn ngắt nổ, bạn phải bật ở <em>cả hai nơi</em>: trong ngoại vi (vd <code>EXTI-&gt;IMR</code> hoặc <code>USART_CR1_RXNEIE</code>) và trên kênh NVIC (<code>NVIC_EnableIRQ()</code> dựng bit trong <code>NVIC-&gt;ISER</code>). Khi sự kiện phần cứng xảy ra, ngoại vi chốt cờ trạng thái và kéo đường IRQ; NVIC dựng bit <strong>Pending</strong> (đang chờ, <code>NVIC-&gt;ISPR</code>). Khi CPU bước vào ISR, NVIC chuyển kênh sang <strong>Active</strong> (đang chạy) và tự xoá chốt Pending của riêng NVIC.</li>
<li><strong>BẮT BUỘC tự xoá cờ trong ngoại vi bên trong ISR:</strong> NVIC <em>không</em> tự xoá cờ trạng thái của ngoại vi (như <code>EXTI-&gt;PR</code> hay <code>TIM-&gt;SR</code>). Nếu ISR thoát ra mà quên xoá cờ ngoại vi (ví dụ ghi <code>1</code> vào bit tương ứng của <code>EXTI-&gt;PR</code>, hoặc đọc <code>USART-&gt;DR</code> để xoá <code>RXNE</code>), ngoại vi vẫn giữ đường IRQ ở mức kích hoạt, NVIC lập tức dựng Pending lại, và ISR chạy lặp đi lặp lại mãi mãi — làm <code>main()</code> chết đói hoàn toàn!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bốn lỗi NVIC làm treo sạch dự án STM32 + FreeRTOS ngoài đời thật.</strong> (1) <strong>Hiểu ngược chiều số ưu tiên:</strong> viết <code>NVIC_SetPriority(EMERGENCY_IRQ, 15)</code> vì tưởng "15 to hơn nên cao hơn" hoá ra đẩy nút dừng khẩn cấp xuống <em>đáy bảng</em>! Luôn nhớ: <strong>số 0 là khẩn cấp nhất</strong>. (2) <strong>Tưởng <code>BASEPRI</code> chạy được trên STM32F0/G0:</strong> lõi Cortex-M0 và M0+ <strong>không có</strong> thanh ghi <code>BASEPRI</code> — chỉ có <code>PRIMASK</code> (tắt hết hoặc mở hết) và chỉ có 2 bit ưu tiên (4 mức <code>0..3</code>). (3) <strong>Nhầm hai macro ưu tiên FreeRTOS hoặc vi phạm ngưỡng <code>FromISR</code>:</strong> trên Cortex-M3/M4, <code>configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY</code> giữ số mức chưa dịch bit (vd <code>5</code>), còn <code>configMAX_SYSCALL_INTERRUPT_PRIORITY</code> là byte <em>đã dịch trái</em> ghi vào <code>BASEPRI</code> (<code>0x50</code> — điền thẳng số <code>5</code> vào đây sẽ làm mất tác dụng che ngắt!). Mọi ISR có số ưu tiên nhỏ hơn (khẩn hơn) mức <code>5</code> (vd <code>prio = 0</code>) KHÔNG BAO GIỜ bị FreeRTOS che được — gọi <code>xQueueSendFromISR()</code> trong ISR đó sẽ làm hỏng danh sách nội bộ của FreeRTOS và nổ assert hoặc <strong>HardFault</strong> (ngoại lệ lỗi phần cứng nghiêm trọng tổng hợp của Cortex-M khi truy cập bộ nhớ sai, chạy lệnh lỗi hoặc hỏng stack/dữ liệu nhân). Hãy giữ mức <code>0..4</code> thuần cho thao tác phần cứng siêu ngắn không đụng RTOS, và đặt mọi ISR có gọi hàm FreeRTOS ở mức <code>&ge; 5</code>. (4) <strong>Quên gọi <code>NVIC_SetPriority()</code> sau reset:</strong> ngay sau khi reset nguồn, mọi thanh ghi ưu tiên NVIC mặc định đều là <strong><code>0</code> (mức cao nhất)</strong>! Nếu bạn bật một ngắt có gọi hàm <code>...FromISR()</code> mà quên gọi <code>NVIC_SetPriority()</code> để hạ nó xuống <code>&ge; 5</code>, ngắt đó nằm ở mức <code>0</code> và lập tức vi phạm ngưỡng FreeRTOS.</p></div>

<p><strong>Chạy thử từng bước (Demo 03).</strong> Biên dịch và chạy <code>chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</code> trên máy tính để nhìn tận mắt cách mã hoá thanh ghi <code>NVIC-&gt;IP</code>, ngắt lồng vs cùng Preemption (khác Subpriority), tiết kiệm chu kỳ nhờ tail-chaining, và lọc ngắt bằng <code>BASEPRI</code>:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// STM32 Cortex-M3/M4 thuc thi 4 bit uu tien cao nhat trong byte NVIC-&gt;IP[n] (bit [7:4])</span>
static uint8_t encode_ip_reg(uint8_t prio_0_to_15) {
    return (uint8_t)((prio_0_to_15 &amp; 0x0Fu) &lt;&lt; 4);
}

static void decode_priority_group(uint8_t prio_4bit, uint8_t preempt_bits,
                                  uint8_t *out_preempt, uint8_t *out_sub) {
    uint8_t sub_bits = (uint8_t)(4u - preempt_bits);
    *out_preempt = (uint8_t)((prio_4bit &amp; 0x0Fu) &gt;&gt; sub_bits);
    *out_sub     = (uint8_t)(prio_4bit &amp; ((1u &lt;&lt; sub_bits) - 1u));
}

typedef struct {
    const char *name;
    uint8_t prio;      <span class="tok-comment">// 0..15 (nho hon = khan cap hon)</span>
    int arrive_us;
    int dur_us;
} IrqEvent;

static int can_preempt(uint8_t new_prio, uint8_t cur_prio, uint8_t preempt_bits) {
    uint8_t new_p, new_s, cur_p, cur_s;
    decode_priority_group(new_prio, preempt_bits, &amp;new_p, &amp;new_s);
    decode_priority_group(cur_prio, preempt_bits, &amp;cur_p, &amp;cur_s);
    return (new_p &lt; cur_p); <span class="tok-comment">// Chi ngat long khi Preemption Priority nho hon han!</span>
}

static void simulate_preemption(const char *title, int allow_nesting, uint8_t preempt_bits,
                                IrqEvent low_irq, IrqEvent hi_irq) {
    printf("%s&#92;n", title);
    int hi_wait_us = 0;
    if (!allow_nesting || !can_preempt(hi_irq.prio, low_irq.prio, preempt_bits)) {
        int low_end = low_irq.arrive_us + low_irq.dur_us;
        hi_wait_us = low_end - hi_irq.arrive_us;
        printf("  t=%2dus: %s (prio=%u) bat dau chay&#92;n", low_irq.arrive_us, low_irq.name, low_irq.prio);
        printf("  t=%2dus: %s (prio=%u) den -&gt; BI CHAN cho (khong ngat long)&#92;n",
               hi_irq.arrive_us, hi_irq.name, hi_irq.prio);
        printf("  t=%2dus: %s xong -&gt; %s moi duoc chay (TRE %d us!)&#92;n",
               low_end, low_irq.name, hi_irq.name, hi_wait_us);
    } else {
        int part1 = hi_irq.arrive_us - low_irq.arrive_us;
        int part2 = low_irq.dur_us - part1;
        int hi_end = hi_irq.arrive_us + hi_irq.dur_us;
        int low_end = hi_end + part2;
        printf("  t=%2dus: %s (prio=%u) bat dau chay&#92;n", low_irq.arrive_us, low_irq.name, low_irq.prio);
        printf("  t=%2dus: %s (prio=%u) den -&gt; NGAT LONG NGAY (phan cung cat 8 thanh ghi)&#92;n",
               hi_irq.arrive_us, hi_irq.name, hi_irq.prio);
        printf("  t=%2dus: %s xong (tre ~0 us!) -&gt; khoi phuc %s chay not %d us (xong luc t=%dus)&#92;n",
               hi_end, hi_irq.name, low_irq.name, part2, low_end);
    }
}

static void check_basepri(uint8_t basepri_level, const IrqEvent *list, size_t n) {
    uint8_t reg_val = encode_ip_reg(basepri_level);
    printf("Dat BASEPRI = muc %u (ghi thanh ghi 0x%02X): chan moi ngat co prio &gt;= %u&#92;n",
           basepri_level, reg_val, basepri_level);
    for (size_t i = 0; i &lt; n; i++) {
        int allowed = (basepri_level == 0) || (list[i].prio &lt; basepri_level);
        printf("  %-22s (prio=%2u, IP=0x%02X) -&gt; %s&#92;n",
               list[i].name, list[i].prio, encode_ip_reg(list[i].prio),
               allowed ? "VAN CHAY NGAY (vuot qua BASEPRI)" : "BI CHE (cho thoat vung gang)");
    }
}

int main(void) {
    printf("=== DEMO 03: MO PHONG NVIC CORTEX-M (NGAT LONG, SUBPRIORITY, TAIL-CHAINING, BASEPRI) ===&#92;n&#92;n");

    printf("[1] Chia nhom uu tien 4-bit tren STM32 Cortex-M3/M4 (PRIGROUP = 2 bit Preempt / 2 bit Sub)&#92;n");
    const uint8_t sample_prios[] = {0, 4, 5, 8, 15};
    for (size_t i = 0; i &lt; 5; i++) {
        uint8_t p, s;
        decode_priority_group(sample_prios[i], 2u, &amp;p, &amp;s);
        printf("  Prio=%2u -&gt; NVIC-&gt;IP=0x%02X | Preempt=%u, Sub=%u&#92;n",
               sample_prios[i], encode_ip_reg(sample_prios[i]), p, s);
    }

    printf("&#92;n[2] So sanh 3 kich ban: AVR phang vs NVIC ngat long vs cung Preemption (khac Subpriority)&#92;n");
    IrqEvent uart_rx   = {"UART_RX_IRQ",    5, 0, 30};
    IrqEvent e_stop    = {"MOTOR_ESTOP",    0, 5,  6};
    IrqEvent sensor_b  = {"I2C_SENSOR_B",   4, 5,  8};
    simulate_preemption("Kich ban A (kieu AVR, mac dinh khong ngat long):", 0, 4, uart_rx, e_stop);
    simulate_preemption("Kich ban B (STM32 NVIC, PRIGROUP=4 bit Preempt):", 1, 4, uart_rx, e_stop);
    simulate_preemption("Kich ban C (PRIGROUP=2/2: prio=4 [P=1,S=0] den khi prio=5 [P=1,S=1] dang chay):",
                        1, 2, uart_rx, sensor_b);

    printf("&#92;n[3] Tail-chaining (Cortex-M3/M4: 12 chu ky vao + 12 chu ky ra vs 6 chu ky chuyen thang)&#92;n");
    const uint32_t mhz = 72u;
    const uint32_t naive_cyc = 12u + 12u;
    const uint32_t tail_cyc  = 6u;
    printf("  Chuyen giua 2 ISR lien tiep @ %u MHz: Thuong = %u chu ky (%.3f us) | Tail-chain = %u chu ky (%.3f us) -&gt; tiet kiem %u chu ky!&#92;n",
           mhz, naive_cyc, (double)naive_cyc / mhz, tail_cyc, (double)tail_cyc / mhz, naive_cyc - tail_cyc);

    printf("&#92;n[4] Che ngat chon loc bang BASEPRI (chi co tren Cortex-M3/M4, KHONG co tren M0/M0+)&#92;n");
    IrqEvent irqs[] = {
        {"MOTOR_OVERCURRENT", 0, 0, 2},
        {"ENCODER_TIM1",      2, 0, 3},
        {"FREERTOS_SYSTICK",  5, 0, 4},
        {"UART_LOG_TX",       9, 0, 5}
    };
    check_basepri(5u, irqs, 4u);

    return 0;
}</code></pre>
<div class="out">=== DEMO 03: MO PHONG NVIC CORTEX-M (NGAT LONG, SUBPRIORITY, TAIL-CHAINING, BASEPRI) ===

[1] Chia nhom uu tien 4-bit tren STM32 Cortex-M3/M4 (PRIGROUP = 2 bit Preempt / 2 bit Sub)
  Prio= 0 -&gt; NVIC-&gt;IP=0x00 | Preempt=0, Sub=0
  Prio= 4 -&gt; NVIC-&gt;IP=0x40 | Preempt=1, Sub=0
  Prio= 5 -&gt; NVIC-&gt;IP=0x50 | Preempt=1, Sub=1
  Prio= 8 -&gt; NVIC-&gt;IP=0x80 | Preempt=2, Sub=0
  Prio=15 -&gt; NVIC-&gt;IP=0xF0 | Preempt=3, Sub=3

[2] So sanh 3 kich ban: AVR phang vs NVIC ngat long vs cung Preemption (khac Subpriority)
Kich ban A (kieu AVR, mac dinh khong ngat long):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: MOTOR_ESTOP (prio=0) den -&gt; BI CHAN cho (khong ngat long)
  t=30us: UART_RX_IRQ xong -&gt; MOTOR_ESTOP moi duoc chay (TRE 25 us!)
Kich ban B (STM32 NVIC, PRIGROUP=4 bit Preempt):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: MOTOR_ESTOP (prio=0) den -&gt; NGAT LONG NGAY (phan cung cat 8 thanh ghi)
  t=11us: MOTOR_ESTOP xong (tre ~0 us!) -&gt; khoi phuc UART_RX_IRQ chay not 25 us (xong luc t=36us)
Kich ban C (PRIGROUP=2/2: prio=4 [P=1,S=0] den khi prio=5 [P=1,S=1] dang chay):
  t= 0us: UART_RX_IRQ (prio=5) bat dau chay
  t= 5us: I2C_SENSOR_B (prio=4) den -&gt; BI CHAN cho (khong ngat long)
  t=30us: UART_RX_IRQ xong -&gt; I2C_SENSOR_B moi duoc chay (TRE 25 us!)

[3] Tail-chaining (Cortex-M3/M4: 12 chu ky vao + 12 chu ky ra vs 6 chu ky chuyen thang)
  Chuyen giua 2 ISR lien tiep @ 72 MHz: Thuong = 24 chu ky (0.333 us) | Tail-chain = 6 chu ky (0.083 us) -&gt; tiet kiem 18 chu ky!

[4] Che ngat chon loc bang BASEPRI (chi co tren Cortex-M3/M4, KHONG co tren M0/M0+)
Dat BASEPRI = muc 5 (ghi thanh ghi 0x50): chan moi ngat co prio &gt;= 5
  MOTOR_OVERCURRENT      (prio= 0, IP=0x00) -&gt; VAN CHAY NGAY (vuot qua BASEPRI)
  ENCODER_TIM1           (prio= 2, IP=0x20) -&gt; VAN CHAY NGAY (vuot qua BASEPRI)
  FREERTOS_SYSTICK       (prio= 5, IP=0x50) -&gt; BI CHE (cho thoat vung gang)
  UART_LOG_TX            (prio= 9, IP=0x90) -&gt; BI CHE (cho thoat vung gang)</div>

<h3>4. So sánh thẳng thắn: STM32 vs AVR (Arduino UNO) vs ESP32 — và kiến trúc lai hai chip</h3>
<p>Không có con chip nào "vô địch mọi trận đấu". Kỹ sư giàu kinh nghiệm không bao giờ tranh cãi suông "STM32 hơn ESP32" — họ đặt ba nền tảng lên bàn cân kỹ thuật:</p>
<table>
<thead><tr><th>Tiêu chí kỹ thuật</th><th>AVR (<code>ATmega328P</code> / UNO)</th><th>ESP32 / ESP32-C3</th><th>STM32 (<code>G0</code> / <code>F1</code> / <code>F4</code>)</th></tr></thead>
<tbody>
<tr><td><strong>Lõi CPU &amp; độ rộng</strong></td><td>AVR 8 bit (16 MHz)</td><td>Xtensa LX6/LX7 32 bit (240 MHz) hoặc RISC-V C3 (160 MHz)</td><td>ARM Cortex-M0/M0+/M3/M4F 32 bit (48–180 MHz)</td></tr>
<tr><td><strong>Bộ nhớ</strong></td><td>32 KB Flash · 2 KB SRAM</td><td>4–16 MB Flash SPI rời · 400–520 KB SRAM</td><td>16 KB–1 MB Flash nội · 8–128+ KB SRAM (truy cập cực nhanh)</td></tr>
<tr><td><strong>Wi-Fi / BLE tích hợp</strong></td><td>Không</td><td><strong>Có sẵn Wi-Fi + BLE!</strong></td><td>Không có trên F0/G0/F1/F4 (cần module ngoài hoặc dòng STM32WB/WL)</td></tr>
<tr><td><strong>Bộ điều khiển ngắt</strong></td><td>Phẳng (không tự ngắt lồng)</td><td>Đa mức + RTOS hai lõi (có ngắt sóng Wi-Fi chạy nền!)</td><td><strong>ARM NVIC</strong> (ngắt lồng ưu tiên, tail-chaining, <code>BASEPRI</code> trên M3/M4)</td></tr>
<tr><td><strong>ADC &amp; Timer thời gian thực</strong></td><td>ADC 10 bit · 3 timer cơ bản</td><td>ADC 12 bit (phi tuyến, ADC2 đụng Wi-Fi)</td><td><strong>ADC 12 bit hiệu chuẩn + DMA</strong> · timer động cơ PWM bù có dead-time + đọc encoder phần cứng</td></tr>
<tr><td><strong>Gỡ lỗi phần cứng</strong></td><td>Không có trên UNO (chỉ <code>Serial.print</code>)</td><td>JTAG (ESP32 gốc cần mạch rời; S3/C3 có USB-JTAG)</td><td><strong>SWD 2 dây</strong> trên mọi chip (hàn sẵn trên mọi board Nucleo!)</td></tr>
<tr><td><strong>Mức logic 5 V</strong></td><td>5 V nguyên bản</td><td>Thuần 3,3 V (CẤM đưa 5 V vào mọi chân)</td><td>Lõi 3,3 V + nhiều chân <strong><code>FT</code> chịu ngõ vào số 5 V</strong> (khi có nguồn, tắt pull-up/pull-down nội, trừ chế độ ADC!)</td></tr>
<tr><td><strong>Vòng đời công nghiệp</strong></td><td>Dài (8 bit truyền thống)</td><td>Hệ sinh thái IoT rất mạnh, nhịp tiêu dùng nhanh hơn</td><td><strong>Cam kết vòng đời 10 năm</strong> (cấp công nghiệp; ECU ô tô cần dòng MCU đạt AEC-Q100/ISO 26262; thiết bị y tế chứng nhận ở mức sản phẩm)</td></tr>
</tbody>
</table>

<p><strong>Tình huống "nếu… thì sao?" — vì sao sản phẩm thương mại hay ghép CẢ STM32 lẫn ESP32!</strong></p>
<ul>
<li><em>Nếu bạn cố dùng một mình ESP32 để vừa băm PWM 20 kHz lái động cơ không chổi than 3 pha, vừa chạy Wi-Fi/TLS/MQTT?</em> Các đợt phát sóng Wi-Fi tạo xung dòng lớn, ngắt radio chiếm Core 0 và khoá mất khối ADC2 — gây rung giật micro-giây ngay chỗ bộ nghịch lưu động cơ đòi hỏi nhịp đều tăm tắp.</li>
<li><em>Nếu bạn cố dùng một mình STM32F4 để nối Wi-Fi gửi dữ liệu lên backend Node.js + PostgreSQL trên <code>cuongthai.com</code>?</em> Các họ STM32F0/G0/F1/F4 <strong>không có bộ thu phát Wi-Fi</strong>; tự gắn thêm chip Wi-Fi rời kéo theo thiết kế ăng-ten RF và chứng nhận sóng tốn kém.</li>
<li><strong>Giải pháp công nghiệp — Kiến trúc lai hai chip (và bài học bảo mật Jeep Cherokee 2015):</strong> năm 2015, hai nhà nghiên cứu Charlie Miller và Chris Valasek đã chiếm quyền điều khiển từ xa chiếc <strong>Jeep Cherokee</strong> bằng cách khai thác hệ thống giải trí không dây Uconnect, buộc hãng Fiat Chrysler thu hồi khoảng <strong>1,4 triệu xe</strong>. Điểm cốt lõi cần nhớ: chính chiếc Jeep đó <em>đã có</em> một vi điều khiển riêng (Renesas V850) nối vào bus CAN — nhưng kẻ tấn công vẫn vượt rào được bằng cách nạp lại firmware cho V850 từ phía Uconnect! Các trạm sạc xe điện (EV), robot thương mại và xe tự lái mini hiện đại thường giao cho <strong>STM32</strong> làm chủ điều khiển thời gian thực, cảm biến, bus CAN và nút dừng khẩn cấp mức ưu tiên 0, còn <strong>ESP32-C3/S3</strong> chỉ chuyên lo Wi-Fi/BLE, mã hoá TLS, MQTT và OTA qua liên kết UART/SPI hẹp. Tách thành hai chip chỉ <strong>giảm</strong> rủi ro và cô lập nhiễu sóng radio chứ không tự động an toàn tuyệt đối: STM32 bắt buộc phải kiểm tra mọi lệnh đến (CRC, giới hạn biên, watchdog timeout) và <strong>tuyệt đối không cho phép</strong> chip mạng nạp lại firmware STM32 nếu thiếu kiểm tra chữ ký số và cơ chế khởi động an toàn (Secure Boot)!</li>
</ul>

<p><strong>Chạy thử từng bước (Demo 04).</strong> Chạy <code>node chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</code> trên máy tính để xem ma trận chọn nền tảng cho 7 bài toán thực tế từ đèn giao thông IOT102 tới xe tự lái mini lai hai chip:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</span>
<span class="tok-comment">// Chay: node chay/emb-12-1-stm32-cortex-m/04-chon-nen-tang-avr-esp32-stm32.mjs</span>

const scenarios = [
  {
    name: '1) Den giao thong 6 LED + 1 nut bam (lab IOT102)',
    needWifi: false, needHardRealtime: false, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: false, needUltraSimple: true,
  },
  {
    name: '2) O cam thong minh MQTT -&gt; backend Node.js cuongthai.com',
    needWifi: true, needHardRealtime: false, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: false, needUltraSimple: false,
  },
  {
    name: '3) Bo dieu khien dong co BLDC 3 pha (PWM 20 kHz + dead-time + ADC sach)',
    needWifi: false, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '4) Cam bien cua chay pin cuc ao / mach gia re thay 8-bit',
    needWifi: false, needHardRealtime: true, needFpuDsp: false,
    needIndustrialBus: false, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '5) Bo ghi du lieu CAN bus trong o to / nha may (khong can Wi-Fi)',
    needWifi: false, needHardRealtime: true, needFpuDsp: false,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '6) Robot can bang 2 banh (PID + loc bu 1 kHz, khong can mang)',
    needWifi: false, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: false, needSwdDebug: true, needUltraSimple: false,
  },
  {
    name: '7) Xe tu lai mini / Tram sac EV (dong co chinh xac + Wi-Fi/TLS/OTA)',
    needWifi: true, needHardRealtime: true, needFpuDsp: true,
    needIndustrialBus: true, needSwdDebug: true, needUltraSimple: false,
  },
];

function recommendPlatform(s) {
  if (s.needWifi &amp;&amp; (s.needHardRealtime || s.needIndustrialBus)) {
    return {
      pick: 'LAI HAI CHIP: STM32F4/G0 + ESP32-C3/S3',
      why: 'STM32 lo dieu khien thoi gian thuc/an toan; ESP32 lo Wi-Fi/TLS/MQTT/OTA tach biet.',
    };
  }
  if (s.needWifi) {
    return {
      pick: 'ESP32 / ESP32-C3',
      why: 'Tich hop san Wi-Fi + BLE + Flash lon + TLS, toi uu chi phi va toc do ra san pham IoT.',
    };
  }
  if (s.needFpuDsp) {
    return {
      pick: 'STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)',
      why: 'Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.',
    };
  }
  if (s.needIndustrialBus) {
    return {
      pick: 'STM32F4 (vd NUCLEO-F446RE co 2x CAN) hoac STM32G0B1 (co FDCAN)',
      why: 'Ho tro CAN/FDCAN cong nghiep tich hop san, NVIC uu tien cung va SWD; luu y STM32G071 khong co CAN.',
    };
  }
  if (s.needHardRealtime || s.needSwdDebug) {
    return {
      pick: 'STM32G0 (Cortex-M0+, vd NUCLEO-G071RB)',
      why: '32-bit hien dai, it dien, NVIC + DMA + SWD, thay the sach se ca AVR lan F0/F1 cu.',
    };
  }
  return {
    pick: 'AVR (ATmega328P / Arduino UNO)',
    why: 'Cuc ky don gian, 5V truc tiep, hoc nhanh va du dung cho mach nho khong can mang.',
  };
}

console.log('=== DEMO 04: MA TRAN CHON NEN TANG AVR vs ESP32 vs STM32 (+ LAI HAI CHIP) ===&#92;n');
for (const s of scenarios) {
  const res = recommendPlatform(s);
  console.log(&#96;&#36;{s.name}&#96;);
  console.log(&#96;  -&gt; Chon: &#36;{res.pick}&#96;);
  console.log(&#96;  -&gt; Ly do: &#36;{res.why}&#92;n&#96;);
}

console.log('[Tom tat kien truc lai 2 chip (VD: Xe tu lai mini / Tram sac cong nghiep)]');
const split = [
  ['Tang thoi gian thuc (STM32F4)', 'PID dong co 1 kHz, doc encoder, ADC dong dien, CAN bus, ngat E-STOP prio=0'],
  ['Tang ket noi mang (ESP32-C3)',  'Wi-Fi/BLE, ma hoa TLS, MQTT gui telemetry ve Node.js + PostgreSQL, OTA'],
  ['Giao tiep giua 2 chip',         'UART/SPI kiem CRC + gioi han bien + watchdog; chi giam rui ro, cam nap lai STM32 neu thieu chu ky so/Secure Boot'],
];
for (const [layer, role] of split) {
  console.log(&#96;  - &#36;{layer.padEnd(30)} : &#36;{role}&#96;);
}</code></pre>
<div class="out">=== DEMO 04: MA TRAN CHON NEN TANG AVR vs ESP32 vs STM32 (+ LAI HAI CHIP) ===

1) Den giao thong 6 LED + 1 nut bam (lab IOT102)
  -&gt; Chon: AVR (ATmega328P / Arduino UNO)
  -&gt; Ly do: Cuc ky don gian, 5V truc tiep, hoc nhanh va du dung cho mach nho khong can mang.

2) O cam thong minh MQTT -&gt; backend Node.js cuongthai.com
  -&gt; Chon: ESP32 / ESP32-C3
  -&gt; Ly do: Tich hop san Wi-Fi + BLE + Flash lon + TLS, toi uu chi phi va toc do ra san pham IoT.

3) Bo dieu khien dong co BLDC 3 pha (PWM 20 kHz + dead-time + ADC sach)
  -&gt; Chon: STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)
  -&gt; Ly do: Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.

4) Cam bien cua chay pin cuc ao / mach gia re thay 8-bit
  -&gt; Chon: STM32G0 (Cortex-M0+, vd NUCLEO-G071RB)
  -&gt; Ly do: 32-bit hien dai, it dien, NVIC + DMA + SWD, thay the sach se ca AVR lan F0/F1 cu.

5) Bo ghi du lieu CAN bus trong o to / nha may (khong can Wi-Fi)
  -&gt; Chon: STM32F4 (vd NUCLEO-F446RE co 2x CAN) hoac STM32G0B1 (co FDCAN)
  -&gt; Ly do: Ho tro CAN/FDCAN cong nghiep tich hop san, NVIC uu tien cung va SWD; luu y STM32G071 khong co CAN.

6) Robot can bang 2 banh (PID + loc bu 1 kHz, khong can mang)
  -&gt; Chon: STM32F4 (Cortex-M4F, vd NUCLEO-F446RE)
  -&gt; Ly do: Co FPU + DSP phan cung, timer dong co, ADC sach + DMA va go loi SWD.

7) Xe tu lai mini / Tram sac EV (dong co chinh xac + Wi-Fi/TLS/OTA)
  -&gt; Chon: LAI HAI CHIP: STM32F4/G0 + ESP32-C3/S3
  -&gt; Ly do: STM32 lo dieu khien thoi gian thuc/an toan; ESP32 lo Wi-Fi/TLS/MQTT/OTA tach biet.

[Tom tat kien truc lai 2 chip (VD: Xe tu lai mini / Tram sac cong nghiep)]
  - Tang thoi gian thuc (STM32F4)  : PID dong co 1 kHz, doc encoder, ADC dong dien, CAN bus, ngat E-STOP prio=0
  - Tang ket noi mang (ESP32-C3)   : Wi-Fi/BLE, ma hoa TLS, MQTT gui telemetry ve Node.js + PostgreSQL, OTA
  - Giao tiep giua 2 chip          : UART/SPI kiem CRC + gioi han bien + watchdog; chi giam rui ro, cam nap lai STM32 neu thieu chu ky so/Secure Boot</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn <strong>chưa cần có board Nucleo hay Blue Pill thật</strong> vẫn đọc sống được thanh ghi ARM Cortex-M thật ngay trên trình duyệt! Mở dự án <strong>Wokwi Raspberry Pi Pico</strong> mới tại <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a> (chạy dự án mới ngay lập tức <strong>không cần đăng nhập</strong>; chỉ cần tài khoản nếu bạn muốn lưu hoặc chia sẻ link). Vì sao lại dùng Pi Pico trong bài STM32? Bởi chip RP2040 trên Pi Pico chạy <strong>đúng lõi CPU ARM Cortex-M0+ giống hệt <code>STM32G0</code></strong> — thí nghiệm này chứng minh tận mắt trước màn hình rằng hai thanh ghi <code>SCB-&gt;CPUID</code> (<code>0xE000ED00</code>) và <code>NVIC-&gt;ISER[0]</code> (<code>0xE000E100</code>) là chuẩn phần cứng chung của ARM trên mọi hãng chip! (Wokwi cũng có các mẫu board STM32 Nucleo trong tài liệu <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a>, ta sẽ dùng khi viết mã HAL và thanh ghi STM32 từ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a> trở đi.)</p>
<p><strong>Bảng nối dây (bấm nút <code>+</code> thêm 1 LED, 1 điện trở 220 &Omega; và 1 Pushbutton; giữ nguyên dây <code>GP0/GP1</code> đang nối vào Serial Monitor mặc định của Wokwi):</strong></p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>&rArr;</th><th>Chân Pi Pico (ARM Cortex-M0+)</th></tr></thead>
<tbody>
<tr><td>Đèn LED (cực dương Anode, chân dài)</td><td>A</td><td>&rArr;</td><td><code>GP15</code> (qua điện trở 220 &Omega;)</td></tr>
<tr><td>Đèn LED (cực âm Cathode, cạnh vát)</td><td>C</td><td>&rArr;</td><td><code>GND</code></td></tr>
<tr><td>Nút bấm Pushbutton (một phía)</td><td>1.l</td><td>&rArr;</td><td><code>GP14</code> (cấu hình <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Nút bấm Pushbutton (phía đối diện)</td><td>2.r</td><td>&rArr;</td><td><code>GND</code></td></tr>
</tbody>
</table>
<p>Dán đoạn mã dưới đây vào trình soạn thảo Wokwi <em>(đoạn này chạy trên Wokwi/phần cứng ARM Cortex-M — không chạy cục bộ; logic tách bit <code>CPUID</code> giống hệt Demo 02 ở trên; giữ nguyên <code>Serial1</code> theo mẫu mặc định của Wokwi Pi Pico vì <code>GP0/GP1</code> đã nối sẵn ra Serial Monitor)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Chay tren Wokwi Raspberry Pi Pico (ARM Cortex-M0+): https://wokwi.com/projects/new/pi-pico</span>
<span class="tok-comment">// Doc song thanh ghi ARM Cortex-M SCB-&gt;CPUID (0xE000ED00) &amp; NVIC-&gt;ISER[0] (0xE000E100)</span>
#include &lt;stdint.h&gt;

static const int PIN_LED = 15;
static const int PIN_BTN = 14;

volatile uint32_t g_irq_count = 0;
volatile uint32_t g_last_ms   = 0;

void onButtonFall() {
  uint32_t now = millis();
  if (now - g_last_ms &gt;= 40u) {   <span class="tok-comment">// chong doi don gian 40 ms</span>
    g_last_ms = now;
    g_irq_count++;
  }
}

void setup() {
  Serial1.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);

  <span class="tok-comment">// Doc thanh ghi phan cung chuan ARM Cortex-M (cung dia chi y het tren STM32!)</span>
  const volatile uint32_t *SCB_CPUID = (const volatile uint32_t *)0xE000ED00u;
  const volatile uint32_t *NVIC_ISER = (const volatile uint32_t *)0xE000E100u;

  uint32_t cpuid = *SCB_CPUID;
  uint32_t impl  = (cpuid &gt;&gt; 24) &amp; 0xFFu;
  uint32_t part  = (cpuid &gt;&gt;  4) &amp; 0xFFFu;
  uint32_t iser_before = *NVIC_ISER;

  attachInterrupt(digitalPinToInterrupt(PIN_BTN), onButtonFall, FALLING);
  uint32_t iser_after = *NVIC_ISER;

  Serial1.println("=== ARM Cortex-M Live Register Inspection (Wokwi) ===");
  Serial1.print("SCB-&gt;CPUID (0xE000ED00) = 0x"); Serial1.println(cpuid, HEX);
  Serial1.print("Implementer = 0x"); Serial1.print(impl, HEX);
  Serial1.println(impl == 0x41u ? " (ARM)" : " (Other)");
  Serial1.print("PartNo      = 0x"); Serial1.print(part, HEX);
  Serial1.println(part == 0xC60u ? " (Cortex-M0+, same core as STM32G0!)" : "");
  Serial1.print("sizeof(int) = "); Serial1.print(sizeof(int));
  Serial1.print(" bytes | sizeof(void*) = "); Serial1.print(sizeof(void *));
  Serial1.println(" bytes (32-bit vs UNO's 2 bytes!)");
  Serial1.print("NVIC-&gt;ISER[0] before attachInterrupt = 0x"); Serial1.println(iser_before, HEX);
  Serial1.print("NVIC-&gt;ISER[0] after  attachInterrupt = 0x"); Serial1.println(iser_after, HEX);
}

void loop() {
  static uint32_t prev_count = 0;
  noInterrupts();
  uint32_t cur = g_irq_count;
  interrupts();

  if (cur != prev_count) {
    prev_count = cur;
    digitalWrite(PIN_LED, (cur &amp; 1u) ? HIGH : LOW);
    Serial1.print("NVIC button IRQ #");
    Serial1.println(cur);
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> bấm nút xanh <strong>Start Simulation</strong>. Dưới khung Serial Monitor, bạn sẽ thấy thanh ghi <code>SCB-&gt;CPUID</code> in ra một số hex 32 bit có mã hãng giải ra đúng <code>0x41 (ARM)</code> và mã lõi <code>0xC60 (Cortex-M0+)</code> — đúng lõi kiến trúc bên trong <code>STM32G0</code> — kèm <code>sizeof(int) = 4 bytes</code> (gấp đôi kiểu <code>int</code> 2 byte của UNO) và mặt nạ bit đang bật trong <code>NVIC-&gt;ISER[0]</code>. Mỗi lần bấm nút Pushbutton, NVIC gọi <code>onButtonFall()</code>, đảo trạng thái đèn LED trên chân <code>GP15</code> và in số lần ngắt tăng dần.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Rà soát danh mục linh kiện (BOM) &amp; vòng đời trước khi viết dòng code đầu tiên:</strong> trưởng nhóm phần cứng kiểm bảng cam kết 10 năm của ST, chỉ mua chip từ đại lý uỷ quyền (tuyệt đối không dùng Blue Pill trôi nổi cho sản phẩm), và chọn họ hiện đại (<code>STM32G0</code>, <code>STM32F4</code>, <code>STM32G4</code>, <code>STM32H7</code>) có sẵn mã cùng chân để dễ nâng cấp Flash.</li>
<li><strong>Chạy thử trên Nucleo + gỡ lỗi SWD ngay từ ngày đầu:</strong> kỹ sư khởi động dự án trên board Nucleo chính hãng nhờ mạch ST-Link tích hợp để đặt breakpoint sống, soi thanh ghi và bắt lỗi HardFault (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">bài 12.5</a>) — không bao giờ chỉ gỡ lỗi mò bằng <code>printf</code>.</li>
<li><strong>Bảng ưu tiên NVIC tập trung &amp; chuẩn MISRA C:</strong> mọi dự án công nghiệp gom toàn bộ mức ưu tiên ngắt vào đúng một tệp tiêu đề (<code>irq_priorities.h</code>) được review chặt để ngắt an toàn/động cơ luôn nằm trên ngưỡng che của RTOS còn giao tiếp/log nằm dưới. Mã C được quét tự động theo chuẩn an toàn <strong>MISRA C</strong> (bộ quy chuẩn viết C an toàn nghiêm ngặt khởi nguồn từ ngành ô tô, cấm các hành vi không xác định, ép kiểu rủi ro và tràn số ngầm) và chạy unit test trên máy tính (native) giống hệt cách bạn vừa biên dịch chạy Demos 01–03!</li>
<li><strong>Đường ống dữ liệu hai chip trong sản phẩm IoT:</strong> ở trạm sạc hay gateway công nghiệp, STM32 gánh vòng điều khiển chính xác còn ESP32/modem di động đẩy gói JSON/MQTT qua TLS lên backend Node.js + PostgreSQL (<a href="/courses/nodejs">khoá Node.js</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a> — nối thẳng kỹ năng bạn đang dùng cho <code>cuongthai.com</code>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao các dự án nhà máy, robot hay điều khiển động cơ thường chọn ARM Cortex-M (STM32) thay vì Arduino AVR hay ESP32?"</strong><br><em>Trả lời ngắn gọn:</em> Cortex-M cho tính thời gian thực cứng không bị ngắt Wi-Fi làm giật, có bộ ngắt NVIC lồng ưu tiên (và <code>BASEPRI</code> trên M3/M4), ADC 12 bit hiệu chuẩn + DMA, timer động cơ PWM bù có dead-time + bus CAN, cổng gỡ lỗi phần cứng SWD 2 dây trên mọi chip, chuẩn CMSIS dễ chuyển hãng và cam kết cung ứng 10 năm cấp công nghiệp (lưu ý: STM32 đa dụng đạt cấp công nghiệp; ECU ô tô cần dòng MCU đạt AEC-Q100/ISO 26262, còn thiết bị y tế chứng nhận ở mức sản phẩm).</li>
<li><strong>"Trong NVIC của Cortex-M3/M4, mức ưu tiên 0 và 5 mức nào cao hơn? Khác nhau giữa Preemption Priority, Subpriority và <code>BASEPRI</code>?"</strong><br><em>Trả lời ngắn gọn:</em> Số càng nhỏ càng khẩn cấp, nên <strong>mức 0 cao hơn mức 5</strong>. <em>Preemption Priority</em> nhỏ hơn hẳn cho phép cắt ngang nhảy lồng lên một ISR đang chạy; còn <em>Subpriority</em> chỉ phân thứ tự khi hai ngắt cùng nhóm Preemption đang cùng chờ sẵn, không bao giờ cắt ngang ISR đang chạy. <code>PRIMASK</code> tắt sạch mọi ngắt cấu hình được, còn <code>BASEPRI</code> (chỉ có trên M3/M4, không có trên M0/M0+) chỉ che các ngắt có số ưu tiên &ge; ngưỡng để giữ ngắt an toàn vẫn sống trong vùng găng RTOS.</li>
<li><strong>"Vì sao không nên lấy board Blue Pill giá rẻ làm nền sản phẩm, và chân ghi <code>FT</code> trên STM32 có nối được cảm biến analog 5 V vào ADC không?"</strong><br><em>Trả lời ngắn gọn:</em> Blue Pill giá rẻ dùng dòng <code>STM32F103</code> cũ rất hay dính chip nhái (lệch <code>IDCODE</code> SWD và nhiều lỗi vặt), hay hàn sai trở kéo USB <code>R10 = 10 k&Omega;</code> thay vì <code>1,5 k&Omega;</code>, lại thiếu mạch gỡ lỗi ST-Link tích hợp như Nucleo. Và <strong>KHÔNG</strong> — chữ <code>FT</code> (chịu 5 V) chỉ áp dụng cho chế độ ngõ vào SỐ khi chip đang có nguồn (<code>VDD = 3,3 V</code>) và đã tắt điện trở kéo lên/xuống nội (không bật <code>INPUT_PULLUP</code>/<code>INPUT_PULLDOWN</code>); ở chế độ tương tự ADC, áp tối đa vẫn là <code>VDDA</code> (3,3 V), nên tín hiệu 5 V bắt buộc phải qua cầu chia áp.</li>
</ol>

<h3>Bài học liên quan</h3>
<ul>
<li><strong>Tiếp theo trong Chương 12:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Bài 12.2 — STM32CubeIDE và HAL so với thanh ghi trần (CMSIS)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">Bài 12.3 — Cây xung nhịp và bật clock ngoại vi</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4 — DMA: chuyển dữ liệu không cần CPU</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Bài 12.5 — Gỡ lỗi bằng SWD</a>.</li>
<li><strong>Kiến thức nền &amp; liên kết khoá khác:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Bài 7.3 (Ngắt và ISR)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Bài 11.1 (Họ ESP32)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Bài 11.4 (FreeRTOS)</a> · <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> · <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> · <a href="/courses/nodejs">Node.js Backend</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Giải mã chip mới &amp; ép tải FPU ở 20 kHz (Demo 01):</strong> mở tệp <code>chay/emb-12-1-stm32-cortex-m/01-giai-ma-ma-chip-stm32.c</code>, gọi thêm <code>decode_stm32_part("STM32F407VGT6")</code> trong <code>main()</code> và đổi <code>tick_hz</code> từ <code>1000u</code> lên <code>20000u</code> (tần số vòng điều khiển động cơ 20 kHz). Biên dịch và chạy lại.</li>
<li><strong>Kiểm tra trở <code>R10</code> &amp; an toàn chân STM32F103 (Demo 02):</strong> trong tệp <code>chay/emb-12-1-stm32-cortex-m/02-kiem-tra-bluepill-va-chan-ft.c</code>, thêm giá trị <code>2.2</code> k&Omega; vào mảng <code>r10_vals[]</code> (tăng giới hạn vòng lặp lên 4) và thêm 2 lời gọi kiểm chân khớp đúng datasheet STM32F103C8 (DS5319): <code>lint_stm32_pin("PB6 (I2C1_SCL)", PIN_FT, MODE_DIGITAL_IN, 5.0, 0.0)</code> cùng <code>lint_stm32_pin("PB1 (F103 ADC9)", PIN_TC_3V3_ONLY, MODE_ANALOG_ADC, 3.8, 0.0)</code> (lưu ý: <code>PB1</code> trên F103C8 là chân 3,3 V thường, <em>không</em> phải <code>FT</code>!). Biên dịch và chạy lại.</li>
<li><strong>Thử đổi <code>PRIGROUP</code> và ngưỡng <code>BASEPRI</code> (Demo 03):</strong> trong tệp <code>chay/emb-12-1-stm32-cortex-m/03-mo-phong-nvic-uu-tien.c</code>, đổi <code>preempt_bits</code> ở Kịch bản C từ <code>2</code> thành <code>4</code>, đồng thời đổi <code>check_basepri(5u, irqs, 4u)</code> thành <code>check_basepri(2u, irqs, 4u)</code>. Biên dịch và quan sát thay đổi!</li>
<li><strong>Soi thanh ghi ARM Cortex-M sống trên Wokwi:</strong> mở <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a>, nối LED + trở 220 &Omega; vào <code>GP15</code> và nút bấm vào <code>GP14</code>, dán đoạn mã mục 🔌 ở trên rồi bấm Start Simulation.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) Demo 01 giải mã <code>STM32F407VGT6</code> ra đúng <code>Ho F4 | Dong F407 | 100 chan | Flash 1024 KB | Vo LQFP</code> và ở 20 kHz in ra <code>55.000% CPU</code> cho <code>STM32F030R8T6</code> so với chỉ <code>0.800% CPU</code> trên <code>STM32F446RET6</code>; (2) Demo 02 in <code>V_D+ = 2.88 V -&gt; DAT CHUAN USB</code> cho <code>R10 = 2.2 kOhm</code>, báo <code>PB6 (I2C1_SCL)</code> là <code>AN TOAN (FT)</code> và chặn <code>PB1 (F103 ADC9)</code> (<code>3V3</code>, <code>ADC</code>) ở <code>3.8 V</code> là <code>NGUY HIEM</code>; (3) Demo 03 đổi Kịch bản C sang <code>NGAT LONG NGAY</code> khi <code>preempt_bits=4</code>, còn khi <code>BASEPRI=2</code> (<code>0x20</code>) chỉ còn <code>MOTOR_OVERCURRENT (prio=0)</code> chạy ngay trong khi <code>ENCODER_TIM1 (prio=2)</code> chuyển sang <code>BI CHE</code>; (4) Serial Monitor trên Wokwi in đúng <code>Impl=0x41 (ARM)</code>, <code>Part=0xC60</code>, <code>sizeof(int) = 4</code>, và mỗi lần bấm nút thì đèn LED đổi trạng thái kèm bộ đếm ngắt tăng 1.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ARM Cortex-M (Lõi vi điều khiển chuẩn ARM)</span><span class="v">Họ lõi CPU 32 bit chuẩn hoá (M0/M0+/M3/M4/M7/M33) do Arm thiết kế và cấp phép cho ST, NXP, Nordic, TI, Raspberry Pi.</span></div>
<div class="kv"><span class="k">CMSIS (Chuẩn giao diện phần mềm lõi Cortex-M)</span><span class="v">Bộ tệp tiêu đề C chuẩn của ARM cung cấp hàm truy cập đồng nhất cho NVIC, SysTick, SCB trên mọi hãng chip Cortex-M.</span></div>
<div class="kv"><span class="k">NVIC (Bộ điều khiển ngắt vector lồng nhau)</span><span class="v">Khối phần cứng xử lý ngắt của Cortex-M hỗ trợ ngắt lồng theo ưu tiên (số 0 cao nhất), tự cất 8 thanh ghi, tail-chaining và BASEPRI.</span></div>
<div class="kv"><span class="k">Preemption vs Subpriority (Ưu tiên chiếm quyền vs phụ)</span><span class="v">Preemption cho phép cắt ngang ISR đang chạy; Subpriority chỉ phân thứ tự giữa hai ngắt cùng nhóm đang cùng chờ sẵn.</span></div>
<div class="kv"><span class="k">Tail-chaining (Nối đuôi ngắt)</span><span class="v">Cơ chế phần cứng nhảy thẳng giữa hai ISR kế tiếp nhau trong 6 chu kỳ (Cortex-M3/M4), bỏ qua bước cất/lấy thanh ghi lặp thừa.</span></div>
<div class="kv"><span class="k">BASEPRI (Thanh ghi ngưỡng che ngắt chọn lọc)</span><span class="v">Thanh ghi trên Cortex-M3/M4 chỉ che các ngắt có số ưu tiên &ge; ngưỡng, giúp ngắt an toàn mức cao vẫn chạy khi RTOS vào vùng găng.</span></div>
<div class="kv"><span class="k">STM32 Nucleo &amp; ST-Link (Board chuẩn &amp; mạch gỡ lỗi)</span><span class="v">Board phát triển chính hãng ST gồm chip thật, hàng chân Arduino + Morpho và mạch gỡ lỗi SWD ST-Link hàn sẵn dùng chung 1 cáp USB.</span></div>
<div class="kv"><span class="k">FT — Five-volt Tolerant (Chân chịu 5 V)</span><span class="v">Ký hiệu chân STM32 chịu được ngõ vào số 5 V CHỈ khi chip đang có nguồn (VDD = 3,3 V) và đã tắt pull-up/pull-down nội (không bật INPUT_PULLUP/PULLDOWN) — TUYỆT ĐỐI KHÔNG áp cho chế độ tương tự/ADC.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>ARM vẽ lõi, ST đúc chip:</strong> nắm vững ARM Cortex-M (bản đồ nhớ, CMSIS, NVIC, SWD) giúp bạn chuyển thẳng tay sang STM32, NXP, Nordic, TI và Raspberry Pi RP2040.</li>
<li><strong>Chọn họ STM32 tỉnh táo:</strong> <code>STM32G0</code> (Cortex-M0+, 64 MHz) thay thế hiện đại cho <code>F0</code> và nhiều bài toán <code>F1</code>; <code>STM32F4</code> (Cortex-M4F, tới 180 MHz) bổ sung FPU 32 bit và DSP phần cứng cho động cơ và robot.</li>
<li><strong>Học và làm nên chọn Nucleo, cảnh giác Blue Pill giá rẻ:</strong> Nucleo bảo đảm chip thật kèm ST-Link gỡ lỗi SWD và UART qua một dây USB, tránh bẫy chip nhái, thiếu mạch nạp và lỗi trở kéo USB <code>R10 = 10 k&Omega;</code>.</li>
<li><strong>Tôn trọng điện áp 3,3 V và quy tắc chân <code>FT</code>:</strong> chân <code>FT</code> chỉ chịu 5 V ở chế độ ngõ vào số khi chip đang có nguồn (<code>VDD = 3,3 V</code>) và đã tắt pull-up/pull-down nội (không bật <code>INPUT_PULLUP</code>/<code>INPUT_PULLDOWN</code>); chế độ ADC bị giới hạn cứng ở <code>VDDA</code> (3,3 V), và không bao giờ nối thẳng động cơ, relay hay điện lưới 220 V vào chân chip.</li>
<li><strong>NVIC tạo nên sức mạnh thời gian thực:</strong> số càng nhỏ ưu tiên càng cao (0 thắng 5), phần cứng tự cất 8 thanh ghi (ISR là hàm C thường), tail-chaining rút thời gian chuyển giữa 2 ISR xuống 6 chu kỳ trên M3/M4, và <code>BASEPRI</code> cho vùng găng chọn lọc.</li>
<li><strong>Chọn đúng nền tảng — hoặc ghép hai chip:</strong> AVR để học điện tử 5 V siêu gọn, ESP32 cho thiết bị IoT Wi-Fi/BLE, STM32 cho điều khiển thời gian thực/CAN/ADC sạch, và <strong>STM32 + ESP32</strong> song hành khi sản phẩm cần vừa an toàn thời gian thực vừa kết nối cloud.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn chính thức STMicroelectronics STM32CubeF4</span><span class="lc-sub">Chứa trọn bộ header chuẩn ARM CMSIS, thư viện HAL/LL STM32F4 và hàng trăm ví dụ cho Nucleo-F446RE từ chính hãng ST.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng ARM Cortex-M0+ trên Wokwi (Raspberry Pi Pico)</span><span class="lc-sub">Chạy ngay bài thực hành đọc thanh ghi CPUID (0xE000ED00) và NVIC (0xE000E100) trên trình duyệt, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Wokwi Docs</span><span class="lc-sub">Hướng dẫn chi tiết các board mô phỏng trên Wokwi, bao gồm Raspberry Pi Pico và các mẫu STM32 Nucleo dùng trong Chương 12.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức họ chip ESP32 (Espressif)</span><span class="lc-sub">Tài liệu gốc để đối chiếu thông số Wi-Fi/BLE, ADC2 và giới hạn 3,3 V của ESP32 với các dòng STM32.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức ATmega328P (Microchip)</span><span class="lc-sub">Tài liệu chuẩn AVR 8 bit để so sánh cơ chế ngắt phẳng và SRAM 2 KB với kiến trúc 32 bit ARM Cortex-M.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — STM32CubeIDE and HAL vs bare registers (CMSIS)|||12.2 — STM32CubeIDE và HAL so với thanh ghi trần (CMSIS)",
      slug: "emb-12-2-cubeide-hal",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ quy trình sinh mã STM32CubeIDE/CubeMX (tệp .ioc và quy tắc USER CODE BEGIN/END), viết và mổ xẻ cùng một bài Blink STM32 bằng HAL, LL và thanh ghi trần CMSIS (RCC, MODER, ODR, BSRR nguyên tử), tránh bẫy deadlock HAL_Delay trong ISR và chọn đúng tầng API theo chiến lược kết hợp ngoài công ty.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · STM32CubeIDE, HAL, LL &amp; CMSIS bare registers</span>
<h2>From CubeMX visual code generation to HAL, LL, and bare-metal CMSIS registers — writing the same STM32 Blink three ways and mastering the engineering trade-offs</h2>
<p class="lead">In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a> you learned why industrial teams standardize on ARM Cortex-M and STM32 silicon. Now comes the very first practical shock every student feels when stepping up from Arduino IDE: an STM32 chip does not boot with <code>pinMode(13, OUTPUT)</code> ready to go — instead, ST gives you a visual configurator (<strong>STM32CubeMX</strong>) paired with <strong>STM32CubeIDE</strong> plus three distinct C programming layers: <strong>HAL</strong>, <strong>LL</strong>, and <strong>bare CMSIS registers</strong>. By the end of this lesson you will know how CubeMX generates code without wiping your work, build the exact same LED Blink in HAL, LL, and raw CMSIS registers (mastering <code>RCC</code>, <code>MODER</code>, <code>ODR</code>, and atomic <code>BSRR</code>), understand core HAL mechanics (handles, <code>MspInit</code>, Polling/IT/DMA, and interrupt callbacks), avoid the infamous <code>HAL_Delay()</code>-in-ISR deadlock, and choose the right layer (or mix them like a real firmware team).</p>

<h3>0. Why STM32 has an entire software ecosystem — stepping up from Arduino IDE to STM32CubeIDE and the 3-layer API map</h3>
<p>↪ <strong>Already covered earlier:</strong> you learned the three school tools (Arduino IDE, Tinkercad, Fritzing) in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Lesson 2.3</a>, blinked an LED with <code>pinMode()</code>/<code>digitalWrite()</code> in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 Lesson 4.1</a>, went below Arduino to AVR registers (<code>DDRB</code>/<code>PORTB</code>) in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">lesson 6.2</a>, and explored the STM32 families and Nucleo boards in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a>. Now let us see why STM32 programming looks so different — and why that extra structure actually saves you weeks on real projects.</p>
<p><strong>Everyday analogy — renting a studio vs building a house (or ORM vs raw SQL in Node.js).</strong> Working in Arduino IDE is like moving into a pre-furnished studio apartment: the clock is fixed at 16 MHz, the pins have fixed numbers, and you just plug in a lamp (<code>digitalWrite(13, HIGH)</code>). An industrial STM32 chip like <code>STM32F446RE</code> is more like an empty 64-room office building where almost every pin can switch among up to 16 alternate functions (UART, SPI, I2C, CAN, PWM timer, ADC), every peripheral starts powered off to save energy, and dozens of clock dividers can be tuned independently. If you are already comfortable with backend web engineering (<a href="/courses/nodejs">Node.js</a> + <a href="/courses/postgresql">PostgreSQL</a>), the three STM32 C layers map cleanly to database access layers:</p>
<ul>
<li><strong>STM32Cube HAL (Hardware Abstraction Layer):</strong> like an <em>ORM (Prisma / TypeORM)</em>. Portable across STM32 families (F0, G0, F4, H7), rich built-in state machines, parameter checks, and timeout codes (<code>HAL_OK</code>, <code>HAL_TIMEOUT</code>, <code>HAL_ERROR</code>). Fastest to get a complex product running, at the cost of larger Flash footprint and extra CPU cycles per call.</li>
<li><strong>STM32Cube LL (Low-Layer):</strong> like a <em>lightweight SQL query builder</em>. Thin <code>static inline</code> C functions that compile straight down to 1–4 hardware register instructions. Nearly zero overhead, much more readable than raw hex bitmasks, though tied more closely to a specific STM32 family's peripheral hardware.</li>
<li><strong>CMSIS Bare Registers (Cortex Microcontroller Software Interface Standard):</strong> like <em>raw SQL or flipping individual breakers directly on the electrical panel</em>. You write directly to memory-mapped hardware structs defined in ST's CMSIS device header (e.g. <code>stm32f446xx.h</code>): <code>RCC-&gt;AHB1ENR</code>, <code>GPIOA-&gt;MODER</code>, <code>GPIOA-&gt;BSRR</code>. Maximum speed, smallest Flash size, total control — and zero safety net if you miss a bit!</li>
</ul>
<p><strong>What if you skip CubeMX and hand-configure an entire 64-pin STM32F4 from scratch?</strong> You would spend hours flipping through the 1,300+ page Reference Manual (<code>RM0390</code>) calculating PLL multipliers, Flash wait-states, pin alternate-function matrices, and peripheral clock enables — and a single typo in one bitfield would leave UART or SPI silently dead. That is why even senior bare-metal engineers frequently use CubeMX to check pin conflicts and generate the clean clock/startup skeleton.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Your Application</span><span class="lz-v">State machines (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">lesson 6.4</a>), PID loops, MQTT/CAN protocol logic, FreeRTOS tasks. Should talk through a thin <code>bsp_*.h</code> wrapper so it can be unit-tested on your laptop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · STM32Cube HAL</span><span class="lz-v">High-level, family-portable ST drivers (<code>HAL_GPIO_TogglePin</code>, <code>HAL_UART_Transmit_DMA</code>, <code>HAL_I2C_Mem_Read</code>) with <code>HAL_StatusTypeDef</code> error/timeout handling.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · STM32Cube LL</span><span class="lz-v">Ultra-thin <code>static inline</code> register helpers (<code>LL_GPIO_SetOutputPin</code>, <code>LL_TIM_OC_SetCompareCH1</code>). Zero function-call overhead under <code>-O2</code>, ideal for hot interrupts.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · CMSIS Device &amp; Core</span><span class="lz-v">ARM standard <code>core_cm4.h</code> (<code>NVIC</code>, <code>SysTick</code>, <code>SCB</code>) + ST's <code>stm32f446xx.h</code> mapping C structs (<code>GPIOA</code>, <code>RCC</code>, <code>TIM2</code>) directly to physical silicon register addresses.</span></div>
</div>
<p><em>Above (when illustrated): three parallel software routes descending from application code down to silicon GPIO transistors — the wide cushioned HAL highway with safety checks on the left, the slender high-speed LL express bridge in the middle, and the direct CMSIS bare-register path to 32-bit hardware switches on the right.</em></p>

<h3>1. Generating code with STM32CubeIDE &amp; CubeMX: the .ioc file, project layout, and the survival rule of USER CODE BEGIN/END</h3>
<p><strong>STM32CubeIDE</strong> is STMicroelectronics's free, official Eclipse-based IDE bundling the <code>arm-none-eabi-gcc</code> cross-compiler and GDB/ST-Link hardware debugger, while <strong>STM32CubeMX</strong> is ST's graphical pinout, clock, and initialization code generator. <strong>Important version note:</strong> starting with <strong>STM32CubeIDE 2.0.0 (late 2025)</strong>, ST no longer embeds CubeMX inside the IDE — you install standalone <strong>STM32CubeMX</strong>, create and configure your <code>.ioc</code> file, click <strong>Generate Code</strong> (targeting <code>STM32CubeIDE</code>), and then open/import the project into STM32CubeIDE (only older STM32CubeIDE <strong>1.x</strong> releases bundled CubeMX inside the IDE). (ST also offers an official <em>STM32Cube for Visual Studio Code</em> extension paired with CMake for teams that prefer VS Code, still using the exact same standalone CubeMX generator and <code>.ioc</code> file underneath.)</p>
<p>Think of the <code>.ioc</code> file as your project's <strong>hardware configuration blueprint</strong> (just like <code>package.json</code> + a schema file in Node.js): it records which MCU or Nucleo board you picked, which pins are outputs/inputs/UART/SPI, how the clock tree is configured, and whether each peripheral should generate <strong>HAL</strong> or <strong>LL</strong> initialization code.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open CubeMX &amp; pick MCU</span><span class="lz-d">Launch standalone <strong>STM32CubeMX</strong> (or the built-in CubeMX view on legacy CubeIDE 1.x) and pick your chip (<code>STM32F446RETx</code>) or board (<code>NUCLEO-F446RE</code> — auto-maps LED <code>LD2</code> on <code>PA5</code> and button <code>B1</code> on <code>PC13</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pinout &amp; lock SWD</span><span class="lz-d">Click pins in the chip view (<code>PA5 = GPIO_Output</code>) and select <code>SYS -&gt; Debug -&gt; Serial Wire</code> so CubeMX locks <code>PA13/PA14</code> for ST-Link and prevents accidental reuse or auto-analog sweep.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Clock Tree</span><span class="lz-d">Set HSI/HSE and PLL frequencies visually in the Clock Configuration tab (we master every block of this tree in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">lesson 12.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Toolchain &amp; HAL / LL</span><span class="lz-d">In <code>Project Manager -&gt; Project</code>, set Toolchain/IDE to <code>STM32CubeIDE</code>; under <code>Advanced Settings</code>, choose <code>HAL</code> or <code>LL</code> per peripheral (e.g., <code>HAL</code> for I2C/USB and <code>LL</code> for GPIO/TIM).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Generate &amp; Import</span><span class="lz-d">Click <strong>Generate Code</strong> in CubeMX to emit <code>Core/</code>, <code>Drivers/</code>, <code>Startup/</code>, and <code>*.ld</code>, then open/import the project in <strong>STM32CubeIDE</strong> (on legacy CubeIDE 1.x, saving <code>.ioc</code> with <code>Ctrl+S</code> regenerates in place).</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Build &amp; Flash</span><span class="lz-d">In STM32CubeIDE, <code>arm-none-eabi-gcc</code> compiles to <code>.elf</code>/<code>.bin</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">lesson 5.4</a>) and ST-Link flashes + debugs live over SWD (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">lesson 12.5</a>).</span></div>
</div>
<p><em>Above (when illustrated): the CubeMX pinout configurator on the left generating organized project folders on the right — code placed inside locked USER CODE brackets survives every regeneration, while edits left outside those brackets are swept away automatically.</em></p>

<h4>1.1 Inside a generated STM32CubeIDE project</h4>
<p>Once CubeMX finishes generating code, your workspace has a clean, predictable structure (connecting straight back to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">lesson 5.4</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">lesson 6.5</a>):</p>
<table>
<thead><tr><th>Folder / File</th><th>Role in the build</th><th>Should you edit it directly?</th></tr></thead>
<tbody>
<tr><td><code>project.ioc</code></td><td>CubeMX hardware blueprint (pins, clocks, NVIC, DMA, HAL/LL choices)</td><td>Edit via CubeMX GUI and <strong>always commit to Git</strong></td></tr>
<tr><td><code>Core/Src/main.c</code> &amp; <code>Core/Inc/main.h</code></td><td>Entry point, <code>SystemClock_Config()</code>, <code>MX_GPIO_Init()</code>, pin label macros</td><td><strong>ONLY inside <code>/* USER CODE BEGIN ... */</code> and <code>/* USER CODE END ... */</code></strong></td></tr>
<tr><td><code>Core/Src/stm32f4xx_it.c</code></td><td>Interrupt handlers (<code>SysTick_Handler</code>, <code>EXTI15_10_IRQHandler</code>, <code>HardFault_Handler</code>)</td><td>Only inside <code>USER CODE</code> blocks (or call your own module function)</td></tr>
<tr><td><code>Drivers/STM32F4xx_HAL_Driver/</code></td><td>Official ST HAL and LL C source/header files</td><td><strong>No</strong> — treat as read-only vendor library (great to read for learning!)</td></tr>
<tr><td><code>Drivers/CMSIS/</code></td><td>ARM <code>core_cm4.h</code> + ST device register structs (<code>stm32f446xx.h</code>)</td><td><strong>No</strong> — read-only silicon map</td></tr>
<tr><td><code>Core/Startup/startup_*.s</code> &amp; <code>*_FLASH.ld</code></td><td>Assembly vector table, <code>.data</code>/<code>.bss</code> init (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a>), Flash/RAM linker map</td><td>Only for advanced bootloader/OTA memory layouts</td></tr>
</tbody>
</table>

<h4>1.2 The survival rule: USER CODE BEGIN / USER CODE END</h4>
<p>Every time you add a new timer, UART, or LED in the <code>.ioc</code> file and click <strong>Generate Code</strong>, CubeMX rewrites <code>main.c</code> from scratch — <strong>except</strong> for text sitting strictly between matching marker pairs such as <code>/* USER CODE BEGIN PV */</code> … <code>/* USER CODE END PV */</code> or <code>/* USER CODE BEGIN 3 */</code> … <code>/* USER CODE END 3 */</code>. Anything written even one line outside those guards is silently deleted!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — losing half a day of code on CubeMX regeneration, or leaving your SWD debug pins unprotected!</strong> Two classic day-one disasters hit almost every STM32 beginner: (1) You write a helper function or global variable right above <code>main()</code> or right after <code>/* USER CODE END 3 */</code>, everything compiles fine, and an hour later you open <code>.ioc</code> to enable UART2 and regenerate — CubeMX quietly wipes every line outside the <code>USER CODE</code> guards! Even better than scattering logic across <code>main.c</code>: create your own <code>Core/Src/app_main.c</code> file (CubeMX never touches files you created!) and put just two lines inside <code>main.c</code>'s <code>USER CODE</code> blocks: <code>app_init();</code> and <code>app_loop();</code>. (2) On a raw MCU project (not a pre-configured Nucleo template), CubeMX leaves <code>SYS -&gt; Debug</code> set to <code>No Debug</code> by default, leaving <code>PA13 (SWDIO)</code> and <code>PA14 (SWCLK)</code> unlocked. On <code>STM32F446</code>, CubeMX does not touch <code>PA13/PA14</code> by itself, so after reset they still act as SWD — <strong>however</strong>, you <em>will</em> actually lock out your ST-Link debugger in three very common situations: on <strong>STM32F1 / Blue Pill</strong> (where <code>No Debug</code> makes CubeMX generate <code>__HAL_AFIO_REMAP_SWJ_DISABLE()</code> to actively disable SWJ), if you enable CubeMX's power-saving <strong>"Set all free pins as analog"</strong> option, or if you manually assign <code>PA13/PA14</code> to GPIO or another peripheral. Always set <code>SYS -&gt; Debug -&gt; Serial Wire</code> on every project to lock <code>PA13/PA14</code> for ST-Link — otherwise, once SWD is disabled, you must hold <code>NRST</code> (<em>Connect Under Reset</em>) or pull <code>BOOT0</code> high to flash the chip again (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">lesson 12.5</a>).</p></div>

<p><strong>Step-by-step runnable demo (Demo 01).</strong> Run this zero-dependency Node.js script on your laptop (<code>node chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</code>) to simulate CubeMX's <code>USER CODE</code> preservation scanner and audit two <code>.ioc</code> configurations before flashing:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</span>
<span class="tok-comment">// Run: node chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</span>

<span class="tok-comment">// Simulate a CubeMX-generated Core/Src/main.c containing code both INSIDE and OUTSIDE USER CODE guards</span>
const sampleMainC = [
  '/* Includes ------------------------------------------------------------------*/',
  '#include "main.h"',
  '',
  '/* Private includes ----------------------------------------------------------*/',
  '/* USER CODE BEGIN Includes */',
  '#include &lt;stdbool.h&gt;',
  '/* USER CODE END Includes */',
  '',
  '// LOI 1: bien toan cuc dat NGOAI khoi USER CODE (se bi XOA khi sinh lai!)',
  'uint32_t g_blink_count = 0;',
  '',
  '/* Private variables ---------------------------------------------------------*/',
  '/* USER CODE BEGIN PV */',
  'static uint32_t g_last_tick = 0;',
  '/* USER CODE END PV */',
  '',
  'int main(void) {',
  '  HAL_Init();',
  '  SystemClock_Config();',
  '  MX_GPIO_Init();',
  '  /* USER CODE BEGIN 2 */',
  '  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);',
  '  /* USER CODE END 2 */',
  '',
  '  while (1) {',
  '    /* USER CODE BEGIN 3 */',
  '    if (HAL_GetTick() - g_last_tick &gt;= 500U) {',
  '      g_last_tick = HAL_GetTick();',
  '      HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);',
  '    }',
  '    /* USER CODE END 3 */',
  '    // LOI 2: dong nay dat NGOAI USER CODE END 3 -&gt; bi CubeMX xoa sach!',
  '    g_blink_count++;',
  '  }',
  '}',
];

const iocConfigs = [
  { name: 'du-an-moi-quen-swd.ioc', mcu: 'STM32F446RETx', sysDebug: 'No Debug', gpioPa5: 'GPIO_Output' },
  { name: 'nucleo-f446re-chuan.ioc', mcu: 'STM32F446RETx', sysDebug: 'Serial Wire', gpioPa5: 'GPIO_Output' },
];

function auditCubeMxMain(lines) {
  let currentBlock = null;
  const preserved = [];
  const wiped = [];

  for (let i = 0; i &lt; lines.length; i++) {
    const lineNo = i + 1;
    const trimmed = lines[i].trim();

    const beginMatch = trimmed.match(/^&#92;/&#92;* USER CODE BEGIN (.+) &#92;*&#92;/$/);
    if (beginMatch) { currentBlock = beginMatch[1]; continue; }
    const endMatch = trimmed.match(/^&#92;/&#92;* USER CODE END (.+) &#92;*&#92;/$/);
    if (endMatch) { currentBlock = null; continue; }

    const isCubeSkeleton =
      trimmed === '' ||
      trimmed.startsWith('/* Includes') ||
      trimmed.startsWith('/* Private') ||
      trimmed === '#include "main.h"' ||
      trimmed === 'int main(void) {' ||
      trimmed === 'HAL_Init();' ||
      trimmed === 'SystemClock_Config();' ||
      trimmed === 'MX_GPIO_Init();' ||
      trimmed === 'while (1) {' ||
      trimmed === '}';

    if (currentBlock !== null) {
      if (trimmed !== '') preserved.push({ lineNo, block: currentBlock, code: trimmed });
    } else if (!isCubeSkeleton) {
      wiped.push({ lineNo, code: trimmed });
    }
  }
  return { preserved, wiped };
}

function auditIoc(cfg) {
  const swdOk = cfg.sysDebug === 'Serial Wire';
  return {
    name: cfg.name,
    mcu: cfg.mcu,
    swdOk,
    verdict: swdOk
      ? 'AN TOAN (PA13/PA14 giu chuc nang SWD)'
      : 'NGUY HIEM (PA13/PA14 chua khoa SWD -&gt; mat nap neu F1/all-analog/gan nham chan!)',
  };
}

console.log('=== DEMO 01: KIEM TRA SINH MA STM32CubeMX (USER CODE &amp; .ioc) ===&#92;n');
const report = auditCubeMxMain(sampleMainC);
console.log('[1] Cac dong code AN TOAN (nam trong USER CODE BEGIN/END -&gt; duoc giu lai):');
for (const item of report.preserved) {
  console.log(&#96;  Dong &#36;{String(item.lineNo).padStart(2, ' ')} [&#36;{item.block.padEnd(8, ' ')}]: &#36;{item.code}&#96;);
}
console.log('&#92;n[2] Cac dong code BI XOA SACH khi bam Generate Code lai:');
for (const item of report.wiped) {
  console.log(&#96;  Dong &#36;{String(item.lineNo).padStart(2, ' ')} [NGOAI KHOI]: &#36;{item.code}&#96;);
}
console.log(&#96;  -&gt; Tong ket: Giu duoc &#36;{report.preserved.length} dong, MAT &#36;{report.wiped.length} dong!&#92;n&#96;);
console.log('[3] Kiem tra nhanh tep cau hinh .ioc truoc khi nap:');
for (const cfg of iocConfigs) {
  const res = auditIoc(cfg);
  console.log(&#96;  &#36;{res.name.padEnd(24, ' ')} | &#36;{res.mcu} | Debug=&#36;{cfg.sysDebug.padEnd(11, ' ')} -&gt; &#36;{res.verdict}&#96;);
}</code></pre>
<div class="out">=== DEMO 01: KIEM TRA SINH MA STM32CubeMX (USER CODE &amp; .ioc) ===

[1] Cac dong code AN TOAN (nam trong USER CODE BEGIN/END -&gt; duoc giu lai):
  Dong  6 [Includes]: #include &lt;stdbool.h&gt;
  Dong 14 [PV      ]: static uint32_t g_last_tick = 0;
  Dong 22 [2       ]: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);
  Dong 27 [3       ]: if (HAL_GetTick() - g_last_tick &gt;= 500U) {
  Dong 28 [3       ]: g_last_tick = HAL_GetTick();
  Dong 29 [3       ]: HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
  Dong 30 [3       ]: }

[2] Cac dong code BI XOA SACH khi bam Generate Code lai:
  Dong  9 [NGOAI KHOI]: // LOI 1: bien toan cuc dat NGOAI khoi USER CODE (se bi XOA khi sinh lai!)
  Dong 10 [NGOAI KHOI]: uint32_t g_blink_count = 0;
  Dong 32 [NGOAI KHOI]: // LOI 2: dong nay dat NGOAI USER CODE END 3 -&gt; bi CubeMX xoa sach!
  Dong 33 [NGOAI KHOI]: g_blink_count++;
  -&gt; Tong ket: Giu duoc 7 dong, MAT 4 dong!

[3] Kiem tra nhanh tep cau hinh .ioc truoc khi nap:
  du-an-moi-quen-swd.ioc   | STM32F446RETx | Debug=No Debug    -&gt; NGUY HIEM (PA13/PA14 chua khoa SWD -&gt; mat nap neu F1/all-analog/gan nham chan!)
  nucleo-f446re-chuan.ioc  | STM32F446RETx | Debug=Serial Wire -&gt; AN TOAN (PA13/PA14 giu chuc nang SWD)</div>

<h3>2. Blink with HAL: dissecting CubeMX-generated code and what actually happens inside HAL_GPIO_TogglePin()</h3>
<p>Let us anchor our examples on the official <strong>STM32 NUCLEO-F446RE</strong> (<code>STM32F446RET6</code>, Cortex-M4F, green user LED <code>LD2</code> on pin <strong><code>PA5</code></strong>, active-HIGH — note that <code>NUCLEO-G071RB</code> also puts its LED on <code>PA5</code>, whereas the older Blue Pill <code>STM32F103C8</code> puts its LED on <strong><code>PC13</code></strong> active-LOW, meaning <code>GPIO_PIN_RESET</code> turns it ON!). Here is the real STM32Cube HAL Blink program generated by CubeMX and completed inside the <code>USER CODE</code> sections <em>(this firmware requires a real <code>NUCLEO-F446RE</code> board with STM32CubeIDE; its exact register and tick logic is verified locally in Demo 02, and Section 🔌 lets you test the equivalent concept live in Wokwi on an ARM Cortex-M0+ Pi Pico)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">/* STM32Cube HAL Blink on NUCLEO-F446RE (LED LD2 = PA5, active-HIGH) */</span>
<span class="tok-comment">/* Runs on STM32CubeIDE / Nucleo-F446RE — verified by host simulation in Demo 02 */</span>
#include "main.h"

static void MX_GPIO_Init(void) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  <span class="tok-comment">/* 1. Enable the AHB1 peripheral clock for GPIOA (CRITICAL — see Lesson 12.3!) */</span>
  __HAL_RCC_GPIOA_CLK_ENABLE();

  <span class="tok-comment">/* 2. Set default output level LOW before turning the pin into an output */</span>
  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);

  <span class="tok-comment">/* 3. Fill the configuration struct and apply it via HAL_GPIO_Init() */</span>
  GPIO_InitStruct.Pin   = GPIO_PIN_5;
  GPIO_InitStruct.Mode  = GPIO_MODE_OUTPUT_PP;   <span class="tok-comment">/* Push-Pull output */</span>
  GPIO_InitStruct.Pull  = GPIO_NOPULL;           <span class="tok-comment">/* No internal pull resistor */</span>
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;   <span class="tok-comment">/* Low slew rate = less EMI noise */</span>
  HAL_GPIO_Init(GPIOA, &amp;GPIO_InitStruct);
}

int main(void) {
  HAL_Init();            <span class="tok-comment">/* Reset peripherals, init Flash &amp; 1 ms SysTick */</span>
  SystemClock_Config();  <span class="tok-comment">/* Generated by CubeMX (Lesson 12.3) */</span>
  MX_GPIO_Init();

  <span class="tok-comment">/* USER CODE BEGIN 2 */</span>
  uint32_t last_ms = HAL_GetTick();
  <span class="tok-comment">/* USER CODE END 2 */</span>

  while (1) {
    <span class="tok-comment">/* USER CODE BEGIN 3 */</span>
    <span class="tok-comment">/* Non-blocking Blink (preferred over HAL_Delay(500) — just like millis()!) */</span>
    if (HAL_GetTick() - last_ms &gt;= 500U) {
      last_ms = HAL_GetTick();
      HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
    }
    <span class="tok-comment">/* Other tasks (buttons, UART, state machine) keep running smoothly here */</span>
    <span class="tok-comment">/* USER CODE END 3 */</span>
  }
}</code></pre>

<h4>2.1 Quick C syntax &amp; line-by-line dissection</h4>
<p>Three C patterns in that snippet appear in nearly every STM32 HAL driver — let us unpack them immediately so they never feel like magic:</p>
<ul>
<li><strong><code>GPIO_InitTypeDef GPIO_InitStruct = {0};</code></strong> — declares a C <code>struct</code> variable on the stack and zero-initializes <em>every</em> field. Why is <code>= {0}</code> mandatory? Without it, uninitialized stack garbage sits inside fields like <code>Alternate</code> or <code>Speed</code>, causing random intermittent hardware bugs!</li>
<li><strong><code>HAL_GPIO_Init(GPIOA, &amp;GPIO_InitStruct);</code></strong> — passes the <em>address</em> (<code>&amp;</code>) of the struct as a pointer rather than copying the whole struct by value. And <code>GPIOA</code> itself is already a pointer to hardware memory (<code>0x40020000</code> on STM32F4, which we will dissect in Section 3).</li>
<li><strong><code>__HAL_RCC_GPIOA_CLK_ENABLE();</code></strong> — on Arduino AVR, all GPIO ports are clocked automatically at power-on. On STM32, <strong>every peripheral clock starts OFF after reset</strong> to save power! If you forget this macro, writing to <code>GPIOA</code> does nothing (or even triggers a fault on some peripherals). We will examine the entire HSI/HSE/PLL clock tree in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">lesson 12.3</a>.</li>
<li><strong><code>GPIO_MODE_OUTPUT_PP</code> vs <code>OUTPUT_OD</code> and <code>GPIO_SPEED_FREQ_LOW</code>:</strong> Push-Pull (<code>PP</code>) actively drives the pin both HIGH (3.3 V) and LOW (0 V), ideal for LEDs; Open-Drain (<code>OD</code>) only pulls LOW and releases HIGH, used for I2C or level-shifted buses (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>). Always pick <code>SPEED_FREQ_LOW</code> for slow LEDs and buttons — cranking slew rate to <code>VERY_HIGH</code> on an LED only radiates electromagnetic interference (EMI) and causes ringing on long jumper wires!</li>
</ul>

<h4>2.2 Peek inside ST's actual HAL source code</h4>
<p>Open <code>Drivers/STM32F4xx_HAL_Driver/Src/stm32f4xx_hal_gpio.c</code> (public in ST's official <code>STM32CubeF4</code> repository) and you will see that HAL is not mysterious black-box magic — underneath, it calls the exact same hardware registers you are about to learn:</p>
<ul>
<li><code>HAL_GPIO_WritePin(GPIOx, GPIO_Pin, PinState)</code> checks <code>assert_param(...)</code> (when <code>USE_FULL_ASSERT</code> is enabled during debugging), then writes <code>GPIOx-&gt;BSRR = GPIO_Pin;</code> for <code>SET</code> or <code>GPIOx-&gt;BSRR = (uint32_t)GPIO_Pin &lt;&lt; 16U;</code> for <code>RESET</code>.</li>
<li><code>HAL_GPIO_TogglePin(GPIOx, GPIO_Pin)</code> reads <code>odr = GPIOx-&gt;ODR;</code> and computes an atomic single-write <code>BSRR</code> mask: <code>GPIOx-&gt;BSRR = ((odr &amp; GPIO_Pin) &lt;&lt; 16U) | (~odr &amp; GPIO_Pin);</code> — toggling only the requested pin(s) without disturbing any other pin on the port!</li>
<li><code>HAL_GetTick()</code> simply returns the global <code>volatile uint32_t uwTick</code> incremented every 1 ms inside <code>SysTick_Handler()</code> — STM32's exact equivalent of Arduino's <code>millis()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Lesson 8.1</a>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>HAL_Delay()</code> inside an interrupt (ISR) causes an instant permanent deadlock!</strong> Think back to NVIC priority preemption from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a>: <code>HAL_Delay(100)</code> sits in a tight <code>while</code> loop waiting for <code>uwTick</code> (incremented by <code>SysTick_Handler</code>) to advance by 100. By default in CubeMX, <code>SysTick</code> is initialized at priority <code>15</code> (the lowest urgency). If your button ISR (<code>EXTI15_10_IRQHandler</code>, priority <code>5</code>) or timer ISR (priority <code>15</code>) calls <code>HAL_Delay(20)</code> to debounce a button, <strong><code>SysTick_Handler</code> can NEVER preempt your running ISR</strong> — <code>uwTick</code> freezes forever and your microcontroller locks up permanently! Rule of steel: <strong>never call <code>HAL_Delay()</code> inside an ISR</strong> (and avoid blocking <code>HAL_Delay()</code> in your main loop too — use <code>HAL_GetTick()</code> state machines or hardware timers instead).</p></div>

<p><strong>Step-by-step runnable demo (Demo 02).</strong> Compile and run <code>chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</code> on your laptop to watch a faithful host-side simulation of <code>HAL_GPIO_Init()</code> (failing before clock enable, succeeding after), non-blocking Blink with <code>HAL_GetTick()</code> + instant button handling, and the ISR <code>HAL_Delay()</code> deadlock check:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct {
    volatile uint32_t MODER;
    volatile uint32_t OTYPER;
    volatile uint32_t OSPEEDR;
    volatile uint32_t PUPDR;
    volatile uint32_t IDR;
    volatile uint32_t ODR;
    volatile uint32_t BSRR;
} Sim_GPIO_TypeDef;

typedef enum { GPIO_PIN_RESET = 0U, GPIO_PIN_SET = 1U } GPIO_PinState;

typedef struct {
    uint32_t Pin;
    uint32_t Mode;
    uint32_t Pull;
    uint32_t Speed;
} GPIO_InitTypeDef;

#define GPIO_PIN_5           ((uint16_t)0x0020U)
#define GPIO_MODE_OUTPUT_PP  (0x01U)
#define GPIO_NOPULL          (0x00U)
#define GPIO_SPEED_FREQ_LOW  (0x00U)

static Sim_GPIO_TypeDef SIM_GPIOA = {0};
static uint32_t g_rcc_ahb1enr = 0U;
static volatile uint32_t g_uwTick = 0U;

static void sim_rcc_gpioa_clk_enable(void) { g_rcc_ahb1enr |= (1UL &lt;&lt; 0U); }

static void sim_apply_bsrr(Sim_GPIO_TypeDef *GPIOx, uint32_t bsrr_val) {
    GPIOx-&gt;BSRR = bsrr_val;
    uint32_t set_mask   = bsrr_val &amp; 0xFFFFU;
    uint32_t reset_mask = (bsrr_val &gt;&gt; 16U) &amp; 0xFFFFU;
    GPIOx-&gt;ODR = (GPIOx-&gt;ODR &amp; ~reset_mask) | set_mask;
}

static int sim_HAL_GPIO_Init(Sim_GPIO_TypeDef *GPIOx, const GPIO_InitTypeDef *init) {
    if ((g_rcc_ahb1enr &amp; (1UL &lt;&lt; 0U)) == 0U) return -1;
    for (uint32_t pos = 0U; pos &lt; 16U; pos++) {
        if ((init-&gt;Pin &amp; (1UL &lt;&lt; pos)) != 0U) {
            GPIOx-&gt;MODER   = (GPIOx-&gt;MODER   &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Mode &amp; 3UL) &lt;&lt; (pos * 2U));
            GPIOx-&gt;OTYPER  = (GPIOx-&gt;OTYPER  &amp; ~(1UL &lt;&lt; pos));
            GPIOx-&gt;OSPEEDR = (GPIOx-&gt;OSPEEDR &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Speed &amp; 3UL) &lt;&lt; (pos * 2U));
            GPIOx-&gt;PUPDR   = (GPIOx-&gt;PUPDR   &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Pull &amp; 3UL) &lt;&lt; (pos * 2U));
        }
    }
    return 0;
}

static void sim_HAL_GPIO_WritePin(Sim_GPIO_TypeDef *GPIOx, uint16_t pin, GPIO_PinState state) {
    sim_apply_bsrr(GPIOx, (state != GPIO_PIN_RESET) ? (uint32_t)pin : ((uint32_t)pin &lt;&lt; 16U));
}

static void sim_HAL_GPIO_TogglePin(Sim_GPIO_TypeDef *GPIOx, uint16_t pin) {
    uint32_t odr = GPIOx-&gt;ODR;
    uint32_t bsrr = ((odr &amp; pin) &lt;&lt; 16U) | (~odr &amp; pin);
    sim_apply_bsrr(GPIOx, bsrr);
}

static uint32_t sim_HAL_GetTick(void) { return g_uwTick; }

static void check_hal_delay_in_isr(const char *isr_name, uint8_t isr_prio, uint8_t systick_prio) {
    int blocked = (isr_prio &lt;= systick_prio);
    printf("  %-18s (prio=%2u) vs SysTick (prio=%2u) -&gt; %s&#92;n",
           isr_name, (unsigned)isr_prio, (unsigned)systick_prio,
           blocked ? "TREO CUNG (DEADLOCK: uwTick khong tang!)" : "SysTick van chen duoc (nhung VAN CAM dung HAL_Delay trong ISR!)");
}

int main(void) {
    printf("=== DEMO 02: MO PHONG STM32Cube HAL GPIO &amp; HAL_GetTick() ===&#92;n&#92;n");
    GPIO_InitTypeDef cfg = {0};
    cfg.Pin = GPIO_PIN_5; cfg.Mode = GPIO_MODE_OUTPUT_PP;
    cfg.Pull = GPIO_NOPULL; cfg.Speed = GPIO_SPEED_FREQ_LOW;

    printf("[1] Thu goi HAL_GPIO_Init TRUOC khi bat clock RCC:&#92;n");
    int rc_before = sim_HAL_GPIO_Init(&amp;SIM_GPIOA, &amp;cfg);
    printf("  Ket qua = %d (THAT BAI: chua bat RCC-&gt;AHB1ENR bit 0!)&#92;n&#92;n", rc_before);

    printf("[2] Bat __HAL_RCC_GPIOA_CLK_ENABLE() roi goi HAL_GPIO_Init(PA5):&#92;n");
    sim_rcc_gpioa_clk_enable();
    int rc_after = sim_HAL_GPIO_Init(&amp;SIM_GPIOA, &amp;cfg);
    printf("  Ket qua = %d | RCC_AHB1ENR=0x%08X | MODER=0x%08X (PA5=01 Output)&#92;n",
           rc_after, g_rcc_ahb1enr, SIM_GPIOA.MODER);
    printf("  OTYPER=0x%08X (PP) | OSPEEDR=0x%08X (LOW) | PUPDR=0x%08X (NOPULL)&#92;n&#92;n",
           SIM_GPIOA.OTYPER, SIM_GPIOA.OSPEEDR, SIM_GPIOA.PUPDR);

    printf("[3] Blink khong chan (non-blocking) 500 ms bang HAL_GetTick() + doc nut bam:&#92;n");
    sim_HAL_GPIO_WritePin(&amp;SIM_GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);
    uint32_t last_blink = 0U, btn_events = 0U;
    for (g_uwTick = 0U; g_uwTick &lt;= 1500U; g_uwTick += 100U) {
        if (g_uwTick == 200U || g_uwTick == 700U || g_uwTick == 1300U) {
            btn_events++;
            printf("  t=%4u ms | Nut bam duoc xu ly NGAY (tong=%u) — khong bi chan!&#92;n",
                   (unsigned)sim_HAL_GetTick(), (unsigned)btn_events);
        }
        if (sim_HAL_GetTick() - last_blink &gt;= 500U) {
            last_blink = sim_HAL_GetTick();
            sim_HAL_GPIO_TogglePin(&amp;SIM_GPIOA, GPIO_PIN_5);
            printf("  t=%4u ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x%08X | ODR=0x%04X | LED=%s&#92;n",
                   (unsigned)sim_HAL_GetTick(), SIM_GPIOA.BSRR, SIM_GPIOA.ODR,
                   (SIM_GPIOA.ODR &amp; GPIO_PIN_5) ? "SANG" : "TAT");
        }
    }

    printf("&#92;n[4] Kiem tra bay kinh dien: goi HAL_Delay() ben trong ISR:&#92;n");
    check_hal_delay_in_isr("EXTI15_10_IRQ", 5U, 15U);
    check_hal_delay_in_isr("TIM2_IRQ",      15U, 15U);
    check_hal_delay_in_isr("LOW_PRIO_IRQ",  15U, 0U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: MO PHONG STM32Cube HAL GPIO &amp; HAL_GetTick() ===

[1] Thu goi HAL_GPIO_Init TRUOC khi bat clock RCC:
  Ket qua = -1 (THAT BAI: chua bat RCC-&gt;AHB1ENR bit 0!)

[2] Bat __HAL_RCC_GPIOA_CLK_ENABLE() roi goi HAL_GPIO_Init(PA5):
  Ket qua = 0 | RCC_AHB1ENR=0x00000001 | MODER=0x00000400 (PA5=01 Output)
  OTYPER=0x00000000 (PP) | OSPEEDR=0x00000000 (LOW) | PUPDR=0x00000000 (NOPULL)

[3] Blink khong chan (non-blocking) 500 ms bang HAL_GetTick() + doc nut bam:
  t= 200 ms | Nut bam duoc xu ly NGAY (tong=1) — khong bi chan!
  t= 500 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00000020 | ODR=0x0020 | LED=SANG
  t= 700 ms | Nut bam duoc xu ly NGAY (tong=2) — khong bi chan!
  t=1000 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00200000 | ODR=0x0000 | LED=TAT
  t=1300 ms | Nut bam duoc xu ly NGAY (tong=3) — khong bi chan!
  t=1500 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00000020 | ODR=0x0020 | LED=SANG

[4] Kiem tra bay kinh dien: goi HAL_Delay() ben trong ISR:
  EXTI15_10_IRQ      (prio= 5) vs SysTick (prio=15) -&gt; TREO CUNG (DEADLOCK: uwTick khong tang!)
  TIM2_IRQ           (prio=15) vs SysTick (prio=15) -&gt; TREO CUNG (DEADLOCK: uwTick khong tang!)
  LOW_PRIO_IRQ       (prio=15) vs SysTick (prio= 0) -&gt; SysTick van chen duoc (nhung VAN CAM dung HAL_Delay trong ISR!)</div>

<h4>2.3 Core HAL mechanisms asked in every interview: Handle, MspInit, Polling / IT / DMA &amp; interrupt callbacks</h4>
<p>GPIO is the simplest peripheral in STM32 — it has no internal transfer state, so <code>HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5)</code> takes the hardware port pointer directly. Once you move to UART, SPI, I2C, ADC, or Timers, STM32Cube HAL introduces four architectural pillars that show up in virtually every production codebase and firmware interview:</p>
<ul>
<li><strong>Peripheral Handle (e.g. <code>UART_HandleTypeDef huart2</code>, <code>I2C_HandleTypeDef hi2c1</code>):</strong> a C <code>struct</code> representing one live peripheral instance. It bundles the hardware register base pointer (<code>huart2.Instance = USART2</code>), configuration settings (<code>huart2.Init.BaudRate = 115200</code>), active TX/RX buffer pointers and byte counters, software lock, error flags, and the peripheral state machine (<code>HAL_UART_STATE_READY</code>, <code>BUSY_TX</code>, etc.). Every HAL API takes a pointer to this handle (<code>&amp;huart2</code>) — this is the "handle struct + state machine" noted in the Section 4 trade-off table.</li>
<li><strong>Two-stage initialization — <code>HAL_xxx_Init()</code> vs <code>HAL_xxx_MspInit()</code> (MCU Support Package):</strong> <code>HAL_UART_Init(&amp;huart2)</code> configures the peripheral's <em>protocol registers</em> (baud rate, stop bits, parity). Inside it, ST invokes a <code>__weak</code> hook called <code>HAL_UART_MspInit(&amp;huart2)</code>, which CubeMX overrides inside <code>Core/Src/stm32f4xx_hal_msp.c</code> to wire <em>board/MCU-specific resources</em>: enabling peripheral clocks (<code>__HAL_RCC_USART2_CLK_ENABLE()</code>), configuring alternate-function GPIO pins (<code>PA2/PA3</code>), setting NVIC interrupt priorities, and linking DMA channels. Splitting protocol logic from chip wiring keeps HAL drivers portable across STM32 packages.</li>
<li><strong>Three transfer modes — Polling, Interrupt (<code>_IT</code>), and DMA (<code>_DMA</code>):</strong> almost every communication/ADC driver in HAL offers the exact same three-way choice:</li>
</ul>
<table>
<thead><tr><th>Mode &amp; HAL suffix</th><th>Example call</th><th>How CPU behaves</th><th>When to use</th></tr></thead>
<tbody>
<tr><td><strong>Polling</strong> (no suffix)</td><td><code>HAL_UART_Transmit(&amp;huart2, buf, n, 50U)</code></td><td>CPU spins in a loop waiting for hardware flags until done or timeout expires.</td><td>Boot banners, quick diagnostics, tiny synchronous transfers.</td></tr>
<tr><td><strong>Interrupt</strong> (<code>_IT</code>)</td><td><code>HAL_UART_Transmit_IT(&amp;huart2, buf, n)</code></td><td>Returns immediately; hardware fires an ISR per byte/event and calls a completion callback when finished.</td><td>Medium data rates without blocking the main loop.</td></tr>
<tr><td><strong>DMA</strong> (<code>_DMA</code>)</td><td><code>HAL_UART_Transmit_DMA(&amp;huart2, buf, n)</code></td><td>Returns immediately; DMA hardware moves the entire buffer between RAM and peripheral with zero per-byte CPU overhead (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>).</td><td>High-speed UART/SPI streams, continuous ADC sampling, real-time products.</td></tr>
</tbody>
</table>
<ul>
<li><strong>Weak interrupt callbacks (<code>__weak</code>) — Nucleo-F446RE button <code>B1</code> (<code>PC13</code>) example:</strong> instead of forcing you to edit low-level interrupt flag clearing inside <code>Core/Src/stm32f4xx_it.c</code>, HAL routes hardware ISRs through a generic handler (which checks and clears the hardware pending flag) and then calls a <code>__weak</code> callback function that you override in your own code (e.g. <code>HAL_GPIO_EXTI_Callback</code>, <code>HAL_UART_RxCpltCallback</code>, <code>HAL_TIM_PeriodElapsedCallback</code>). For the blue user button <code>B1</code> on <code>PC13</code> (configured in CubeMX as <code>GPIO_MODE_IT_FALLING</code> with <code>EXTI15_10_IRQn</code> enabled in NVIC), the execution chain is <code>EXTI15_10_IRQHandler()</code> &rarr; <code>HAL_GPIO_EXTI_IRQHandler(GPIO_PIN_13)</code> &rarr; your <code>HAL_GPIO_EXTI_Callback()</code> <em>(runs on real <code>NUCLEO-F446RE</code> inside a CubeMX project)</em>:</li>
</ul>
<pre><code class="language-c"><span class="tok-comment">/* 1. Generated by CubeMX in Core/Src/stm32f4xx_it.c — do NOT touch flag clearing by hand */</span>
void EXTI15_10_IRQHandler(void) {
  HAL_GPIO_EXTI_IRQHandler(GPIO_PIN_13);  <span class="tok-comment">/* Clears EXTI pending bit, then invokes callback */</span>
}

<span class="tok-comment">/* 2. In Core/Src/main.c (USER CODE BEGIN PV, above main()) — visible to both main() and callback */</span>
static volatile uint8_t g_btn_pressed = 0U;

<span class="tok-comment">/* 3. In Core/Src/main.c (USER CODE BEGIN 4, below main()) — override the __weak callback */</span>
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) {
  if (GPIO_Pin == GPIO_PIN_13) {          <span class="tok-comment">/* B1 on NUCLEO-F446RE (PC13, falling edge) */</span>
    g_btn_pressed = 1U;                   <span class="tok-comment">/* Keep ISR tiny: set flag only, NEVER HAL_Delay()! */</span>
  }
}

<span class="tok-comment">/* 4. Inside while(1) (USER CODE BEGIN 3): non-blocking debounce &amp; react safely in main context */</span>
static uint32_t last_press_ms = 0U;
if (g_btn_pressed) {
  g_btn_pressed = 0U;
  uint32_t now = HAL_GetTick();
  if ((now - last_press_ms) &gt;= 50U) {     <span class="tok-comment">/* Ignore contact bounce within 50 ms */</span>
    last_press_ms = now;
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);  <span class="tok-comment">/* Toggle LED LD2 on PA5 */</span>
  }
}</code></pre>
<p><em>Placement note:</em> In CubeMX's <code>main.c</code>, <code>USER CODE BEGIN 4</code> sits <em>after</em> <code>main()</code>, so <code>g_btn_pressed</code> must be declared earlier in <code>USER CODE BEGIN PV</code> (above <code>main()</code>) or the compiler will fail with <code>'g_btn_pressed' undeclared</code> inside <code>while(1)</code>. If you instead move <code>g_btn_pressed</code> and <code>HAL_GPIO_EXTI_Callback()</code> into your own <code>App/app_main.c</code> module, keep the flag-handling and debounce block in that same file (for example inside <code>app_loop()</code>, called from <code>while(1)</code> in <code>main.c</code>), because a <code>static</code> variable is private to its own <code>.c</code> file.</p>

<h3>3. Blink with bare registers (CMSIS): going straight to physical silicon — RCC, MODER, ODR, and the atomic BSRR weapon</h3>
<p>Now let us peel off HAL completely and look <strong>inside the chip</strong>. How does C code like <code>GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);</code> turn a physical copper pin to 3.3 V without calling a single library function?</p>
<p>Recall <strong>Memory-Mapped I/O</strong> from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a> and the ARM Cortex-M 4 GB address map from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a>: every peripheral lives at a fixed hardware address starting at <code>0x40000000</code>. On <code>STM32F446RE</code> (Reference Manual <code>RM0390</code>), <code>GPIOA</code> starts at <code>0x40020000</code> and <code>RCC</code> starts at <code>0x40023800</code>. Inside ST's CMSIS device header (<code>stm32f446xx.h</code>), ST simply lays a C <code>struct</code> directly over that physical address using a pointer cast:</p>
<p><strong>Quick C syntax explanation (pointer cast + <code>volatile</code> + arrow <code>-&gt;</code>):</strong></p>
<ul>
<li><code>typedef struct { __IO uint32_t MODER; __IO uint32_t OTYPER; ... } GPIO_TypeDef;</code> — each <code>uint32_t</code> field is 4 bytes wide, so <code>MODER</code> lands at offset <code>+0x00</code>, <code>OTYPER</code> at <code>+0x04</code>, <code>OSPEEDR</code> at <code>+0x08</code>, <code>PUPDR</code> at <code>+0x0C</code>, <code>IDR</code> at <code>+0x10</code>, <code>ODR</code> at <code>+0x14</code>, and <code>BSRR</code> at <code>+0x18</code>!</li>
<li><code>__IO</code> is a CMSIS macro defined in <code>core_cm4.h</code> as <strong><code>volatile</code></strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">lesson 6.1</a>) — telling GCC: "never cache this value in a CPU register or optimize away repeated reads/writes, because external hardware wires can change it at any moment!"</li>
<li><code>#define GPIOA ((GPIO_TypeDef *) 0x40020000UL)</code> — casts the integer address <code>0x40020000</code> into a pointer to <code>GPIO_TypeDef</code>. Therefore <code>GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);</code> compiles to a single ARM <code>STR</code> (Store Word) instruction straight to physical bus address <code>0x40020018</code>!</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;AHB1ENR</code> (Clock gate — offset +0x30 on STM32F4)</div><div class="lz-nsub">Bit 0 = <code>GPIOAEN</code>. Setting it opens the clock valve feeding <code>GPIOA</code>'s flip-flops. Always perform one dummy read <code>(void)RCC-&gt;AHB1ENR;</code> afterward to respect the AHB bus synchronization delay before touching <code>GPIOA</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;MODER</code> (Mode register — 2 bits per pin, offset +0x00)</div><div class="lz-nsub">Pin <code>n</code> uses bits <code>[2n+1 : 2n]</code>: <code>00</code>=Input, <code>01</code>=Output, <code>10</code>=Alternate Function, <code>11</code>=Analog. For <code>PA5</code> (bits <code>[11:10]</code>): ALWAYS clear both bits first (<code>&amp;= ~(3UL &lt;&lt; 10)</code>) before OR-ing <code>(1UL &lt;&lt; 10)</code>! <em>(Note: legacy <code>STM32F103</code> uses older 4-bit/pin <code>CRL/CRH</code> registers instead of <code>MODER</code>; modern F0/G0/F4/L4/H7 all share <code>MODER</code>.)</em></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;ODR</code> (Output Data Register — offset +0x14)</div><div class="lz-nsub">Bits <code>[15:0]</code> hold the current output state of <code>PA0..PA15</code>. Reading <code>ODR</code> is safe, but writing <code>GPIOA-&gt;ODR |= (1UL &lt;&lt; 5)</code> is a 3-step <strong>Read-Modify-Write</strong> vulnerable to interrupt race conditions!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;BSRR</code> (Atomic Bit Set/Reset Register — offset +0x18)</div><div class="lz-nsub">Write-only 32-bit atomic weapon: writing <code>1</code> to bits <code>[15:0]</code> SETS pins HIGH; writing <code>1</code> to bits <code>[31:16]</code> RESETS pins LOW; writing <code>0</code> does NOTHING! One single CPU write updates <code>PA5</code> atomically with zero interrupt disabling and zero risk to <code>PA6</code>!</div></div></div>
</div>
<p><em>Above (when illustrated): why BSRR beats ODR — top panel shows a main-loop read-modify-write on ODR overwriting a bit just raised by an interrupt; bottom panel shows an atomic BSRR write cleanly updating only the targeted pin in one step without touching neighboring pins.</em></p>

<h4>3.1 Bare-metal CMSIS Blink vs STM32Cube LL Blink (same LED <code>PA5</code>)</h4>
<p>Compare the exact same Blink written in pure CMSIS registers versus STM32Cube LL <em>(both run on STM32F446RE / Nucleo-F446RE — not compiled locally; the exact <code>MODER</code>/<code>ODR</code>/<code>BSRR</code> bit logic is verified on your laptop in Demo 03)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">/* VERSION A — Pure CMSIS bare registers on STM32F446RE (PA5 + SysTick 1 ms) */</span>
#include "stm32f446xx.h"   <span class="tok-comment">/* Only CMSIS header — NO HAL files linked at all! */</span>

static volatile uint32_t g_ms = 0U;

void SysTick_Handler(void) {
  g_ms++;                  <span class="tok-comment">/* Hardware 1 ms tick from ARM Cortex-M SysTick */</span>
}

int main(void) {
  <span class="tok-comment">/* 1. Configure ARM SysTick for 1 ms at default 16 MHz HSI clock */</span>
  SysTick_Config(16000000UL / 1000UL);

  <span class="tok-comment">/* 2. Open GPIOA peripheral clock on AHB1 + dummy read for bus sync */</span>
  RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
  (void)RCC-&gt;AHB1ENR;

  <span class="tok-comment">/* 3. Set PA5 (bits [11:10]) to 01 (General-purpose Output), Push-Pull */</span>
  GPIOA-&gt;MODER  &amp;= ~(3UL &lt;&lt; (5U * 2U));  <span class="tok-comment">/* Clear BOTH bits first! */</span>
  GPIOA-&gt;MODER  |=  (1UL &lt;&lt; (5U * 2U));  <span class="tok-comment">/* Set 01 = Output */</span>
  GPIOA-&gt;OTYPER &amp;= ~(1UL &lt;&lt; 5U);         <span class="tok-comment">/* 0 = Push-Pull */</span>

  uint32_t last = 0U;
  uint8_t  led_on = 0U;
  while (1) {
    if (g_ms - last &gt;= 500U) {
      last = g_ms;
      led_on = !led_on;
      if (led_on) {
        GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);         <span class="tok-comment">/* Atomic SET PA5 (bit 5) */</span>
      } else {
        GPIOA-&gt;BSRR = (1UL &lt;&lt; (5U + 16U)); <span class="tok-comment">/* Atomic RESET PA5 (bit 21) */</span>
      }
    }
  }
}

<span class="tok-comment">/* VERSION B — STM32Cube LL (Low-Layer) middle ground: readable AND inline-fast! */</span>
<span class="tok-comment">/* LL_AHB1_GRP1_EnableClock(LL_AHB1_GRP1_PERIPH_GPIOA);                          */</span>
<span class="tok-comment">/* LL_GPIO_SetPinMode(GPIOA, LL_GPIO_PIN_5, LL_GPIO_MODE_OUTPUT);                */</span>
<span class="tok-comment">/* LL_GPIO_SetPinOutputType(GPIOA, LL_GPIO_PIN_5, LL_GPIO_OUTPUT_PUSHPULL);      */</span>
<span class="tok-comment">/* LL_GPIO_SetOutputPin(GPIOA, LL_GPIO_PIN_5);   // compiles to GPIOA-&gt;BSRR = 32 */</span>
<span class="tok-comment">/* LL_GPIO_ResetOutputPin(GPIOA, LL_GPIO_PIN_5); // compiles to GPIOA-&gt;BSRR = .. */</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — three brutal bare-register bugs that burn hours!</strong> (1) <strong>Writing <code>GPIOA-&gt;MODER |= (1UL &lt;&lt; 10);</code> without clearing both bits first:</strong> on <code>STM32G0</code>/<code>L4</code> pins reset to Analog (<code>11</code>), and debug pins like <code>PA13/PA14</code> reset to Alternate Function (<code>10</code>); OR-ing <code>01</code> onto <code>10</code> produces <code>11</code> (Analog!), silently killing your output! Always clear the 2-bit mask with <code>&amp;= ~(3UL &lt;&lt; (pin * 2))</code> first. (2) <strong>Using <code>GPIOA-&gt;ODR |= (1UL &lt;&lt; 5)</code> when an ISR also touches another pin on <code>GPIOA</code>:</strong> the CPU performs Load → OR → Store; if an ISR fires between Load and Store and sets <code>PA6</code>, your main loop's Store overwrites <code>ODR</code> with stale data and <strong>erases <code>PA6</code></strong>! Always use atomic <code>BSRR</code>. (3) <strong>Using a bare <code>for (volatile uint32_t i = 0; i &lt; 500000; i++);</code> busy-loop delay:</strong> change compiler flags from <code>-O0</code> to <code>-O2</code> or switch the clock from 16 MHz HSI to 180 MHz PLL and your timing shifts wildly — always time with <code>SysTick</code> or a hardware Timer!</p></div>

<div class="callout danger"><p><strong>⚡ Electrical safety reminder (3.3 V STM32 GPIO):</strong> STM32 pins run at <strong>3.3 V</strong> (maximum pin current rated <code>±25 mA</code> in STM32 datasheets, keep practical LED current around <strong>5–10 mA</strong> via a 220 &Omega;–330 &Omega; series resistor). Never feed 5 V into non-<code>FT</code> pins or into ANY pin configured in analog mode, never drive DC motors or relay coils directly from a GPIO pin (use a logic-level MOSFET or opto-isolated relay module with a flyback diode), and <strong>never touch 220 V AC mains wiring</strong> without qualified supervision — practice safely in a browser simulator first!</p></div>

<p><strong>Step-by-step runnable demo (Demo 03).</strong> Compile and run <code>chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</code> on your laptop to verify exact <code>RM0390</code> struct offsets using <code>offsetof</code>, reproduce the 2-bit <code>MODER</code> bug, watch an interrupt race condition destroy <code>PA6</code> on <code>ODR</code>, and prove atomic <code>BSRR</code> keeps both pins intact:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

typedef struct {
    volatile uint32_t MODER;    <span class="tok-comment">/* 0x00 */</span>
    volatile uint32_t OTYPER;   <span class="tok-comment">/* 0x04 */</span>
    volatile uint32_t OSPEEDR;  <span class="tok-comment">/* 0x08 */</span>
    volatile uint32_t PUPDR;    <span class="tok-comment">/* 0x0C */</span>
    volatile uint32_t IDR;      <span class="tok-comment">/* 0x10 */</span>
    volatile uint32_t ODR;      <span class="tok-comment">/* 0x14 */</span>
    volatile uint32_t BSRR;     <span class="tok-comment">/* 0x18 */</span>
    volatile uint32_t LCKR;     <span class="tok-comment">/* 0x1C */</span>
    volatile uint32_t AFR[2];   <span class="tok-comment">/* 0x20..0x24 */</span>
} CMSIS_GPIO_TypeDef;

static const char *mode_name(uint32_t m) {
    switch (m &amp; 3U) {
        case 0U: return "00 (Input)";
        case 1U: return "01 (Output)";
        case 2U: return "10 (Alternate Function)";
        case 3U: return "11 (Analog)";
        default: return "?";
    }
}

static void hw_write_bsrr(CMSIS_GPIO_TypeDef *port, uint32_t val) {
    port-&gt;BSRR = val;
    uint32_t set_bits   = val &amp; 0xFFFFU;
    uint32_t reset_bits = (val &gt;&gt; 16U) &amp; 0xFFFFU;
    port-&gt;ODR = (port-&gt;ODR &amp; ~reset_bits) | set_bits;
}

int main(void) {
    printf("=== DEMO 03: THANH GHI TRAN CMSIS — OFFSET, BAY MODER &amp; NGUYEN TU BSRR ===&#92;n&#92;n");

    printf("[1] Do offset cua struct CMSIS_GPIO_TypeDef (phai khop RM0390):&#92;n");
    printf("  MODER=0x%02zX | OTYPER=0x%02zX | OSPEEDR=0x%02zX | PUPDR=0x%02zX&#92;n",
           offsetof(CMSIS_GPIO_TypeDef, MODER), offsetof(CMSIS_GPIO_TypeDef, OTYPER),
           offsetof(CMSIS_GPIO_TypeDef, OSPEEDR), offsetof(CMSIS_GPIO_TypeDef, PUPDR));
    printf("  IDR=0x%02zX   | ODR=0x%02zX    | BSRR=0x%02zX    | AFR[0]=0x%02zX&#92;n&#92;n",
           offsetof(CMSIS_GPIO_TypeDef, IDR), offsetof(CMSIS_GPIO_TypeDef, ODR),
           offsetof(CMSIS_GPIO_TypeDef, BSRR), offsetof(CMSIS_GPIO_TypeDef, AFR));

    printf("[2] Bay quen xoa 2 bit trong MODER (gia su PA5 dang la 10=AF hoac 11=Analog):&#92;n");
    CMSIS_GPIO_TypeDef gpioa = {0};
    gpioa.MODER = (2UL &lt;&lt; (5U * 2U));
    uint32_t bad_moder = gpioa.MODER | (1UL &lt;&lt; (5U * 2U));
    uint32_t ok_moder  = (gpioa.MODER &amp; ~(3UL &lt;&lt; (5U * 2U))) | (1UL &lt;&lt; (5U * 2U));
    printf("  Ban dau   PA5 = %s (MODER=0x%08X)&#92;n", mode_name(gpioa.MODER &gt;&gt; 10U), gpioa.MODER);
    printf("  Viet SAI  (|= 1&lt;&lt;10)       -&gt; PA5 = %s (MODER=0x%08X) -&gt; CHET CHUC NANG!&#92;n",
           mode_name(bad_moder &gt;&gt; 10U), bad_moder);
    printf("  Viet DUNG (xoa 3&lt;&lt;10 | 1)  -&gt; PA5 = %s (MODER=0x%08X) -&gt; CHUAN!&#92;n&#92;n",
           mode_name(ok_moder &gt;&gt; 10U), ok_moder);

    printf("[3] Loi dua du lieu (Race Condition): ODR |= (1&lt;&lt;5) bi ISR chen giua:&#92;n");
    gpioa.ODR = 0x0000U;
    uint32_t main_r0 = gpioa.ODR;
    gpioa.ODR |= (1UL &lt;&lt; 6U);
    printf("  Sau khi ISR bat PA6:      ODR = 0x%04X (PA6=%u, PA5=%u)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    gpioa.ODR = main_r0 | (1UL &lt;&lt; 5U);
    printf("  Sau khi main() ghi ODR:   ODR = 0x%04X (PA6=%u -&gt; MAT BIT CUA ISR!, PA5=%u)&#92;n&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);

    printf("[4] Sua dut diem bang BSRR (1 lenh ghi nguyen tu, khong doc-sua-ghi):&#92;n");
    gpioa.ODR = 0x0000U;
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; 6U));
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Ca ISR (PA6) &amp; main (PA5) ghi BSRR -&gt; ODR = 0x%04X (PA6=%u, PA5=%u -&gt; GIU TRON!)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; (5U + 16U)));
    printf("  Tat PA5 bang BSRR=(1&lt;&lt;21)          -&gt; ODR = 0x%04X (PA6=%u van CON, PA5=%u da TAT)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 03: THANH GHI TRAN CMSIS — OFFSET, BAY MODER &amp; NGUYEN TU BSRR ===

[1] Do offset cua struct CMSIS_GPIO_TypeDef (phai khop RM0390):
  MODER=0x00 | OTYPER=0x04 | OSPEEDR=0x08 | PUPDR=0x0C
  IDR=0x10   | ODR=0x14    | BSRR=0x18    | AFR[0]=0x20

[2] Bay quen xoa 2 bit trong MODER (gia su PA5 dang la 10=AF hoac 11=Analog):
  Ban dau   PA5 = 10 (Alternate Function) (MODER=0x00000800)
  Viet SAI  (|= 1&lt;&lt;10)       -&gt; PA5 = 11 (Analog) (MODER=0x00000C00) -&gt; CHET CHUC NANG!
  Viet DUNG (xoa 3&lt;&lt;10 | 1)  -&gt; PA5 = 01 (Output) (MODER=0x00000400) -&gt; CHUAN!

[3] Loi dua du lieu (Race Condition): ODR |= (1&lt;&lt;5) bi ISR chen giua:
  Sau khi ISR bat PA6:      ODR = 0x0040 (PA6=1, PA5=0)
  Sau khi main() ghi ODR:   ODR = 0x0020 (PA6=0 -&gt; MAT BIT CUA ISR!, PA5=1)

[4] Sua dut diem bang BSRR (1 lenh ghi nguyen tu, khong doc-sua-ghi):
  Ca ISR (PA6) &amp; main (PA5) ghi BSRR -&gt; ODR = 0x0060 (PA6=1, PA5=1 -&gt; GIU TRON!)
  Tat PA5 bang BSRR=(1&lt;&lt;21)          -&gt; ODR = 0x0040 (PA6=1 van CON, PA5=0 da TAT)</div>

<h3>4. Engineering trade-offs: HAL vs LL vs bare CMSIS registers — and the real-world hybrid strategy</h3>
<p>Beginners often get pulled into religious arguments online: "Real engineers only write bare registers!" versus "Only fools avoid HAL!" Both extremes lose money in real companies. Let us compare all three approaches honestly side by side:</p>
<table>
<thead><tr><th>Criterion</th><th>STM32Cube HAL</th><th>STM32Cube LL</th><th>Bare CMSIS Registers</th></tr></thead>
<tbody>
<tr><td><strong>Portability across STM32 families</strong></td><td><strong>Highest</strong> (nearly identical API across F0/G0/F4/H7)</td><td>Medium (clean names, tied to peripheral IP version)</td><td>Lowest (must check every bitfield in each family's RM)</td></tr>
<tr><td><strong>Flash &amp; RAM footprint</strong></td><td>Largest (handle structs + generic state machines)</td><td>Very small (<code>static inline</code> macros)</td><td><strong>Smallest</strong> (only exact instructions you write)</td></tr>
<tr><td><strong>Execution speed &amp; ISR latency</strong></td><td>Moderate (function call + checks + handle indirection)</td><td><strong>Near-hardware maximum</strong></td><td><strong>Hardware maximum</strong></td></tr>
<tr><td><strong>Development speed (USB/CAN/I2C)</strong></td><td><strong>Fastest</strong> (hours via CubeMX)</td><td>Moderate (no complex stacks like USB/Eth)</td><td>Slowest (days to weeks reading 1,300-page manuals)</td></tr>
<tr><td><strong>Error &amp; timeout handling</strong></td><td>Built-in <code>HAL_StatusTypeDef</code> (<code>OK/BUSY/TIMEOUT/ERROR</code>)</td><td>You build your own timeouts</td><td>You build everything from scratch</td></tr>
<tr><td><strong>CubeMX regeneration support</strong></td><td>Full</td><td>Supported for core peripherals</td><td>Manual (or use CubeMX only as reference)</td></tr>
<tr><td><strong>Best real-world role</strong></td><td>Init, USB, CAN, Ethernet, I2C, SPI, rapid prototyping</td><td>Hot timer/ADC/UART/GPIO paths in production</td><td>Ultra-tight Flash parts (16 KB), custom bootloaders, learning silicon</td></tr>
</tbody>
</table>

<p><strong>Two real-world engineering lessons that explain the trade-off better than any textbook:</strong></p>
<ul>
<li><strong>Blindly trusting generated/reused abstractions — Ariane 5 Flight 501 (4 June 1996):</strong> The rocket self-destructed 37 seconds after launch because an inertial guidance module reused from Ariane 4 overflowed when converting a 64-bit floating-point horizontal velocity into a 16-bit integer (ESA Inquiry Board Report). The lesson for CubeMX/HAL is identical: <strong>code generation accelerates setup, NEVER replaces reading the generated code, checking data widths, and verifying hardware limits!</strong></li>
<li><strong>What if you have to migrate MCU families (e.g. supply shortage or part EOL)?</strong> Suppose your product is built on <code>STM32F446</code> and an availability crunch forces a redesign onto <code>STM32G4</code> or <code>STM32G0</code>. Switching families still usually requires <strong>PCB/pinout revisions, reconfiguring the clock tree, and remapping DMA channels</strong> — HAL is not magic. However, keeping application code behind HAL and a thin Board Support Package (<code>bsp_*.h</code>) dramatically reduces the <strong>firmware porting effort</strong>: your high-level state machines and peripheral calls stay mostly intact instead of rewriting raw register bitfields scattered across the codebase.</li>
<li><strong>Field reliability &amp; attacker/fault resilience:</strong> A classic production bug in HAL code is passing <code>HAL_MAX_DELAY</code> (<code>0xFFFFFFFFU</code> = infinite wait) to blocking bus calls. Note an important hardware detail on STM32F4: <code>HAL_I2C_Master_Receive()</code> waits on the initial <code>BUSY</code> flag with its own fixed internal timeout (<code>I2C_TIMEOUT_BUSY_FLAG</code> &approx; 25 ms), so an I2C bus that is already stuck LOW returns <code>HAL_BUSY</code> (and a sensor NACK returns <code>HAL_ERROR</code>) rather than hanging forever. Where <code>HAL_MAX_DELAY</code> <em>actually</em> causes a permanent hang is e.g. <code>HAL_UART_Receive(&amp;huart2, buf, len, HAL_MAX_DELAY)</code> when the remote device goes silent/unplugged, or when <code>SCL</code> is held LOW mid-transaction on I2C (indefinite clock stretching or a bus short). Always pass a bounded millisecond timeout (e.g. <code>20U</code> ms), inspect <code>HAL_StatusTypeDef</code>, implement an explicit <strong>I2C bus recovery procedure</strong> when the bus sticks (temporarily drive <code>SCL</code> as GPIO open-drain for ~9 clock pulses until <code>SDA</code> releases HIGH, generate a STOP condition, and re-init I2C), and lock down unused debug/SWD interfaces before shipping (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a>).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Rule 1</span><span class="lz-t">Start with CubeMX + HAL</span><span class="lz-d">Use CubeMX and HAL for clock setup, startup, USB, CAN, I2C, SPI, and initial bring-up so you reach a working board in hours, not weeks.</span></div>
<div class="lz-step"><span class="lz-k">Rule 2</span><span class="lz-t">Measure before optimizing</span><span class="lz-d">Profile real CPU load and Flash usage first. Optimizing a 1 Hz status LED from HAL to bare registers saves essentially zero CPU while hurting readability!</span></div>
<div class="lz-step"><span class="lz-k">Rule 3</span><span class="lz-t">Drop to LL / CMSIS in hot paths</span><span class="lz-d">Switch ONLY high-frequency ISRs (20 kHz motor FOC, tight bit-banging, DMA/ADC register updates) to <code>LL</code> or direct <code>BSRR</code>/<code>CCR</code> writes.</span></div>
<div class="lz-step"><span class="lz-k">Rule 4</span><span class="lz-t">Wrap behind a thin BSP</span><span class="lz-d">Hide both HAL and CMSIS behind your own <code>bsp_led.h</code> / <code>bsp_motor.h</code> so your application logic stays clean, portable, and unit-testable on your laptop.</span></div>
</div>

<p><strong>Step-by-step runnable demo (Demo 04).</strong> Compile and run <code>chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</code> on your laptop. Notice explicitly that Part <code>[1]</code>–<code>[2]</code> use an <strong>illustrative assumed cycle model</strong> at <code>72 MHz</code> comparing three distinct operations: <code>38 cycles</code> for a <code>HAL_GPIO_TogglePin()</code> function call, <code>4 cycles</code> for an inline toggle that reads <code>ODR</code> and writes <code>BSRR</code> (<code>LL_GPIO_TogglePin()</code>), and <code>2 cycles</code> for a direct constant write to <code>BSRR</code> (<code>GPIOA-&gt;BSRR = const</code> — identical to <code>LL_GPIO_SetOutputPin()</code>). <strong>Key clarification:</strong> for the <em>exact same operation</em>, <code>STM32Cube LL</code> (<code>static inline</code>) and bare <code>CMSIS</code> compile to the same machine instructions and take the same number of cycles! Real cycle counts vary with optimization flags and Flash wait-states; the model proves quantitatively <em>when</em> low-level register speed actually matters and <em>when</em> it is wasted effort:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct { const char *layer; uint32_t assumed_cycles_per_toggle; } ApiCostModel;
typedef struct {
    const char *scenario;
    uint32_t freq_hz;
    uint16_t flash_kb;
    int need_complex_stack;
    int multi_family_port;
} ProjectCase;

static const char *recommend_layer(const ProjectCase *c) {
    if (c-&gt;flash_kb &lt;= 32U &amp;&amp; !c-&gt;need_complex_stack)
        return "LL hoac CMSIS tran (Flash nho, tranh ton bo nho HAL)";
    if (c-&gt;need_complex_stack &amp;&amp; c-&gt;freq_hz &gt;= 10000U)
        return "LAI: CubeMX HAL (khoi tao + stack) + LL/CMSIS (trong ISR nong)";
    if (c-&gt;freq_hz &gt;= 10000U)
        return "LL hoac CMSIS BSRR (vong dieu khien/ngat tan so cao)";
    if (c-&gt;need_complex_stack || c-&gt;multi_family_port)
        return "CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)";
    return "CubeMX + HAL (du nhanh, de doc va de bao tri)";
}

int main(void) {
    printf("=== DEMO 04: DANH DOI HAL vs LL vs CMSIS (MO HINH MINH HOA) ===&#92;n&#92;n");
    const double cpu_hz = 72000000.0;
    const ApiCostModel models[] = {
        {"HAL TogglePin (goi ham)", 38U},
        {"LL TogglePin (doc+BSRR)",  4U},
        {"CMSIS/LL ghi hang BSRR",   2U},
    };
    const uint32_t workloads_hz[] = {1U, 1000U, 20000U, 500000U};
    const char *workload_names[] = {
        "LED Blink 1 Hz", "Task 1 kHz", "Motor/PID ISR 20 kHz", "Bit-bang 500 kHz",
    };

    printf("[1] Phan tram CPU tieu ton @ %.0f MHz (gia dinh: HAL=38, dao ODR+BSRR=4, ghi hang BSRR=2 ck):&#92;n",
           cpu_hz / 1000000.0);
    printf("  %-22s | %-12s | %-12s | %-14s&#92;n", "Tai cong viec", "HAL (38 ck)", "Dao (4 ck)", "Ghi hang (2ck)");
    printf("  -----------------------+--------------+--------------+---------------&#92;n");
    for (size_t w = 0; w &lt; 4U; w++) {
        double p_hal   = (models[0].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        double p_ll    = (models[1].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        double p_cmsis = (models[2].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        printf("  %-22s | %10.5f %% | %10.5f %% | %10.5f %%&#92;n",
               workload_names[w], p_hal, p_ll, p_cmsis);
    }

    printf("&#92;n[2] Tan so dao chan toi da ly thuyet (neu CPU chi lam moi viec dao chan):&#92;n");
    for (size_t i = 0; i &lt; 3U; i++) {
        double max_mhz = (cpu_hz / (double)models[i].assumed_cycles_per_toggle) / 1000000.0;
        printf("  %-24s -&gt; ~%5.2f MHz (moi lan dao ton %.1f ns)&#92;n",
               models[i].layer, max_mhz, ((double)models[i].assumed_cycles_per_toggle / cpu_hz) * 1e9);
    }

    printf("&#92;n[3] Goi y chon tang API cho 6 du an thuc te:&#92;n");
    const ProjectCase cases[] = {
        {"1. Blink LED + doc nut bam (Nucleo-F446RE)",      2U,   512U, 0, 1},
        {"2. Gateway CAN + USB + UART (OJT FPT Software)", 100U,  512U, 1, 1},
        {"3. Dong co BLDC FOC + CAN bus (20 kHz ISR)",   20000U,  512U, 1, 1},
        {"4. Cam bien gia sieu re STM32G030 (16 KB)",       10U,   16U, 0, 0},
        {"5. Giao thuc bit-bang 1-Wire/WS2812 toc do cao",500000U,128U, 0, 0},
        {"6. Chuyen gap STM32F4 -&gt; G4 khi thieu chip",     500U,  512U, 1, 1},
    };
    for (size_t i = 0; i &lt; 6U; i++) {
        printf("  %-48s&#92;n    =&gt; %s&#92;n", cases[i].scenario, recommend_layer(&amp;cases[i]));
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 04: DANH DOI HAL vs LL vs CMSIS (MO HINH MINH HOA) ===

[1] Phan tram CPU tieu ton @ 72 MHz (gia dinh: HAL=38, dao ODR+BSRR=4, ghi hang BSRR=2 ck):
  Tai cong viec          | HAL (38 ck)  | Dao (4 ck)   | Ghi hang (2ck)
  -----------------------+--------------+--------------+---------------
  LED Blink 1 Hz         |    0.00005 % |    0.00001 % |    0.00000 %
  Task 1 kHz             |    0.05278 % |    0.00556 % |    0.00278 %
  Motor/PID ISR 20 kHz   |    1.05556 % |    0.11111 % |    0.05556 %
  Bit-bang 500 kHz       |   26.38889 % |    2.77778 % |    1.38889 %

[2] Tan so dao chan toi da ly thuyet (neu CPU chi lam moi viec dao chan):
  HAL TogglePin (goi ham)  -&gt; ~ 1.89 MHz (moi lan dao ton 527.8 ns)
  LL TogglePin (doc+BSRR)  -&gt; ~18.00 MHz (moi lan dao ton 55.6 ns)
  CMSIS/LL ghi hang BSRR   -&gt; ~36.00 MHz (moi lan dao ton 27.8 ns)

[3] Goi y chon tang API cho 6 du an thuc te:
  1. Blink LED + doc nut bam (Nucleo-F446RE)      
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)
  2. Gateway CAN + USB + UART (OJT FPT Software)  
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)
  3. Dong co BLDC FOC + CAN bus (20 kHz ISR)      
    =&gt; LAI: CubeMX HAL (khoi tao + stack) + LL/CMSIS (trong ISR nong)
  4. Cam bien gia sieu re STM32G030 (16 KB)       
    =&gt; LL hoac CMSIS tran (Flash nho, tranh ton bo nho HAL)
  5. Giao thuc bit-bang 1-Wire/WS2812 toc do cao  
    =&gt; LL hoac CMSIS BSRR (vong dieu khien/ngat tan so cao)
  6. Chuyen gap STM32F4 -&gt; G4 khi thieu chip      
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)</div>

<h3>🔌 Try it in a simulator</h3>
<p>You can experience the exact <strong>High-Level HAL vs Bare Atomic Register</strong> speed and behavior live on a real 32-bit <strong>ARM Cortex-M0+</strong> right in your browser — no physical kit required! Open <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a> (Wokwi runs new projects immediately with <strong>no login required</strong>; an account is only needed to save or share). Just like STM32's <code>GPIOA-&gt;BSRR</code>, the ARM Cortex-M0+ RP2040 inside Raspberry Pi Pico provides dedicated single-cycle atomic GPIO registers: <code>SIO_GPIO_OUT_SET</code> (<code>0xD0000014</code>) and <code>SIO_GPIO_OUT_CLR</code> (<code>0xD0000018</code>)! <em>(Note: Wokwi's STM32 templates at <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a> emulate other STM32 chips, not <code>NUCLEO-F446RE</code>. When you run the Sections 2–3 code on a real <code>NUCLEO-F446RE</code> board with STM32CubeIDE: for the <strong>HAL snippet (Section 2)</strong>, do NOT overwrite all of <code>Core/Src/main.c</code> — you would delete CubeMX's <code>SystemClock_Config()</code> body — instead copy only the body lines into the matching <code>USER CODE BEGIN/END</code> blocks of your CubeMX project; for the <strong>bare CMSIS snippet (Section 3)</strong>, create a separate <strong>Empty / CMSIS</strong> project instead of pasting into a CubeMX HAL project, because its <code>SysTick_Handler()</code> would collide with CubeMX's <code>Core/Src/stm32f4xx_it.c</code> at link time!)</em></p>
<p><strong>Wiring table (click <code>+</code> to add 1 LED, 1 Resistor 220 &Omega;, and 1 Pushbutton; keep <code>GP0/GP1</code> wired to Wokwi's Serial Monitor):</strong></p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>&rArr;</th><th>Pi Pico (ARM Cortex-M0+) Pin</th></tr></thead>
<tbody>
<tr><td>LED (Anode, long leg)</td><td>A</td><td>&rArr;</td><td><code>GP15</code> (via 220 &Omega; resistor)</td></tr>
<tr><td>LED (Cathode, flat side)</td><td>C</td><td>&rArr;</td><td><code>GND</code></td></tr>
<tr><td>Pushbutton (side 1)</td><td>1.l</td><td>&rArr;</td><td><code>GP14</code> (configured <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Pushbutton (side 2)</td><td>2.r</td><td>&rArr;</td><td><code>GND</code></td></tr>
</tbody>
</table>
<p>Paste the sketch below into Wokwi's editor <em>(this firmware runs on Wokwi/ARM Cortex-M hardware — not locally; it benchmarks high-level API calls against direct atomic SET/CLR register writes and toggles the LED non-blockingly using the exact same principles verified in Demos 02–04)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Runs on Wokwi Raspberry Pi Pico (ARM Cortex-M0+): https://wokwi.com/projects/new/pi-pico</span>
<span class="tok-comment">// Compares high-level HAL-style digitalWrite() vs bare atomic SET/CLR registers (like STM32 BSRR!)</span>
#include &lt;stdint.h&gt;

static const int PIN_LED = 15;
static const int PIN_BTN = 14;
static const uint32_t LED_MASK = (1UL &lt;&lt; PIN_LED);

<span class="tok-comment">// RP2040 SIO atomic GPIO registers (ARM Cortex-M0+ counterpart to STM32 GPIOx-&gt;BSRR)</span>
static volatile uint32_t * const SIO_GPIO_OUT_SET = (volatile uint32_t *)0xD0000014UL;
static volatile uint32_t * const SIO_GPIO_OUT_CLR = (volatile uint32_t *)0xD0000018UL;

static bool     g_bare_mode = false;
static bool     g_led_state = false;
static uint32_t g_last_blink_ms = 0U;
static int      g_last_btn = HIGH;

static void run_benchmark(void) {
  const uint32_t N = 5000U;
  uint32_t t0 = micros();
  for (uint32_t i = 0; i &lt; N; i++) {
    digitalWrite(PIN_LED, HIGH);
    digitalWrite(PIN_LED, LOW);
  }
  uint32_t us_hal = micros() - t0;

  uint32_t t1 = micros();
  for (uint32_t i = 0; i &lt; N; i++) {
    *SIO_GPIO_OUT_SET = LED_MASK;   <span class="tok-comment">// 1 atomic write (like GPIOA-&gt;BSRR = 1&lt;&lt;5)</span>
    *SIO_GPIO_OUT_CLR = LED_MASK;   <span class="tok-comment">// 1 atomic write (like GPIOA-&gt;BSRR = 1&lt;&lt;21)</span>
  }
  uint32_t us_bare = micros() - t1;

  Serial1.println("=== ARM Cortex-M0+ Live Benchmark (10,000 toggles) ===");
  Serial1.print("High-level API (HAL-style): "); Serial1.print(us_hal);  Serial1.println(" us");
  Serial1.print("Bare atomic register:       "); Serial1.print(us_bare); Serial1.println(" us");
  if (us_bare &gt; 0U) {
    Serial1.print("Speedup ratio:              ~");
    Serial1.print((float)us_hal / (float)us_bare, 1);
    Serial1.println("x faster");
  }
  Serial1.println("Click button on GP14 to switch Blink mode (HAL vs Bare Register).");
}

void setup() {
  Serial1.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  run_benchmark();
}

void loop() {
  <span class="tok-comment">// Non-blocking button check (simple edge detect + 40 ms debounce)</span>
  int btn = digitalRead(PIN_BTN);
  if (btn == LOW &amp;&amp; g_last_btn == HIGH) {
    delay(40);
    if (digitalRead(PIN_BTN) == LOW) {
      g_bare_mode = !g_bare_mode;
      Serial1.print("Switched mode -&gt; ");
      Serial1.println(g_bare_mode ? "BARE ATOMIC REGISTER (SIO_SET/CLR)" : "HIGH-LEVEL API (digitalWrite)");
    }
  }
  g_last_btn = btn;

  <span class="tok-comment">// Non-blocking 500 ms Blink (same pattern as STM32 HAL_GetTick())</span>
  uint32_t now = millis();
  if (now - g_last_blink_ms &gt;= 500U) {
    g_last_blink_ms = now;
    g_led_state = !g_led_state;
    if (g_bare_mode) {
      if (g_led_state) *SIO_GPIO_OUT_SET = LED_MASK;
      else             *SIO_GPIO_OUT_CLR = LED_MASK;
    } else {
      digitalWrite(PIN_LED, g_led_state ? HIGH : LOW);
    }
  }
}</code></pre>
<p><strong>What you will see:</strong> press <strong>Start Simulation</strong>. In the Serial Monitor, the benchmark immediately measures 10,000 toggles on the simulated ARM Cortex-M0+ core: the high-level API takes several times longer than direct atomic <code>SIO_GPIO_OUT_SET</code>/<code>CLR</code> writes! After the benchmark, the LED on <code>GP15</code> blinks cleanly every 500 ms without freezing the button; every click on the <code>GP14</code> button switches the live Blink engine between high-level API mode and bare atomic register mode while printing the mode change — proving visibly that for a 1 Hz human-speed LED, both modes look identical to the eye!</p>

<h3>How it works in industry</h3>
<ul>
<li><strong>Keep business logic OUT of CubeMX's <code>main.c</code>:</strong> professional STM32 teams commit <code>project.ioc</code> to Git, let CubeMX own hardware initialization inside <code>main.c</code>, and place just two calls inside <code>USER CODE</code> blocks: <code>app_init();</code> and <code>app_loop();</code> defined in separate <code>App/</code> files that CubeMX never overwrites.</li>
<li><strong>The 90/10 hybrid architecture (HAL + LL/CMSIS):</strong> in CubeMX's <code>Project Manager -&gt; Advanced Settings</code>, engineers select <strong>HAL</strong> for complex setup and protocol stacks (<code>RCC</code>, <code>USB</code>, <code>CAN</code>, <code>I2C</code>, <code>SPI</code>, <code>Ethernet</code>) and switch only timing-critical hot peripherals (motor <code>TIM</code>, fast <code>GPIO</code>, high-rate <code>ADC</code>/<code>UART</code> ISRs) to <strong>LL</strong> or direct CMSIS registers.</li>
<li><strong>Mandatory return-code checks &amp; zero <code>HAL_MAX_DELAY</code>:</strong> <strong>MISRA C</strong> static analysis enforces testing/using the return and error values of non-void functions (<strong>Dir 4.7</strong> and <strong>Rule 17.7</strong>), so every <code>HAL_*</code> call must inspect <code>HAL_StatusTypeDef</code>. Alongside that, firmware teams enforce a <strong>code-review reliability rule</strong> banning <code>HAL_MAX_DELAY</code> in favor of finite timeouts; recurring bus errors and recovery events are counted and reported upward (for example to a Node.js + PostgreSQL observability backend in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>).</li>
<li><strong>Host-compiled CI unit testing:</strong> by wrapping HAL/CMSIS behind a thin Board Support Package (<code>bsp_gpio.h</code>), CI pipelines run <code>gcc</code>/<code>clang</code> unit tests on Linux/macOS on every pull request — the exact host-simulation pattern you just compiled in Demos 02–04!</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Compare STM32Cube HAL, LL, and bare CMSIS registers — which one would you choose for a real product?"</strong><br><em>Concise answer:</em> HAL is portable across STM32 families with built-in state machines and error/timeout handling, ideal for init and complex buses (USB/CAN/I2C) at the cost of extra Flash and cycles. LL provides <code>static inline</code> register helpers with near-zero overhead for hot paths. Bare CMSIS registers give maximum speed and minimum Flash on tight chips (e.g. 16 KB) but require manual reference-manual maintenance. In industry, we use a <strong>hybrid approach</strong>: CubeMX + HAL for initialization/complex stacks, LL or CMSIS registers inside high-frequency ISRs, all hidden behind a thin BSP wrapper.</li>
<li><strong>"Why does STM32 include the <code>BSRR</code> register instead of just letting you write <code>GPIOA-&gt;ODR |= (1U &lt;&lt; 5)</code>?"</strong><br><em>Concise answer:</em> <code>ODR |= mask</code> is a 3-step Read-Modify-Write (Load → OR → Store). If an interrupt preempts between Load and Store and modifies another pin on the same port (e.g. <code>PA6</code>), the main loop's Store overwrites <code>ODR</code> with stale data and erases the interrupt's change. <code>BSRR</code> solves this in silicon: bits <code>[15:0]</code> set pins, bits <code>[31:16]</code> reset pins, and <code>0</code> bits are ignored — updating one pin in a single atomic write without disabling interrupts.</li>
<li><strong>"What happens if you call <code>HAL_Delay()</code> inside an STM32 ISR, and how do you protect your code from being wiped by STM32CubeMX?"</strong><br><em>Concise answer:</em> <code>HAL_Delay()</code> spins waiting for <code>uwTick</code> updated by <code>SysTick_Handler</code>. If the running ISR has NVIC priority equal to or higher urgency (smaller or equal number) than <code>SysTick</code> (default 15), <code>SysTick</code> can never preempt it and the MCU deadlocks forever — so never call <code>HAL_Delay()</code> in an ISR. To survive CubeMX regeneration, put all edits strictly inside <code>/* USER CODE BEGIN ... */</code> / <code>/* USER CODE END ... */</code> blocks, or better yet keep all application code in separate <code>App/*.c</code> files invoked from those blocks.</li>
<li><strong>"Explain STM32 HAL handles, <code>HAL_xxx_MspInit()</code>, <code>__weak</code> interrupt callbacks, and when to choose Polling vs <code>_IT</code> vs <code>_DMA</code>."</strong><br><em>Concise answer:</em> A <strong>handle</strong> (e.g. <code>UART_HandleTypeDef</code>) bundles the peripheral register pointer, config, buffers, state machine, and error status. <code>HAL_xxx_Init()</code> configures portable protocol registers and invokes <code>HAL_xxx_MspInit()</code> (in <code>stm32f4xx_hal_msp.c</code>) to wire chip-specific clocks, AF pins, NVIC, and DMA. Hardware ISRs call <code>HAL_xxx_IRQHandler()</code> to clear flags and invoke your overridden <code>__weak</code> callback (like <code>HAL_GPIO_EXTI_Callback</code>). Use Polling for simple boot/short transfers, <code>_IT</code> for non-blocking medium-rate events, and <code>_DMA</code> for high-throughput streams with minimal CPU load.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Chapter 12 progression:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Lesson 12.1 — STM32 &amp; ARM Cortex-M</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">Lesson 12.3 — Clock tree &amp; peripheral clocks</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4 — DMA</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Lesson 12.5 — Debugging with SWD</a>.</li>
<li><strong>Foundations &amp; cross-course links:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 2.3 (Tools)</a> · <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 4.1 (Digital I/O)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Lesson 5.2 (Registers &amp; MMIO)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">Lesson 6.2 (AVR registers vs digitalWrite)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">Lesson 6.5 (HAL &amp; project structure)</a> · <a href="/courses/programming-fundamentals">PRF192 C Fundamentals</a> · <a href="/courses/computer-organization-and-architecture">CEA201 Computer Architecture</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Fix the CubeMX regeneration &amp; SWD traps (Demo 01):</strong> open <code>chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</code>, move <code>uint32_t g_blink_count = 0;</code> inside <code>/* USER CODE BEGIN PV */</code>, move <code>g_blink_count++;</code> inside <code>/* USER CODE BEGIN 3 */</code>, remove the two <code>// LOI ...</code> comment lines, and change <code>du-an-moi-quen-swd.ioc</code>'s <code>sysDebug</code> from <code>'No Debug'</code> to <code>'Serial Wire'</code>. Re-run with <code>node</code>.</li>
<li><strong>Configure two pins at once &amp; speed up Blink (Demo 02):</strong> in <code>chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</code>, change <code>cfg.Pin = GPIO_PIN_5;</code> to <code>cfg.Pin = GPIO_PIN_5 | ((uint16_t)0x0040U);</code> (configuring both <code>PA5</code> and <code>PA6</code> together) and change the blink interval from <code>500U</code> to <code>300U</code>. Recompile and run.</li>
<li><strong>Practice 2-bit <code>MODER</code> math on <code>PA8</code> &amp; clear <code>PA6</code> via <code>BSRR</code> (Demo 03):</strong> in <code>chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</code>, change part <code>[2]</code> from pin <code>5U</code> (shift <code>10U</code>) to pin <code>8U</code> (shift <code>16U</code>), and at the end of part <code>[4]</code> add <code>hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; (6U + 16U)));</code> and print the resulting <code>ODR</code>. Recompile and run.</li>
<li><strong>Re-evaluate the trade-off at 180 MHz + run Wokwi (Demo 04 &amp; 🔌):</strong> in <code>chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</code>, change <code>cpu_hz</code> from <code>72000000.0</code> to <code>180000000.0</code> (<code>STM32F446RE</code> max clock — notice that <code>printf</code> prints <code>cpu_hz / 1000000.0</code> dynamically so the heading updates automatically to <code>@ 180 MHz</code>), recompile, and also run the Wokwi Cortex-M0+ benchmark at <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a>.</li>
</ol>
<p><strong>Done when:</strong> (1) Demo 01 prints <code>Giu duoc 9 dong, MAT 0 dong!</code> and marks both <code>.ioc</code> files <code>AN TOAN (PA13/PA14 giu chuc nang SWD)</code>; (2) Demo 02 prints <code>MODER=0x00001400</code> (both <code>PA5</code> and <code>PA6</code> set to <code>01</code> Output) and toggles 5 times at <code>300, 600, 900, 1200, 1500 ms</code>; (3) Demo 03 shows <code>PA8</code> starting at <code>0x00020000</code>, corrupted to <code>0x00030000</code> (<code>11 Analog</code>) by naive OR, fixed to <code>0x00010000</code> (<code>01 Output</code>) by clear-then-set, and <code>ODR = 0x0000</code> after resetting <code>PA6</code>; (4) Demo 04 prints the heading <code>@ 180 MHz</code>, shows <code>Bit-bang 500 kHz</code> CPU load as <code>10.55556 %</code> (HAL) vs <code>0.55556 %</code> (constant <code>BSRR</code> write) and max rates <code>4.74 MHz</code> vs <code>90.00 MHz</code>, and Wokwi toggles <code>GP15</code> cleanly in both modes when you click the button.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">STM32CubeIDE &amp; CubeMX</span><span class="v">ST's free Eclipse IDE (<code>arm-none-eabi-gcc</code> + GDB/ST-Link) and standalone graphical pinout/clock configurator (<code>.ioc</code> → C code); since CubeIDE 2.0.0 (late 2025) CubeMX is installed separately and imported (only 1.x embedded it).</span></div>
<div class="kv"><span class="k">USER CODE BEGIN / END</span><span class="v">Special comment markers in CubeMX-generated files; only code placed strictly inside them survives when you regenerate code.</span></div>
<div class="kv"><span class="k">STM32Cube HAL &amp; Handle</span><span class="v">Portable ST peripheral drivers built around handle structs (e.g. <code>UART_HandleTypeDef</code>), two-stage <code>MspInit</code>, Polling/<code>_IT</code>/<code>_DMA</code> modes, <code>__weak</code> callbacks, and <code>HAL_StatusTypeDef</code> timeouts.</span></div>
<div class="kv"><span class="k">STM32Cube LL</span><span class="v">Low-Layer driver library of thin <code>static inline</code> register helpers offering near-zero overhead with readable function names.</span></div>
<div class="kv"><span class="k">CMSIS Device Header</span><span class="v">Standardized C structs (e.g. <code>GPIOA</code>, <code>RCC</code> in <code>stm32f446xx.h</code>) mapping <code>volatile</code> fields directly to physical silicon register addresses.</span></div>
<div class="kv"><span class="k">GPIOx-&gt;MODER</span><span class="v">32-bit GPIO mode register on modern STM32 (F0/G0/F4/H7) using 2 bits per pin (<code>00</code> In, <code>01</code> Out, <code>10</code> AF, <code>11</code> Analog); always clear both bits before setting.</span></div>
<div class="kv"><span class="k">GPIOx-&gt;BSRR</span><span class="v">Atomic Bit Set/Reset Register: writing <code>1</code> to bits <code>[15:0]</code> sets pins HIGH, bits <code>[31:16]</code> resets pins LOW, and <code>0</code> does nothing — preventing RMW races.</span></div>
<div class="kv"><span class="k">HAL_GetTick() vs HAL_Delay()</span><span class="v">1 ms SysTick counter for non-blocking timing vs blocking spin-wait (which deadlocks permanently if called inside an ISR blocking SysTick).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>STM32 gives you three C layers, not one:</strong> <strong>HAL</strong> (handles, <code>MspInit</code>, Polling/<code>_IT</code>/<code>_DMA</code>, <code>__weak</code> callbacks), <strong>LL</strong> (<code>static inline</code> speed matching CMSIS for the same operation), and <strong>bare CMSIS registers</strong> (direct memory-mapped hardware control).</li>
<li><strong>Respect CubeMX's <code>.ioc</code> &amp; <code>USER CODE</code> rules:</strong> generate from standalone STM32CubeMX and import into STM32CubeIDE 2.x (only 1.x embeds CubeMX), commit <code>.ioc</code> to Git, keep edits strictly inside <code>USER CODE BEGIN/END</code> (or in <code>App/*.c</code>), and always lock <code>SYS -&gt; Debug -&gt; Serial Wire</code>.</li>
<li><strong>Enable the peripheral clock first:</strong> STM32 shuts off peripheral clocks after reset; without <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> (or <code>RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN;</code>), writes to <code>GPIOA</code> do nothing (details in Lesson 12.3).</li>
<li><strong>Master <code>MODER</code> and atomic <code>BSRR</code>:</strong> always clear both bits in <code>MODER</code> before OR-ing <code>01</code>, and always prefer atomic <code>BSRR</code> over Read-Modify-Write <code>ODR |=</code> so interrupts never lose pin updates.</li>
<li><strong>Never call <code>HAL_Delay()</code> in an ISR (and avoid <code>HAL_MAX_DELAY</code>):</strong> use <code>HAL_GetTick()</code> state machines for non-blocking timing, pass finite timeouts to every HAL bus call, check <code>HAL_StatusTypeDef</code> (MISRA C Dir 4.7 / Rule 17.7), and implement bus recovery for stuck I2C lines.</li>
<li><strong>Ship the 90/10 hybrid like industry teams:</strong> let CubeMX + HAL handle initialization and complex stacks (USB/CAN/I2C), drop to LL or CMSIS registers only inside proven hot paths, and wrap both behind a thin BSP for host unit testing.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STMicroelectronics Official STM32CubeF4 Repository</span><span class="lc-sub">Read the real source code of <code>stm32f4xx_hal_gpio.c</code>, LL inline drivers, and CMSIS register headers (<code>stm32f446xx.h</code>).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi ARM Cortex-M0+ Browser Simulator (Raspberry Pi Pico)</span><span class="lc-sub">Run the live HAL-style vs bare atomic register benchmark and dual-mode Blink sketch with no login required.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi Official Documentation</span><span class="lc-sub">Explore Wokwi's STM32 Nucleo and ARM Cortex-M templates, pinouts, and simulator guides.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">PlatformIO Official Documentation</span><span class="lc-sub">Reference for building STM32Cube HAL, CMSIS, and Arduino STM32 projects cleanly from VS Code and CI pipelines.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESA Official Ariane 501 Inquiry Board Report</span><span class="lc-sub">Primary engineering source on why blindly reusing abstraction/generated code without checking hardware assumptions causes real failures.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · STM32CubeIDE, HAL, LL và thanh ghi trần CMSIS</span>
<h2>Từ sinh mã trực quan bằng CubeMX tới HAL, LL và thanh ghi trần CMSIS — viết cùng một bài Blink STM32 theo ba tầng và nắm rõ đánh đổi kỹ thuật</h2>
<p class="lead">Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a> bạn đã hiểu vì sao doanh nghiệp công nghiệp chọn ARM Cortex-M và STM32. Giờ là cú "sốc" thực tế đầu tiên mà sinh viên nào bước từ Arduino IDE lên STM32 cũng gặp: chip STM32 không bật sẵn <code>pinMode(13, OUTPUT)</code> — thay vào đó, ST đưa cho bạn một công cụ cấu hình đồ hoạ (<strong>STM32CubeMX</strong>) đi cùng <strong>STM32CubeIDE</strong> cùng ba tầng lập trình C khác nhau: <strong>HAL</strong>, <strong>LL</strong> và <strong>thanh ghi trần CMSIS</strong>. Học xong bài này bạn sẽ biết cách sinh mã bằng CubeMX mà không bao giờ bị xoá mất code, tự viết cùng một bài Blink LED bằng HAL, LL và thanh ghi trần CMSIS (hiểu tận gốc <code>RCC</code>, <code>MODER</code>, <code>ODR</code> và <code>BSRR</code> nguyên tử), nắm vững cơ chế cốt lõi của HAL (handle, <code>MspInit</code>, Polling/IT/DMA và callback ngắt), tránh trọn vẹn cái bẫy treo cứng <code>HAL_Delay()</code> trong ngắt (ISR), và chọn đúng tầng API (hoặc kết hợp cả hai như kỹ sư firmware chuyên nghiệp).</p>

<h3>0. Tại sao STM32 có cả một hệ sinh thái phần mềm — từ Arduino IDE lên STM32CubeIDE và bản đồ 3 tầng API</h3>
<p>↪ <strong>Đã học ở bài trước:</strong> bạn đã làm quen bộ ba công cụ ở trường (Arduino IDE, Tinkercad, Fritzing) ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Bài 2.3</a>, nhấp nháy LED bằng <code>pinMode()</code>/<code>digitalWrite()</code> ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 Bài 4.1</a>, đi xuống dưới lớp vỏ Arduino tới thanh ghi AVR (<code>DDRB</code>/<code>PORTB</code>) ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">bài 6.2</a>, và nắm tổng quan các họ STM32 cùng board Nucleo ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a>. Giờ ta giải mã vì sao thế giới phần mềm của STM32 lại "đồ sộ" hơn Arduino nhiều đến vậy — và vì sao cấu trúc đó lại giúp bạn tiết kiệm hàng tuần khi làm dự án thật.</p>
<p><strong>Liên tưởng đời thường — thuê phòng trọ có sẵn nội thất so với xây cả toà nhà (hoặc ORM so với raw SQL trong Node.js).</strong> Dùng Arduino IDE giống như dọn vào căn hộ studio đã bố trí sẵn: xung nhịp cố định 16 MHz, số chân cố định, bạn chỉ việc cắm bóng đèn vào ổ (<code>digitalWrite(13, HIGH)</code>). Một con chip STM32 công nghiệp như <code>STM32F446RE</code> lại giống toà nhà văn phòng 64 phòng còn trống: gần như mỗi chân đều có thể chuyển đổi qua tới 16 chức năng thay thế (<em>Alternate Function</em>: UART, SPI, I2C, CAN, PWM timer, ADC), mọi ngoại vi mặc định đều tắt xung để tiết kiệm điện, và hàng chục bộ chia xung có thể chỉnh độc lập. Nếu bạn đã quen làm web backend (<a href="/courses/nodejs">Node.js</a> + <a href="/courses/postgresql">PostgreSQL</a>), ba tầng lập trình C của STM32 khớp gần như 1-1 với ba cách truy cập cơ sở dữ liệu:</p>
<ul>
<li><strong>STM32Cube HAL (Hardware Abstraction Layer — tầng trừu tượng phần cứng):</strong> giống như <em>ORM (Prisma / TypeORM)</em>. Dễ chuyển mã giữa các họ STM32 (F0, G0, F4, H7), có sẵn máy trạng thái, kiểm tra tham số và mã trạng thái lỗi/quá giờ (<code>HAL_OK</code>, <code>HAL_TIMEOUT</code>, <code>HAL_ERROR</code>). Nhanh ra sản phẩm phức tạp nhất, đổi lại tốn thêm bộ nhớ Flash và vài chục chu kỳ CPU mỗi lần gọi.</li>
<li><strong>STM32Cube LL (Low-Layer — tầng thấp mỏng):</strong> giống như <em>Query Builder</em>. Gồm các hàm C <code>static inline</code> (nội tuyến) cực mỏng, biên dịch ra thẳng 1–4 lệnh máy ghi thanh ghi. Gần như không tốn chi phí gọi hàm, dễ đọc hơn hẳn mặt nạ bit trần, nhưng gắn chặt hơn với phần cứng từng họ chip.</li>
<li><strong>Thanh ghi trần CMSIS (Common Microcontroller Software Interface Standard — chuẩn giao diện phần mềm vi điều khiển ARM):</strong> giống như <em>viết raw SQL hoặc tự tay gạt từng aptomat trên tủ điện tổng</em>. Bạn ghi trực tiếp vào cấu trúc (<code>struct</code>) ánh xạ lên bộ nhớ vật lý trong tệp tiêu đề thiết bị của ST (vd <code>stm32f446xx.h</code>): <code>RCC-&gt;AHB1ENR</code>, <code>GPIOA-&gt;MODER</code>, <code>GPIOA-&gt;BSRR</code>. Tốc độ chạm trần phần cứng, Flash gọn nhất, kiểm soát từng bit — nhưng không có lưới an toàn nếu bạn gõ nhầm một bit!</li>
</ul>
<p><strong>Tình huống "nếu… thì sao?":</strong> Điều gì xảy ra nếu bạn bỏ qua CubeMX mà ngồi cấu hình tay toàn bộ con chip 64 chân <code>STM32F446RE</code> từ con số 0? Bạn sẽ phải lật cuốn Reference Manual (<code>RM0390</code>) dày hơn 1.300 trang để tự tính hệ số nhân PLL, độ trễ Flash (wait-state), ma trận chân Alternate Function và bit bật xung cho từng bus — chỉ cần gõ sai một bit duy nhất là UART hay SPI im bặt cả buổi mà không báo lỗi biên dịch. Đó là lý do ngay cả kỹ sư làm bare-metal lâu năm vẫn hay mở CubeMX để kiểm xung đột chân và sinh khung xung nhịp ban đầu.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng của bạn</span><span class="lz-v">Máy trạng thái (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">bài 6.4</a>), vòng PID, logic giao thức MQTT/CAN, tác vụ FreeRTOS. Nên gọi qua lớp bọc <code>bsp_*.h</code> mỏng để chạy kiểm thử đơn vị (unit test) được ngay trên laptop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · STM32Cube HAL</span><span class="lz-v">Thư viện điều khiển mức cao, dễ chuyển họ chip của ST (<code>HAL_GPIO_TogglePin</code>, <code>HAL_UART_Transmit_DMA</code>, <code>HAL_I2C_Mem_Read</code>) có kiểm soát lỗi/timeout bằng <code>HAL_StatusTypeDef</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · STM32Cube LL</span><span class="lz-v">Các hàm trợ giúp <code>static inline</code> siêu mỏng (<code>LL_GPIO_SetOutputPin</code>, <code>LL_TIM_OC_SetCompareCH1</code>). Triệt tiêu chi phí gọi hàm ở mức tối ưu <code>-O2</code>, rất hợp với các ngắt tần số cao.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · CMSIS Lõi &amp; Thiết bị</span><span class="lz-v">Chuẩn ARM <code>core_cm4.h</code> (<code>NVIC</code>, <code>SysTick</code>, <code>SCB</code>) + tệp <code>stm32f446xx.h</code> của ST ánh xạ trực tiếp các <code>struct</code> C (<code>GPIOA</code>, <code>RCC</code>, <code>TIM2</code>) lên địa chỉ thanh ghi vật lý trong silic.</span></div>
</div>
<p><em>Hình minh hoạ (khi đã ghép ảnh): ba con đường song song từ mã ứng dụng xuống transistor chân GPIO trên silic — đường HAL rộng có nhiều trạm kiểm tra an toàn bên trái, cầu LL mỏng tốc độ cao ở giữa, và đường cao tốc thanh ghi trần CMSIS đi thẳng xuống dãy công tắc 32 bit bên phải.</em></p>

<h3>1. Sinh mã bằng STM32CubeIDE &amp; CubeMX: tệp .ioc, cấu trúc thư mục và quy tắc sống còn USER CODE BEGIN/END</h3>
<p><strong>STM32CubeIDE</strong> là môi trường phát triển chính hãng miễn phí trên nền Eclipse của STMicroelectronics (gồm trình biên dịch chéo <code>arm-none-eabi-gcc</code> và trình gỡ lỗi phần cứng GDB/ST-Link), còn <strong>STM32CubeMX</strong> là công cụ đồ hoạ cấu hình chân, xung nhịp và sinh mã khởi tạo. <strong>Lưu ý quan trọng về phiên bản:</strong> kể từ <strong>STM32CubeIDE 2.0.0 (cuối năm 2025)</strong>, ST không còn nhúng sẵn CubeMX vào trong IDE nữa — bạn cài <strong>STM32CubeMX</strong> riêng, tạo và cấu hình tệp <code>.ioc</code>, bấm <strong>Generate Code</strong> (chọn toolchain <code>STM32CubeIDE</code>) rồi mở/import dự án vào STM32CubeIDE (chỉ các bản STM32CubeIDE <strong>1.x</strong> cũ mới tích hợp sẵn CubeMX trong IDE). (Ngoài ra ST còn cung cấp tiện ích mở rộng chính thức <em>STM32Cube for Visual Studio Code</em> kết hợp CMake cho các đội thích gõ trên VS Code, bên dưới vẫn dùng đúng bộ sinh mã CubeMX độc lập và tệp <code>.ioc</code> y hệt.)</p>
<p>Hãy hình dung tệp <code>.ioc</code> như <strong>bản vẽ cấu hình phần cứng</strong> của dự án (tương tự <code>package.json</code> cộng schema trong Node.js): nó lưu bạn đang dùng con chip hay board Nucleo nào, chân nào làm ngõ ra/ngõ vào/UART/SPI, cây xung nhịp chạy bao nhiêu MHz, và ngoại vi nào sinh mã theo <strong>HAL</strong> hay <strong>LL</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở CubeMX &amp; chọn chip</span><span class="lz-d">Mở <strong>STM32CubeMX</strong> độc lập (hoặc giao diện tích hợp trên bản CubeIDE 1.x cũ) và chọn đúng mã chip (<code>STM32F446RETx</code>) hoặc board (<code>NUCLEO-F446RE</code> — tự gán sẵn LED <code>LD2</code> ở <code>PA5</code> và nút <code>B1</code> ở <code>PC13</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gán chân &amp; khoá SWD</span><span class="lz-d">Bấm trực tiếp lên hình con chip để gán <code>PA5 = GPIO_Output</code> và chọn <code>SYS -&gt; Debug -&gt; Serial Wire</code> để CubeMX khoá <code>PA13/PA14</code> cho ST-Link, tránh bị gán nhầm hoặc quét sang Analog.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cây xung nhịp</span><span class="lz-d">Chỉnh HSI/HSE và hệ số PLL trực quan ở thẻ Clock Configuration (ta sẽ mổ xẻ toàn bộ cây xung nhịp này ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">bài 12.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Toolchain &amp; HAL / LL</span><span class="lz-d">Trong <code>Project Manager -&gt; Project</code>, chọn Toolchain/IDE là <code>STM32CubeIDE</code>; ở <code>Advanced Settings</code>, chọn riêng <code>HAL</code> hay <code>LL</code> cho từng ngoại vi (vd <code>HAL</code> cho I2C/USB, <code>LL</code> cho GPIO/TIM).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Sinh mã &amp; Import</span><span class="lz-d">Bấm <strong>Generate Code</strong> trong CubeMX để sinh <code>Core/</code>, <code>Drivers/</code>, <code>Startup/</code> và tệp <code>*.ld</code>, rồi mở/import dự án vào <strong>STM32CubeIDE</strong> (trên bản CubeIDE 1.x cũ thì lưu <code>.ioc</code> bằng <code>Ctrl+S</code> sẽ sinh mã ngay tại chỗ).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Biên dịch &amp; Nạp</span><span class="lz-d">Trong STM32CubeIDE, <code>arm-none-eabi-gcc</code> biên dịch thành <code>.elf</code>/<code>.bin</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">bài 5.4</a>) rồi ST-Link nạp và gỡ lỗi trực tiếp qua SWD (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">bài 12.5</a>).</span></div>
</div>
<p><em>Hình minh hoạ (khi đã ghép ảnh): giao diện cấu hình chân CubeMX bên trái sinh ra cấu trúc thư mục dự án bên phải — đoạn mã nằm gọn trong khung ngoặc bảo vệ USER CODE được giữ nguyên sau mỗi lần sinh lại, còn những dòng viết trôi nổi bên ngoài bị quét sạch tự động.</em></p>

<h4>1.1 Bên trong thư mục dự án STM32CubeIDE vừa sinh ra</h4>
<p>Khi CubeMX sinh mã xong, dự án của bạn có cấu trúc rất rõ ràng (nối thẳng với những gì bạn đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">bài 5.4</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">bài 6.5</a>):</p>
<table>
<thead><tr><th>Thư mục / Tệp</th><th>Vai trò trong quá trình biên dịch</th><th>Bạn có nên sửa trực tiếp không?</th></tr></thead>
<tbody>
<tr><td><code>project.ioc</code></td><td>Bản vẽ cấu hình CubeMX (chân, xung nhịp, NVIC, DMA, chọn HAL/LL)</td><td>Sửa qua giao diện CubeMX và <strong>luôn commit lên Git</strong></td></tr>
<tr><td><code>Core/Src/main.c</code> &amp; <code>Core/Inc/main.h</code></td><td>Điểm vào chương trình, <code>SystemClock_Config()</code>, <code>MX_GPIO_Init()</code>, macro tên chân</td><td><strong>CHỈ sửa bên trong <code>/* USER CODE BEGIN ... */</code> và <code>/* USER CODE END ... */</code></strong></td></tr>
<tr><td><code>Core/Src/stm32f4xx_it.c</code></td><td>Các hàm xử lý ngắt (<code>SysTick_Handler</code>, <code>EXTI15_10_IRQHandler</code>, <code>HardFault_Handler</code>)</td><td>Chỉ viết trong khối <code>USER CODE</code> (hoặc gọi hàm ở module riêng của bạn)</td></tr>
<tr><td><code>Drivers/STM32F4xx_HAL_Driver/</code></td><td>Mã nguồn C chính hãng của thư viện HAL và LL</td><td><strong>Không sửa</strong> — coi như thư viện chỉ đọc (rất đáng mở ra đọc để hiểu bản chất!)</td></tr>
<tr><td><code>Drivers/CMSIS/</code></td><td>Chuẩn ARM <code>core_cm4.h</code> + struct thanh ghi thiết bị của ST (<code>stm32f446xx.h</code>)</td><td><strong>Không sửa</strong> — bản đồ thanh ghi silic chỉ đọc</td></tr>
<tr><td><code>Core/Startup/startup_*.s</code> &amp; <code>*_FLASH.ld</code></td><td>Bảng vector ngắt hợp ngữ, khởi tạo <code>.data</code>/<code>.bss</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a>), bản đồ Flash/RAM cho linker</td><td>Chỉ đụng khi làm bootloader hoặc phân vùng OTA nâng cao</td></tr>
</tbody>
</table>

<h4>1.2 Quy tắc sống còn: USER CODE BEGIN / USER CODE END</h4>
<p>Mỗi khi bạn thêm một chân LED, một cổng UART hay một bộ timer trong tệp <code>.ioc</code> rồi bấm <strong>Generate Code</strong>, CubeMX sẽ viết lại tệp <code>main.c</code> từ đầu — <strong>ngoại trừ</strong> những dòng nằm gọn giữa các cặp chú thích đánh dấu như <code>/* USER CODE BEGIN PV */</code> … <code>/* USER CODE END PV */</code> hay <code>/* USER CODE BEGIN 3 */</code> … <code>/* USER CODE END 3 */</code>. Bất cứ dòng code nào bạn viết lệch ra ngoài cặp rào đó dù chỉ 1 dòng đều sẽ bị xoá sạch không lời cảnh báo!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mất trắng nửa ngày code vì bấm Generate Code lại, hoặc để trống chân nạp SWD khiến board mất kết nối ST-Link!</strong> Hai tai nạn ngày đầu kinh điển mà hầu như ai mới học STM32 cũng dính: (1) Bạn viết hàm phụ hay khai báo biến toàn cục ngay phía trên <code>main()</code> hoặc ngay dưới dòng <code>/* USER CODE END 3 */</code>; biên dịch vẫn chạy ngon, tới 1 tiếng sau bạn mở <code>.ioc</code> bật thêm UART2 rồi sinh lại mã — CubeMX âm thầm xoá sạch mọi dòng nằm ngoài khung <code>USER CODE</code>! Mẹo chuyên nghiệp hơn cả việc nhồi code vào <code>main.c</code>: tạo hẳn tệp <code>Core/Src/app_main.c</code> của riêng bạn (CubeMX không bao giờ đụng vào tệp do bạn tự tạo!) rồi chỉ đặt đúng 2 dòng trong khối <code>USER CODE</code> của <code>main.c</code> là <code>app_init();</code> và <code>app_loop();</code>. (2) Khi tạo dự án từ mã chip trần (không chọn sẵn mẫu board Nucleo), CubeMX để mặc định mục <code>SYS -&gt; Debug</code> là <code>No Debug</code>, khiến <code>PA13 (SWDIO)</code> và <code>PA14 (SWCLK)</code> không được khoá bảo vệ. Trên dòng <code>STM32F446</code>, bản thân CubeMX không đụng vào hai chân này nên sau reset chúng vẫn giữ chức năng SWD — <strong>tuy nhiên</strong> bạn <em>sẽ</em> thực sự bị mất cổng nạp ST-Link trong ba tình huống rất hay gặp: dùng <strong>STM32F1 / Blue Pill</strong> (khi để <code>No Debug</code>, CubeMX chủ động sinh lệnh <code>__HAL_AFIO_REMAP_SWJ_DISABLE()</code> tắt hẳn SWJ), bật tuỳ chọn tiết kiệm điện <strong>"Set all free pins as analog"</strong> trong CubeMX, hoặc tự tay gán <code>PA13/PA14</code> sang GPIO/ngoại vi khác. Vì vậy hãy luôn chọn <code>SYS -&gt; Debug -&gt; Serial Wire</code> ở mọi dự án để khoá chắc <code>PA13/PA14</code> cho ST-Link — nếu lỡ mất SWD, lần sau nạp lại bạn sẽ phải giữ nút cứng <code>NRST</code> (<em>Connect Under Reset</em>) hoặc kéo <code>BOOT0</code> lên mức cao để cứu board (xem chi tiết ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">bài 12.5</a>).</p></div>

<p><strong>Chạy thử từng bước (Demo 01).</strong> Hãy chạy kịch bản Node.js không cần cài gói này ngay trên máy tính (<code>node chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</code>) để mô phỏng bộ quét <code>USER CODE</code> của CubeMX khi sinh lại mã và kiểm tra lỗi quên bật SWD trong tệp <code>.ioc</code> trước khi nạp:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</span>
<span class="tok-comment">// Chay: node chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</span>

<span class="tok-comment">// Mo phong mot file Core/Src/main.c do STM32CubeMX sinh ra, co ca code TRONG va NGOAI khoi USER CODE</span>
const sampleMainC = [
  '/* Includes ------------------------------------------------------------------*/',
  '#include "main.h"',
  '',
  '/* Private includes ----------------------------------------------------------*/',
  '/* USER CODE BEGIN Includes */',
  '#include &lt;stdbool.h&gt;',
  '/* USER CODE END Includes */',
  '',
  '// LOI 1: bien toan cuc dat NGOAI khoi USER CODE (se bi XOA khi sinh lai!)',
  'uint32_t g_blink_count = 0;',
  '',
  '/* Private variables ---------------------------------------------------------*/',
  '/* USER CODE BEGIN PV */',
  'static uint32_t g_last_tick = 0;',
  '/* USER CODE END PV */',
  '',
  'int main(void) {',
  '  HAL_Init();',
  '  SystemClock_Config();',
  '  MX_GPIO_Init();',
  '  /* USER CODE BEGIN 2 */',
  '  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);',
  '  /* USER CODE END 2 */',
  '',
  '  while (1) {',
  '    /* USER CODE BEGIN 3 */',
  '    if (HAL_GetTick() - g_last_tick &gt;= 500U) {',
  '      g_last_tick = HAL_GetTick();',
  '      HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);',
  '    }',
  '    /* USER CODE END 3 */',
  '    // LOI 2: dong nay dat NGOAI USER CODE END 3 -&gt; bi CubeMX xoa sach!',
  '    g_blink_count++;',
  '  }',
  '}',
];

const iocConfigs = [
  { name: 'du-an-moi-quen-swd.ioc', mcu: 'STM32F446RETx', sysDebug: 'No Debug', gpioPa5: 'GPIO_Output' },
  { name: 'nucleo-f446re-chuan.ioc', mcu: 'STM32F446RETx', sysDebug: 'Serial Wire', gpioPa5: 'GPIO_Output' },
];

function auditCubeMxMain(lines) {
  let currentBlock = null;
  const preserved = [];
  const wiped = [];

  for (let i = 0; i &lt; lines.length; i++) {
    const lineNo = i + 1;
    const trimmed = lines[i].trim();

    const beginMatch = trimmed.match(/^&#92;/&#92;* USER CODE BEGIN (.+) &#92;*&#92;/$/);
    if (beginMatch) { currentBlock = beginMatch[1]; continue; }
    const endMatch = trimmed.match(/^&#92;/&#92;* USER CODE END (.+) &#92;*&#92;/$/);
    if (endMatch) { currentBlock = null; continue; }

    const isCubeSkeleton =
      trimmed === '' ||
      trimmed.startsWith('/* Includes') ||
      trimmed.startsWith('/* Private') ||
      trimmed === '#include "main.h"' ||
      trimmed === 'int main(void) {' ||
      trimmed === 'HAL_Init();' ||
      trimmed === 'SystemClock_Config();' ||
      trimmed === 'MX_GPIO_Init();' ||
      trimmed === 'while (1) {' ||
      trimmed === '}';

    if (currentBlock !== null) {
      if (trimmed !== '') preserved.push({ lineNo, block: currentBlock, code: trimmed });
    } else if (!isCubeSkeleton) {
      wiped.push({ lineNo, code: trimmed });
    }
  }
  return { preserved, wiped };
}

function auditIoc(cfg) {
  const swdOk = cfg.sysDebug === 'Serial Wire';
  return {
    name: cfg.name,
    mcu: cfg.mcu,
    swdOk,
    verdict: swdOk
      ? 'AN TOAN (PA13/PA14 giu chuc nang SWD)'
      : 'NGUY HIEM (PA13/PA14 chua khoa SWD -&gt; mat nap neu F1/all-analog/gan nham chan!)',
  };
}

console.log('=== DEMO 01: KIEM TRA SINH MA STM32CubeMX (USER CODE &amp; .ioc) ===&#92;n');
const report = auditCubeMxMain(sampleMainC);
console.log('[1] Cac dong code AN TOAN (nam trong USER CODE BEGIN/END -&gt; duoc giu lai):');
for (const item of report.preserved) {
  console.log(&#96;  Dong &#36;{String(item.lineNo).padStart(2, ' ')} [&#36;{item.block.padEnd(8, ' ')}]: &#36;{item.code}&#96;);
}
console.log('&#92;n[2] Cac dong code BI XOA SACH khi bam Generate Code lai:');
for (const item of report.wiped) {
  console.log(&#96;  Dong &#36;{String(item.lineNo).padStart(2, ' ')} [NGOAI KHOI]: &#36;{item.code}&#96;);
}
console.log(&#96;  -&gt; Tong ket: Giu duoc &#36;{report.preserved.length} dong, MAT &#36;{report.wiped.length} dong!&#92;n&#96;);
console.log('[3] Kiem tra nhanh tep cau hinh .ioc truoc khi nap:');
for (const cfg of iocConfigs) {
  const res = auditIoc(cfg);
  console.log(&#96;  &#36;{res.name.padEnd(24, ' ')} | &#36;{res.mcu} | Debug=&#36;{cfg.sysDebug.padEnd(11, ' ')} -&gt; &#36;{res.verdict}&#96;);
}</code></pre>
<div class="out">=== DEMO 01: KIEM TRA SINH MA STM32CubeMX (USER CODE &amp; .ioc) ===

[1] Cac dong code AN TOAN (nam trong USER CODE BEGIN/END -&gt; duoc giu lai):
  Dong  6 [Includes]: #include &lt;stdbool.h&gt;
  Dong 14 [PV      ]: static uint32_t g_last_tick = 0;
  Dong 22 [2       ]: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);
  Dong 27 [3       ]: if (HAL_GetTick() - g_last_tick &gt;= 500U) {
  Dong 28 [3       ]: g_last_tick = HAL_GetTick();
  Dong 29 [3       ]: HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
  Dong 30 [3       ]: }

[2] Cac dong code BI XOA SACH khi bam Generate Code lai:
  Dong  9 [NGOAI KHOI]: // LOI 1: bien toan cuc dat NGOAI khoi USER CODE (se bi XOA khi sinh lai!)
  Dong 10 [NGOAI KHOI]: uint32_t g_blink_count = 0;
  Dong 32 [NGOAI KHOI]: // LOI 2: dong nay dat NGOAI USER CODE END 3 -&gt; bi CubeMX xoa sach!
  Dong 33 [NGOAI KHOI]: g_blink_count++;
  -&gt; Tong ket: Giu duoc 7 dong, MAT 4 dong!

[3] Kiem tra nhanh tep cau hinh .ioc truoc khi nap:
  du-an-moi-quen-swd.ioc   | STM32F446RETx | Debug=No Debug    -&gt; NGUY HIEM (PA13/PA14 chua khoa SWD -&gt; mat nap neu F1/all-analog/gan nham chan!)
  nucleo-f446re-chuan.ioc  | STM32F446RETx | Debug=Serial Wire -&gt; AN TOAN (PA13/PA14 giu chuc nang SWD)</div>

<h3>2. Blink bằng HAL: mổ xẻ từng dòng sinh ra từ CubeMX và chuyện gì xảy ra bên trong HAL_GPIO_TogglePin()</h3>
<p>Ta lấy chuẩn ví dụ trên board chính hãng <strong>STM32 NUCLEO-F446RE</strong> (chip <code>STM32F446RET6</code>, lõi Cortex-M4F, LED xanh lá <code>LD2</code> nối chân <strong><code>PA5</code></strong> tích cực mức CAO — lưu ý <code>NUCLEO-G071RB</code> cũng để LED ở <code>PA5</code>, còn board cũ Blue Pill <code>STM32F103C8</code> nối LED ở chân <strong><code>PC13</code></strong> tích cực mức THẤP, tức ghi <code>GPIO_PIN_RESET</code> mới sáng!). Dưới đây là chương trình Blink bằng STM32Cube HAL hoàn chỉnh sinh ra từ CubeMX và bổ sung trong các khối <code>USER CODE</code> <em>(đoạn này cần board <code>NUCLEO-F446RE</code> thật cùng STM32CubeIDE để nạp chạy; toàn bộ logic thanh ghi và bộ đếm tick được kiểm chứng chạy thật trên máy tính ở Demo 02, còn mục 🔌 cho bạn thử nguyên lý tương đương trên Wokwi bằng Pi Pico lõi ARM Cortex-M0+)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">/* Blink bang STM32Cube HAL tren NUCLEO-F446RE (LED LD2 = PA5, tich cuc muc CAO) */</span>
<span class="tok-comment">/* Chay tren STM32CubeIDE / Nucleo-F446RE — logic thanh ghi &amp; tick kiem chung tai Demo 02 */</span>
#include "main.h"

static void MX_GPIO_Init(void) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  <span class="tok-comment">/* 1. Bat clock ngoai vi AHB1 cho cong GPIOA (BAT BUOC — xem Bai 12.3!) */</span>
  __HAL_RCC_GPIOA_CLK_ENABLE();

  <span class="tok-comment">/* 2. Dat muc mac dinh THAP truoc khi chuyen chan sang ngo ra */</span>
  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);

  <span class="tok-comment">/* 3. Dien struct cau hinh roi nap vao thanh ghi qua HAL_GPIO_Init() */</span>
  GPIO_InitStruct.Pin   = GPIO_PIN_5;
  GPIO_InitStruct.Mode  = GPIO_MODE_OUTPUT_PP;   <span class="tok-comment">/* Ngo ra Push-Pull (day-keo) */</span>
  GPIO_InitStruct.Pull  = GPIO_NOPULL;           <span class="tok-comment">/* Khong dung tro keo noi */</span>
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;   <span class="tok-comment">/* Toc do chuyen muc thap = giam nhieu EMI */</span>
  HAL_GPIO_Init(GPIOA, &amp;GPIO_InitStruct);
}

int main(void) {
  HAL_Init();            <span class="tok-comment">/* Reset ngoai vi, khoi tao Flash &amp; SysTick 1 ms */</span>
  SystemClock_Config();  <span class="tok-comment">/* Do CubeMX sinh ra (Bai 12.3) */</span>
  MX_GPIO_Init();

  <span class="tok-comment">/* USER CODE BEGIN 2 */</span>
  uint32_t last_ms = HAL_GetTick();
  <span class="tok-comment">/* USER CODE END 2 */</span>

  while (1) {
    <span class="tok-comment">/* USER CODE BEGIN 3 */</span>
    <span class="tok-comment">/* Blink khong chan (uu tien thay cho HAL_Delay(500) — y het millis()!) */</span>
    if (HAL_GetTick() - last_ms &gt;= 500U) {
      last_ms = HAL_GetTick();
      HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);
    }
    <span class="tok-comment">/* Cac viec khac (nut bam, UART, may trang thai) van chay muot tai day */</span>
    <span class="tok-comment">/* USER CODE END 3 */</span>
  }
}</code></pre>

<h4>2.1 Giải thích cú pháp C và từng dòng quan trọng ngay tại chỗ</h4>
<p>Ba cú pháp C trong đoạn trên lặp lại ở hầu như mọi thư viện HAL của STM32 — hiểu rõ một lần là bạn đọc được cả bộ thư viện:</p>
<ul>
<li><strong><code>GPIO_InitTypeDef GPIO_InitStruct = {0};</code></strong> — khai báo một biến cấu trúc (<code>struct</code>) trên stack và ép <em>mọi</em> trường bên trong về <code>0</code> ngay lập tức. Vì sao bắt buộc phải có <code>= {0}</code>? Nếu thiếu, các trường bạn không gán (như <code>Alternate</code>) sẽ chứa giá trị rác có sẵn trên RAM stack, gây lỗi phần cứng chập chờn cực khó dò!</li>
<li><strong><code>HAL_GPIO_Init(GPIOA, &amp;GPIO_InitStruct);</code></strong> — dấu <code>&amp;</code> truyền <em>địa chỉ con trỏ</em> của struct vào hàm thay vì sao chép nguyên khối struct. Còn bản thân <code>GPIOA</code> vốn đã là một con trỏ trỏ thẳng tới địa chỉ bộ nhớ phần cứng (<code>0x40020000</code> trên STM32F4 — ta sẽ mổ xẻ ở Mục 3).</li>
<li><strong><code>__HAL_RCC_GPIOA_CLK_ENABLE();</code></strong> — trên Arduino UNO (AVR), các cổng GPIO luôn có sẵn xung nhịp ngay khi cấp nguồn. Trên STM32, <strong>mọi ngoại vi đều bị cắt xung nhịp sau reset</strong> để tiết kiệm điện năng! Quên dòng này thì mọi lệnh ghi xuống <code>GPIOA</code> đều vô tác dụng (như cắm đèn mà chưa bật cầu dao). Ta sẽ học sâu toàn bộ cây xung nhịp HSI/HSE/PLL ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">bài 12.3</a>.</li>
<li><strong><code>GPIO_MODE_OUTPUT_PP</code> so với <code>OUTPUT_OD</code> và <code>GPIO_SPEED_FREQ_LOW</code>:</strong> <em>Push-Pull (đẩy-kéo)</em> chủ động đẩy điện áp lên 3,3 V hoặc kéo xuống 0 V, rất chuẩn để lái LED; <em>Open-Drain (cực máng hở)</em> chỉ kéo xuống 0 V và thả nổi mức cao, dùng cho bus I2C hoặc chuyển mức (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>). Với LED và nút bấm tốc độ chậm, luôn chọn <code>SPEED_FREQ_LOW</code> — bật <code>VERY_HIGH</code> cho LED không giúp đèn sáng nhanh hơn mắt người thấy được, mà chỉ làm cạnh xung gắt hơn, phát nhiễu điện từ (<em>EMI</em>) và gây dội sóng trên dây cắm!</li>
</ul>

<h4>2.2 Mở ruột mã nguồn HAL thật của ST xem bên trong có gì</h4>
<p>Khi mở tệp <code>Drivers/STM32F4xx_HAL_Driver/Src/stm32f4xx_hal_gpio.c</code> (công khai trên kho GitHub <code>STM32CubeF4</code> của ST), bạn sẽ thấy HAL không hề là "hộp đen phép màu" — bên dưới nó ghi đúng các thanh ghi phần cứng bạn sắp học ở Mục 3:</p>
<ul>
<li><code>HAL_GPIO_WritePin(GPIOx, GPIO_Pin, PinState)</code> kiểm tra tham số bằng <code>assert_param(...)</code> (khi bật <code>USE_FULL_ASSERT</code> lúc gỡ lỗi), rồi ghi <code>GPIOx-&gt;BSRR = GPIO_Pin;</code> nếu là <code>SET</code>, hoặc <code>GPIOx-&gt;BSRR = (uint32_t)GPIO_Pin &lt;&lt; 16U;</code> nếu là <code>RESET</code>.</li>
<li><code>HAL_GPIO_TogglePin(GPIOx, GPIO_Pin)</code> đọc <code>odr = GPIOx-&gt;ODR;</code> rồi tính một mặt nạ nguyên tử ghi vào <code>BSRR</code> trong một phát: <code>GPIOx-&gt;BSRR = ((odr &amp; GPIO_Pin) &lt;&lt; 16U) | (~odr &amp; GPIO_Pin);</code> — đảo đúng chân cần đảo mà không chạm tới bất kỳ chân nào khác cùng cổng!</li>
<li><code>HAL_GetTick()</code> chỉ đơn giản trả về biến toàn cục <code>volatile uint32_t uwTick</code> được tăng thêm 1 mỗi mili-giây trong hàm ngắt <code>SysTick_Handler()</code> — chính là bản sao của <code>millis()</code> trên Arduino (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Bài 8.1</a>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>HAL_Delay()</code> bên trong hàm ngắt (ISR) gây TREO CỨNG VĨNH VIỄN (deadlock)!</strong> Nhớ lại cơ chế ưu tiên ngắt lồng nhau NVIC ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a>: hàm <code>HAL_Delay(100)</code> ngồi quay vòng <code>while</code> chờ biến <code>uwTick</code> (do ngắt <code>SysTick_Handler</code> cộng thêm mỗi 1 ms) tăng đủ 100. Mặc định trong CubeMX, <code>SysTick</code> được gán mức ưu tiên <code>15</code> (thấp nhất). Nếu hàm ngắt nút bấm (<code>EXTI15_10_IRQHandler</code>, mức ưu tiên <code>5</code>) hoặc ngắt timer (mức ưu tiên <code>15</code>) gọi <code>HAL_Delay(20)</code> để chống dội nút, <strong><code>SysTick_Handler</code> KHÔNG BAO GIỜ ngắt lồng chen vào được</strong> — biến <code>uwTick</code> đứng yên mãi mãi và vi điều khiển chết đứng tại chỗ! Quy tắc thép: <strong>tuyệt đối không gọi <code>HAL_Delay()</code> trong ISR</strong> (và trong vòng lặp chính cũng hãy thay <code>HAL_Delay()</code> bằng <code>HAL_GetTick()</code> kết hợp máy trạng thái để không chặn các tác vụ khác).</p></div>

<p><strong>Chạy thử từng bước (Demo 02).</strong> Biên dịch và chạy <code>chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</code> trên máy tính để nhìn tận mắt mô phỏng sát phần cứng của <code>HAL_GPIO_Init()</code> (báo lỗi khi quên bật clock RCC, thành công sau khi bật), Blink không chặn bằng <code>HAL_GetTick()</code> kèm xử lý nút bấm tức thì, và phép kiểm tra bẫy deadlock <code>HAL_Delay()</code> trong ISR:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct {
    volatile uint32_t MODER;
    volatile uint32_t OTYPER;
    volatile uint32_t OSPEEDR;
    volatile uint32_t PUPDR;
    volatile uint32_t IDR;
    volatile uint32_t ODR;
    volatile uint32_t BSRR;
} Sim_GPIO_TypeDef;

typedef enum { GPIO_PIN_RESET = 0U, GPIO_PIN_SET = 1U } GPIO_PinState;

typedef struct {
    uint32_t Pin;
    uint32_t Mode;
    uint32_t Pull;
    uint32_t Speed;
} GPIO_InitTypeDef;

#define GPIO_PIN_5           ((uint16_t)0x0020U)
#define GPIO_MODE_OUTPUT_PP  (0x01U)
#define GPIO_NOPULL          (0x00U)
#define GPIO_SPEED_FREQ_LOW  (0x00U)

static Sim_GPIO_TypeDef SIM_GPIOA = {0};
static uint32_t g_rcc_ahb1enr = 0U;
static volatile uint32_t g_uwTick = 0U;

static void sim_rcc_gpioa_clk_enable(void) { g_rcc_ahb1enr |= (1UL &lt;&lt; 0U); }

static void sim_apply_bsrr(Sim_GPIO_TypeDef *GPIOx, uint32_t bsrr_val) {
    GPIOx-&gt;BSRR = bsrr_val;
    uint32_t set_mask   = bsrr_val &amp; 0xFFFFU;
    uint32_t reset_mask = (bsrr_val &gt;&gt; 16U) &amp; 0xFFFFU;
    GPIOx-&gt;ODR = (GPIOx-&gt;ODR &amp; ~reset_mask) | set_mask;
}

static int sim_HAL_GPIO_Init(Sim_GPIO_TypeDef *GPIOx, const GPIO_InitTypeDef *init) {
    if ((g_rcc_ahb1enr &amp; (1UL &lt;&lt; 0U)) == 0U) return -1;
    for (uint32_t pos = 0U; pos &lt; 16U; pos++) {
        if ((init-&gt;Pin &amp; (1UL &lt;&lt; pos)) != 0U) {
            GPIOx-&gt;MODER   = (GPIOx-&gt;MODER   &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Mode &amp; 3UL) &lt;&lt; (pos * 2U));
            GPIOx-&gt;OTYPER  = (GPIOx-&gt;OTYPER  &amp; ~(1UL &lt;&lt; pos));
            GPIOx-&gt;OSPEEDR = (GPIOx-&gt;OSPEEDR &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Speed &amp; 3UL) &lt;&lt; (pos * 2U));
            GPIOx-&gt;PUPDR   = (GPIOx-&gt;PUPDR   &amp; ~(3UL &lt;&lt; (pos * 2U))) | ((init-&gt;Pull &amp; 3UL) &lt;&lt; (pos * 2U));
        }
    }
    return 0;
}

static void sim_HAL_GPIO_WritePin(Sim_GPIO_TypeDef *GPIOx, uint16_t pin, GPIO_PinState state) {
    sim_apply_bsrr(GPIOx, (state != GPIO_PIN_RESET) ? (uint32_t)pin : ((uint32_t)pin &lt;&lt; 16U));
}

static void sim_HAL_GPIO_TogglePin(Sim_GPIO_TypeDef *GPIOx, uint16_t pin) {
    uint32_t odr = GPIOx-&gt;ODR;
    uint32_t bsrr = ((odr &amp; pin) &lt;&lt; 16U) | (~odr &amp; pin);
    sim_apply_bsrr(GPIOx, bsrr);
}

static uint32_t sim_HAL_GetTick(void) { return g_uwTick; }

static void check_hal_delay_in_isr(const char *isr_name, uint8_t isr_prio, uint8_t systick_prio) {
    int blocked = (isr_prio &lt;= systick_prio);
    printf("  %-18s (prio=%2u) vs SysTick (prio=%2u) -&gt; %s&#92;n",
           isr_name, (unsigned)isr_prio, (unsigned)systick_prio,
           blocked ? "TREO CUNG (DEADLOCK: uwTick khong tang!)" : "SysTick van chen duoc (nhung VAN CAM dung HAL_Delay trong ISR!)");
}

int main(void) {
    printf("=== DEMO 02: MO PHONG STM32Cube HAL GPIO &amp; HAL_GetTick() ===&#92;n&#92;n");
    GPIO_InitTypeDef cfg = {0};
    cfg.Pin = GPIO_PIN_5; cfg.Mode = GPIO_MODE_OUTPUT_PP;
    cfg.Pull = GPIO_NOPULL; cfg.Speed = GPIO_SPEED_FREQ_LOW;

    printf("[1] Thu goi HAL_GPIO_Init TRUOC khi bat clock RCC:&#92;n");
    int rc_before = sim_HAL_GPIO_Init(&amp;SIM_GPIOA, &amp;cfg);
    printf("  Ket qua = %d (THAT BAI: chua bat RCC-&gt;AHB1ENR bit 0!)&#92;n&#92;n", rc_before);

    printf("[2] Bat __HAL_RCC_GPIOA_CLK_ENABLE() roi goi HAL_GPIO_Init(PA5):&#92;n");
    sim_rcc_gpioa_clk_enable();
    int rc_after = sim_HAL_GPIO_Init(&amp;SIM_GPIOA, &amp;cfg);
    printf("  Ket qua = %d | RCC_AHB1ENR=0x%08X | MODER=0x%08X (PA5=01 Output)&#92;n",
           rc_after, g_rcc_ahb1enr, SIM_GPIOA.MODER);
    printf("  OTYPER=0x%08X (PP) | OSPEEDR=0x%08X (LOW) | PUPDR=0x%08X (NOPULL)&#92;n&#92;n",
           SIM_GPIOA.OTYPER, SIM_GPIOA.OSPEEDR, SIM_GPIOA.PUPDR);

    printf("[3] Blink khong chan (non-blocking) 500 ms bang HAL_GetTick() + doc nut bam:&#92;n");
    sim_HAL_GPIO_WritePin(&amp;SIM_GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);
    uint32_t last_blink = 0U, btn_events = 0U;
    for (g_uwTick = 0U; g_uwTick &lt;= 1500U; g_uwTick += 100U) {
        if (g_uwTick == 200U || g_uwTick == 700U || g_uwTick == 1300U) {
            btn_events++;
            printf("  t=%4u ms | Nut bam duoc xu ly NGAY (tong=%u) — khong bi chan!&#92;n",
                   (unsigned)sim_HAL_GetTick(), (unsigned)btn_events);
        }
        if (sim_HAL_GetTick() - last_blink &gt;= 500U) {
            last_blink = sim_HAL_GetTick();
            sim_HAL_GPIO_TogglePin(&amp;SIM_GPIOA, GPIO_PIN_5);
            printf("  t=%4u ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x%08X | ODR=0x%04X | LED=%s&#92;n",
                   (unsigned)sim_HAL_GetTick(), SIM_GPIOA.BSRR, SIM_GPIOA.ODR,
                   (SIM_GPIOA.ODR &amp; GPIO_PIN_5) ? "SANG" : "TAT");
        }
    }

    printf("&#92;n[4] Kiem tra bay kinh dien: goi HAL_Delay() ben trong ISR:&#92;n");
    check_hal_delay_in_isr("EXTI15_10_IRQ", 5U, 15U);
    check_hal_delay_in_isr("TIM2_IRQ",      15U, 15U);
    check_hal_delay_in_isr("LOW_PRIO_IRQ",  15U, 0U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: MO PHONG STM32Cube HAL GPIO &amp; HAL_GetTick() ===

[1] Thu goi HAL_GPIO_Init TRUOC khi bat clock RCC:
  Ket qua = -1 (THAT BAI: chua bat RCC-&gt;AHB1ENR bit 0!)

[2] Bat __HAL_RCC_GPIOA_CLK_ENABLE() roi goi HAL_GPIO_Init(PA5):
  Ket qua = 0 | RCC_AHB1ENR=0x00000001 | MODER=0x00000400 (PA5=01 Output)
  OTYPER=0x00000000 (PP) | OSPEEDR=0x00000000 (LOW) | PUPDR=0x00000000 (NOPULL)

[3] Blink khong chan (non-blocking) 500 ms bang HAL_GetTick() + doc nut bam:
  t= 200 ms | Nut bam duoc xu ly NGAY (tong=1) — khong bi chan!
  t= 500 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00000020 | ODR=0x0020 | LED=SANG
  t= 700 ms | Nut bam duoc xu ly NGAY (tong=2) — khong bi chan!
  t=1000 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00200000 | ODR=0x0000 | LED=TAT
  t=1300 ms | Nut bam duoc xu ly NGAY (tong=3) — khong bi chan!
  t=1500 ms | HAL_GPIO_TogglePin(PA5) -&gt; BSRR=0x00000020 | ODR=0x0020 | LED=SANG

[4] Kiem tra bay kinh dien: goi HAL_Delay() ben trong ISR:
  EXTI15_10_IRQ      (prio= 5) vs SysTick (prio=15) -&gt; TREO CUNG (DEADLOCK: uwTick khong tang!)
  TIM2_IRQ           (prio=15) vs SysTick (prio=15) -&gt; TREO CUNG (DEADLOCK: uwTick khong tang!)
  LOW_PRIO_IRQ       (prio=15) vs SysTick (prio= 0) -&gt; SysTick van chen duoc (nhung VAN CAM dung HAL_Delay trong ISR!)</div>

<h4>2.3 Kiến trúc cốt lõi của HAL mà đi làm và phỏng vấn hay hỏi: Handle, MspInit, Polling / IT / DMA và callback ngắt</h4>
<p>GPIO là ngoại vi đơn giản nhất trên STM32 — nó không cần lưu trạng thái truyền nhận nên <code>HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5)</code> nhận thẳng con trỏ cổng phần cứng. Ngay khi bạn đụng tới UART, SPI, I2C, ADC hay Timer, STM32Cube HAL đưa ra bốn cơ chế nền tảng xuất hiện ở hầu như mọi dự án công ty và buổi phỏng vấn kỹ sư nhúng:</p>
<ul>
<li><strong>Handle ngoại vi (vd <code>UART_HandleTypeDef huart2</code>, <code>I2C_HandleTypeDef hi2c1</code>):</strong> là một <code>struct</code> C đại diện cho một thực thể ngoại vi đang chạy. Nó gom chung con trỏ thanh ghi gốc (<code>huart2.Instance = USART2</code>), thông số cấu hình (<code>huart2.Init.BaudRate = 115200</code>), con trỏ bộ đệm TX/RX và bộ đếm byte đang gửi/nhận, cờ khoá, mã lỗi và máy trạng thái (<code>HAL_UART_STATE_READY</code>, <code>BUSY_TX</code>…). Mọi hàm HAL đều nhận con trỏ tới handle này (<code>&amp;huart2</code>) — đó chính là cụm "struct handle + máy trạng thái" bạn sẽ thấy ở bảng so sánh Mục 4.</li>
<li><strong>Khởi tạo hai tầng — <code>HAL_xxx_Init()</code> so với <code>HAL_xxx_MspInit()</code> (MCU Support Package):</strong> <code>HAL_UART_Init(&amp;huart2)</code> chỉ cấu hình các thanh ghi <em>giao thức</em> của UART (tốc độ baud, số bit dừng, parity). Bên trong nó, ST tự gọi tiếp một hàm <code>__weak</code> tên <code>HAL_UART_MspInit(&amp;huart2)</code> mà CubeMX ghi đè sẵn trong <code>Core/Src/stm32f4xx_hal_msp.c</code> để nối <em>tài nguyên riêng của chip/board</em>: bật xung nhịp (<code>__HAL_RCC_USART2_CLK_ENABLE()</code>), gán chân Alternate Function (<code>PA2/PA3</code>), đặt ưu tiên ngắt NVIC và gắn kênh DMA. Tách đôi như vậy giúp phần driver giao thức tái sử dụng được trên hàng chục mã chân STM32 khác nhau.</li>
<li><strong>Ba kiểu truyền nhận — Polling, Ngắt (<code>_IT</code>) và DMA (<code>_DMA</code>):</strong> hầu như mọi driver giao tiếp/ADC trong HAL đều có đủ ba hậu tố thống nhất:</li>
</ul>
<table>
<thead><tr><th>Chế độ &amp; hậu tố HAL</th><th>Ví dụ lệnh gọi</th><th>CPU hoạt động thế nào</th><th>Khi nào nên dùng</th></tr></thead>
<tbody>
<tr><td><strong>Polling</strong> (không hậu tố)</td><td><code>HAL_UART_Transmit(&amp;huart2, buf, n, 50U)</code></td><td>CPU quay vòng chờ cờ phần cứng cho tới khi xong hoặc hết timeout.</td><td>In log khởi động, chẩn đoán nhanh, gói tin đồng bộ rất ngắn.</td></tr>
<tr><td><strong>Ngắt</strong> (<code>_IT</code>)</td><td><code>HAL_UART_Transmit_IT(&amp;huart2, buf, n)</code></td><td>Trả về ngay; phần cứng bắn ngắt sau mỗi byte/sự kiện rồi gọi callback khi xong cả gói.</td><td>Tốc độ trung bình, cần giải phóng vòng lặp chính không bị chặn.</td></tr>
<tr><td><strong>DMA</strong> (<code>_DMA</code>)</td><td><code>HAL_UART_Transmit_DMA(&amp;huart2, buf, n)</code></td><td>Trả về ngay; bộ DMA tự chuyển toàn bộ mảng giữa RAM và ngoại vi, CPU không tốn công từng byte (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>).</td><td>Luồng UART/SPI tốc độ cao, lấy mẫu ADC liên tục, sản phẩm thời gian thực.</td></tr>
</tbody>
</table>
<ul>
<li><strong>Callback ngắt yếu (<code>__weak</code>) — ví dụ thật với nút bấm <code>B1</code> (<code>PC13</code>) trên Nucleo-F446RE:</strong> thay vì bắt bạn tự xoá cờ ngắt thanh ghi trong <code>Core/Src/stm32f4xx_it.c</code>, HAL dẫn ngắt phần cứng qua hàm trung gian (tự kiểm tra và xoá cờ chờ phần cứng) rồi gọi một hàm callback gắn từ khoá <code>__weak</code> để bạn ghi đè trong mã của mình (như <code>HAL_GPIO_EXTI_Callback</code>, <code>HAL_UART_RxCpltCallback</code>, <code>HAL_TIM_PeriodElapsedCallback</code>). Với nút xanh <code>B1</code> ở <code>PC13</code> (cấu hình CubeMX <code>GPIO_MODE_IT_FALLING</code> và bật ngắt <code>EXTI15_10_IRQn</code> trong NVIC), chuỗi gọi sẽ là <code>EXTI15_10_IRQHandler()</code> &rarr; <code>HAL_GPIO_EXTI_IRQHandler(GPIO_PIN_13)</code> &rarr; hàm <code>HAL_GPIO_EXTI_Callback()</code> của bạn <em>(chạy trên board <code>NUCLEO-F446RE</code> thật trong dự án CubeMX)</em>:</li>
</ul>
<pre><code class="language-c"><span class="tok-comment">/* 1. Do CubeMX tu sinh trong Core/Src/stm32f4xx_it.c — KHONG can tu xoa co bang tay */</span>
void EXTI15_10_IRQHandler(void) {
  HAL_GPIO_EXTI_IRQHandler(GPIO_PIN_13);  <span class="tok-comment">/* Tu xoa co ngat EXTI roi goi callback ben duoi */</span>
}

<span class="tok-comment">/* 2. Trong Core/Src/main.c (USER CODE BEGIN PV, phia tren main()) — de ca main() lan callback deu thay */</span>
static volatile uint8_t g_btn_pressed = 0U;

<span class="tok-comment">/* 3. Trong Core/Src/main.c (USER CODE BEGIN 4, phia duoi main()) — ghi de ham __weak callback */</span>
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) {
  if (GPIO_Pin == GPIO_PIN_13) {          <span class="tok-comment">/* Nut B1 tren NUCLEO-F446RE (PC13, canh xuong) */</span>
    g_btn_pressed = 1U;                   <span class="tok-comment">/* Giu ISR sieu ngan: chi bat co, CAM HAL_Delay()! */</span>
  }
}

<span class="tok-comment">/* 4. Trong while(1) (USER CODE BEGIN 3): chong doi khong chan &amp; xu ly an toan o ngu canh main */</span>
static uint32_t last_press_ms = 0U;
if (g_btn_pressed) {
  g_btn_pressed = 0U;
  uint32_t now = HAL_GetTick();
  if ((now - last_press_ms) &gt;= 50U) {     <span class="tok-comment">/* Bo qua nhieu doi tiep diem trong 50 ms */</span>
    last_press_ms = now;
    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);  <span class="tok-comment">/* Dao LED LD2 o chan PA5 */</span>
  }
}</code></pre>
<p><em>Lưu ý vị trí khai báo:</em> Trong tệp <code>main.c</code> do CubeMX sinh ra, khối <code>USER CODE BEGIN 4</code> nằm <em>phía sau</em> <code>main()</code>, nên <code>g_btn_pressed</code> bắt buộc phải khai báo phía trên trong <code>USER CODE BEGIN PV</code> — nếu đặt chung ở <code>USER CODE BEGIN 4</code>, trình biên dịch sẽ báo lỗi <code>'g_btn_pressed' undeclared</code> trong <code>while(1)</code>. Còn nếu bạn chuyển <code>g_btn_pressed</code> và <code>HAL_GPIO_EXTI_Callback()</code> sang tệp riêng <code>App/app_main.c</code> thì khối kiểm tra cờ và chống dội cũng phải đặt trong cùng tệp đó (ví dụ trong hàm <code>app_loop()</code> rồi gọi từ <code>while(1)</code> của <code>main.c</code>), vì biến <code>static</code> chỉ nhìn thấy bên trong đúng tệp <code>.c</code> chứa nó.</p>

<h3>3. Blink bằng thanh ghi trần (CMSIS): đi thẳng xuống bộ nhớ vật lý — RCC, MODER, ODR và vũ khí nguyên tử BSRR</h3>
<p>Giờ ta bóc hẳn lớp vỏ HAL ra để nhìn thẳng <strong>bên trong chip</strong>. Tại sao một dòng C như <code>GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);</code> lại đẩy điện áp chân đồng vật lý lên 3,3 V mà không hề gọi một hàm thư viện nào?</p>
<p>Nhớ lại cơ chế <strong>Vào/ra ánh xạ bộ nhớ (Memory-Mapped I/O)</strong> ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a> và bản đồ địa chỉ 4 GB của ARM Cortex-M ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a>: mọi ngoại vi đều nằm ở các địa chỉ phần cứng cố định bắt đầu từ <code>0x40000000</code>. Trên <code>STM32F446RE</code> (tài liệu Reference Manual <code>RM0390</code>), <code>GPIOA</code> bắt đầu tại <code>0x40020000</code> còn khối xung nhịp <code>RCC</code> bắt đầu tại <code>0x40023800</code>. Trong tệp tiêu đề thiết bị CMSIS (<code>stm32f446xx.h</code>), ST đơn giản chỉ "úp" một cấu trúc <code>struct</code> C thẳng lên địa chỉ vật lý đó bằng phép ép kiểu con trỏ:</p>
<p><strong>Giải thích nhanh cú pháp C (ép kiểu con trỏ + <code>volatile</code> + toán tử mũi tên <code>-&gt;</code>):</strong></p>
<ul>
<li><code>typedef struct { __IO uint32_t MODER; __IO uint32_t OTYPER; ... } GPIO_TypeDef;</code> — mỗi trường <code>uint32_t</code> rộng đúng 4 byte, nên <code>MODER</code> tự động nằm ở độ lệch (offset) <code>+0x00</code>, <code>OTYPER</code> ở <code>+0x04</code>, <code>OSPEEDR</code> ở <code>+0x08</code>, <code>PUPDR</code> ở <code>+0x0C</code>, <code>IDR</code> ở <code>+0x10</code>, <code>ODR</code> ở <code>+0x14</code> và <code>BSRR</code> ở <code>+0x18</code>!</li>
<li><code>__IO</code> là macro chuẩn CMSIS trong <code>core_cm4.h</code> mở rộng thành từ khoá <strong><code>volatile</code></strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">bài 6.1</a>) — dặn trình biên dịch GCC: "cấm giữ bản sao trong thanh ghi CPU hay xoá bỏ các lần đọc/ghi lặp lại, vì mạch điện bên ngoài có thể thay đổi ô nhớ này bất cứ lúc nào!"</li>
<li><code>#define GPIOA ((GPIO_TypeDef *) 0x40020000UL)</code> — ép con số địa chỉ <code>0x40020000</code> thành con trỏ kiểu <code>GPIO_TypeDef *</code>. Nhờ đó, câu lệnh <code>GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);</code> biên dịch thành đúng MỘT lệnh máy ARM <code>STR</code> (Store Word) ghi thẳng xuống địa chỉ bus vật lý <code>0x40020018</code>!</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;AHB1ENR</code> (Van mở xung nhịp — offset +0x30 trên STM32F4)</div><div class="lz-nsub">Bit 0 = <code>GPIOAEN</code>. Bật bit này giống như mở van dẫn xung nhịp vào các mạch flip-flop của cổng <code>GPIOA</code>. Luôn thực hiện một lệnh đọc giả <code>(void)RCC-&gt;AHB1ENR;</code> ngay sau đó để bảo đảm độ trễ đồng bộ bus AHB trước khi ghi xuống <code>GPIOA</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;MODER</code> (Thanh ghi chọn chế độ — 2 bit/chân, offset +0x00)</div><div class="lz-nsub">Chân <code>n</code> chiếm cặp bit <code>[2n+1 : 2n]</code>: <code>00</code>=Ngõ vào (Input), <code>01</code>=Ngõ ra (Output), <code>10</code>=Chức năng thay thế (AF), <code>11</code>=Tương tự (Analog). Với <code>PA5</code> (cặp bit <code>[11:10]</code>): LUÔN xoá trắng cả 2 bit trước (<code>&amp;= ~(3UL &lt;&lt; 10)</code>) rồi mới OR <code>(1UL &lt;&lt; 10)</code>! <em>(Lưu ý: chip cũ <code>STM32F103</code> dùng cặp thanh ghi cũ 4 bit/chân <code>CRL/CRH</code> thay vì <code>MODER</code>; các họ hiện đại F0/G0/F4/L4/H7 đều dùng <code>MODER</code>.)</em></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;ODR</code> (Output Data Register — thanh ghi dữ liệu ra, offset +0x14)</div><div class="lz-nsub">16 bit thấp <code>[15:0]</code> giữ trạng thái ra hiện tại của <code>PA0..PA15</code>. Đọc <code>ODR</code> thì an toàn, nhưng viết <code>GPIOA-&gt;ODR |= (1UL &lt;&lt; 5)</code> là thao tác 3 bước <strong>đọc-sửa-ghi (Read-Modify-Write)</strong> cực dễ dính lỗi đua dữ liệu (race condition) khi có ngắt!</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>GPIOA-&gt;BSRR</code> (Bit Set/Reset Register — thanh ghi bật/tắt nguyên tử, offset +0x18)</div><div class="lz-nsub">Vũ khí 32 bit chỉ-ghi (write-only): ghi <code>1</code> vào 16 bit thấp <code>[15:0]</code> để BẬT chân lên CAO; ghi <code>1</code> vào 16 bit cao <code>[31:16]</code> để TẮT chân xuống THẤP; ghi <code>0</code> KHÔNG LÀM GÌ CẢ! Một lệnh ghi CPU duy nhất cập nhật riêng <code>PA5</code> nguyên tử (atomic) mà không cần tắt ngắt và không bao giờ đụng tới <code>PA6</code>!</div></div></div>
</div>
<p><em>Hình minh hoạ (khi đã ghép ảnh): vì sao BSRR thắng tuyệt đối ODR — khung trên cho thấy thao tác đọc-sửa-ghi trên ODR ở vòng lặp chính ghi đè làm mất bit mà ngắt vừa bật; khung dưới cho thấy lệnh ghi nguyên tử BSRR cập nhật đúng một chân trong một bước mà không làm xê dịch các chân lân cận.</em></p>

<h4>3.1 Blink bằng thanh ghi trần CMSIS so với STM32Cube LL (cùng LED <code>PA5</code>)</h4>
<p>Hãy đặt cạnh nhau cùng một bài Blink viết bằng thanh ghi trần CMSIS và bằng STM32Cube LL <em>(cả hai chạy trên STM32F446RE / Nucleo-F446RE — không biên dịch trực tiếp ở máy tính; toàn bộ logic bit <code>MODER</code>/<code>ODR</code>/<code>BSRR</code> được chạy kiểm chứng thật ở Demo 03)</em>:</p>
<pre><code class="language-c"><span class="tok-comment">/* BAN A — Thanh ghi tran CMSIS thuan tren STM32F446RE (PA5 + SysTick 1 ms) */</span>
#include "stm32f446xx.h"   <span class="tok-comment">/* Chi dung header CMSIS — KHONG lien ket bat ky file HAL nao! */</span>

static volatile uint32_t g_ms = 0U;

void SysTick_Handler(void) {
  g_ms++;                  <span class="tok-comment">/* Nhip 1 ms phan cung tu bo dem SysTick cua ARM Cortex-M */</span>
}

int main(void) {
  <span class="tok-comment">/* 1. Cau hinh ARM SysTick ngat moi 1 ms o xung mac dinh 16 MHz HSI */</span>
  SysTick_Config(16000000UL / 1000UL);

  <span class="tok-comment">/* 2. Mo clock ngoai vi GPIOA tren bus AHB1 + doc gia de dong bo bus */</span>
  RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
  (void)RCC-&gt;AHB1ENR;

  <span class="tok-comment">/* 3. Cau hinh PA5 (cap bit [11:10]) thanh 01 (Output), Push-Pull */</span>
  GPIOA-&gt;MODER  &amp;= ~(3UL &lt;&lt; (5U * 2U));  <span class="tok-comment">/* Xoa CA 2 BIT truoc! */</span>
  GPIOA-&gt;MODER  |=  (1UL &lt;&lt; (5U * 2U));  <span class="tok-comment">/* Ghi 01 = Output */</span>
  GPIOA-&gt;OTYPER &amp;= ~(1UL &lt;&lt; 5U);         <span class="tok-comment">/* 0 = Push-Pull */</span>

  uint32_t last = 0U;
  uint8_t  led_on = 0U;
  while (1) {
    if (g_ms - last &gt;= 500U) {
      last = g_ms;
      led_on = !led_on;
      if (led_on) {
        GPIOA-&gt;BSRR = (1UL &lt;&lt; 5U);         <span class="tok-comment">/* Bat PA5 nguyen tu (bit 5) */</span>
      } else {
        GPIOA-&gt;BSRR = (1UL &lt;&lt; (5U + 16U)); <span class="tok-comment">/* Tat PA5 nguyen tu (bit 21) */</span>
      }
    }
  }
}

<span class="tok-comment">/* BAN B — STM32Cube LL (tang trung gian): vua de doc vua nhanh ngang thanh ghi tran! */</span>
<span class="tok-comment">/* LL_AHB1_GRP1_EnableClock(LL_AHB1_GRP1_PERIPH_GPIOA);                               */</span>
<span class="tok-comment">/* LL_GPIO_SetPinMode(GPIOA, LL_GPIO_PIN_5, LL_GPIO_MODE_OUTPUT);                     */</span>
<span class="tok-comment">/* LL_GPIO_SetPinOutputType(GPIOA, LL_GPIO_PIN_5, LL_GPIO_OUTPUT_PUSHPULL);           */</span>
<span class="tok-comment">/* LL_GPIO_SetOutputPin(GPIOA, LL_GPIO_PIN_5);   // bien dich thanh GPIOA-&gt;BSRR = 32  */</span>
<span class="tok-comment">/* LL_GPIO_ResetOutputPin(GPIOA, LL_GPIO_PIN_5); // bien dich thanh GPIOA-&gt;BSRR = ... */</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi thanh ghi trần cực "ác" ngốn hàng giờ gỡ lỗi!</strong> (1) <strong>Viết <code>GPIOA-&gt;MODER |= (1UL &lt;&lt; 10);</code> mà quên xoá 2 bit cũ trước:</strong> trên <code>STM32G0</code>/<code>L4</code> chân sau reset ở chế độ Analog (<code>11</code>), còn các chân gỡ lỗi như <code>PA13/PA14</code> sau reset là Alternate Function (<code>10</code>); đem <code>10</code> OR với <code>01</code> sẽ ra <code>11</code> (Analog!), làm chân chết im mà không báo lỗi! Luôn xoá mặt nạ 2 bit bằng <code>&amp;= ~(3UL &lt;&lt; (pin * 2))</code> trước. (2) <strong>Dùng <code>GPIOA-&gt;ODR |= (1UL &lt;&lt; 5)</code> khi có ngắt (ISR) cũng điều khiển một chân khác cùng cổng <code>GPIOA</code>:</strong> CPU làm 3 bước Đọc → OR → Ghi; nếu ISR chen vào giữa bước Đọc và bước Ghi để bật <code>PA6</code>, lệnh Ghi sau đó của <code>main()</code> sẽ đập giá trị cũ đè lên <code>ODR</code> và <strong>xoá mất bit <code>PA6</code></strong>! Luôn dùng <code>BSRR</code> nguyên tử. (3) <strong>Dùng vòng lặp bận <code>for (volatile uint32_t i = 0; i &lt; 500000; i++);</code> để làm delay trong sản phẩm:</strong> chỉ cần đổi cờ tối ưu từ <code>-O0</code> sang <code>-O2</code> hay đổi xung nhịp từ 16 MHz HSI lên 180 MHz PLL là nhịp thời gian lệch tan nát — hãy luôn đếm thời gian bằng <code>SysTick</code> hoặc Timer phần cứng!</p></div>

<div class="callout danger"><p><strong>⚡ Nhắc lại an toàn điện (GPIO 3,3 V trên STM32):</strong> Mọi chân STM32 hoạt động ở mức <strong>3,3 V</strong> (giới hạn dòng tối đa tuyệt đối mỗi chân ghi trong datasheet STM32 là <code>±25 mA</code>, thực tế chỉ nên cấp <strong>5–10 mA</strong> cho LED qua điện trở hạn dòng 220 &Omega;–330 &Omega;). Không đưa điện áp 5 V vào chân không có nhãn <code>FT</code> hoặc vào BẤT KỲ chân nào đang ở chế độ Analog/ADC; tuyệt đối không nối thẳng động cơ DC hay cuộn dây relay vào chân vi điều khiển (phải qua MOSFET hoặc module relay cách ly kèm diode dập xung); và <strong>không tự đụng vào điện lưới 220 V AC</strong> khi chưa có người hướng dẫn có chuyên môn — hãy luyện an toàn trên mô phỏng trước!</p></div>

<p><strong>Chạy thử từng bước (Demo 03).</strong> Biên dịch và chạy <code>chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</code> trên máy tính để kiểm chứng độ lệch (<code>offsetof</code>) từng thanh ghi khớp 100% Reference Manual <code>RM0390</code>, tái hiện tận mắt lỗi 2 bit <code>MODER</code>, chứng kiến lỗi đua dữ liệu trên <code>ODR</code> làm mất bit <code>PA6</code> của ngắt, và thấy <code>BSRR</code> nguyên tử giải quyết dứt điểm thế nào:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

typedef struct {
    volatile uint32_t MODER;    <span class="tok-comment">/* 0x00 */</span>
    volatile uint32_t OTYPER;   <span class="tok-comment">/* 0x04 */</span>
    volatile uint32_t OSPEEDR;  <span class="tok-comment">/* 0x08 */</span>
    volatile uint32_t PUPDR;    <span class="tok-comment">/* 0x0C */</span>
    volatile uint32_t IDR;      <span class="tok-comment">/* 0x10 */</span>
    volatile uint32_t ODR;      <span class="tok-comment">/* 0x14 */</span>
    volatile uint32_t BSRR;     <span class="tok-comment">/* 0x18 */</span>
    volatile uint32_t LCKR;     <span class="tok-comment">/* 0x1C */</span>
    volatile uint32_t AFR[2];   <span class="tok-comment">/* 0x20..0x24 */</span>
} CMSIS_GPIO_TypeDef;

static const char *mode_name(uint32_t m) {
    switch (m &amp; 3U) {
        case 0U: return "00 (Input)";
        case 1U: return "01 (Output)";
        case 2U: return "10 (Alternate Function)";
        case 3U: return "11 (Analog)";
        default: return "?";
    }
}

static void hw_write_bsrr(CMSIS_GPIO_TypeDef *port, uint32_t val) {
    port-&gt;BSRR = val;
    uint32_t set_bits   = val &amp; 0xFFFFU;
    uint32_t reset_bits = (val &gt;&gt; 16U) &amp; 0xFFFFU;
    port-&gt;ODR = (port-&gt;ODR &amp; ~reset_bits) | set_bits;
}

int main(void) {
    printf("=== DEMO 03: THANH GHI TRAN CMSIS — OFFSET, BAY MODER &amp; NGUYEN TU BSRR ===&#92;n&#92;n");

    printf("[1] Do offset cua struct CMSIS_GPIO_TypeDef (phai khop RM0390):&#92;n");
    printf("  MODER=0x%02zX | OTYPER=0x%02zX | OSPEEDR=0x%02zX | PUPDR=0x%02zX&#92;n",
           offsetof(CMSIS_GPIO_TypeDef, MODER), offsetof(CMSIS_GPIO_TypeDef, OTYPER),
           offsetof(CMSIS_GPIO_TypeDef, OSPEEDR), offsetof(CMSIS_GPIO_TypeDef, PUPDR));
    printf("  IDR=0x%02zX   | ODR=0x%02zX    | BSRR=0x%02zX    | AFR[0]=0x%02zX&#92;n&#92;n",
           offsetof(CMSIS_GPIO_TypeDef, IDR), offsetof(CMSIS_GPIO_TypeDef, ODR),
           offsetof(CMSIS_GPIO_TypeDef, BSRR), offsetof(CMSIS_GPIO_TypeDef, AFR));

    printf("[2] Bay quen xoa 2 bit trong MODER (gia su PA5 dang la 10=AF hoac 11=Analog):&#92;n");
    CMSIS_GPIO_TypeDef gpioa = {0};
    gpioa.MODER = (2UL &lt;&lt; (5U * 2U));
    uint32_t bad_moder = gpioa.MODER | (1UL &lt;&lt; (5U * 2U));
    uint32_t ok_moder  = (gpioa.MODER &amp; ~(3UL &lt;&lt; (5U * 2U))) | (1UL &lt;&lt; (5U * 2U));
    printf("  Ban dau   PA5 = %s (MODER=0x%08X)&#92;n", mode_name(gpioa.MODER &gt;&gt; 10U), gpioa.MODER);
    printf("  Viet SAI  (|= 1&lt;&lt;10)       -&gt; PA5 = %s (MODER=0x%08X) -&gt; CHET CHUC NANG!&#92;n",
           mode_name(bad_moder &gt;&gt; 10U), bad_moder);
    printf("  Viet DUNG (xoa 3&lt;&lt;10 | 1)  -&gt; PA5 = %s (MODER=0x%08X) -&gt; CHUAN!&#92;n&#92;n",
           mode_name(ok_moder &gt;&gt; 10U), ok_moder);

    printf("[3] Loi dua du lieu (Race Condition): ODR |= (1&lt;&lt;5) bi ISR chen giua:&#92;n");
    gpioa.ODR = 0x0000U;
    uint32_t main_r0 = gpioa.ODR;
    gpioa.ODR |= (1UL &lt;&lt; 6U);
    printf("  Sau khi ISR bat PA6:      ODR = 0x%04X (PA6=%u, PA5=%u)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    gpioa.ODR = main_r0 | (1UL &lt;&lt; 5U);
    printf("  Sau khi main() ghi ODR:   ODR = 0x%04X (PA6=%u -&gt; MAT BIT CUA ISR!, PA5=%u)&#92;n&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);

    printf("[4] Sua dut diem bang BSRR (1 lenh ghi nguyen tu, khong doc-sua-ghi):&#92;n");
    gpioa.ODR = 0x0000U;
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; 6U));
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Ca ISR (PA6) &amp; main (PA5) ghi BSRR -&gt; ODR = 0x%04X (PA6=%u, PA5=%u -&gt; GIU TRON!)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; (5U + 16U)));
    printf("  Tat PA5 bang BSRR=(1&lt;&lt;21)          -&gt; ODR = 0x%04X (PA6=%u van CON, PA5=%u da TAT)&#92;n",
           gpioa.ODR, (gpioa.ODR &gt;&gt; 6U) &amp; 1U, (gpioa.ODR &gt;&gt; 5U) &amp; 1U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 03: THANH GHI TRAN CMSIS — OFFSET, BAY MODER &amp; NGUYEN TU BSRR ===

[1] Do offset cua struct CMSIS_GPIO_TypeDef (phai khop RM0390):
  MODER=0x00 | OTYPER=0x04 | OSPEEDR=0x08 | PUPDR=0x0C
  IDR=0x10   | ODR=0x14    | BSRR=0x18    | AFR[0]=0x20

[2] Bay quen xoa 2 bit trong MODER (gia su PA5 dang la 10=AF hoac 11=Analog):
  Ban dau   PA5 = 10 (Alternate Function) (MODER=0x00000800)
  Viet SAI  (|= 1&lt;&lt;10)       -&gt; PA5 = 11 (Analog) (MODER=0x00000C00) -&gt; CHET CHUC NANG!
  Viet DUNG (xoa 3&lt;&lt;10 | 1)  -&gt; PA5 = 01 (Output) (MODER=0x00000400) -&gt; CHUAN!

[3] Loi dua du lieu (Race Condition): ODR |= (1&lt;&lt;5) bi ISR chen giua:
  Sau khi ISR bat PA6:      ODR = 0x0040 (PA6=1, PA5=0)
  Sau khi main() ghi ODR:   ODR = 0x0020 (PA6=0 -&gt; MAT BIT CUA ISR!, PA5=1)

[4] Sua dut diem bang BSRR (1 lenh ghi nguyen tu, khong doc-sua-ghi):
  Ca ISR (PA6) &amp; main (PA5) ghi BSRR -&gt; ODR = 0x0060 (PA6=1, PA5=1 -&gt; GIU TRON!)
  Tat PA5 bang BSRR=(1&lt;&lt;21)          -&gt; ODR = 0x0040 (PA6=1 van CON, PA5=0 da TAT)</div>

<h3>4. Đánh đổi kỹ thuật: HAL vs LL vs CMSIS thanh ghi trần — và chiến lược kết hợp ngoài đời thật</h3>
<p>Trên diễn đàn hay có hai phe cãi nhau bất tận: một bên hô "Kỹ sư thật chỉ viết thanh ghi trần!", bên kia bảo "Thời đại nào rồi còn đụng thanh ghi, cứ HAL mà phang!". Cả hai thái cực đều làm công ty mất tiền. Hãy đặt cả ba lên bàn cân một cách sòng phẳng:</p>
<table>
<thead><tr><th>Tiêu chí đánh giá</th><th>STM32Cube HAL</th><th>STM32Cube LL</th><th>Thanh ghi trần CMSIS</th></tr></thead>
<tbody>
<tr><td><strong>Khả năng chuyển họ chip STM32</strong></td><td><strong>Cao nhất</strong> (tên hàm gần như giống nhau giữa F0/G0/F4/H7)</td><td>Trung bình (tên rõ ràng, gắn với đời ngoại vi từng họ)</td><td>Thấp nhất (phải tra lại từng bit trong RM của chip mới)</td></tr>
<tr><td><strong>Dung lượng Flash &amp; RAM</strong></td><td>Lớn nhất (struct handle + máy trạng thái tổng quát)</td><td>Rất nhỏ (hàm <code>static inline</code>)</td><td><strong>Nhỏ nhất</strong> (chỉ đúng những lệnh bạn viết)</td></tr>
<tr><td><strong>Tốc độ thực thi &amp; độ trễ ISR</strong></td><td>Khá (tốn chi phí gọi hàm + kiểm tham số + trỏ handle)</td><td><strong>Sát trần phần cứng</strong></td><td><strong>Chạm trần phần cứng</strong></td></tr>
<tr><td><strong>Tốc độ ra sản phẩm (USB/CAN/I2C)</strong></td><td><strong>Nhanh nhất</strong> (vài giờ nhờ CubeMX)</td><td>Trung bình (không có stack phức tạp như USB/Ethernet)</td><td>Chậm nhất (nhiều ngày/tuần đọc tài liệu &gt;1.300 trang)</td></tr>
<tr><td><strong>Quản lý lỗi &amp; quá giờ (timeout)</strong></td><td>Có sẵn <code>HAL_StatusTypeDef</code> (<code>OK/BUSY/TIMEOUT/ERROR</code>)</td><td>Tự viết bộ đếm quá giờ</td><td>Tự xây mọi thứ từ đầu</td></tr>
<tr><td><strong>Hỗ trợ sinh lại bằng CubeMX</strong></td><td>Đầy đủ</td><td>Hỗ trợ cho các ngoại vi cốt lõi</td><td>Tự viết tay (chỉ dùng CubeMX để tra chân/xung)</td></tr>
<tr><td><strong>Vai trò tốt nhất ngoài đời thật</strong></td><td>Khởi tạo, USB, CAN, Ethernet, I2C, SPI, dựng mẫu nhanh</td><td>Đoạn nóng trong ISR timer/ADC/UART/GPIO ở sản phẩm</td><td>Chip Flash siêu nhỏ (16 KB), bootloader riêng, học bản chất silic</td></tr>
</tbody>
</table>

<p><strong>Những bài học thực tế chứng minh vì sao phải hiểu rõ đánh đổi:</strong></p>
<ul>
<li><strong>Tin mù quáng vào mã sinh sẵn/tái sử dụng — sự cố Ariane 5 chuyến bay 501 (4/6/1996):</strong> tên lửa tự huỷ chỉ 37 giây sau khi phóng vì một khối phần mềm dẫn đường quán tính tái sử dụng từ Ariane 4 bị tràn số khi ép tốc độ ngang kiểu số thực 64 bit sang số nguyên 16 bit (Báo cáo Uỷ ban Điều tra ESA). Bài học cho CubeMX/HAL giống hệt: <strong>công cụ sinh mã giúp khởi động nhanh, KHÔNG BAO GIỜ thay thế việc bạn đọc hiểu mã sinh ra, kiểm giới hạn dữ liệu và thông số phần cứng!</strong></li>
<li><strong>Tình huống giả định khi phải đổi họ chip (thiếu nguồn cung hoặc ngừng sản xuất):</strong> Giả sử sản phẩm của bạn đang chạy <code>STM32F446</code> và biến động linh kiện buộc đội kỹ thuật chuyển sang <code>STM32G4</code> hoặc <code>STM32G0</code>. Đổi họ chip vẫn thường kéo theo việc <strong>sửa lại mạch PCB/chân nguồn, cấu hình lại cây xung nhịp và gán lại kênh DMA</strong> — HAL không thể làm thay phần cứng. Tuy nhiên, việc tách logic ứng dụng sau HAL cùng lớp bọc phần cứng mỏng (<code>bsp_*.h</code>) giúp <strong>giảm đáng kể khối lượng chuyển đổi phần mềm (firmware)</strong>: máy trạng thái và các lệnh gọi ngoại vi mức cao hầu như giữ nguyên, thay vì phải ngồi sửa tay hàng loạt mặt nạ bit thanh ghi nằm rải rác khắp mã nghiệp vụ.</li>
<li><strong>Góc độ tin cậy ngoài hiện trường &amp; xử lý treo bus:</strong> lỗi sản xuất rất phổ biến ở người mới dùng HAL là truyền <code>HAL_MAX_DELAY</code> (<code>0xFFFFFFFFU</code> = chờ vô hạn) vào các hàm chặn. Cần hiểu đúng một chi tiết phần cứng trên STM32F4: hàm <code>HAL_I2C_Master_Receive()</code> chờ cờ <code>BUSY</code> ban đầu bằng timeout cố định nội bộ riêng (<code>I2C_TIMEOUT_BUSY_FLAG</code> &approx; 25 ms), nên nếu bus I2C bị kẹt từ trước thì HAL sẽ trả về <code>HAL_BUSY</code> (và nếu cảm biến NACK thì trả về <code>HAL_ERROR</code>) chứ không treo vĩnh viễn. Tình huống <em>thực sự</em> làm <code>HAL_MAX_DELAY</code> treo mãi mãi là vd gọi <code>HAL_UART_Receive(&amp;huart2, buf, len, HAL_MAX_DELAY)</code> khi thiết bị bên kia im lặng/rút dây, hoặc đường <code>SCL</code> bị giữ mức THẤP giữa chừng một giao dịch I2C (kéo giãn xung clock vô hạn hay chập bus). Hãy luôn truyền thời gian chờ hữu hạn (vd <code>20U</code> ms), kiểm tra <code>HAL_StatusTypeDef</code>, viết rõ <strong>thủ tục khôi phục bus I2C</strong> khi bus kẹt (tạm chuyển <code>SCL</code> sang GPIO open-drain phát ~9 xung clock tới khi <code>SDA</code> nhả lên CAO, phát tín hiệu STOP rồi khởi tạo lại I2C), và khoá cổng gỡ lỗi SWD/bật bảo vệ đọc Flash trước khi xuất xưởng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a>).</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bắt đầu bằng CubeMX + HAL</span><span class="lz-d">Dùng CubeMX và HAL cho khởi tạo xung nhịp, chân, USB, CAN, I2C, SPI để board chạy được trong vài giờ thay vì vài tuần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo trước rồi mới tối ưu</span><span class="lz-d">Đo tải CPU và dung lượng Flash thật trước. Viết thanh ghi trần cho một LED nhấp nháy 1 Hz gần như không tiết kiệm chút CPU nào mà chỉ làm mã khó đọc!</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hạ xuống LL / CMSIS ở đường nóng</span><span class="lz-d">Chỉ đổi sang <code>LL</code> hoặc ghi trực tiếp <code>BSRR</code>/<code>CCR</code> ở các ngắt tần số cao (điều khiển động cơ 20 kHz, bit-bang khắt khe, vòng ADC/DMA).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bọc sau lớp BSP mỏng</span><span class="lz-d">Giấu cả HAL lẫn CMSIS sau tệp <code>bsp_led.h</code> / <code>bsp_motor.h</code> của riêng bạn để mã ứng dụng luôn sạch, dễ chuyển chip và chạy unit test trên laptop được.</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 04).</strong> Biên dịch và chạy <code>chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</code> trên máy tính. Lưu ý rõ ràng rằng phần <code>[1]</code>–<code>[2]</code> là <strong>mô hình ví dụ với giả định</strong> xung <code>72 MHz</code> so sánh ba thao tác khác nhau: <code>38 chu kỳ</code> cho lời gọi hàm <code>HAL_GPIO_TogglePin()</code>, <code>4 chu kỳ</code> cho thao tác đảo nội tuyến gồm đọc <code>ODR</code> rồi ghi <code>BSRR</code> (<code>LL_GPIO_TogglePin()</code>), và <code>2 chu kỳ</code> cho thao tác ghi hằng số trực tiếp vào <code>BSRR</code> (<code>GPIOA-&gt;BSRR = hằng</code> — y hệt <code>LL_GPIO_SetOutputPin()</code>). <strong>Chú thích quan trọng:</strong> với <em>cùng một thao tác</em>, <code>STM32Cube LL</code> (<code>static inline</code>) và thanh ghi trần <code>CMSIS</code> biên dịch ra cùng lệnh máy và tốn số chu kỳ ngang nhau! Con số thực tế tuỳ cờ tối ưu và Flash wait-state; mô hình nhằm chứng minh bằng số cụ thể <em>khi nào</em> tốc độ thanh ghi thực sự đáng giá và <em>khi nào</em> tối ưu là thừa thãi:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -O2 -o chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct { const char *layer; uint32_t assumed_cycles_per_toggle; } ApiCostModel;
typedef struct {
    const char *scenario;
    uint32_t freq_hz;
    uint16_t flash_kb;
    int need_complex_stack;
    int multi_family_port;
} ProjectCase;

static const char *recommend_layer(const ProjectCase *c) {
    if (c-&gt;flash_kb &lt;= 32U &amp;&amp; !c-&gt;need_complex_stack)
        return "LL hoac CMSIS tran (Flash nho, tranh ton bo nho HAL)";
    if (c-&gt;need_complex_stack &amp;&amp; c-&gt;freq_hz &gt;= 10000U)
        return "LAI: CubeMX HAL (khoi tao + stack) + LL/CMSIS (trong ISR nong)";
    if (c-&gt;freq_hz &gt;= 10000U)
        return "LL hoac CMSIS BSRR (vong dieu khien/ngat tan so cao)";
    if (c-&gt;need_complex_stack || c-&gt;multi_family_port)
        return "CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)";
    return "CubeMX + HAL (du nhanh, de doc va de bao tri)";
}

int main(void) {
    printf("=== DEMO 04: DANH DOI HAL vs LL vs CMSIS (MO HINH MINH HOA) ===&#92;n&#92;n");
    const double cpu_hz = 72000000.0;
    const ApiCostModel models[] = {
        {"HAL TogglePin (goi ham)", 38U},
        {"LL TogglePin (doc+BSRR)",  4U},
        {"CMSIS/LL ghi hang BSRR",   2U},
    };
    const uint32_t workloads_hz[] = {1U, 1000U, 20000U, 500000U};
    const char *workload_names[] = {
        "LED Blink 1 Hz", "Task 1 kHz", "Motor/PID ISR 20 kHz", "Bit-bang 500 kHz",
    };

    printf("[1] Phan tram CPU tieu ton @ %.0f MHz (gia dinh: HAL=38, dao ODR+BSRR=4, ghi hang BSRR=2 ck):&#92;n",
           cpu_hz / 1000000.0);
    printf("  %-22s | %-12s | %-12s | %-14s&#92;n", "Tai cong viec", "HAL (38 ck)", "Dao (4 ck)", "Ghi hang (2ck)");
    printf("  -----------------------+--------------+--------------+---------------&#92;n");
    for (size_t w = 0; w &lt; 4U; w++) {
        double p_hal   = (models[0].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        double p_ll    = (models[1].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        double p_cmsis = (models[2].assumed_cycles_per_toggle * (double)workloads_hz[w] / cpu_hz) * 100.0;
        printf("  %-22s | %10.5f %% | %10.5f %% | %10.5f %%&#92;n",
               workload_names[w], p_hal, p_ll, p_cmsis);
    }

    printf("&#92;n[2] Tan so dao chan toi da ly thuyet (neu CPU chi lam moi viec dao chan):&#92;n");
    for (size_t i = 0; i &lt; 3U; i++) {
        double max_mhz = (cpu_hz / (double)models[i].assumed_cycles_per_toggle) / 1000000.0;
        printf("  %-24s -&gt; ~%5.2f MHz (moi lan dao ton %.1f ns)&#92;n",
               models[i].layer, max_mhz, ((double)models[i].assumed_cycles_per_toggle / cpu_hz) * 1e9);
    }

    printf("&#92;n[3] Goi y chon tang API cho 6 du an thuc te:&#92;n");
    const ProjectCase cases[] = {
        {"1. Blink LED + doc nut bam (Nucleo-F446RE)",      2U,   512U, 0, 1},
        {"2. Gateway CAN + USB + UART (OJT FPT Software)", 100U,  512U, 1, 1},
        {"3. Dong co BLDC FOC + CAN bus (20 kHz ISR)",   20000U,  512U, 1, 1},
        {"4. Cam bien gia sieu re STM32G030 (16 KB)",       10U,   16U, 0, 0},
        {"5. Giao thuc bit-bang 1-Wire/WS2812 toc do cao",500000U,128U, 0, 0},
        {"6. Chuyen gap STM32F4 -&gt; G4 khi thieu chip",     500U,  512U, 1, 1},
    };
    for (size_t i = 0; i &lt; 6U; i++) {
        printf("  %-48s&#92;n    =&gt; %s&#92;n", cases[i].scenario, recommend_layer(&amp;cases[i]));
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 04: DANH DOI HAL vs LL vs CMSIS (MO HINH MINH HOA) ===

[1] Phan tram CPU tieu ton @ 72 MHz (gia dinh: HAL=38, dao ODR+BSRR=4, ghi hang BSRR=2 ck):
  Tai cong viec          | HAL (38 ck)  | Dao (4 ck)   | Ghi hang (2ck)
  -----------------------+--------------+--------------+---------------
  LED Blink 1 Hz         |    0.00005 % |    0.00001 % |    0.00000 %
  Task 1 kHz             |    0.05278 % |    0.00556 % |    0.00278 %
  Motor/PID ISR 20 kHz   |    1.05556 % |    0.11111 % |    0.05556 %
  Bit-bang 500 kHz       |   26.38889 % |    2.77778 % |    1.38889 %

[2] Tan so dao chan toi da ly thuyet (neu CPU chi lam moi viec dao chan):
  HAL TogglePin (goi ham)  -&gt; ~ 1.89 MHz (moi lan dao ton 527.8 ns)
  LL TogglePin (doc+BSRR)  -&gt; ~18.00 MHz (moi lan dao ton 55.6 ns)
  CMSIS/LL ghi hang BSRR   -&gt; ~36.00 MHz (moi lan dao ton 27.8 ns)

[3] Goi y chon tang API cho 6 du an thuc te:
  1. Blink LED + doc nut bam (Nucleo-F446RE)      
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)
  2. Gateway CAN + USB + UART (OJT FPT Software)  
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)
  3. Dong co BLDC FOC + CAN bus (20 kHz ISR)      
    =&gt; LAI: CubeMX HAL (khoi tao + stack) + LL/CMSIS (trong ISR nong)
  4. Cam bien gia sieu re STM32G030 (16 KB)       
    =&gt; LL hoac CMSIS tran (Flash nho, tranh ton bo nho HAL)
  5. Giao thuc bit-bang 1-Wire/WS2812 toc do cao  
    =&gt; LL hoac CMSIS BSRR (vong dieu khien/ngat tan so cao)
  6. Chuyen gap STM32F4 -&gt; G4 khi thieu chip      
    =&gt; CubeMX + HAL (nhanh ra san pham, de chuyen ho chip)</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chưa có board Nucleo thật vẫn đo và nhìn thấy trực tiếp sự khác biệt giữa <strong>API mức cao kiểu HAL</strong> và <strong>thanh ghi bật/tắt nguyên tử trần</strong> trên đúng lõi <strong>ARM Cortex-M0+ 32 bit</strong> ngay trên trình duyệt! Mở một dự án mới trên Wokwi tại <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a> (Wokwi chạy dự án mới ngay lập tức, <strong>không cần đăng nhập</strong>; chỉ khi muốn lưu/chia sẻ mới cần tài khoản). Cũng hệt như thanh ghi <code>GPIOA-&gt;BSRR</code> của STM32, con chip ARM Cortex-M0+ RP2040 trên Pi Pico có cặp thanh ghi bật/tắt GPIO nguyên tử một chu kỳ: <code>SIO_GPIO_OUT_SET</code> (<code>0xD0000014</code>) và <code>SIO_GPIO_OUT_CLR</code> (<code>0xD0000018</code>)! <em>(Lưu ý: các mẫu STM32 Nucleo trên <a href="https://docs.wokwi.com/" target="_blank" rel="noopener">docs.wokwi.com</a> mô phỏng những mã chip STM32 khác, không có <code>NUCLEO-F446RE</code>. Khi bạn nạp chạy mã Mục 2–3 trên board <code>NUCLEO-F446RE</code> thật với STM32CubeIDE: với <strong>bản HAL (Mục 2)</strong>, KHÔNG dán đè toàn bộ tệp <code>Core/Src/main.c</code> — làm vậy sẽ mất thân hàm <code>SystemClock_Config()</code> do CubeMX sinh — mà chỉ chép phần thân vào đúng các khối <code>USER CODE BEGIN/END</code> trong dự án CubeMX; còn với <strong>bản thanh ghi trần CMSIS (Mục 3)</strong>, hãy tạo một dự án <strong>Empty / CMSIS</strong> riêng thay vì dán vào dự án HAL của CubeMX, vì hàm <code>SysTick_Handler()</code> sẽ trùng với <code>Core/Src/stm32f4xx_it.c</code> và gây lỗi liên kết!)</em></p>
<p><strong>Bảng nối dây (bấm nút <code>+</code> thêm 1 LED, 1 điện trở 220 &Omega; và 1 Pushbutton; giữ nguyên <code>GP0/GP1</code> nối với Serial Monitor của Wokwi):</strong></p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>&rArr;</th><th>Chân Pi Pico (ARM Cortex-M0+)</th></tr></thead>
<tbody>
<tr><td>LED (Anode, chân dài)</td><td>A</td><td>&rArr;</td><td><code>GP15</code> (qua điện trở hạn dòng 220 &Omega;)</td></tr>
<tr><td>LED (Cathode, cạnh vát)</td><td>C</td><td>&rArr;</td><td><code>GND</code></td></tr>
<tr><td>Nút bấm Pushbutton (bên 1)</td><td>1.l</td><td>&rArr;</td><td><code>GP14</code> (cấu hình <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Nút bấm Pushbutton (bên 2)</td><td>2.r</td><td>&rArr;</td><td><code>GND</code></td></tr>
</tbody>
</table>
<p>Dán đoạn mã sau vào trình soạn thảo của Wokwi <em>(đoạn firmware này chạy trên Wokwi/phần cứng ARM Cortex-M — không chạy cục bộ ở máy; logic so sánh API mức cao với ghi thanh ghi nguyên tử và Blink không chặn giống hệt các Demo 02–04 ở trên)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Chay tren Wokwi Raspberry Pi Pico (ARM Cortex-M0+): https://wokwi.com/projects/new/pi-pico</span>
<span class="tok-comment">// Do toc do API muc cao (kieu HAL) so voi ghi thanh ghi nguyen tu SET/CLR (tuong duong BSRR STM32!)</span>
#include &lt;stdint.h&gt;

static const int PIN_LED = 15;
static const int PIN_BTN = 14;
static const uint32_t LED_MASK = (1UL &lt;&lt; PIN_LED);

<span class="tok-comment">// Thanh ghi GPIO nguyen tu SIO tren RP2040 (ban tuong duong GPIOx-&gt;BSRR tren STM32)</span>
static volatile uint32_t * const SIO_GPIO_OUT_SET = (volatile uint32_t *)0xD0000014UL;
static volatile uint32_t * const SIO_GPIO_OUT_CLR = (volatile uint32_t *)0xD0000018UL;

static bool     g_bare_mode = false;
static bool     g_led_state = false;
static uint32_t g_last_blink_ms = 0U;
static int      g_last_btn = HIGH;

static void run_benchmark(void) {
  const uint32_t N = 5000U;
  uint32_t t0 = micros();
  for (uint32_t i = 0; i &lt; N; i++) {
    digitalWrite(PIN_LED, HIGH);
    digitalWrite(PIN_LED, LOW);
  }
  uint32_t us_hal = micros() - t0;

  uint32_t t1 = micros();
  for (uint32_t i = 0; i &lt; N; i++) {
    *SIO_GPIO_OUT_SET = LED_MASK;   <span class="tok-comment">// 1 lenh ghi nguyen tu (nhu GPIOA-&gt;BSRR = 1&lt;&lt;5)</span>
    *SIO_GPIO_OUT_CLR = LED_MASK;   <span class="tok-comment">// 1 lenh ghi nguyen tu (nhu GPIOA-&gt;BSRR = 1&lt;&lt;21)</span>
  }
  uint32_t us_bare = micros() - t1;

  Serial1.println("=== ARM Cortex-M0+ Live Benchmark (10,000 toggles) ===");
  Serial1.print("High-level API (HAL-style): "); Serial1.print(us_hal);  Serial1.println(" us");
  Serial1.print("Bare atomic register:       "); Serial1.print(us_bare); Serial1.println(" us");
  if (us_bare &gt; 0U) {
    Serial1.print("Speedup ratio:              ~");
    Serial1.print((float)us_hal / (float)us_bare, 1);
    Serial1.println("x faster");
  }
  Serial1.println("Click button on GP14 to switch Blink mode (HAL vs Bare Register).");
}

void setup() {
  Serial1.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  run_benchmark();
}

void loop() {
  <span class="tok-comment">// Doc nut bam de chuyen qua lai giua che do API muc cao va thanh ghi nguyen tu</span>
  int btn = digitalRead(PIN_BTN);
  if (btn == LOW &amp;&amp; g_last_btn == HIGH) {
    delay(40);
    if (digitalRead(PIN_BTN) == LOW) {
      g_bare_mode = !g_bare_mode;
      Serial1.print("Switched mode -&gt; ");
      Serial1.println(g_bare_mode ? "BARE ATOMIC REGISTER (SIO_SET/CLR)" : "HIGH-LEVEL API (digitalWrite)");
    }
  }
  g_last_btn = btn;

  <span class="tok-comment">// Blink 500 ms khong chan (cung mau voi HAL_GetTick() tren STM32)</span>
  uint32_t now = millis();
  if (now - g_last_blink_ms &gt;= 500U) {
    g_last_blink_ms = now;
    g_led_state = !g_led_state;
    if (g_bare_mode) {
      if (g_led_state) *SIO_GPIO_OUT_SET = LED_MASK;
      else             *SIO_GPIO_OUT_CLR = LED_MASK;
    } else {
      digitalWrite(PIN_LED, g_led_state ? HIGH : LOW);
    }
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> bấm <strong>Start Simulation</strong>. Ở khung Serial Monitor phía dưới, chương trình lập tức đo 10.000 lần đảo chân trên lõi ARM Cortex-M0+ mô phỏng: đường gọi API mức cao mất thời gian gấp nhiều lần so với ghi thẳng vào thanh ghi nguyên tử <code>SIO_GPIO_OUT_SET</code>/<code>CLR</code>! Sau phần đo, đèn LED ở chân <code>GP15</code> nhấp nháy đều đặn mỗi 500 ms không hề làm đơ nút bấm; mỗi lần bạn bấm nút trên <code>GP14</code>, firmware đổi nóng giữa chế độ API mức cao và chế độ thanh ghi nguyên tử kèm in thông báo lên Serial — cho bạn thấy tận mắt rằng với đèn LED nhấp nháy 1 Hz cho mắt người xem, hai cách chạy giống hệt nhau về cảm quan!</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tách sạch mã nghiệp vụ RA KHỎI <code>main.c</code> của CubeMX:</strong> các đội STM32 chuyên nghiệp luôn commit tệp <code>project.ioc</code> lên Git, để CubeMX toàn quyền quản lý phần khởi tạo trong <code>main.c</code>, còn trong khối <code>USER CODE</code> chỉ đặt đúng 2 dòng gọi <code>app_init();</code> và <code>app_loop();</code> nằm ở thư mục <code>App/</code> riêng mà CubeMX không bao giờ ghi đè.</li>
<li><strong>Kiến trúc lai 90/10 (HAL + LL/CMSIS):</strong> trong <code>Project Manager -&gt; Advanced Settings</code> của CubeMX, kỹ sư chọn <strong>HAL</strong> cho khởi tạo và các giao thức phức tạp (<code>RCC</code>, <code>USB</code>, <code>CAN</code>, <code>I2C</code>, <code>SPI</code>, <code>Ethernet</code>), và chỉ chuyển riêng những ngoại vi chạy trong ngắt tần số cao (timer động cơ <code>TIM</code>, <code>GPIO</code> tốc độ cao, <code>ADC</code>/<code>UART</code> ISR) sang <strong>LL</strong> hoặc thanh ghi trần CMSIS.</li>
<li><strong>Bắt buộc kiểm tra mã lỗi trả về &amp; cấm <code>HAL_MAX_DELAY</code>:</strong> công cụ phân tích tĩnh theo chuẩn <strong>MISRA C</strong> (bộ quy tắc viết C an toàn công nghiệp) yêu cầu phải kiểm tra và sử dụng giá trị lỗi/giá trị trả về của hàm không phải <code>void</code> (<strong>Dir 4.7</strong> và <strong>Rule 17.7</strong>), buộc mọi lệnh gọi <code>HAL_*</code> đều phải kiểm <code>HAL_StatusTypeDef</code>. Song song đó, quy định review mã của đội firmware cấm truyền <code>HAL_MAX_DELAY</code> và đòi hỏi timeout hữu hạn; số lần lỗi bus hay khôi phục bus được đếm và đẩy về máy chủ giám sát (như backend Node.js + PostgreSQL ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a>).</li>
<li><strong>Kiểm thử đơn vị tự động trên CI không cần cắm board:</strong> nhờ bọc cả HAL lẫn CMSIS sau giao diện gói hỗ trợ board mỏng (<code>bsp_gpio.h</code>), hệ thống CI biên dịch và chạy unit test bằng <code>gcc</code>/<code>clang</code> trên Linux/macOS ở mỗi Pull Request — chính là cách mô phỏng thanh ghi trên máy tính bạn vừa tự tay chạy ở các Demo 02–04!</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"So sánh STM32Cube HAL, LL và thanh ghi trần CMSIS — làm dự án thật bạn sẽ chọn tầng nào?"</strong><br><em>Cách trả lời ngắn:</em> HAL dễ chuyển giữa các họ STM32, có sẵn máy trạng thái và xử lý timeout/lỗi nên rất hợp cho khởi tạo và các bus phức tạp (USB/CAN/I2C), đổi lại tốn thêm Flash và chu kỳ CPU. LL gồm các hàm <code>static inline</code> mỏng cho tốc độ gần chạm trần phần cứng mà vẫn dễ đọc. Thanh ghi trần CMSIS nhanh và gọn nhất (hợp chip 16 KB Flash hoặc bootloader) nhưng tốn công tra Reference Manual. Trong công ty ta dùng <strong>chiến lược lai</strong>: CubeMX + HAL cho khởi tạo và giao thức lớn, LL/CMSIS cho các ngắt tần số cao, bọc sau lớp BSP mỏng.</li>
<li><strong>"Vì sao STM32 sinh ra thanh ghi <code>BSRR</code> thay vì chỉ cho người dùng viết <code>GPIOA-&gt;ODR |= (1U &lt;&lt; 5)</code>?"</strong><br><em>Cách trả lời ngắn:</em> <code>ODR |= mask</code> thực chất là chuỗi 3 bước đọc-sửa-ghi (Load → OR → Store). Nếu một ngắt chen vào giữa bước Đọc và bước Ghi để sửa một chân khác cùng cổng (vd <code>PA6</code>), bước Ghi sau đó của vòng lặp chính sẽ ghi đè bản sao cũ và làm mất thay đổi của ngắt. <code>BSRR</code> giải quyết tận gốc trong phần cứng: ghi <code>1</code> vào bit <code>[15:0]</code> để BẬT, ghi <code>1</code> vào bit <code>[31:16]</code> để TẮT, bit <code>0</code> bị bỏ qua — cập nhật đúng một chân nguyên tử trong 1 lệnh ghi mà không cần tắt ngắt.</li>
<li><strong>"Chuyện gì xảy ra nếu gọi <code>HAL_Delay()</code> bên trong hàm ngắt (ISR) trên STM32, và làm sao để CubeMX không xoá mất code của bạn khi sinh lại mã?"</strong><br><em>Cách trả lời ngắn:</em> <code>HAL_Delay()</code> quay vòng chờ biến <code>uwTick</code> do <code>SysTick_Handler</code> tăng mỗi 1 ms. Nếu ISR đang chạy có mức ưu tiên NVIC lớn hơn hoặc bằng (số nhỏ hơn hoặc bằng) mức của <code>SysTick</code> (mặc định là 15), <code>SysTick</code> không thể ngắt lồng chen vào được nên chip treo cứng vĩnh viễn — tuyệt đối không gọi <code>HAL_Delay()</code> trong ISR. Để code sống sót sau mỗi lần CubeMX sinh lại mã, mọi sửa đổi phải nằm gọn trong cặp <code>/* USER CODE BEGIN ... */</code> / <code>/* USER CODE END ... */</code>, hoặc tốt nhất đặt toàn bộ mã ứng dụng ở các tệp <code>App/*.c</code> riêng rồi gọi vào từ trong khối đó.</li>
<li><strong>"Giải thích vai trò của handle, <code>HAL_xxx_MspInit()</code>, callback ngắt <code>__weak</code> và khi nào chọn Polling so với <code>_IT</code> và <code>_DMA</code> trong STM32 HAL."</strong><br><em>Cách trả lời ngắn:</em> <strong>Handle</strong> (vd <code>UART_HandleTypeDef</code>) gom con trỏ thanh ghi ngoại vi, cấu hình, bộ đệm, máy trạng thái và mã lỗi. <code>HAL_xxx_Init()</code> cấu hình phần giao thức dùng chung rồi gọi <code>HAL_xxx_MspInit()</code> (trong <code>stm32f4xx_hal_msp.c</code>) để nối phần đặc thù chip như clock, chân AF, NVIC và DMA. ISR phần cứng gọi <code>HAL_xxx_IRQHandler()</code> để xoá cờ rồi gọi hàm callback <code>__weak</code> mà bạn ghi đè (như <code>HAL_GPIO_EXTI_Callback</code>). Chọn Polling cho log/gói ngắn đơn giản, <code>_IT</code> cho tốc độ vừa không chặn <code>main()</code>, và <code>_DMA</code> cho luồng dữ liệu tốc độ cao giảm tối đa tải CPU.</li>
</ol>

<h3>Bài học liên quan</h3>
<ul>
<li><strong>Mạch chương 12:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Bài 12.1 — STM32 và ARM Cortex-M</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">Bài 12.3 — Cây xung nhịp và bật clock ngoại vi</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4 — DMA</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Bài 12.5 — Gỡ lỗi bằng SWD</a>.</li>
<li><strong>Nền tảng &amp; liên kết chéo:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 2.3 (Bộ công cụ)</a> · <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 4.1 (Vào/ra số)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Bài 5.2 (Thanh ghi &amp; MMIO)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">Bài 6.2 (Thanh ghi AVR vs digitalWrite)</a> · <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">Bài 6.5 (Tổ chức dự án &amp; HAL)</a> · <a href="/courses/programming-fundamentals">PRF192 Nhập môn C</a> · <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Sửa sạch bẫy mất code CubeMX &amp; quên SWD (Demo 01):</strong> mở <code>chay/emb-12-2-cubeide-hal/01-kiem-tra-cubemx-user-code.mjs</code>, chuyển <code>uint32_t g_blink_count = 0;</code> vào trong <code>/* USER CODE BEGIN PV */</code>, chuyển <code>g_blink_count++;</code> vào trong <code>/* USER CODE BEGIN 3 */</code>, xoá hai dòng chú thích <code>// LOI ...</code>, và đổi <code>sysDebug</code> của <code>du-an-moi-quen-swd.ioc</code> từ <code>'No Debug'</code> thành <code>'Serial Wire'</code>. Chạy lại bằng <code>node</code>.</li>
<li><strong>Cấu hình cùng lúc hai chân &amp; tăng tốc độ Blink (Demo 02):</strong> trong <code>chay/emb-12-2-cubeide-hal/02-mo-phong-hal-gpio-va-tick.c</code>, đổi <code>cfg.Pin = GPIO_PIN_5;</code> thành <code>cfg.Pin = GPIO_PIN_5 | ((uint16_t)0x0040U);</code> (cấu hình đồng thời cả <code>PA5</code> và <code>PA6</code>) và đổi chu kỳ Blink từ <code>500U</code> xuống <code>300U</code>. Biên dịch và chạy lại.</li>
<li><strong>Luyện phép bit 2 bit trên <code>MODER</code> cho <code>PA8</code> &amp; tắt <code>PA6</code> bằng <code>BSRR</code> (Demo 03):</strong> trong <code>chay/emb-12-2-cubeide-hal/03-thanh-ghi-cmsis-va-bsrr.c</code>, đổi phần <code>[2]</code> từ chân <code>5U</code> (dịch <code>10U</code>) sang chân <code>8U</code> (dịch <code>16U</code>), đồng thời cuối phần <code>[4]</code> gọi thêm <code>hw_write_bsrr(&amp;gpioa, (1UL &lt;&lt; (6U + 16U)));</code> rồi in <code>ODR</code>. Biên dịch và chạy lại.</li>
<li><strong>Tính lại đánh đổi ở xung 180 MHz + chạy Wokwi (Demo 04 &amp; 🔌):</strong> trong <code>chay/emb-12-2-cubeide-hal/04-danh-doi-hal-ll-cmsis.c</code>, đổi <code>cpu_hz</code> từ <code>72000000.0</code> sang <code>180000000.0</code> (xung tối đa của <code>STM32F446RE</code> — lưu ý lệnh <code>printf</code> in động <code>cpu_hz / 1000000.0</code> nên dòng tiêu đề sẽ tự đổi sang <code>@ 180 MHz</code>), biên dịch chạy lại, rồi mở <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a> chạy bài đo trực tiếp trên lõi ARM Cortex-M0+.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) Demo 01 in <code>Giu duoc 9 dong, MAT 0 dong!</code> và cả hai tệp <code>.ioc</code> đều báo <code>AN TOAN (PA13/PA14 giu chuc nang SWD)</code>; (2) Demo 02 in <code>MODER=0x00001400</code> (cả <code>PA5</code> và <code>PA6</code> đều thành <code>01</code> Output) và đảo đèn 5 lần tại <code>300, 600, 900, 1200, 1500 ms</code>; (3) Demo 03 in <code>PA8</code> ban đầu <code>0x00020000</code>, bị hỏng thành <code>0x00030000</code> (<code>11 Analog</code>) nếu chỉ OR, thành chuẩn <code>0x00010000</code> (<code>01 Output</code>) khi xoá rồi ghi, và <code>ODR = 0x0000</code> sau khi tắt thêm <code>PA6</code>; (4) Demo 04 in tiêu đề <code>@ 180 MHz</code>, báo tải CPU <code>Bit-bang 500 kHz</code> là <code>10.55556 %</code> (HAL) so với <code>0.55556 %</code> (ghi hằng <code>BSRR</code>) cùng tần số tối đa <code>4.74 MHz</code> vs <code>90.00 MHz</code>, còn Wokwi đảo mượt đèn <code>GP15</code> ở cả hai chế độ khi bấm nút.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">STM32CubeIDE &amp; CubeMX (IDE &amp; bộ sinh mã độc lập)</span><span class="v">IDE nền Eclipse miễn phí của ST (<code>arm-none-eabi-gcc</code> + GDB/ST-Link) và công cụ đồ hoạ độc lập cấu hình <code>.ioc</code> sinh mã C; từ bản CubeIDE 2.0.0 (cuối 2025) cài CubeMX riêng rồi import vào IDE (chỉ bản 1.x tích hợp sẵn).</span></div>
<div class="kv"><span class="k">USER CODE BEGIN / END (khung bảo vệ mã người dùng)</span><span class="v">Cặp chú thích đánh dấu trong tệp do CubeMX sinh ra; chỉ mã viết gọn bên trong mới được giữ lại khi bấm sinh lại mã.</span></div>
<div class="kv"><span class="k">STM32Cube HAL &amp; Handle (tầng trừu tượng &amp; struct quản lý)</span><span class="v">Thư viện dễ chuyển họ chip tổ chức quanh struct handle (vd <code>UART_HandleTypeDef</code>), khởi tạo 2 tầng <code>MspInit</code>, chế độ Polling/<code>_IT</code>/<code>_DMA</code>, callback <code>__weak</code> và <code>HAL_StatusTypeDef</code>.</span></div>
<div class="kv"><span class="k">STM32Cube LL (tầng thấp mỏng)</span><span class="v">Bộ hàm <code>static inline</code> mỏng ghi sát thanh ghi, tốc độ gần tối đa mà tên hàm vẫn dễ đọc.</span></div>
<div class="kv"><span class="k">CMSIS Device Header (tệp ánh xạ thanh ghi thiết bị)</span><span class="v">Các <code>struct</code> C chuẩn (như <code>GPIOA</code>, <code>RCC</code> trong <code>stm32f446xx.h</code>) ánh xạ trường <code>volatile</code> thẳng lên địa chỉ phần cứng.</span></div>
<div class="kv"><span class="k">GPIOx-&gt;MODER (thanh ghi chọn chế độ chân)</span><span class="v">Thanh ghi 32 bit trên STM32 hiện đại (F0/G0/F4/H7) dùng 2 bit/chân (<code>00</code> In, <code>01</code> Out, <code>10</code> AF, <code>11</code> Analog); luôn xoá 2 bit trước khi ghi.</span></div>
<div class="kv"><span class="k">GPIOx-&gt;BSRR (thanh ghi bật/tắt nguyên tử)</span><span class="v">Thanh ghi chỉ-ghi: bit <code>[15:0]</code> bật chân lên CAO, bit <code>[31:16]</code> kéo xuống THẤP, bit <code>0</code> bỏ qua — chống hẳn lỗi đua dữ liệu RMW.</span></div>
<div class="kv"><span class="k">HAL_GetTick() vs HAL_Delay() (đếm nhịp không chặn vs chờ chặn)</span><span class="v">Bộ đếm 1 ms từ SysTick để lập lịch không chặn so với vòng chờ chặn (gây deadlock nếu gọi trong ISR chặn mất SysTick).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>STM32 có ba tầng lập trình C, không phải một:</strong> <strong>HAL</strong> (handle, <code>MspInit</code>, Polling/<code>_IT</code>/<code>_DMA</code>, callback <code>__weak</code>), <strong>LL</strong> (<code>static inline</code> ngang tốc độ CMSIS khi làm cùng thao tác) và <strong>thanh ghi trần CMSIS</strong> (điều khiển trực tiếp bộ nhớ phần cứng).</li>
<li><strong>Tuân thủ luật tệp <code>.ioc</code> và <code>USER CODE</code> của CubeMX:</strong> sinh mã từ STM32CubeMX độc lập rồi import vào STM32CubeIDE 2.x (chỉ bản 1.x nhúng sẵn CubeMX), luôn commit <code>.ioc</code> lên Git, chỉ viết trong khung <code>USER CODE BEGIN/END</code> (hoặc tách sang <code>App/*.c</code>), và luôn chọn <code>SYS -&gt; Debug -&gt; Serial Wire</code>.</li>
<li><strong>Phải bật xung nhịp ngoại vi trước khi chạm thanh ghi:</strong> STM32 tắt xung ngoại vi sau reset; thiếu <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> (hay <code>RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN;</code>) thì mọi thao tác lên <code>GPIOA</code> đều vô hiệu (học sâu ở Bài 12.3).</li>
<li><strong>Nắm chắc <code>MODER</code> và <code>BSRR</code> nguyên tử:</strong> luôn xoá cả 2 bit trong <code>MODER</code> trước khi OR <code>01</code>, và luôn dùng <code>BSRR</code> thay cho <code>ODR |=</code> để ngắt không bao giờ bị ghi đè mất trạng thái chân.</li>
<li><strong>Cấm gọi <code>HAL_Delay()</code> trong ISR và tránh <code>HAL_MAX_DELAY</code>:</strong> dùng <code>HAL_GetTick()</code> làm máy trạng thái không chặn, luôn truyền timeout hữu hạn cho mọi hàm bus HAL, kiểm <code>HAL_StatusTypeDef</code> (MISRA C Dir 4.7 / Rule 17.7) và có thủ tục khôi phục khi bus I2C bị kẹt.</li>
<li><strong>Áp dụng chiến lược lai 90/10 ngoài công ty:</strong> dùng CubeMX + HAL cho khởi tạo và giao thức lớn (USB/CAN/I2C), chỉ hạ xuống LL/CMSIS ở những ngắt tần số cao đã đo kiểm, và bọc sau lớp BSP mỏng để chạy unit test trên máy tính.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn chính hãng STMicroelectronics STM32CubeF4</span><span class="lc-sub">Đọc trực tiếp mã nguồn <code>stm32f4xx_hal_gpio.c</code>, bộ thư viện LL inline và tệp header thanh ghi CMSIS (<code>stm32f446xx.h</code>).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng ARM Cortex-M0+ trên trình duyệt Wokwi (Raspberry Pi Pico)</span><span class="lc-sub">Chạy trực tiếp bài đo API mức cao vs thanh ghi nguyên tử và Blink hai chế độ ngay trên trình duyệt, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Wokwi</span><span class="lc-sub">Tra cứu các mẫu board STM32 Nucleo và ARM Cortex-M, sơ đồ chân và hướng dẫn mô phỏng trên Wokwi.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PlatformIO</span><span class="lc-sub">Tham khảo cách xây dự án STM32Cube HAL, CMSIS và Arduino STM32 gọn gàng trong VS Code và hệ thống CI.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Báo cáo chính thức Uỷ ban Điều tra Ariane 501 (ESA)</span><span class="lc-sub">Nguồn gốc kỹ thuật giải thích vì sao tái sử dụng/sinh mã trừu tượng mà không kiểm tra giả định phần cứng dẫn tới thảm hoạ thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — The clock tree and peripheral clocks|||12.3 — Cây xung nhịp và bật clock ngoại vi",
      slug: "emb-12-3-clock-tree",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu trọn vẹn cây xung nhịp STM32 (HSI, HSE, LSI, LSE, CSS và bộ nhân tần PLL M/N/P/Q), lý do quên bật bit clock trong RCC làm ngoại vi chết im lặng, quy tắc Flash Wait States tránh HardFault, quy tắc Timer ×2 trên APB1/APB2, tính thanh ghi UART BRR và bẫy lệch HSE_VALUE.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Clock tree, PLL &amp; peripheral clock gating</span>
<h2>Every peripheral sleeps until you open its clock valve — mastering HSI, HSE, PLL, bus dividers, and real STM32 frequency math</h2>
<p class="lead">In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a> you saw that even blinking one LED on an STM32 required calling <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> (or setting bit 0 of <code>RCC-&gt;AHB1ENR</code>) before touching <code>GPIOA-&gt;MODER</code>. Skip that single line, and your code compiles with zero warnings — yet the pin stays completely dead! By the end of this lesson you will understand why STM32 has a full <strong>clock tree</strong> instead of Arduino's single fixed 16 MHz crystal, compare <strong>HSI, HSE, LSI, LSE</strong> and the <strong>Clock Security System (CSS)</strong>, calculate every frequency through the <strong>PLL</strong> and <strong>AHB/APB1/APB2</strong> prescalers, avoid the lethal <strong>Flash Wait States</strong> crash and the infamous <strong>Timer &times;2</strong> and <strong>HSE_VALUE mismatch</strong> traps, and write a sketch that reads an ARM Cortex-M chip's PLL registers in the Wokwi simulator.</p>

<h3>0. Why STM32 has a whole "clock tree" instead of one 16 MHz crystal like Arduino UNO</h3>
<p>↪ <strong>Already covered earlier:</strong> you met the ATmega328P's fixed 16 MHz clock in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Lesson 2.2</a>, learned what a microcontroller clock and crystal do inside silicon in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">lesson 5.1</a>, saw why CMOS gates only burn major dynamic power when switching in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>, and enabled <code>GPIOA</code>'s clock in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>. Now let us open the entire <strong>RCC (Reset and Clock Control)</strong> engine inside an industrial STM32 chip.</p>
<p><strong>Everyday analogy — a small acoustic trio vs a 40-workshop industrial factory.</strong> An Arduino UNO (<code>ATmega328P</code>) is like a three-person band: everyone claps to the exact same 16 MHz beat from a single ceramic resonator on the board. Simple, predictable — and impossible to tune finely. An <code>STM32F446RE</code> is a 40-workshop factory packed onto one tiny piece of silicon: the Cortex-M4 CPU wants to sprint at <strong>180 MHz</strong>, the USB controller demands an exact <strong>48 MHz</strong>, the I2C bus and low-speed UARTs only need <strong>45 MHz</strong> or less, and the wall-clock calendar (RTC) wants to sip microamps at <strong>32.768 kHz</strong> even while the main CPU is asleep. On top of that, if you only use 3 of those 40 workshops today, leaving the remaining 37 workshops spinning at 180 MHz would waste battery power and generate heat for nothing!</p>
<p><strong>What if every peripheral ran at 180 MHz from power-on with no dividers or switches?</strong> Three things would go wrong at once: (1) per Frank Wanlass's <strong>CMOS</strong> principle (Fairchild, 1963 — see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>), dynamic switching power scales linearly with frequency and active transistor capacitance (<code>P_dyn = &alpha; &middot; C &middot; V&sup2; &middot; f</code>), so a battery sensor would drain dramatically faster; (2) slow peripherals like I2C or UART would require huge, silicon-wasting hardware dividers just to run at 9,600 bps; and (3) Flash memory cannot even read instructions at 180 MHz without wait states — so the chip would crash before executing line 1 of <code>main()</code>! That is why every STM32 boots slowly and safely on its internal <strong>HSI</strong> oscillator with almost every peripheral clock <strong>switched OFF</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tier 1 · Clock Sources</span><span class="lz-v">Raw heartbeats: <strong>HSI</strong> (internal RC, 16 MHz on F446 / 8 MHz on F103), <strong>HSE</strong> (external crystal or bypass clock), <strong>LSI</strong> (~32 kHz RC for watchdog), <strong>LSE</strong> (32.768 kHz watch crystal for RTC).</span></div>
<div class="lz-layer"><span class="lz-k">Tier 2 · PLL Multiplier</span><span class="lz-v"><strong>Phase-Locked Loop</strong> takes a steady low-frequency input (e.g. 8 MHz HSE) and multiplies it up to high-speed <strong>SYSCLK</strong> (up to 180 MHz on <code>STM32F446RE</code>) plus a 48 MHz branch for USB/SDIO/RNG.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 3 · Bus Prescalers</span><span class="lz-v">Hardware gearboxes divide <code>SYSCLK</code> into <strong>HCLK</strong> (AHB core/DMA/GPIO, max 180 MHz), <strong>PCLK2</strong> (high-speed APB2, max 90 MHz), and <strong>PCLK1</strong> (low-speed APB1, max 45 MHz) — plus the famous <strong>Timer &times;2</strong> rule.</span></div>
<div class="lz-layer"><span class="lz-k">Tier 4 · Clock Gates (RCC)</span><span class="lz-v">Individual on/off valves inside <code>RCC-&gt;AHB1ENR</code>, <code>RCC-&gt;APB1ENR</code>, and <code>RCC-&gt;APB2ENR</code>. Every peripheral starts OFF (bit = 0) at reset to save CMOS power until your code opens its valve!</span></div>
</div>
<p><em>Above (when illustrated): the STM32 clock tree flowing from left to right — four oscillator sources feed the central PLL frequency multiplier, which divides through bus prescalers into fast AHB, medium APB2, and slower APB1 highways (with a &times;2 booster loop feeding timers) before reaching individual peripheral clock valves.</em></p>

<h3>1. Clock sources: HSI, HSE, LSI, LSE — and the Clock Security System (CSS)</h3>
<p>Before multiplying anything, a chip needs a physical heartbeat. Rather than forcing every PCB to buy expensive external crystals, STM32 gives you <strong>four independent oscillator sources</strong> — two fast ones for the CPU and peripherals, and two slow ones for watchdogs and wall-clock timekeeping:</p>
<table>
<thead><tr><th>Source</th><th>Full Name</th><th>STM32F446RE Frequency</th><th>Accuracy (typical)</th><th>Main Role</th></tr></thead>
<tbody>
<tr><td><strong>HSI</strong></td><td>High-Speed Internal (RC oscillator)</td><td><strong>16 MHz</strong> (note: <strong>8 MHz</strong> on Blue Pill <code>F103C8</code>)</td><td>Factory trimmed ~&plusmn;1% at 25 &deg;C; drifts several % across &minus;40..+85 &deg;C</td><td>Default <code>SYSCLK</code> right after reset; fast wake-up; zero external parts; fallback when HSE dies</td></tr>
<tr><td><strong>HSE</strong></td><td>High-Speed External (quartz crystal or external clock)</td><td><strong>4–26 MHz</strong> crystal (up to 50 MHz Bypass); <strong>8 MHz Bypass</strong> on <code>NUCLEO-F446RE</code></td><td>Typically <strong>&plusmn;20 to &plusmn;50 ppm</strong> (hundreds of times tighter than RC!)</td><td>Accurate PLL input for USB (48 MHz), CAN bus, high-speed UART, precise timing</td></tr>
<tr><td><strong>LSI</strong></td><td>Low-Speed Internal (RC oscillator)</td><td>~<strong>32 kHz</strong> (~40 kHz on <code>F103</code>)</td><td>Very loose (can drift tens of %)</td><td>Clocks the Independent Watchdog (<strong>IWDG</strong>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>) even if main clock dies</td></tr>
<tr><td><strong>LSE</strong></td><td>Low-Speed External (watch crystal)</td><td><strong>32.768 kHz</strong> (= 2<sup>15</sup> Hz)</td><td>Typically <strong>&plusmn;20 ppm</strong></td><td>Real-Time Clock (<strong>RTC</strong>) calendar/timekeeping &amp; TLS certificate validity (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">lesson 14.2</a>)</td></tr>
</tbody>
</table>

<p><strong>What does <code>ppm</code> mean (explained from zero)?</strong> <code>ppm</code> stands for <em>parts per million</em> — literally "how many ticks you drift out of every 1,000,000 ticks." Think of <code>1% = 10,000 ppm</code>. So a quartz crystal rated at <code>20 ppm</code> has an error of just <code>0.002%</code>: over an entire day (<code>86,400 seconds</code>), it drifts by only <code>86,400 &times; 20 / 1,000,000 &approx; 1.73 seconds</code>. By contrast, an internal RC oscillator drifting by <code>1%</code> (<code>10,000 ppm</code>) drifts <code>864 seconds</code> — more than <strong>14 minutes per day</strong>! And why is <code>LSE</code> specifically <code>32,768 Hz</code> instead of <code>30,000 Hz</code>? Because <code>32,768 = 2<sup>15</sup></code>: feed it through a tiny 15-stage binary flip-flop counter and you get an exact <strong>1 Hz (1 second)</strong> pulse with almost zero power draw!</p>

<h4>1.1 Hardware survival net: Clock Security System (CSS) — and the attacker's Clock Glitching trick</h4>
<ul>
<li><strong>What if your external quartz crystal breaks on a vibrating motor controller or drone?</strong> Quartz crystals are mechanically fragile ceramic/metal cans soldered to the PCB. If a drop or vibration cracks the crystal while your STM32 is running off HSE + PLL, the CPU clock stops dead — your motor stays stuck ON at 100% power! Turning on <strong>CSS</strong> (<code>RCC-&gt;CR |= RCC_CR_CSSON</code>, or <code>HAL_RCC_EnableCSS()</code>) activates a dedicated hardware monitor inside the silicon: the instant HSE stops oscillating, hardware <strong>automatically switches <code>SYSCLK</code> back to internal <code>HSI 16 MHz</code></strong>, disables the failed HSE/PLL, sets flag <code>CSSF</code> in <code>RCC-&gt;CIR</code>, and fires a <strong>Non-Maskable Interrupt (<code>NMI_Handler</code>)</strong> — an interrupt that cannot be masked out even by <code>__disable_irq()</code>! Inside <code>NMI_Handler()</code>, your firmware cuts power to motors/relays cleanly and logs a hardware fault.</li>
<li><strong>The attacker's angle — Clock Glitching:</strong> every flip-flop needs a minimum <em>setup time</em> for logic signals to settle before the next rising edge. An attacker who can drive the external clock line (<code>OSC_IN</code>) may insert one extra, very narrow pulse right when the bootloader checks <code>if (firmware_signature_ok)</code>, so that the CPU executes wrongly and may <strong>skip the check</strong>. <strong>CSS does NOT protect against this:</strong> it only detects that HSE has <em>stopped</em> oscillating, and a single inserted pulse does not stop anything. What helps: run boot verification from the internal <strong>HSI</strong> or an internal PLL fed by HSI (no external clock wire to inject into), repeat critical checks, and detect inconsistent results and fail closed. These raise the cost of an attack; they do not make it impossible (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>).</li>
</ul>

<p><strong>The CSS interrupt must be acknowledged.</strong> <code>CSSF</code> stays set until software writes <code>CSSC</code> in <code>RCC-&gt;CIR</code>. Without that write the NMI is taken again as soon as the handler returns, forever, and the main program never runs again. A minimal handler (hardware only, not run here):</p>
<pre><code class="language-c">void NMI_Handler(void) {
    if (RCC-&gt;CIR &amp; RCC_CIR_CSSF) {
        RCC-&gt;CIR |= RCC_CIR_CSSC;   <span class="tok-comment">// MUST clear CSSF, or the NMI fires again forever</span>
        SystemCoreClockUpdate();    <span class="tok-comment">// hardware has already fallen back to HSI</span>
        motor_power_off();          <span class="tok-comment">// your own function: go to the safe state</span>
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>NUCLEO-F446RE</code> has a soldered crystal, or running USB / wide-temperature UART off HSI!</strong> Two classic mistakes hit beginners right at clock source selection: (1) On a standard <strong><code>NUCLEO-F446RE</code></strong> board, the crystal footprint <code>X3</code> is normally left <strong>unpopulated</strong>! Instead, the onboard ST-Link V2-1 feeds an <strong>8 MHz square wave</strong> directly into <code>PH0 (OSC_IN)</code>. That means in CubeMX you must select <strong>HSE = BYPASS Clock Source</strong> (setting <code>HSEBYP = 1</code>), NOT <em>Crystal/Ceramic Resonator</em> — otherwise HSE oscillator startup can behave unexpectedly or fail on some setups. (On a <strong>Blue Pill <code>STM32F103C8</code></strong>, there <em>is</em> a real 8 MHz crystal on <code>PD0/PD1</code>, so you select <em>Crystal/Ceramic Resonator</em>.) (2) Never try to run <strong>USB Full-Speed</strong> off STM32F446's plain internal <code>HSI</code>: USB requires clock accuracy within &plusmn;0.25%, whereas HSI RC can drift &plusmn;1% to several percent with temperature! Even for <strong>UART</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">lesson 10.1</a>), if both devices run on cheap drifting RC oscillators in a hot enclosure, their combined drift can easily push the Stop-bit sample past the framing limit and turn serial logs into gibberish.</p></div>

<p><strong>Step-by-step runnable demo (Demo 01).</strong> Compile and run <code>chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</code> on your laptop to quantify UART framing shift, 1-day/30-day RTC clock drift across all four sources, and the Clock Security System (CSS) automatic fallback to HSI:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c -lm</span>
<span class="tok-comment">// Run:     ./chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

typedef struct {
    const char *name;
    double freq_hz;
    double drift_ppm;   <span class="tok-comment">// assumed frequency tolerance in ppm (1% = 10,000 ppm)</span>
    const char *role;
} ClockSourceSpec;

int main(void) {
    printf("=== DEMO 01: SO SANH HSI / HSE / LSI / LSE &amp; CO CHE AN TOAN CSS ===&#92;n");
    printf("(Luu y: muc sai lech ppm/phan tram la vi du gia dinh theo dac tinh RC vs thach anh)&#92;n&#92;n");

    <span class="tok-comment">// [1] Effect of clock drift on a 10-bit UART frame (1 Start + 8 Data + 1 Stop)</span>
    <span class="tok-comment">// Ideal Stop-bit sampling point is at 9.5 bit times; drifting past ~45% of 1 bit causes Framing Error.</span>
    const double uart_baud = 115200.0;
    const double bit_us = 1e6 / uart_baud;
    const double sample_bits = 9.5;
    const double max_shift_pct = 45.0;

    const struct {
        const char *label;
        double drift_pct;
    } uart_cases[] = {
        { "HSE thach anh (+50 ppm)       ", 0.005 },
        { "HSI 25 C hieu chuan (+1.0%)   ", 1.000 },
        { "HSI nong/lanh (+2.5%)         ", 2.500 },
        { "HSI troi manh (+4.0%)         ", 4.000 },
        { "HSI troi qua muc (+5.0%)      ", 5.000 },
    };

    printf("[1] Sai lech khung UART %.0f bps (T_bit = %.2f us) tai giua Stop bit (9.5 bit):&#92;n",
           uart_baud, bit_us);
    for (size_t i = 0; i &lt; sizeof(uart_cases) / sizeof(uart_cases[0]); i++) {
        double shift_bits = sample_bits * (uart_cases[i].drift_pct / 100.0);
        double shift_pct_of_bit = shift_bits * 100.0;
        const char *status = (shift_pct_of_bit &lt; 20.0) ? "AN TOAN"
                           : (shift_pct_of_bit &lt; max_shift_pct) ? "CANH BAO (de loi neu 2 dau cung troi)"
                           : "LOI KHUNG (Framing Error!)";
        printf("  %s | lech = %5.2f%% cua 1 bit -&gt; %s&#92;n",
               uart_cases[i].label, shift_pct_of_bit, status);
    }

    <span class="tok-comment">// [2] Real-time clock (RTC) drift after 1 day and 30 days</span>
    const ClockSourceSpec rtc_sources[] = {
        { "LSI RC noi (~32 kHz, gia dinh 5%)",     32000.0,  50000.0, "IWDG (Watchdog)" },
        { "HSI RC noi (16 MHz, gia dinh 1%)",  16000000.0,  10000.0, "SYSCLK mac dinh" },
        { "HSE thach anh (8 MHz, 50 ppm)",      8000000.0,     50.0, "PLL / UART / CAN / USB" },
        { "LSE thach anh (32.768 kHz, 20 ppm)",   32768.0,     20.0, "RTC lich/gio &amp; TLS" },
    };

    printf("&#92;n[2] Do troi dong ho sau 1 ngay (86.400 s) va 30 ngay (2.592.000 s):&#92;n");
    for (size_t i = 0; i &lt; sizeof(rtc_sources) / sizeof(rtc_sources[0]); i++) {
        double drift_1d_s  = 86400.0 * (rtc_sources[i].drift_ppm / 1e6);
        double drift_30d_s = 30.0 * drift_1d_s;
        printf("  %-36s | 1 ngay: %7.2f s | 30 ngay: %8.1f s (%.1f phut) | Dung cho: %s&#92;n",
               rtc_sources[i].name, drift_1d_s, drift_30d_s, drift_30d_s / 60.0, rtc_sources[i].role);
    }

    <span class="tok-comment">// [3] Simulate Clock Security System (CSS) fallback on sudden HSE crystal failure</span>
    printf("&#92;n[3] Mo phong Clock Security System (CSS) tren STM32F446RE:&#92;n");
    uint32_t sysclk_hz = 180000000U;
    int css_enabled = 1;
    int hse_alive = 1;
    int nmi_triggered = 0;
    const char *active_src = "PLL (tu HSE 8 MHz)";

    printf("  Trang thai binh thuong : SYSCLK = %3u MHz | Nguon = %s | CSS = %s&#92;n",
           sysclk_hz / 1000000U, active_src, css_enabled ? "BAT" : "TAT");

    hse_alive = 0;
    if (!hse_alive) {
        if (css_enabled) {
            sysclk_hz = 16000000U;
            active_src = "HSI 16 MHz (tu dong chuyen du phong)";
            nmi_triggered = 1;
        } else {
            sysclk_hz = 0U;
            active_src = "MAT XUNG (CPU TREO CUNG!)";
        }
    }
    printf("  Khi HSE hong dot ngot  : SYSCLK = %3u MHz | Nguon = %s | NMI = %s&#92;n",
           sysclk_hz / 1000000U, active_src, nmi_triggered ? "DA GOI NMI_Handler (co CSSF=1)" : "KHONG");

    return 0;
}</code></pre>
<div class="out">=== DEMO 01: SO SANH HSI / HSE / LSI / LSE &amp; CO CHE AN TOAN CSS ===
(Luu y: muc sai lech ppm/phan tram la vi du gia dinh theo dac tinh RC vs thach anh)

[1] Sai lech khung UART 115200 bps (T_bit = 8.68 us) tai giua Stop bit (9.5 bit):
  HSE thach anh (+50 ppm)        | lech =  0.05% cua 1 bit -&gt; AN TOAN
  HSI 25 C hieu chuan (+1.0%)    | lech =  9.50% cua 1 bit -&gt; AN TOAN
  HSI nong/lanh (+2.5%)          | lech = 23.75% cua 1 bit -&gt; CANH BAO (de loi neu 2 dau cung troi)
  HSI troi manh (+4.0%)          | lech = 38.00% cua 1 bit -&gt; CANH BAO (de loi neu 2 dau cung troi)
  HSI troi qua muc (+5.0%)       | lech = 47.50% cua 1 bit -&gt; LOI KHUNG (Framing Error!)

[2] Do troi dong ho sau 1 ngay (86.400 s) va 30 ngay (2.592.000 s):
  LSI RC noi (~32 kHz, gia dinh 5%)    | 1 ngay: 4320.00 s | 30 ngay: 129600.0 s (2160.0 phut) | Dung cho: IWDG (Watchdog)
  HSI RC noi (16 MHz, gia dinh 1%)     | 1 ngay:  864.00 s | 30 ngay:  25920.0 s (432.0 phut) | Dung cho: SYSCLK mac dinh
  HSE thach anh (8 MHz, 50 ppm)        | 1 ngay:    4.32 s | 30 ngay:    129.6 s (2.2 phut) | Dung cho: PLL / UART / CAN / USB
  LSE thach anh (32.768 kHz, 20 ppm)   | 1 ngay:    1.73 s | 30 ngay:     51.8 s (0.9 phut) | Dung cho: RTC lich/gio &amp; TLS

[3] Mo phong Clock Security System (CSS) tren STM32F446RE:
  Trang thai binh thuong : SYSCLK = 180 MHz | Nguon = PLL (tu HSE 8 MHz) | CSS = BAT
  Khi HSE hong dot ngot  : SYSCLK =  16 MHz | Nguon = HSI 16 MHz (tu dong chuyen du phong) | NMI = DA GOI NMI_Handler (co CSSF=1)</div>
<p>Look at Part <code>[2]</code>: if you tried to keep wall-clock time on internal <code>LSI</code> (assuming 5% drift), your IoT device's clock would lose <strong>72 minutes in a single day</strong> — and after 30 days it would be off by 36 hours! With a tiny 32.768 kHz <code>LSE</code> crystal (20 ppm), 30 days of drift is under one minute.</p>

<h3>2. Inside the PLL (Phase-Locked Loop) and the STM32F4 clock tree: multiplying 8 MHz to 180 MHz safely</h3>
<p>Wait a second: if our external clock on <code>NUCLEO-F446RE</code> is only <strong>8 MHz</strong>, how on earth does the Cortex-M4 CPU run at <strong>180 MHz</strong>? Why not just solder a 180 MHz quartz crystal directly onto the board? Two reasons: (1) high-frequency crystals above ~50 MHz are fragile, expensive, power-hungry, and turn PCB traces into tiny radio antennas blasting electromagnetic interference (EMI); and (2) with an internal <strong>PLL (Phase-Locked Loop)</strong>, one cheap 8 MHz crystal can synthesize almost <em>any</em> speed on demand — 84 MHz, 168 MHz, 180 MHz, plus 48 MHz for USB — completely inside the shielded silicon die!</p>
<p><strong>Everyday analogy — cruise control with a gearbox.</strong> Inside a PLL sits a fast adjustable engine called a <strong>VCO (Voltage-Controlled Oscillator)</strong>. Left alone, a VCO drifts wildly like a car with no speedometer. So the PLL adds a feedback loop: it divides the fast VCO output by an integer <code>N</code> (say 180) and compares that divided beat against your rock-solid reference beat (say 2 MHz) inside a <strong>Phase Detector</strong>. If the VCO is slightly too slow, the detector nudges its control voltage up; if too fast, it nudges down — locking the VCO at <em>exactly</em> <code>N &times; f_ref</code> with crystal accuracy! Once the lock stabilizes, hardware sets the <code>PLLRDY</code> bit in <code>RCC-&gt;CR</code>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Input</span><span class="lz-t">Pick HSE or HSI</span><span class="lz-d">Select <code>HSE = 8 MHz</code> (or <code>HSI = 16 MHz</code>) via <code>PLLSRC</code> in <code>RCC-&gt;PLLCFGR</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · &divide; PLLM</span><span class="lz-t">Target 1–2 MHz</span><span class="lz-d">Divide input by <code>PLLM</code> (<code>2..63</code>) so <code>f_VCO_in = Fin / PLLM</code> lands in <code>1–2 MHz</code> (ST recommends <strong>2 MHz</strong> to minimize jitter).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · &times; PLLN</span><span class="lz-t">VCO 100–432 MHz</span><span class="lz-d">Multiply by <code>PLLN</code> (<code>50..432</code>): <code>f_VCO_out = f_VCO_in &times; PLLN</code> must stay inside <code>100–432 MHz</code> (e.g. <code>2 &times; 180 = 360 MHz</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · &divide; PLLP / Q</span><span class="lz-t">SYSCLK &amp; 48 MHz</span><span class="lz-d">Divide VCO by <code>PLLP</code> (<code>2, 4, 6, 8</code>) for <code>SYSCLK</code> (<code>360 / 2 = 180 MHz</code>), and by <code>PLLQ</code> (<code>2..15</code>) for <code>PLL48CLK</code> (48 MHz for USB/SDIO).</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Flash WS</span><span class="lz-t">Raise Wait States FIRST!</span><span class="lz-d">Before switching <code>SYSCLK</code> to PLL, raise <code>FLASH-&gt;ACR</code> latency (<strong>5 WS</strong> at 180 MHz) and enable <strong>PWR Over-Drive</strong> (&gt; 168 MHz).</span></div>
<div class="lz-step"><span class="lz-k">Step 6 · Buses</span><span class="lz-t">Divide AHB / APB1 / APB2</span><span class="lz-d">Set prescalers so <code>HCLK &le; 180 MHz</code>, <code>PCLK1 &le; 45 MHz</code> (<code>/4</code>), and <code>PCLK2 &le; 90 MHz</code> (<code>/2</code>), then switch <code>SW = PLL</code> and wait <code>SWS == PLL</code>.</span></div>
</div>
<p><em>Above (when illustrated): inside a Phase-Locked Loop — the slow input wave passes through the PLLM pre-divider into the phase comparator, which steers the high-speed VCO locked by the PLLN feedback divider before splitting through PLLP (CPU) and PLLQ (USB) output dividers.</em></p>

<h4>2.1 STM32F446RE hard limits &amp; Flash Wait States (RM0390 / DS10693)</h4>
<p>Every parameter in the STM32F446RE clock tree has strict silicon limits. Violating them either prevents the PLL from locking or corrupts instructions fetched from Flash. (Note for <strong>Blue Pill <code>STM32F103C8</code></strong>: F1 uses a simpler single multiplier <code>PLLMUL</code> — e.g. <code>8 MHz &times; 9 = 72 MHz</code>, max <code>PCLK1 = 36 MHz</code>, max <code>PCLK2 = 72 MHz</code>, max <code>2 WS</code> Flash latency — while modern F4/G4/H7 families use the flexible <code>M / N / P / Q</code> architecture below.)</p>
<table>
<thead><tr><th>Clock / Parameter</th><th>Valid Range / Max on <code>STM32F446RE</code></th><th>180 MHz Example (<code>HSE 8 MHz</code>)</th><th>168 MHz + USB Example (<code>HSE 8 MHz</code>)</th></tr></thead>
<tbody>
<tr><td><code>f_VCO_in = Fin / PLLM</code></td><td><code>1–2 MHz</code> (2 MHz recommended)</td><td><code>8 / 4 = 2 MHz</code> (<code>PLLM = 4</code>)</td><td><code>8 / 4 = 2 MHz</code> (<code>PLLM = 4</code>)</td></tr>
<tr><td><code>f_VCO_out = f_VCO_in &times; PLLN</code></td><td><code>100–432 MHz</code> (<code>50 &le; N &le; 432</code>)</td><td><code>2 &times; 180 = 360 MHz</code></td><td><code>2 &times; 168 = 336 MHz</code></td></tr>
<tr><td><code>SYSCLK = f_VCO_out / PLLP</code></td><td>Max <strong>180 MHz</strong> (<code>&gt; 168 MHz</code> needs Over-Drive)</td><td><code>360 / 2 = 180 MHz</code> (<code>OD = 1</code>)</td><td><code>336 / 2 = 168 MHz</code> (<code>OD = 0</code>)</td></tr>
<tr><td><code>PLL48CLK = f_VCO_out / PLLQ</code></td><td><strong>48.00 MHz</strong> exact required for USB FS</td><td><code>360 / 8 = 45 MHz</code> (USB needs separate <code>PLLSAI</code>!)</td><td><code>336 / 7 = 48.00 MHz</code> (USB works directly!)</td></tr>
<tr><td><code>HCLK</code> (AHB)</td><td>Max <strong>180 MHz</strong></td><td><code>/1 &rarr; 180 MHz</code></td><td><code>/1 &rarr; 168 MHz</code></td></tr>
<tr><td><code>PCLK1</code> (APB1) / <code>TIM_APB1</code></td><td><code>PCLK1 &le; 45 MHz</code> (Timer &times;2 if pre &gt; 1)</td><td><code>/4 &rarr; 45 MHz</code> (Timers: <strong>90 MHz</strong>)</td><td><code>/4 &rarr; 42 MHz</code> (Timers: <strong>84 MHz</strong>)</td></tr>
<tr><td><code>PCLK2</code> (APB2) / <code>TIM_APB2</code></td><td><code>PCLK2 &le; 90 MHz</code> (Timer &times;2 if pre &gt; 1)</td><td><code>/2 &rarr; 90 MHz</code> (Timers: <strong>180 MHz</strong>)</td><td><code>/2 &rarr; 84 MHz</code> (Timers: <strong>168 MHz</strong>)</td></tr>
<tr><td><code>FLASH-&gt;ACR</code> Wait States (<code>2.7–3.6 V</code>)</td><td><code>0 WS (&le;30), 1 (&le;60), 2 (&le;90), 3 (&le;120), 4 (&le;150), 5 (&le;180 MHz)</code></td><td><strong>5 Wait States</strong> (<code>FLASH_LATENCY_5</code>)</td><td><strong>5 Wait States</strong> (<code>FLASH_LATENCY_5</code>)</td></tr>
</tbody>
</table>

<h4>2.2 The mandatory sequence inside <code>SystemClock_Config()</code></h4>
<p>When CubeMX generates <code>SystemClock_Config()</code> (or when you write it in bare CMSIS registers), the <strong>order of steps is sacred</strong>. Study this compact bare-metal CMSIS sequence for bringing <code>STM32F446RE</code> from 16 MHz HSI to 180 MHz PLL (note: this firmware runs on an STM32F446RE board — its exact rules are checked in Demo 02 below; notice the bit-mask syntax <code>&amp;= ~(...)</code> and <code>|=</code> from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a> and the <code>while (!(reg &amp; FLAG))</code> hardware readiness polling loop):</p>
<pre><code class="language-c"><span class="tok-comment">// STM32F446RE (NUCLEO-F446RE, HSE Bypass 8 MHz -&gt; 180 MHz) — runs on STM32 hardware, validated by Demo 02 below</span>
int SystemClock_180MHz_CMSIS(void) {
    <span class="tok-comment">// 1. Turn on PWR clock &amp; set Voltage Scale 1 (required for high frequency)</span>
    RCC-&gt;APB1ENR |= RCC_APB1ENR_PWREN;
    (void)RCC-&gt;APB1ENR;                      <span class="tok-comment">// dummy read-back (2-cycle delay)</span>
    PWR-&gt;CR |= PWR_CR_VOS;                   <span class="tok-comment">// Scale 1 mode (bits [15:14] = 11)</span>

    <span class="tok-comment">// 2. Enable HSE in Bypass mode (8 MHz MCO from Nucleo ST-Link) and wait for HSERDY, WITH a timeout</span>
    RCC-&gt;CR |= (RCC_CR_HSEBYP | RCC_CR_HSEON);
    uint32_t timeout = 100000UL;
    while (!(RCC-&gt;CR &amp; RCC_CR_HSERDY)) {
        if (--timeout == 0U) {
            RCC-&gt;CR &amp;= ~RCC_CR_HSEON;        <span class="tok-comment">// HSE failed: switch it off, stay on HSI 16 MHz</span>
            return -1;
        }
    }

    <span class="tok-comment">// 3. Configure Main PLL: Fin=8 MHz, M=4 -&gt; 2 MHz, N=180 -&gt; 360 MHz, P=2 -&gt; 180 MHz, Q=8 -&gt; 45 MHz</span>
    <span class="tok-comment">// Note in RM0390: PLLP field encodes 00=/2, 01=/4, 10=/6, 11=/8</span>
    RCC-&gt;PLLCFGR = (4UL &lt;&lt; RCC_PLLCFGR_PLLM_Pos)
                 | (180UL &lt;&lt; RCC_PLLCFGR_PLLN_Pos)
                 | (0UL &lt;&lt; RCC_PLLCFGR_PLLP_Pos)     <span class="tok-comment">// 0 = divide by 2</span>
                 | (8UL &lt;&lt; RCC_PLLCFGR_PLLQ_Pos)
                 | (2UL &lt;&lt; RCC_PLLCFGR_PLLR_Pos)     <span class="tok-comment">// PLLR (bits [30:28], F446 only): reset value 2; 0 and 1 are forbidden (RM0390), so a plain "=" must set it</span>
                 | RCC_PLLCFGR_PLLSRC_HSE;

    <span class="tok-comment">// 4. Enable PLL and wait until phase-locked (PLLRDY == 1)</span>
    RCC-&gt;CR |= RCC_CR_PLLON;
    while (!(RCC-&gt;CR &amp; RCC_CR_PLLRDY)) { }

    <span class="tok-comment">// 5. Enable Over-Drive mode (mandatory for 168..180 MHz on STM32F446RE)</span>
    PWR-&gt;CR |= PWR_CR_ODEN;
    while (!(PWR-&gt;CSR &amp; PWR_CSR_ODRDY)) { }
    PWR-&gt;CR |= PWR_CR_ODSWEN;
    while (!(PWR-&gt;CSR &amp; PWR_CSR_ODSWRDY)) { }

    <span class="tok-comment">// 6. CRITICAL: Raise Flash Wait States to 5 WS + enable ART caches BEFORE switching SYSCLK!</span>
    FLASH-&gt;ACR = FLASH_ACR_ICEN | FLASH_ACR_DCEN | FLASH_ACR_PRFTEN | FLASH_ACR_LATENCY_5WS;

    <span class="tok-comment">// 7. Set bus prescalers: AHB=/1 (180 MHz), APB1=/4 (45 MHz), APB2=/2 (90 MHz)</span>
    RCC-&gt;CFGR |= (RCC_CFGR_HPRE_DIV1 | RCC_CFGR_PPRE1_DIV4 | RCC_CFGR_PPRE2_DIV2);

    <span class="tok-comment">// 8. Switch SYSCLK to PLL and wait for hardware confirmation (SWS == PLL)</span>
    RCC-&gt;CFGR = (RCC-&gt;CFGR &amp; ~RCC_CFGR_SW) | RCC_CFGR_SW_PLL;
    while ((RCC-&gt;CFGR &amp; RCC_CFGR_SWS) != RCC_CFGR_SWS_PLL) { }

    <span class="tok-comment">// 9. Update CMSIS global variable &amp; optional Clock Security System (CSS)</span>
    SystemCoreClock = 180000000UL;
    RCC-&gt;CR |= RCC_CR_CSSON;
    return 0;
}</code></pre>

<h4>2.3 What if HSE never comes up?</h4>
<p>A bare <code>while (!(RCC-&gt;CR &amp; RCC_CR_HSERDY)) { }</code> hangs <strong>forever</strong> if the crystal is cracked, unsoldered, or the external clock is missing. CSS cannot save you here: it is only switched on at the end of the function, after HSE is already working. That is why the code above counts down. The count is a number of loop passes, not milliseconds; it depends on the compiler and the clock, so measure it on your board and leave a generous margin over the crystal's start-up time. On failure you have two honest choices: keep running on HSI in a degraded mode (and refuse features that need accuracy, such as USB or CAN), or stop and report the fault. Never continue as if you were at 180 MHz:</p>
<pre><code class="language-c">if (SystemClock_180MHz_CMSIS() != 0) {
    SystemCoreClockUpdate();   <span class="tok-comment">// still HSI: SystemCoreClock = 16 MHz</span>
    report_clock_fault();      <span class="tok-comment">// your own function: log, LED, safe mode</span>
}</code></pre>
<p>With HAL the same thing is built in: <code>HAL_RCC_OscConfig()</code> waits with a time limit (<code>HSE_STARTUP_TIMEOUT</code>) and returns <code>HAL_TIMEOUT</code>, so always check its return value. The other <code>while</code> loops (PLLRDY, Over-Drive, SWS) deserve the same treatment in production code.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — raising <code>SYSCLK</code> before increasing <code>FLASH-&gt;ACR</code> Wait States causes an instant <code>HardFault</code>!</strong> Why? Imagine reading a physical book while a partner flips pages at 180 pages per second: NOR Flash memory inside STM32F4 needs about 30 ns to deliver a 128-bit instruction line. At 16 MHz (1 cycle = 62.5 ns), 0 wait states is plenty. At 180 MHz (1 cycle = 5.56 ns), the CPU must pause for <strong>5 wait states</strong> (6 cycles &approx; 33.3 ns) so Flash data settles cleanly (ST's ART prefetch/cache hides most of that pause during sequential code!). If you swap Step 6 and Step 8 — switching <code>SYSCLK</code> to 180 MHz while <code>FLASH-&gt;ACR</code> is still at <code>0 WS</code> — the CPU fetches half-baked garbage bytes on the <em>very next instruction</em> and crashes straight into <code>HardFault_Handler()</code>! (And when <em>lowering</em> clock speed to save battery, reverse the rule: switch to the slower clock first, then reduce wait states.)</p></div>

<p><strong>Step-by-step runnable demo (Demo 02).</strong> Compile and run <code>chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</code> — a real <code>RM0390</code> clock-tree validator that tests 3 valid STM32F446RE setups and catches 2 fatal misconfigurations (forgotten Flash Wait States and out-of-spec VCO/APB1 overclocking):</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4 chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct {
    const char *label;
    uint32_t src_hz;
    int is_hse;
    uint32_t pll_m;
    uint32_t pll_n;
    uint32_t pll_p;
    uint32_t pll_q;
    uint32_t ahb_pre;
    uint32_t apb1_pre;
    uint32_t apb2_pre;
    uint32_t flash_ws;
    int overdrive;
} Stm32F4ClockCfg;

<span class="tok-comment">// Flash Wait States table for STM32F446RE at VDD = 2.7..3.6 V (RM0390 Table 5)</span>
static uint32_t required_flash_ws_f446(uint32_t hclk_hz) {
    if (hclk_hz &lt;=  30000000U) return 0U;
    if (hclk_hz &lt;=  60000000U) return 1U;
    if (hclk_hz &lt;=  90000000U) return 2U;
    if (hclk_hz &lt;= 120000000U) return 3U;
    if (hclk_hz &lt;= 150000000U) return 4U;
    return 5U;
}

static void check_clock_config(const Stm32F4ClockCfg *c) {
    int errors = 0;

    printf("------------------------------------------------------------------------&#92;n");
    printf("Cau hinh: %s&#92;n", c-&gt;label);
    printf("  Tham so: Fin=%.1f MHz | M=%u, N=%u, P=%u, Q=%u | AHB/%u, APB1/%u, APB2/%u | WS=%u, OD=%d&#92;n",
           c-&gt;src_hz / 1e6, c-&gt;pll_m, c-&gt;pll_n, c-&gt;pll_p, c-&gt;pll_q,
           c-&gt;ahb_pre, c-&gt;apb1_pre, c-&gt;apb2_pre, c-&gt;flash_ws, c-&gt;overdrive);

    double vco_in_hz  = (double)c-&gt;src_hz / (double)c-&gt;pll_m;
    double vco_out_hz = vco_in_hz * (double)c-&gt;pll_n;
    double sysclk_hz  = vco_out_hz / (double)c-&gt;pll_p;
    double pll48_hz   = vco_out_hz / (double)c-&gt;pll_q;
    double hclk_hz    = sysclk_hz / (double)c-&gt;ahb_pre;
    double pclk1_hz   = hclk_hz / (double)c-&gt;apb1_pre;
    double pclk2_hz   = hclk_hz / (double)c-&gt;apb2_pre;

    <span class="tok-comment">// Default Timer x2 rule (TIMPRE = 0 in RCC-&gt;DCKCFGR):</span>
    double tim_apb1_hz = (c-&gt;apb1_pre == 1U) ? pclk1_hz : (2.0 * pclk1_hz);
    double tim_apb2_hz = (c-&gt;apb2_pre == 1U) ? pclk2_hz : (2.0 * pclk2_hz);
    uint32_t req_ws    = required_flash_ws_f446((uint32_t)hclk_hz);

    printf("  Ket qua: VCO_in=%.2f MHz | VCO_out=%.2f MHz | SYSCLK=HCLK=%.2f MHz&#92;n",
           vco_in_hz / 1e6, vco_out_hz / 1e6, hclk_hz / 1e6);
    printf("           PCLK1=%.2f MHz (TIM_APB1=%.2f MHz) | PCLK2=%.2f MHz (TIM_APB2=%.2f MHz)&#92;n",
           pclk1_hz / 1e6, tim_apb1_hz / 1e6, pclk2_hz / 1e6, tim_apb2_hz / 1e6);
    const char *usb_note = "khong dung 48 MHz (USB can PLLSAI)";
    if (pll48_hz &gt; 47.99e6 &amp;&amp; pll48_hz &lt; 48.01e6) {
        usb_note = c-&gt;is_hse ? "DAT USB 48 MHz (nguon HSE)" : "48 MHz nhung HSI khong du chuan cho USB";
    }
    printf("           PLL48(Q)=%.2f MHz (%s) | Flash WS: dat=%u, toi thieu=%u&#92;n",
           pll48_hz / 1e6, usb_note, c-&gt;flash_ws, req_ws);

    if (c-&gt;pll_m &lt; 2U || c-&gt;pll_m &gt; 63U || vco_in_hz &lt; 1.0e6 || vco_in_hz &gt; 2.0e6) {
        printf("  [LOI] VCO_in = %.2f MHz nam ngoai dai 1..2 MHz (RM0390)!&#92;n", vco_in_hz / 1e6);
        errors++;
    }
    if (c-&gt;pll_n &lt; 50U || c-&gt;pll_n &gt; 432U || vco_out_hz &lt; 100.0e6 || vco_out_hz &gt; 432.0e6) {
        printf("  [LOI] VCO_out = %.2f MHz nam ngoai dai 100..432 MHz (RM0390)!&#92;n", vco_out_hz / 1e6);
        errors++;
    }
    if (c-&gt;pll_p != 2U &amp;&amp; c-&gt;pll_p != 4U &amp;&amp; c-&gt;pll_p != 6U &amp;&amp; c-&gt;pll_p != 8U) {
        printf("  [LOI] PLLP = %u khong hop le (chi nhan 2, 4, 6, 8)!&#92;n", c-&gt;pll_p);
        errors++;
    }
    if (sysclk_hz &gt; 180.0e6) {
        printf("  [LOI] SYSCLK = %.2f MHz vuot nguong toi da 180 MHz cua STM32F446RE!&#92;n", sysclk_hz / 1e6);
        errors++;
    } else if (sysclk_hz &gt; 168.0e6 &amp;&amp; !c-&gt;overdrive) {
        printf("  [LOI] SYSCLK &gt; 168 MHz bat buoc bat PWR Over-Drive mode (OD=1)!&#92;n");
        errors++;
    }
    if (pclk1_hz &gt; 45.0e6) {
        printf("  [LOI] PCLK1 = %.2f MHz vuot nguong toi da 45 MHz cua APB1!&#92;n", pclk1_hz / 1e6);
        errors++;
    }
    if (pclk2_hz &gt; 90.0e6) {
        printf("  [LOI] PCLK2 = %.2f MHz vuot nguong toi da 90 MHz cua APB2!&#92;n", pclk2_hz / 1e6);
        errors++;
    }
    if (c-&gt;flash_ws &lt; req_ws) {
        printf("  [LOI] FLASH_ACR = %u WS &lt; %u WS toi thieu -&gt; CPU doc sai lenh -&gt; HARDFAULT!&#92;n",
               c-&gt;flash_ws, req_ws);
        errors++;
    }

    if (errors == 0) {
        printf("  =&gt; KET LUAN: HOP LE (0 loi)&#92;n");
    } else {
        printf("  =&gt; KET LUAN: KHONG HOP LE (%d loi)&#92;n", errors);
    }
}

int main(void) {
    printf("=== DEMO 02: BO KIEM TRA CAY XUNG NHIP &amp; PLL STM32F446RE (RM0390) ===&#92;n");

    const Stm32F4ClockCfg tests[] = {
        { "1) NUCLEO-F446RE Max 180 MHz (HSE Bypass 8 MHz)",
          8000000U, 1, 4U, 180U, 2U, 8U, 1U, 4U, 2U, 5U, 1 },
        { "2) NUCLEO-F446RE 168 MHz + USB dung 48 MHz (HSE 8 MHz)",
          8000000U, 1, 4U, 168U, 2U, 7U, 1U, 4U, 2U, 5U, 0 },
        { "3) Chi dung HSI 16 MHz -&gt; 84 MHz (khong can thach anh)",
         16000000U, 0, 8U, 168U, 4U, 7U, 1U, 2U, 1U, 2U, 0 },
        { "4) BAY 1: Len 180 MHz nhung QUEN tang Flash Wait States (WS=0)",
          8000000U, 1, 4U, 180U, 2U, 8U, 1U, 4U, 2U, 0U, 1 },
        { "5) BAY 2: Ep VCO=500 MHz va de APB1/2=125 MHz (vuot spec)",
          8000000U, 1, 4U, 250U, 2U, 8U, 1U, 2U, 2U, 5U, 1 },
    };

    for (size_t i = 0; i &lt; sizeof(tests) / sizeof(tests[0]); i++) {
        check_clock_config(&amp;tests[i]);
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: BO KIEM TRA CAY XUNG NHIP &amp; PLL STM32F446RE (RM0390) ===
------------------------------------------------------------------------
Cau hinh: 1) NUCLEO-F446RE Max 180 MHz (HSE Bypass 8 MHz)
  Tham so: Fin=8.0 MHz | M=4, N=180, P=2, Q=8 | AHB/1, APB1/4, APB2/2 | WS=5, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=360.00 MHz | SYSCLK=HCLK=180.00 MHz
           PCLK1=45.00 MHz (TIM_APB1=90.00 MHz) | PCLK2=90.00 MHz (TIM_APB2=180.00 MHz)
           PLL48(Q)=45.00 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=5, toi thieu=5
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 2) NUCLEO-F446RE 168 MHz + USB dung 48 MHz (HSE 8 MHz)
  Tham so: Fin=8.0 MHz | M=4, N=168, P=2, Q=7 | AHB/1, APB1/4, APB2/2 | WS=5, OD=0
  Ket qua: VCO_in=2.00 MHz | VCO_out=336.00 MHz | SYSCLK=HCLK=168.00 MHz
           PCLK1=42.00 MHz (TIM_APB1=84.00 MHz) | PCLK2=84.00 MHz (TIM_APB2=168.00 MHz)
           PLL48(Q)=48.00 MHz (DAT USB 48 MHz (nguon HSE)) | Flash WS: dat=5, toi thieu=5
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 3) Chi dung HSI 16 MHz -&gt; 84 MHz (khong can thach anh)
  Tham so: Fin=16.0 MHz | M=8, N=168, P=4, Q=7 | AHB/1, APB1/2, APB2/1 | WS=2, OD=0
  Ket qua: VCO_in=2.00 MHz | VCO_out=336.00 MHz | SYSCLK=HCLK=84.00 MHz
           PCLK1=42.00 MHz (TIM_APB1=84.00 MHz) | PCLK2=84.00 MHz (TIM_APB2=84.00 MHz)
           PLL48(Q)=48.00 MHz (48 MHz nhung HSI khong du chuan cho USB) | Flash WS: dat=2, toi thieu=2
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 4) BAY 1: Len 180 MHz nhung QUEN tang Flash Wait States (WS=0)
  Tham so: Fin=8.0 MHz | M=4, N=180, P=2, Q=8 | AHB/1, APB1/4, APB2/2 | WS=0, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=360.00 MHz | SYSCLK=HCLK=180.00 MHz
           PCLK1=45.00 MHz (TIM_APB1=90.00 MHz) | PCLK2=90.00 MHz (TIM_APB2=180.00 MHz)
           PLL48(Q)=45.00 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=0, toi thieu=5
  [LOI] FLASH_ACR = 0 WS &lt; 5 WS toi thieu -&gt; CPU doc sai lenh -&gt; HARDFAULT!
  =&gt; KET LUAN: KHONG HOP LE (1 loi)
------------------------------------------------------------------------
Cau hinh: 5) BAY 2: Ep VCO=500 MHz va de APB1/2=125 MHz (vuot spec)
  Tham so: Fin=8.0 MHz | M=4, N=250, P=2, Q=8 | AHB/1, APB1/2, APB2/2 | WS=5, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=500.00 MHz | SYSCLK=HCLK=250.00 MHz
           PCLK1=125.00 MHz (TIM_APB1=250.00 MHz) | PCLK2=125.00 MHz (TIM_APB2=250.00 MHz)
           PLL48(Q)=62.50 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=5, toi thieu=5
  [LOI] VCO_out = 500.00 MHz nam ngoai dai 100..432 MHz (RM0390)!
  [LOI] SYSCLK = 250.00 MHz vuot nguong toi da 180 MHz cua STM32F446RE!
  [LOI] PCLK1 = 125.00 MHz vuot nguong toi da 45 MHz cua APB1!
  [LOI] PCLK2 = 125.00 MHz vuot nguong toi da 90 MHz cua APB2!
  =&gt; KET LUAN: KHONG HOP LE (4 loi)</div>
<p>Notice the super practical real-world engineering trade-off revealed between Configuration 1 and Configuration 2: at <strong>180 MHz</strong>, <code>VCO_out = 360 MHz</code> is NOT evenly divisible by 48 MHz (<code>360 / 48 = 7.5</code>), so if you want USB Full-Speed you either step down slightly to <strong>168 MHz</strong> (<code>VCO = 336 MHz, Q = 7 &rarr; 48.00 MHz</code> exact!) or turn on <code>STM32F446</code>'s dedicated secondary <strong>PLLSAI</strong> for USB!</p>

<h3>3. Peripheral clock gating: why forgetting one RCC bit leaves a peripheral silently dead</h3>
<p>Now we reach the #1 most famous STM32 rite of passage: <strong>"My code compiles cleanly, my wiring is right, yet GPIO / UART / Timer does absolutely nothing!"</strong> Nine times out of ten, the culprit is one missing bit in an <code>RCC</code> clock-enable register.</p>
<p><strong>Inside the silicon — what happens when a peripheral clock bit is 0?</strong> Every hardware register inside <code>GPIOA</code>, <code>TIM2</code>, or <code>USART2</code> is physically built out of <strong>D flip-flops</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">lesson 0.2</a>). A D flip-flop ONLY captures new data from the bus on the <strong>rising edge of its clock pin</strong>. Between the main bus clock and each peripheral sits a glitch-free hardware <strong>clock gate</strong> (conceptually an AND gate controlled by one bit inside <code>RCC-&gt;AHB1ENR</code>, <code>RCC-&gt;APB1ENR</code>, or <code>RCC-&gt;APB2ENR</code>). When that bit is <code>0</code>, the peripheral's clock line is held flat at <code>0 V</code> forever. When the CPU executes <code>GPIOA-&gt;MODER = (GPIOA-&gt;MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10);</code>, the address and data arrive on the AHB1 bus — and <strong>bounce off silently</strong> because zero flip-flops receive a rising clock edge to latch the bits! There is no compiler error, no exception, and reading <code>GPIOA-&gt;MODER</code> back returns <code>0x00000000</code> — only because the clock is off, not because that is the register's content or reset value.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>GPIOA-&gt;MODER = (1UL &lt;&lt; 10);</code> and losing the debugger!</strong> On a real STM32F4, <code>GPIOA-&gt;MODER</code> resets to <code>0xA8000000</code>, not 0: <code>PA13</code>, <code>PA14</code> and <code>PA15</code> start in alternate-function mode for SWD/JTAG. A plain <code>=</code> (with the clock on) turns them into inputs, so SWD disconnects as soon as that line runs and the next flash attempt fails. Always change only your own bits: <code>MODER = (MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10);</code>. Already locked out? Use <strong>connect-under-reset</strong> (in STM32CubeProgrammer pick mode <em>Under reset</em>, with the NRST wire connected): the probe attaches while the bad code has not run yet, then erase and flash the fixed firmware.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;AHB1ENR</code> (High-speed bus, up to 180 MHz)</div><div class="lz-nsub">Clocks <code>GPIOA..GPIOH</code> (bits 0..7), <code>CRC</code> (bit 12), and <strong><code>DMA1 / DMA2</code></strong> (bits 21–22 — you will use these directly in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>!). Note: on older Blue Pill <code>STM32F103</code>, GPIO lives on <code>APB2ENR</code> instead!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;APB1ENR</code> (Low-speed peripheral bus, max 45 MHz)</div><div class="lz-nsub">Clocks general timers <code>TIM2–TIM7</code>, <code>USART2/3</code>, <code>UART4/5</code>, <code>I2C1/2/3</code>, <code>SPI2/3</code>, <code>CAN1/2</code>, and <strong><code>PWR</code></strong> (bit 28, needed for voltage scaling and low-power modes).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;APB2ENR</code> (High-speed peripheral bus, max 90 MHz)</div><div class="lz-nsub">Clocks advanced motor timers <code>TIM1/TIM8</code>, <code>USART1/6</code>, <code>ADC1/2/3</code>, <code>SPI1/4</code>, and the often-forgotten <strong><code>SYSCFG</code></strong> (bit 14, required to route GPIO pins into <code>EXTI</code> external interrupts!).</div></div></div>
</div>
<p><em>Above (when illustrated): silicon cutaway of peripheral clock gating — top panel shows a closed red clock valve blocking clock pulses so CPU writes bounce off and the LED remains dead; bottom panel shows the open emerald valve letting clock pulses latch the register bits and light up the LED.</em></p>

<h4>3.1 Why ST's HAL clock macro has that mysterious <code>tmpreg = READ_BIT(...)</code> line</h4>
<p>If you right-click <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> in STM32CubeIDE and press <em>Go to Definition</em>, you will see this strange 4-line macro inside <code>stm32f4xx_hal_rcc.h</code> (firmware macro — simulated in Demo 03 below):</p>
<pre><code class="language-c"><span class="tok-comment">// Inside STMicroelectronics STM32CubeF4 (Drivers/STM32F4xx_HAL_Driver/Inc/stm32f4xx_hal_rcc.h)</span>
#define __HAL_RCC_GPIOA_CLK_ENABLE() do { &#92;
    __IO uint32_t tmpreg = 0x00U; &#92;
    SET_BIT(RCC-&gt;AHB1ENR, RCC_AHB1ENR_GPIOAEN); &#92;
    <span class="tok-comment">/* Delay after an RCC peripheral clock enabling */</span> &#92;
    tmpreg = READ_BIT(RCC-&gt;AHB1ENR, RCC_AHB1ENR_GPIOAEN); &#92;
    UNUSED(tmpreg); &#92;
} while(0U)</code></pre>
<p>Why on earth does ST create a <code>volatile</code> (<code>__IO</code>) variable <code>tmpreg</code>, read the register it <em>just</em> wrote, and immediately throw the value away with <code>UNUSED(tmpreg)</code>? Because of the <strong>2-cycle RCC peripheral clock enable delay</strong> documented in ST's errata sheets and reference manuals for STM32! A Cortex-M4 CPU runs a write buffer and AHB/APB bus bridge: after the CPU fires the write to <code>RCC-&gt;AHB1ENR</code>, it can rush ahead to the very next instruction (<code>GPIOA-&gt;MODER |= ...</code>) <strong>before</strong> the clock gate inside the silicon finishes opening — causing that first register write to be silently lost! Reading back from the exact same <code>RCC-&gt;AHB1ENR</code> register forces the CPU bus interface to stall until the earlier write physically commits and the clock gate is open. That is also why every serious bare-metal STM32 driver writes <code>(void)RCC-&gt;AHB1ENR;</code> right after enabling any clock!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>SYSCFG</code> clock when wiring an external interrupt (like Nucleo button <code>B1</code> on <code>PC13</code>)!</strong> Beginners turn on <code>GPIOC</code> clock in <code>RCC-&gt;AHB1ENR</code>, configure <code>PC13</code> as input, write <code>SYSCFG-&gt;EXTICR[3]</code> to map <code>EXTI13</code> to Port C, enable <code>NVIC</code> — and pressing the button does NOTHING! Why? Because the pin-to-EXTI multiplexer register lives inside the <strong><code>SYSCFG</code></strong> peripheral on <strong><code>APB2</code></strong> (<code>RCC-&gt;APB2ENR</code> bit 14), NOT inside <code>GPIOC</code>! With <code>SYSCFG</code>'s clock OFF, your write to <code>SYSCFG-&gt;EXTICR[3]</code> vanishes silently and <code>EXTI13</code> stays mapped to default <code>PA13</code>!</p></div>

<p><strong>Step-by-step runnable demo (Demo 03).</strong> Compile and run <code>chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</code> to see a simulated clock gate silently swallowing writes, the 2-cycle pipeline hazard fixed by dummy read-back, the forgotten <code>SYSCFG</code> trap (the model assumes <code>MODER</code> starts at 0; real <code>GPIOA</code> starts at <code>0xA8000000</code>), and an illustrative CMOS dynamic power comparison (<code>P = &alpha; C V&sup2; f</code>):</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</span>
<span class="tok-comment">// Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</span>
<span class="tok-comment">// Run:     ./chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// RCC clock-enable bits on STM32F446RE (RM0390)</span>
#define RCC_AHB1ENR_GPIOAEN   (1UL &lt;&lt; 0U)
#define RCC_AHB1ENR_GPIOCEN   (1UL &lt;&lt; 2U)
#define RCC_APB2ENR_SYSCFGEN  (1UL &lt;&lt; 14U)

typedef struct {
    uint32_t AHB1ENR;
    uint32_t APB1ENR;
    uint32_t APB2ENR;
    int gpioa_clk_ready_cycles; <span class="tok-comment">// models the 2-cycle clock-gate opening latency</span>
} SimRcc;

typedef struct {
    uint32_t MODER;
    uint32_t ODR;
} SimGpio;

typedef struct {
    uint32_t EXTICR4; <span class="tok-comment">// holds EXTI12..EXTI15 (bits [7:4] = EXTI13)</span>
} SimSyscfg;

<span class="tok-comment">// Clock gate model: if clock is OFF or still opening, register writes are silently ignored</span>
static void hw_write_gpioa_moder(const SimRcc *rcc, SimGpio *gpioa, uint32_t val) {
    if ((rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) &amp;&amp; rcc-&gt;gpioa_clk_ready_cycles == 0) {
        gpioa-&gt;MODER = val;
    }
}

// With the clock gated off, a register read returns 0 (whatever the register holds)
static uint32_t hw_read_gpioa_moder(const SimRcc *rcc, const SimGpio *gpioa) {
    return (rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) ? gpioa-&gt;MODER : 0U;
}

// Read-modify-write: change only PA5 (bits [11:10]), keep PA13/PA14 (SWD) untouched
static void set_pa5_output(const SimRcc *rcc, SimGpio *gpioa) {
    uint32_t v = hw_read_gpioa_moder(rcc, gpioa);
    hw_write_gpioa_moder(rcc, gpioa, (v &amp; ~(3UL &lt;&lt; 10U)) | (1UL &lt;&lt; 10U));
}

static void hw_write_gpioa_odr(const SimRcc *rcc, SimGpio *gpioa, uint32_t val) {
    if ((rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) &amp;&amp; rcc-&gt;gpioa_clk_ready_cycles == 0) {
        gpioa-&gt;ODR = val;
    }
}

static void hw_write_syscfg_exticr4(const SimRcc *rcc, SimSyscfg *syscfg, uint32_t val) {
    if (rcc-&gt;APB2ENR &amp; RCC_APB2ENR_SYSCFGEN) {
        syscfg-&gt;EXTICR4 = val;
    }
}

<span class="tok-comment">// Dummy read-back forces the CPU bus interface to stall until the clock gate is open</span>
static uint32_t rcc_dummy_readback(SimRcc *rcc) {
    rcc-&gt;gpioa_clk_ready_cycles = 0;
    return rcc-&gt;AHB1ENR;
}

int main(void) {
    printf("=== DEMO 03: QUEN BAT CLOCK = NGOAI VI CHET, TRE 2 CHU KY &amp; TIET KIEM DIEN ===&#92;n&#92;n");

    SimRcc rcc = {0, 0, 0, 0};
    SimGpio gpioa = {0, 0};
    SimSyscfg syscfg = {0};

    puts("(Mo phong gia dinh MODER ban dau = 0; chip that: GPIOA-&gt;MODER reset = 0xA8000000 cho SWD/JTAG)&#92;n");

    <span class="tok-comment">// [1] Forgot to enable RCC-&gt;AHB1ENR before configuring PA5</span>
    printf("[1] Quen bat clock GPIOA (RCC-&gt;AHB1ENR = 0x%08X):&#92;n", rcc.AHB1ENR);
    set_pa5_output(&amp;rcc, &amp;gpioa);
    hw_write_gpioa_odr(&amp;rcc, &amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Sau khi ghi MODER &amp; ODR -&gt; MODER=0x%08X, ODR=0x%04X -&gt; LED=%s (khong bao loi!)&#92;n&#92;n",
           gpioa.MODER, gpioa.ODR, (gpioa.ODR &amp; (1UL &lt;&lt; 5U)) ? "SANG" : "TAT CHET");

    <span class="tok-comment">// [2] 2-cycle clock-enable latency vs HAL dummy read-back</span>
    printf("[2] Bat GPIOAEN nhung truy cap ngay chu ky ke tiep vs co dummy read-back:&#92;n");
    rcc.AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
    rcc.gpioa_clk_ready_cycles = 2;
    set_pa5_output(&amp;rcc, &amp;gpioa);
    printf("  Khong read-back (chu ky 0): MODER=0x%08X (bi hut lenh ghi!)&#92;n", gpioa.MODER);

    uint32_t tmpreg = rcc_dummy_readback(&amp;rcc);
    (void)tmpreg;
    set_pa5_output(&amp;rcc, &amp;gpioa);
    hw_write_gpioa_odr(&amp;rcc, &amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Co READ_BIT(RCC-&gt;AHB1ENR) : MODER=0x%08X, ODR=0x%04X -&gt; LED=%s!&#92;n&#92;n",
           gpioa.MODER, gpioa.ODR, (gpioa.ODR &amp; (1UL &lt;&lt; 5U)) ? "SANG" : "TAT");

    <span class="tok-comment">// [3] Forgotten SYSCFG clock trap for PC13 external interrupt (EXTI13)</span>
    printf("[3] Bay quen bat clock SYSCFG (APB2 bit 14) cho nut nhan ngat PC13:&#92;n");
    rcc.AHB1ENR |= RCC_AHB1ENR_GPIOCEN;
    hw_write_syscfg_exticr4(&amp;rcc, &amp;syscfg, (2UL &lt;&lt; 4U)); <span class="tok-comment">// 0x2 = Port C for EXTI13</span>
    printf("  Chi bat GPIOC (quen SYSCFG): EXTICR4=0x%04X -&gt; EXTI13 van noi PA13 (nut PC13 CHET!)&#92;n",
           syscfg.EXTICR4);
    rcc.APB2ENR |= RCC_APB2ENR_SYSCFGEN;
    hw_write_syscfg_exticr4(&amp;rcc, &amp;syscfg, (2UL &lt;&lt; 4U));
    printf("  Da bat them SYSCFGEN       : EXTICR4=0x%04X -&gt; EXTI13 da noi PC13 (CHAY DUNG!)&#92;n&#92;n",
           syscfg.EXTICR4);

    <span class="tok-comment">// [4] Illustrative CMOS dynamic power model: P_dyn = alpha * C * V^2 * f</span>
    printf("[4] Mo hinh minh hoa cong suat dong CMOS P = alpha * C * V^2 * f (V = 3.3 V):&#92;n");
    printf("    (Gia dinh: loi CPU = 40 pF, moi ngoai vi hoat dong = 4 pF, tong 25 ngoai vi)&#92;n");
    const double vdd = 3.3;
    const double c_core_pf = 40.0;
    const double c_periph_pf = 4.0;
    const struct {
        const char *mode;
        double f_mhz;
        int active_periphs;
    } power_cases[] = {
        { "Bat tat ca 25 ngoai vi @ 180 MHz ", 180.0, 25 },
        { "Clock gating (chi 3 ngoai vi) @ 180 MHz", 180.0, 3 },
        { "Clock gating (3 ngoai vi) @ 16 MHz HSI ",  16.0, 3 },
    };
    double base_mw = 0.0;
    for (size_t i = 0; i &lt; sizeof(power_cases) / sizeof(power_cases[0]); i++) {
        double c_total_f = (c_core_pf + power_cases[i].active_periphs * c_periph_pf) * 1e-12;
        double f_hz = power_cases[i].f_mhz * 1e6;
        double p_mw = c_total_f * vdd * vdd * f_hz * 1000.0;
        if (i == 0) base_mw = p_mw;
        double save_pct = (1.0 - p_mw / base_mw) * 100.0;
        printf("  %-40s | P_dyn = %6.2f mW | Giam: %5.1f%%&#92;n",
               power_cases[i].mode, p_mw, save_pct);
    }

    return 0;
}</code></pre>
<div class="out">=== DEMO 03: QUEN BAT CLOCK = NGOAI VI CHET, TRE 2 CHU KY &amp; TIET KIEM DIEN ===

(Mo phong gia dinh MODER ban dau = 0; chip that: GPIOA-&gt;MODER reset = 0xA8000000 cho SWD/JTAG)

[1] Quen bat clock GPIOA (RCC-&gt;AHB1ENR = 0x00000000):
  Sau khi ghi MODER &amp; ODR -&gt; MODER=0x00000000, ODR=0x0000 -&gt; LED=TAT CHET (khong bao loi!)

[2] Bat GPIOAEN nhung truy cap ngay chu ky ke tiep vs co dummy read-back:
  Khong read-back (chu ky 0): MODER=0x00000000 (bi hut lenh ghi!)
  Co READ_BIT(RCC-&gt;AHB1ENR) : MODER=0x00000400, ODR=0x0020 -&gt; LED=SANG!

[3] Bay quen bat clock SYSCFG (APB2 bit 14) cho nut nhan ngat PC13:
  Chi bat GPIOC (quen SYSCFG): EXTICR4=0x0000 -&gt; EXTI13 van noi PA13 (nut PC13 CHET!)
  Da bat them SYSCFGEN       : EXTICR4=0x0020 -&gt; EXTI13 da noi PC13 (CHAY DUNG!)

[4] Mo hinh minh hoa cong suat dong CMOS P = alpha * C * V^2 * f (V = 3.3 V):
    (Gia dinh: loi CPU = 40 pF, moi ngoai vi hoat dong = 4 pF, tong 25 ngoai vi)
  Bat tat ca 25 ngoai vi @ 180 MHz         | P_dyn = 274.43 mW | Giam:   0.0%
  Clock gating (chi 3 ngoai vi) @ 180 MHz  | P_dyn = 101.93 mW | Giam:  62.9%
  Clock gating (3 ngoai vi) @ 16 MHz HSI   | P_dyn =   9.06 mW | Giam:  96.7%</div>

<h3>4. Calculating real frequencies: the Timer &times;2 rule, UART BRR, and the HSE_VALUE mismatch trap</h3>
<p>Once your clock tree is running and your peripheral clock gate is open, you must calculate exact divider values for timers (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>) and UART (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">lesson 10.1</a>). Three real-world formulas — and two infamous bugs — separate beginners from seasoned STM32 engineers:</p>

<h4>4.1 The infamous STM32 Timer &times;2 rule (<code>RM0390</code>)</h4>
<p>Look closely at the Clock Configuration tab in STM32CubeMX and you will spot a sneaky little <code>&times;2</code> multiplier right in front of the timer buses:</p>
<ul>
<li>If the APB prescaler is <strong><code>/1</code></strong> (no division), timers on that bus receive <strong><code>1 &times; PCLK</code></strong>.</li>
<li>If the APB prescaler is <strong><code>/2, /4, /8,</code> or <code>/16</code></strong> (anything other than <code>/1</code>), hardware automatically feeds timers <strong><code>2 &times; PCLK</code></strong>! (This is the default behavior when <code>RCC-&gt;DCKCFGR.TIMPRE = 0</code> on STM32F446.)</li>
</ul>
<p>Check what that means on <code>STM32F446RE</code> at <strong>180 MHz</strong> (<code>APB1 = /4 &rarr; PCLK1 = 45 MHz</code>, <code>APB2 = /2 &rarr; PCLK2 = 90 MHz</code>): <code>USART2</code> on APB1 receives <strong>45 MHz</strong>, while <code>TIM2</code> on that <em>exact same APB1 bus</em> receives <code>2 &times; 45 =</code> <strong>90 MHz</strong>! Likewise, <code>USART1</code> on APB2 receives <strong>90 MHz</strong>, while <code>TIM1</code> receives <code>2 &times; 90 =</code> <strong>180 MHz</strong>! Plug the wrong clock into <code>f_update = f_TIM_CLK / ((PSC + 1) &times; (ARR + 1))</code>, and your PWM or servo pulse runs at <strong>double speed</strong>!</p>

<h4>4.2 Calculating STM32F4 <code>USART-&gt;BRR</code> (Baud Rate Register)</h4>
<p>With standard 16&times; oversampling (<code>OVER8 = 0</code>), STM32F4 computes baud rate using a 12-bit integer mantissa and a 4-bit fractional part packed into <code>USART-&gt;BRR</code>: <code>USARTDIV = f_PCLK / (16 &times; Baud)</code>, where <code>BRR = (mantissa &lt;&lt; 4) | fraction</code> (with <code>fraction = round(remainder &times; 16)</code>). Because <code>USART2</code> sits on <code>APB1</code> (<code>45 MHz</code>) and <code>USART1</code> sits on <code>APB2</code> (<code>90 MHz</code>), the <em>same</em> <code>115200 bps</code> requires a completely different <code>BRR</code> value on each UART!</p>

<h4>4.3 The <code>HSE_VALUE</code> mismatch trap &amp; measuring real clocks safely via <code>MCO1</code></h4>
<p>Suppose you write firmware for a <code>NUCLEO-F446RE</code> (<code>HSE_VALUE = 8,000,000</code> in <code>stm32f4xx_hal_conf.h</code>), then flash that binary onto a custom PCB (or Black Pill board) soldered with a <strong>25 MHz crystal</strong> without updating <code>HSE_VALUE</code> and <code>PLLM</code>. To isolate the effect, first assume <code>SYSCLK</code> is taken <strong>straight from HSE, with no PLL</strong>. The microcontroller has NO way to "read" the number printed on the crystal's metal lid! Software blindly calculates <code>SysTick</code> and <code>USART-&gt;BRR</code> assuming 8 MHz while silicon runs <code>25 / 8 = 3.125&times;</code> faster — so <code>HAL_Delay(1000)</code> finishes in <strong>320 ms</strong>, UART transmits at <strong>360,000 bps</strong> (total gibberish!).</p>
<p><strong>With the PLL it is a different failure.</strong> Keep <code>PLLM = 4</code>: <code>VCO_in = 25 / 4 = 6.25 MHz</code> (allowed 1–2 MHz) and <code>VCO = 6.25 &times; 180 = 1125 MHz</code> (maximum 432 MHz). The PLL cannot be expected to run at a neat 3.125&times; the planned speed: it may never lock (the code hangs waiting for <code>PLLRDY</code>) or the chip behaves unpredictably. So the 320 ms and 360,000 bps figures do not apply to this case.</p>
<p><strong>A hypothetical scenario (not a real incident).</strong> A team moves its firmware to a new board with a different crystal. It compiles and the LED blinks, so it ships; only at the customer does the serial log turn out to be garbage. One clock measurement on the first board would have caught it: <strong>code that compiles says nothing about the real frequency</strong>. You never probe the crystal pins; you route an internal clock to <strong><code>PA8 (MCO1 — Microcontroller Clock Output 1)</code></strong>, with a prescaler of <strong>1, 2, 3, 4 or 5</strong>, and measure it there (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>).</p>
<table><thead><tr><th>MCO1 output</th><th>Frequency</th><th>Instrument</th><th>Does it check the PLL?</th></tr></thead><tbody>
<tr><td><code>PLLCLK / 4</code></td><td>45 MHz (at 180 MHz)</td><td>Oscilloscope with enough bandwidth (100 MHz or more is a sensible choice)</td><td>Yes</td></tr>
<tr><td><code>HSI / 4</code></td><td>4 MHz</td><td>Cheap 24 MHz logic analyzer is enough</td><td>No: HSI does not pass through the PLL or HSE</td></tr>
<tr><td><code>LSE</code> (after enabling LSE)</td><td>32.768 kHz</td><td>Cheap logic analyzer</td><td>No: only checks LSE</td></tr>
</tbody></table>

<div class="callout danger"><p><strong>Electrical &amp; measurement safety warning:</strong> (1) STM32 clock and MCO pins run at <strong>3.3 V logic</strong> — never connect 5 V signals or touch <strong>220 V AC mains</strong> with an oscilloscope ground clip (a grounded oscilloscope clip touched to AC live causes a violent short circuit!). (2) <strong>Never touch a 1&times; oscilloscope probe directly onto <code>OSC_IN / OSC_OUT</code> crystal pins!</strong> A crystal circuit operates with tiny 10–20 pF load capacitors; a 1&times; probe adds roughly 80–100 pF of capacitance right across the crystal and will <strong>immediately stop the crystal from oscillating</strong> (making you falsely think the crystal is dead!). Always measure clocks from the buffered <code>MCO1</code> (<code>PA8</code>) output pin instead.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — hardcoding <code>45000000UL</code> or forgetting the Timer &times;2 rule when clock settings change!</strong> A teammate later lowers <code>SYSCLK</code> from 180 MHz to 84 MHz to save battery, and suddenly every hardcoded timer and UART driver breaks silently. Never hardcode bus frequencies inside drivers — always query <code>HAL_RCC_GetPCLK1Freq()</code> / <code>HAL_RCC_GetPCLK2Freq()</code> at runtime (and check <code>(RCC-&gt;CFGR &amp; RCC_CFGR_PPRE1) != RCC_CFGR_PPRE1_DIV1</code> to apply the Timer &times;2 rule cleanly!).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Is the RCC clock bit = 1?</span><span class="lz-d">Inspect <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> (including <code>SYSCFG</code> for EXTI and <code>PWR</code> for voltage scaling).</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">Does <code>HSE_VALUE</code> match the crystal?</span><span class="lz-d">Verify the real MHz printed on your PCB crystal matches <code>HSE_VALUE</code> in <code>stm32f4xx_hal_conf.h</code> and CubeMX input frequency.</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Check APB prescaler &amp; Timer &times;2</span><span class="lz-d">Confirm which bus (APB1 vs APB2) owns your peripheral and remember timers double when APB prescaler &gt; 1.</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Measure <code>MCO1</code> on <code>PA8</code></span><span class="lz-d">To check the PLL, output <code>PLLCLK / 4</code> (45 MHz) and use an oscilloscope with enough bandwidth; a 24 MHz logic analyzer can only check <code>HSI / 4</code> or <code>LSE</code>.</span></div>
</div>

<p><strong>Step-by-step runnable demo (Demo 04).</strong> Run <code>node chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</code> to see the Timer &times;2 bug in action, compute exact <code>USART-&gt;BRR</code> hex values for <code>USART1</code> and <code>USART2</code>, and watch the <code>HSE_VALUE</code> mismatch (SYSCLK straight from HSE) wreck both <code>HAL_Delay()</code> and UART baud rate:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</span>
<span class="tok-comment">// Run: node chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</span>

const SYSCLK_HZ = 180_000_000;
const APB1_PRE = 4;
const APB2_PRE = 2;
const PCLK1_HZ = SYSCLK_HZ / APB1_PRE; <span class="tok-comment">// 45 MHz</span>
const PCLK2_HZ = SYSCLK_HZ / APB2_PRE; <span class="tok-comment">// 90 MHz</span>
const TIM_APB1_HZ = APB1_PRE === 1 ? PCLK1_HZ : PCLK1_HZ * 2; <span class="tok-comment">// 90 MHz</span>
const TIM_APB2_HZ = APB2_PRE === 1 ? PCLK2_HZ : PCLK2_HZ * 2; <span class="tok-comment">// 180 MHz</span>

console.log('=== DEMO 04: TINH TAN SO TIMER (QUY TAC x2), UART BRR &amp; BAY SAI HSE_VALUE ===&#92;n');

<span class="tok-comment">// [1] Timer x2 trap on APB1/APB2</span>
console.log('[1] Bay quen quy tac Timer x2 (SYSCLK=180 MHz, APB1=/4 -&gt; PCLK1=45 MHz, TIM_APB1=90 MHz):');
const targetHz = 1000;
const wrongPsc = 44;   <span class="tok-comment">// developer assumed TIM2 gets 45 MHz</span>
const arr = 999;
const actualWrongHz = TIM_APB1_HZ / ((wrongPsc + 1) * (arr + 1));
const rightPsc = 89;   <span class="tok-comment">// correct: TIM2 gets 90 MHz</span>
const actualRightHz = TIM_APB1_HZ / ((rightPsc + 1) * (arr + 1));

console.log(&#96;  Muon TIM2 chay &#36;{targetHz} Hz:&#96;);
console.log(&#96;  - Tinh NHAM theo PCLK1=45 MHz (PSC=&#36;{wrongPsc}, ARR=&#36;{arr}) -&gt; That te chay &#36;{actualWrongHz.toFixed(2)} Hz (NHANH GAP DOI!)&#96;);
console.log(&#96;  - Tinh DUNG theo TIM_APB1=90 MHz (PSC=&#36;{rightPsc}, ARR=&#36;{arr}) -&gt; That te chay &#36;{actualRightHz.toFixed(2)} Hz (CHUAN!)&#96;);

const tim1Psc = 179;
const tim1Hz = TIM_APB2_HZ / ((tim1Psc + 1) * (arr + 1));
console.log(&#96;  - TIM1 tren APB2 (/2 -&gt; TIM_APB2=180 MHz, PSC=&#36;{tim1Psc}, ARR=&#36;{arr}) -&gt; Chay &#36;{tim1Hz.toFixed(2)} Hz&#92;n&#96;);

<span class="tok-comment">// [2] Calculate STM32F4 USART-&gt;BRR register (OVER8 = 0, 16x oversampling)</span>
function calcUsartBrr(pclkHz, baud) {
  const usartDiv = pclkHz / (16 * baud);
  let mantissa = Math.floor(usartDiv);
  let fraction = Math.round((usartDiv - mantissa) * 16);
  if (fraction === 16) {
    mantissa += 1;
    fraction = 0;
  }
  const brr = (mantissa &lt;&lt; 4) | (fraction &amp; 0x0f);
  const actualDiv = mantissa + fraction / 16;
  const actualBaud = pclkHz / (16 * actualDiv);
  const errPct = ((actualBaud - baud) / baud) * 100;
  return { brr, mantissa, fraction, actualBaud, errPct };
}

console.log('[2] Thanh ghi USART-&gt;BRR tren STM32F446RE (OVER8 = 0, 16x oversampling):');
const uartList = [
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 9600 },
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 115200 },
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 921600 },
  { name: 'USART1 (APB2 = 90 MHz)', pclk: PCLK2_HZ, baud: 115200 },
  { name: 'USART1 (APB2 = 90 MHz)', pclk: PCLK2_HZ, baud: 921600 },
];
for (const u of uartList) {
  const r = calcUsartBrr(u.pclk, u.baud);
  console.log(
    &#96;  &#36;{u.name} @ &#36;{String(u.baud).padStart(6)} bps | BRR=0x&#36;{r.brr.toString(16).toUpperCase().padStart(4, '0')} (M=&#36;{r.mantissa}, F=&#36;{r.fraction}) | Thuc=&#36;{r.actualBaud.toFixed(1)} bps | Sai so=&#36;{r.errPct &gt;= 0 ? '+' : ''}&#36;{r.errPct.toFixed(3)}%&#96;
  );
}

<span class="tok-comment">// [3] HSE_VALUE mismatch trap: 8 MHz firmware flashed onto a 25 MHz crystal PCB</span>
console.log('&#92;n[3] Bay lech HSE_VALUE, SYSCLK lay THANG tu HSE, khong PLL (code tuong 8 MHz, board gan 25 MHz):');
const swHseHz = 8_000_000;
const hwHseHz = 25_000_000;
const ratio = hwHseHz / swHseHz;
const swDelayMs = 1000;
const realDelayMs = swDelayMs / ratio;
const swBaud = 115200;
const realBaud = swBaud * ratio;
const baudErrPct = (ratio - 1) * 100;

console.log(&#96;  Ti le sai lech phan cung / phan mem : &#36;{hwHseHz / 1e6} MHz / &#36;{swHseHz / 1e6} MHz = &#36;{ratio.toFixed(3)}x&#96;);
console.log(&#96;  HAL_Delay(&#36;{swDelayMs}) thuc te chi cho     : &#36;{realDelayMs.toFixed(1)} ms (nhanh gap &#36;{ratio.toFixed(3)} lan!)&#96;);
console.log(&#96;  USART2 dat &#36;{swBaud} bps thuc te phat : &#36;{realBaud.toFixed(0)} bps (sai so +&#36;{baudErrPct.toFixed(1)}% -&gt; in toan ky tu rac!)&#96;);
console.log(&#96;  Neu thay vao do dung PLL (M=4, N=180): VCO_in = &#36;{hwHseHz / 4 / 1e6} MHz (cho phep 1..2), VCO = &#36;{(hwHseHz / 4 / 1e6) * 180} MHz (toi da 432)&#96;);
console.log('  -&gt; PLL ngoai spec: co the khong khoa (ket o vong cho PLLRDY) hoac chay sai; KHONG suy ra duoc 320 ms / 360000 bps.');</code></pre>
<div class="out">=== DEMO 04: TINH TAN SO TIMER (QUY TAC x2), UART BRR &amp; BAY SAI HSE_VALUE ===

[1] Bay quen quy tac Timer x2 (SYSCLK=180 MHz, APB1=/4 -&gt; PCLK1=45 MHz, TIM_APB1=90 MHz):
  Muon TIM2 chay 1000 Hz:
  - Tinh NHAM theo PCLK1=45 MHz (PSC=44, ARR=999) -&gt; That te chay 2000.00 Hz (NHANH GAP DOI!)
  - Tinh DUNG theo TIM_APB1=90 MHz (PSC=89, ARR=999) -&gt; That te chay 1000.00 Hz (CHUAN!)
  - TIM1 tren APB2 (/2 -&gt; TIM_APB2=180 MHz, PSC=179, ARR=999) -&gt; Chay 1000.00 Hz

[2] Thanh ghi USART-&gt;BRR tren STM32F446RE (OVER8 = 0, 16x oversampling):
  USART2 (APB1 = 45 MHz) @   9600 bps | BRR=0x1250 (M=293, F=0) | Thuc=9599.0 bps | Sai so=-0.011%
  USART2 (APB1 = 45 MHz) @ 115200 bps | BRR=0x0187 (M=24, F=7) | Thuc=115089.5 bps | Sai so=-0.096%
  USART2 (APB1 = 45 MHz) @ 921600 bps | BRR=0x0031 (M=3, F=1) | Thuc=918367.3 bps | Sai so=-0.351%
  USART1 (APB2 = 90 MHz) @ 115200 bps | BRR=0x030D (M=48, F=13) | Thuc=115236.9 bps | Sai so=+0.032%
  USART1 (APB2 = 90 MHz) @ 921600 bps | BRR=0x0062 (M=6, F=2) | Thuc=918367.3 bps | Sai so=-0.351%

[3] Bay lech HSE_VALUE, SYSCLK lay THANG tu HSE, khong PLL (code tuong 8 MHz, board gan 25 MHz):
  Ti le sai lech phan cung / phan mem : 25 MHz / 8 MHz = 3.125x
  HAL_Delay(1000) thuc te chi cho     : 320.0 ms (nhanh gap 3.125 lan!)
  USART2 dat 115200 bps thuc te phat : 360000 bps (sai so +212.5% -&gt; in toan ky tu rac!)
  Neu thay vao do dung PLL (M=4, N=180): VCO_in = 6.25 MHz (cho phep 1..2), VCO = 1125 MHz (toi da 432)
  -&gt; PLL ngoai spec: co the khong khoa (ket o vong cho PLLRDY) hoac chay sai; KHONG suy ra duoc 320 ms / 360000 bps.</div>

<h3>🔌 Try it in a simulator</h3>
<p>You do not need an STM32 board to practise reading clock registers. Open <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Raspberry Pi Pico</a> (no login needed to run a new project). The RP2040 is an <strong>ARM Cortex-M0+</strong> chip with a 12 MHz crystal (XOSC) and a <strong>System PLL</strong> (<code>PLL_SYS</code> at <code>0x40028000</code>) using the same pre-divider / multiplier / post-divider idea as STM32. Its <code>RESETS</code> block (<code>0x4000C000</code>) only holds peripherals in <strong>reset</strong>; it is <strong>not</strong> the clock switch. On the RP2040, clock gating lives in the <code>CLOCKS</code> block, registers <code>WAKE_EN</code> / <code>SLEEP_EN</code>.</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>Connects to (Pi Pico)</th></tr></thead>
<tbody>
<tr><td>LED (Anode, long leg)</td><td><code>A</code></td><td>One leg of <code>220 &Omega;</code> resistor</td></tr>
<tr><td><code>220 &Omega;</code> resistor</td><td>Other leg</td><td><code>GP15</code></td></tr>
<tr><td>LED (Cathode, flat side)</td><td><code>C</code></td><td><code>GND</code></td></tr>
<tr><td>Serial Monitor (built-in)</td><td>Default template</td><td><code>GP0 (TX)</code> / <code>GP1 (RX)</code> via <code>Serial1</code></td></tr>
</tbody>
</table>
<p>Paste this sketch into Wokwi and press <strong>Start Simulation</strong>. It was compiled successfully with PlatformIO (<code>platform = raspberrypi</code>, Arduino framework), but <strong>it has not been run in Wokwi</strong> while writing this lesson, so no output is shown here:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Runs on Wokwi Pi Pico (https://wokwi.com/projects/new/pi-pico — ARM Cortex-M0+ RP2040)</span>
#include &lt;stdint.h&gt;

<span class="tok-comment">// RP2040 Datasheet Section 2.18.4 (PLL_SYS) and Section 2.14.3 (RESETS)</span>
#define PLL_SYS_CS         (*(volatile uint32_t *)0x40028000UL)
#define PLL_SYS_FBDIV_INT  (*(volatile uint32_t *)0x40028008UL)
#define PLL_SYS_PRIM       (*(volatile uint32_t *)0x4002800CUL)
#define RESETS_RESET_DONE  (*(volatile uint32_t *)0x4000C008UL)

const int LED_PIN = 15;

void setup() {
  Serial1.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  <span class="tok-comment">// 1. Read live PLL_SYS hardware registers (external crystal XOSC = 12 MHz)</span>
  uint32_t cs    = PLL_SYS_CS;
  uint32_t fbdiv = PLL_SYS_FBDIV_INT &amp; 0xFFFU;
  uint32_t prim  = PLL_SYS_PRIM;

  uint32_t refdiv   = cs &amp; 0x3FU;
  uint32_t locked   = (cs &gt;&gt; 31U) &amp; 1U;
  uint32_t postdiv1 = (prim &gt;&gt; 16U) &amp; 0x7U;
  uint32_t postdiv2 = (prim &gt;&gt; 12U) &amp; 0x7U;

  <span class="tok-comment">// Guard: an unmodelled register may read 0 or 0xFFFFFFFF -&gt; never divide by 0</span>
  bool valid = cs != 0xFFFFFFFFUL &amp;&amp; prim != 0xFFFFFFFFUL &amp;&amp;
               refdiv != 0 &amp;&amp; postdiv1 != 0 &amp;&amp; postdiv2 != 0;

  Serial1.println("=== RP2040 PLL_SYS &amp; RESETS INSPECTOR ===");
  Serial1.print("XOSC = 12 MHz | LOCK = "); Serial1.print(locked);
  Serial1.print(" | REFDIV = ");           Serial1.print(refdiv);
  Serial1.print(" | FBDIV = ");            Serial1.print(fbdiv);
  Serial1.print(" | POSTDIV1/2 = ");       Serial1.print(postdiv1);
  Serial1.print("/");                      Serial1.println(postdiv2);
  if (valid) {
    uint32_t vco_mhz = (12U / refdiv) * fbdiv;
    uint32_t sys_mhz = vco_mhz / (postdiv1 * postdiv2);
    Serial1.print("VCO = ");                 Serial1.print(vco_mhz);
    Serial1.print(" MHz -&gt; SYSCLK = ");      Serial1.print(sys_mhz);
    Serial1.println(" MHz");
  } else {
    Serial1.println("PLL registers not usable here (0 or 0xFFFFFFFF) -&gt; skip math");
  }

  <span class="tok-comment">// 2. Inspect which peripherals are out of reset (1 = reset released; says nothing about the clock)</span>
  uint32_t done = RESETS_RESET_DONE;
  Serial1.print("RESETS_DONE = 0x");       Serial1.println(done, HEX);
  Serial1.print("  IO_BANK0 (bit 5)  = "); Serial1.println((done &gt;&gt; 5U) &amp; 1U);
  Serial1.print("  TIMER    (bit 21) = "); Serial1.println((done &gt;&gt; 21U) &amp; 1U);
  Serial1.print("  UART0    (bit 22) = "); Serial1.println((done &gt;&gt; 22U) &amp; 1U);
}

void loop() {
  uint32_t t0 = micros();
  digitalWrite(LED_PIN, HIGH);
  delay(250);
  digitalWrite(LED_PIN, LOW);
  delay(250);
  uint32_t elapsed = micros() - t0;
  Serial1.print("1 blink period = ");
  Serial1.print(elapsed);
  Serial1.println(" us (expected ~500000 us)");
}</code></pre>
<p><strong>How to read what you get (compare, do not assume):</strong> if <code>LOCK = 1</code> and the dividers are non-zero, check the arithmetic by hand — for example a core that asks for 125 MHz from 12 MHz would use <code>12 &times; 125 / 6 / 2</code>. If you read 0 or <code>0xFFFFFFFF</code>, the simulator is not providing that register; the sketch then skips the division, and this tells you nothing about a real chip. A <code>1</code> in <code>RESETS_DONE</code> means only "this peripheral has left reset", <strong>not</strong> "its clock is running". A simulator may also report these bits as constants, so confirm register behaviour on real hardware. The LED on <code>GP15</code> should blink with a period of about 0.5 s.</p>
<p><strong>If you later have a real <code>NUCLEO-F446RE</code> board and a 24 MHz logic analyzer:</strong> paste this HAL call inside <code>/* USER CODE BEGIN 2 */</code> to put <code>HSI / 4 = 4 MHz</code> on <code>PA8 (MCO1)</code>. It checks your measuring setup and the HSI, <strong>not the PLL</strong>; for the PLL use <code>PLLCLK / 4</code> (45 MHz) and an oscilloscope.</p>
<pre><code class="language-c"><span class="tok-comment">// Real NUCLEO-F446RE hardware only — exports HSI (16 MHz) / 4 = 4 MHz onto PA8 (MCO1) for a 24 MHz logic analyzer</span>
HAL_RCC_MCOConfig(RCC_MCO1, RCC_MCO1SOURCE_HSI, RCC_MCODIV_4);</code></pre>

<h3>How companies do it in production</h3>
<ul>
<li><strong>Never hardcode clock numbers inside peripheral drivers:</strong> Production firmware calls <code>HAL_RCC_GetPCLK1Freq()</code> / <code>HAL_RCC_GetPCLK2Freq()</code> (or a thin <code>bsp_clock.h</code> query) so changing <code>SYSCLK</code> for a low-power variant automatically recalculates every UART baud rate and timer prescaler.</li>
<li><strong>Lock down <code>HSE_VALUE</code> in the build system:</strong> Teams pass <code>-DHSE_VALUE=8000000U</code> (or <code>25000000U</code>) directly from CMake/Makefile per hardware board revision and add a <code>_Static_assert</code> check so nobody accidentally flashes a Nucleo 8 MHz binary onto a 25 MHz production PCB.</li>
<li><strong>Hardware Design Validation Test (DVT) for <code>CSS</code> &amp; <code>MCO</code>:</strong> On PCB Rev A, hardware engineers bring <code>MCO1 (PA8)</code> out to a tiny test pad so firmware can measure exact crystal ppm error and verify PLL frequencies without touching the crystal pins. During safety validation on industrial/motor boards, engineers intentionally short the crystal with tweezers to confirm <code>CSS</code> triggers <code>NMI_Handler()</code>, switches to <code>HSI</code>, and safely disables power stages!</li>
<li><strong>Power-budget clock gating:</strong> In battery IoT products (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>), teams audit every bit of <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> before shipping and explicitly disable ADC, timers, and UART clocks whenever those peripherals go idle.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"You wrote bare-metal STM32 code to blink an LED on <code>PA5</code>. It compiles with zero warnings, flashes cleanly, and your wiring is right — yet the LED never lights up and reading <code>GPIOA-&gt;MODER</code> in the debugger shows <code>0x00000000</code>. What is your first suspect?"</strong><br><em>Answer:</em> The <code>GPIOA</code> peripheral clock gate in <code>RCC-&gt;AHB1ENR</code> (bit 0) was never enabled (or was enabled without waiting for the 2-cycle pipeline delay via a dummy read-back). Because STM32 disables peripheral clocks at reset to save CMOS dynamic power, writes to an unclocked peripheral are silently ignored. The 0 you read is only because the clock is off: the real reset value of <code>GPIOA-&gt;MODER</code> is <code>0xA8000000</code>, so after enabling the clock use read-modify-write, <code>MODER = (MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10)</code>, or you lose SWD.</li>
<li><strong>"An <code>STM32F446RE</code> runs at <code>SYSCLK = 180 MHz</code> with <code>APB1 = /4</code> and <code>APB2 = /2</code>. What clock frequency feeds <code>USART2</code> (APB1) vs <code>TIM2</code> (APB1) vs <code>TIM1</code> (APB2)?"</strong><br><em>Answer:</em> <code>PCLK1 = 180 / 4 = 45 MHz</code>, so <code>USART2</code> gets <strong>45 MHz</strong>. Because <code>APB1_PRE &gt; 1</code>, the STM32 Timer &times;2 rule applies (default <code>TIMPRE = 0</code>), so <code>TIM2</code> gets <code>2 &times; 45 =</code> <strong>90 MHz</strong>. On APB2, <code>PCLK2 = 90 MHz</code> and <code>APB2_PRE &gt; 1</code>, so <code>TIM1</code> gets <code>2 &times; 90 =</code> <strong>180 MHz</strong>.</li>
<li><strong>"What happens if your startup code switches <code>SYSCLK</code> from 16 MHz HSI up to 180 MHz PLL <em>before</em> raising <code>FLASH-&gt;ACR</code> Wait States?"</strong><br><em>Answer:</em> NOR Flash cannot deliver instructions within a single 5.56 ns cycle at 180 MHz, so the CPU fetches corrupted opcodes and immediately crashes into <code>HardFault</code>. You must raise <code>FLASH-&gt;ACR</code> to 5 Wait States (at 2.7–3.6 V) <em>before</em> switching <code>SYSCLK</code> up — and reverse the order when slowing down.</li>
<li><strong>"When do you need an external <code>HSE</code> crystal instead of internal <code>HSI</code>, and how should you measure your MCU's clock on an oscilloscope?"</strong><br><em>Answer:</em> Use <code>HSE</code> whenever tight frequency accuracy is required — USB Full-Speed (&plusmn;0.25%), CAN bus, high-speed UART over wide temperatures, or accurate timing — because internal RC oscillators drift several percent with temperature. Measure the clock via the buffered <strong><code>MCO1 (PA8)</code></strong> output pin, NEVER by touching a 1&times; probe directly to crystal pins <code>OSC_IN/OSC_OUT</code> (probe capacitance stops the crystal oscillating!).</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Lesson 2.2 — Inside ATmega328</a> (compare Arduino's single 16 MHz clock with STM32's clock tree).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">Lesson 3.5 — CMOS logic gates</a> (why dynamic switching power <code>P = &alpha; C V&sup2; f</code> motivates clock gating).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">Lesson 7.2 — Hardware timers &amp; PWM</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">Lesson 10.1 — UART in depth</a> (using bus &amp; timer clocks to calculate PSC/ARR and baud error).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Lesson 12.2 — STM32CubeIDE, HAL &amp; CMSIS</a> (previous lesson) &rarr; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4 — DMA</a> (next: enabling <code>DMA1/DMA2</code> on <code>AHB1ENR</code>!) &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Lesson 12.5 — SWD debugging</a> (diagnosing clock HardFaults live).</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 — Computer Organization &amp; Architecture</a> (CPU clock cycles, pipelines, and memory wait states).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Turn off CSS and test a cheap crystal (Demo 01):</strong> Open <code>chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</code>. Change <code>css_enabled = 1</code> to <code>css_enabled = 0</code> and add one entry to <code>rtc_sources[]</code> for a cheap <code>32768.0</code> Hz crystal with <code>drift_ppm = 100.0</code>. Recompile and run to see what happens when HSE dies without CSS and how much a 100 ppm crystal drifts in 30 days.</li>
<li><strong>Design a 25 MHz crystal &rarr; 96 MHz + USB 48 MHz clock tree (Demo 02):</strong> Open <code>chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</code> and add a 6th entry in <code>tests[]</code> for a <code>25000000U</code> Hz HSE crystal (<code>is_hse = 1</code>) targeting <strong>96 MHz</strong> <code>SYSCLK</code> and exact <strong>48 MHz</strong> USB: set <code>pll_m = 25U</code>, <code>pll_n = 192U</code>, <code>pll_p = 2U</code>, <code>pll_q = 4U</code>, <code>ahb_pre = 1U</code>, <code>apb1_pre = 4U</code> (why does <code>apb1_pre = 2U</code> fail?), <code>apb2_pre = 2U</code>, <code>flash_ws = 3U</code>, <code>overdrive = 0</code>. Recompile and run.</li>
<li><strong>Push power savings even further (Demo 03):</strong> Open <code>chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</code>. In Part <code>[4]</code>, add a 4th case to <code>power_cases[]</code>: <code>{ "Clock gating (1 ngoai vi) @ 8 MHz", 8.0, 1 }</code>. Recompile and run.</li>
<li><strong>Calculate 20 kHz motor PWM &amp; 57600 bps UART (Demo 04):</strong> Open <code>chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</code>. Add a calculation for <code>TIM2</code> running at <strong>20 kHz</strong> using <code>TIM_APB1_HZ</code> (90 MHz) with <code>PSC = 0, ARR = 4499</code>, and add <code>{ name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 57600 }</code> to <code>uartList</code>. Run with <code>node</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) Demo 01 prints <code>1 ngay: 8.64 s | 30 ngay: 259.2 s (4.3 phut)</code> and <code>SYSCLK = 0 MHz | Nguon = MAT XUNG (CPU TREO CUNG!)</code>; (2) Demo 02 prints <code>SYSCLK=HCLK=96.00 MHz</code>, <code>PCLK1=24.00 MHz (TIM_APB1=48.00 MHz)</code>, <code>PLL48(Q)=48.00 MHz (DAT USB 48 MHz (nguon HSE))</code>, and <code>HOP LE (0 loi)</code>; (3) Demo 03 prints <code>P_dyn = 3.83 mW | Giam: 98.6%</code>; and (4) Demo 04 prints <code>20000.00 Hz</code> for TIM2 and <code>BRR=0x030D (M=48, F=13) | Thuc=57618.4 bps | Sai so=+0.032%</code> for USART2 @ 57600 bps.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HSI / LSI</span><span class="v">Internal RC oscillators built inside the silicon (16 MHz / ~32 kHz on STM32F446) — zero external parts, lower accuracy.</span></div>
<div class="kv"><span class="k">HSE / LSE</span><span class="v">External quartz crystal (or bypass clock) oscillators (4–26 MHz / 32.768 kHz) — tens of ppm accuracy for USB, CAN, UART, RTC.</span></div>
<div class="kv"><span class="k">PLL (Phase-Locked Loop)</span><span class="v">Hardware feedback frequency multiplier (<code>PLLM / PLLN / PLLP / PLLQ</code>) that synthesizes high-speed clocks from a slow reference.</span></div>
<div class="kv"><span class="k">VCO</span><span class="v">Voltage-Controlled Oscillator inside the PLL; on STM32F446 must stay strictly inside <code>100–432 MHz</code>.</span></div>
<div class="kv"><span class="k">Prescaler (AHB / APB1 / APB2)</span><span class="v">Hardware clock divider keeping each internal bus below its maximum rated speed (180 / 45 / 90 MHz on F446RE).</span></div>
<div class="kv"><span class="k">Clock Gating (<code>RCC-&gt;xxENR</code>)</span><span class="v">Per-peripheral on/off clock valves that start OFF at reset to save CMOS dynamic power; forgetting one leaves a peripheral silently dead.</span></div>
<div class="kv"><span class="k">Flash Wait States (<code>FLASH-&gt;ACR</code>)</span><span class="v">Extra CPU pause cycles required when reading NOR Flash at high HCLK (5 WS at 180 MHz); must be raised <em>before</em> speeding up SYSCLK.</span></div>
<div class="kv"><span class="k">CSS &amp; MCO</span><span class="v">Clock Security System (auto-fallback to HSI + NMI if HSE fails) and Microcontroller Clock Output (<code>PA8</code>) for safely measuring clocks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every STM32 boots on its internal <strong>HSI</strong> oscillator with nearly all peripheral clocks <strong>OFF</strong> to save CMOS dynamic power (<code>P = &alpha; C V&sup2; f</code>) and boot safely without external crystals.</li>
<li>Use <strong>HSI</strong> for simple, low-cost, fast-startup jobs, <strong>HSE</strong> for USB/CAN/high-speed UART, <strong>LSI</strong> for the independent watchdog, and <strong>LSE (32.768 kHz)</strong> for accurate RTC calendars — and turn on <strong>CSS</strong> so a broken crystal falls back to HSI instead of freezing the CPU.</li>
<li>Configure the STM32F446RE Main PLL within hard silicon bounds (<code>VCO_in: 1–2 MHz</code>, <code>VCO_out: 100–432 MHz</code>, <code>HCLK &le; 180 MHz</code>, <code>PCLK1 &le; 45 MHz</code>, <code>PCLK2 &le; 90 MHz</code>) and ALWAYS raise <strong>Flash Wait States</strong> (and Over-Drive above 168 MHz) <strong>before</strong> switching <code>SYSCLK</code> up.</li>
<li>Forgetting a bit in <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> (including <code>SYSCFG</code> for EXTI!) causes zero compiler errors while register writes silently vanish — and always perform a dummy read-back after enabling a clock to clear the 2-cycle pipeline delay.</li>
<li>Remember the STM32 <strong>Timer &times;2 rule</strong> (when <code>APB_PRE &gt; 1</code>, timers run at <code>2 &times; PCLK</code>), calculate <code>USART-&gt;BRR</code> from the actual bus clock, and never let <code>HSE_VALUE</code> disagree with the physical crystal on your board.</li>
<li>Verify real clocks safely on hardware by routing a divided clock to <strong><code>MCO1 (PA8)</code></strong> — never touch a 1&times; oscilloscope probe directly to <code>OSC_IN / OSC_OUT</code>.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STMicroelectronics STM32CubeF4 (Official GitHub)</span><span class="lc-sub">Read real <code>stm32f4xx_hal_rcc.c</code> and <code>system_stm32f4xx.c</code> source code to see the exact PLL, Flash Wait States, and dummy read-back macros.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Raspberry Pi Pico Simulator (ARM Cortex-M0+)</span><span class="lc-sub">Try the PLL and peripheral reset register reader sketch in your browser, no account required.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi Official Documentation</span><span class="lc-sub">Explore Wokwi's supported ARM/STM32 boards, logic analyzer component, and serial monitor setup.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P Official Datasheet (Microchip)</span><span class="lc-sub">Compare Section 9 (System Clock and Clock Options on Arduino UNO) against STM32's multi-bus PLL clock tree.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Cây xung nhịp, PLL và bật clock ngoại vi</span>
<h2>Mọi ngoại vi đều ngủ cho tới khi bạn mở van xung nhịp — làm chủ HSI, HSE, PLL, bộ chia bus và bài toán tính tần số STM32</h2>
<p class="lead">Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>, bạn đã thấy chỉ để nháy một đèn LED trên STM32 cũng bắt buộc phải gọi <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> (hoặc bật bit 0 trong <code>RCC-&gt;AHB1ENR</code>) trước khi chạm vào <code>GPIOA-&gt;MODER</code>. Quên đúng một dòng đó, chương trình vẫn biên dịch sạch không một lời cảnh báo — nhưng chân LED hoàn toàn im lặng! Học xong bài này, bạn sẽ hiểu vì sao STM32 có cả một <strong>cây xung nhịp (clock tree)</strong> thay vì một thạch anh cố định 16 MHz như Arduino UNO, phân biệt rạch ròi <strong>HSI, HSE, LSI, LSE</strong> cùng hệ thống an toàn <strong>CSS (Clock Security System — hệ thống bảo vệ xung nhịp)</strong>, tính thông suốt mọi tần số qua bộ nhân tần <strong>PLL (Phase-Locked Loop — vòng khoá pha)</strong> và bộ chia <strong>AHB/APB1/APB2</strong>, né sạch bẫy chết chip <strong>Flash Wait States (chu kỳ chờ bộ nhớ Flash)</strong> lẫn bẫy kinh điển <strong>Timer &times;2</strong> và <strong>lệch <code>HSE_VALUE</code></strong>, và viết sketch đọc thanh ghi PLL của một chip ARM Cortex-M trên trình mô phỏng Wokwi.</p>

<h3>0. Vì sao STM32 có cả một "cây xung nhịp" thay vì chạy chung 16 MHz như Arduino UNO</h3>
<p>↪ <strong>Đã học ở IOT102 2.2:</strong> bạn đã biết ATmega328P trên Arduino UNO chạy xung 16 MHz ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Bài 2.2</a>, tìm hiểu xung nhịp và thạch anh bên trong vi điều khiển ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">bài 5.1</a>, hiểu vì sao cổng CMOS chỉ tốn công suất động đáng kể khi chuyển trạng thái ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>, và tự tay bật clock cho <code>GPIOA</code> ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>. Giờ ta mở tung toàn bộ khối <strong>RCC (Reset and Clock Control — khối điều khiển reset và xung nhịp)</strong> bên trong con chip STM32 công nghiệp.</p>
<p><strong>Liên tưởng đời thường — ban nhạc 3 người so với nhà máy công nghiệp 40 phân xưởng.</strong> Arduino UNO (<code>ATmega328P</code>) giống một ban nhạc nhỏ 3 người: cả nhóm vỗ tay theo đúng một nhịp 16 MHz từ bộ dao động gốm trên board. Dễ dùng, dễ nhớ — nhưng không thể tuỳ biến. Con <code>STM32F446RE</code> lại là một nhà máy 40 phân xưởng nén trên một lát silic bé bằng móng tay: lõi CPU Cortex-M4 muốn chạy nước rút ở <strong>180 MHz</strong>, bộ USB bắt buộc phải nhận đúng <strong>48 MHz</strong>, bus I2C và UART tốc độ thấp chỉ cần <strong>45 MHz</strong> trở xuống, còn đồng hồ lịch (<strong>RTC — Real-Time Clock</strong>) chỉ muốn nhấm nháp vài micro-ampe ở <strong>32,768 kHz</strong> ngay cả khi CPU chính đã đi ngủ. Chưa hết: nếu hôm nay bạn chỉ dùng 3 trong số 40 phân xưởng đó, để 37 phân xưởng còn lại quay vù vù ở 180 MHz sẽ vừa tốn pin vừa sinh nhiệt vô ích!</p>
<p><strong>Nếu mọi ngoại vi đều chạy sẵn 180 MHz ngay khi cấp điện, không bộ chia cũng không công tắc thì sao?</strong> Ba rắc rối ập tới cùng lúc: (1) theo nguyên lý mạch <strong>CMOS</strong> (Frank Wanlass, hãng Fairchild, năm 1963 — xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>), công suất chuyển mạch động tỷ lệ thuận với tần số và tổng điện dung các transistor đang đóng mở (<code>P_dyn = &alpha; &middot; C &middot; V&sup2; &middot; f</code>), nên thiết bị chạy pin sẽ tụt pin nhanh gấp nhiều lần; (2) các ngoại vi chậm như I2C hay UART phải tốn diện tích silic làm bộ chia khổng lồ mới hạ nổi xuống 9.600 bps; và (3) bộ nhớ Flash còn chẳng kịp đọc lệnh ở 180 MHz nếu chưa đặt chu kỳ chờ — chip sẽ sập ngay trước cả dòng đầu tiên của <code>main()</code>! Vì thế mọi chip STM32 đều khởi động chậm rãi, an toàn bằng bộ dao động nội <strong>HSI</strong> và <strong>TẮT sẵn gần như toàn bộ xung nhịp ngoại vi</strong>.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Nguồn xung</span><span class="lz-v">Nhịp tim gốc: <strong>HSI</strong> (RC nội, 16 MHz trên F446 / 8 MHz trên F103), <strong>HSE</strong> (thạch anh ngoài hoặc xung ngoài Bypass), <strong>LSI</strong> (~32 kHz RC cho watchdog), <strong>LSE</strong> (thạch anh đồng hồ 32,768 kHz cho RTC).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ nhân PLL</span><span class="lz-v"><strong>Phase-Locked Loop (vòng khoá pha)</strong> lấy một nguồn nhịp chậm ổn định (vd 8 MHz HSE) nhân lên thành xung hệ thống <strong>SYSCLK (System Clock)</strong> tốc độ cao (tới 180 MHz trên <code>STM32F446RE</code>) kèm nhánh 48 MHz cho USB/SDIO/RNG.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ chia Bus</span><span class="lz-v">Các hộp số phần cứng (<strong>Prescaler — bộ chia tần</strong>) hạ <code>SYSCLK</code> thành <strong>HCLK</strong> (bus AHB cho CPU/DMA/GPIO, tối đa 180 MHz), <strong>PCLK2</strong> (bus APB2 tốc độ cao, tối đa 90 MHz), và <strong>PCLK1</strong> (bus APB1 tốc độ thấp, tối đa 45 MHz) — kèm quy tắc <strong>Timer &times;2</strong> nổi tiếng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Van Clock (RCC)</span><span class="lz-v">Từng công tắc bật/tắt riêng (<strong>Clock Gating — đóng ngắt xung nhịp</strong>) trong <code>RCC-&gt;AHB1ENR</code>, <code>RCC-&gt;APB1ENR</code>, <code>RCC-&gt;APB2ENR</code>. Mọi ngoại vi đều mặc định TẮT (bit = 0) sau reset để tiết kiệm điện CMOS cho tới khi mã của bạn mở van!</span></div>
</div>
<p><em>Hình trên (khi đã ghép ảnh): cây xung nhịp STM32 chảy từ trái sang phải — bốn nguồn dao động nạp vào bộ nhân tần PLL ở giữa, rồi chia qua các bộ chia bus thành làn AHB lõi tốc độ cao, làn APB2 tốc độ trung bình và làn APB1 tốc độ thấp (có nhánh nhân đôi lên bộ định thời) trước khi đi tới từng van đóng ngắt xung nhịp ngoại vi.</em></p>

<h3>1. Bốn nguồn xung nhịp: HSI, HSE, LSI, LSE — và hệ thống bảo vệ CSS</h3>
<p>Muốn nhân tần số, trước hết con chip phải có một nguồn nhịp vật lý. Thay vì ép mọi mạch in (PCB) đều phải mua thạch anh ngoài đắt tiền, STM32 tích hợp sẵn <strong>bốn nguồn dao động (oscillator) độc lập</strong> — hai nguồn tốc độ cao cho CPU/ngoại vi và hai nguồn tốc độ thấp cho watchdog và lịch/giờ:</p>
<table>
<thead><tr><th>Nguồn</th><th>Tên đầy đủ &amp; Nghĩa Việt</th><th>Tần số trên <code>STM32F446RE</code></th><th>Độ chính xác (điển hình)</th><th>Vai trò chính</th></tr></thead>
<tbody>
<tr><td><strong>HSI</strong></td><td>High-Speed Internal (dao động RC tốc độ cao bên trong)</td><td><strong>16 MHz</strong> (lưu ý: <strong>8 MHz</strong> trên Blue Pill <code>F103C8</code>)</td><td>Hiệu chuẩn nhà máy ~&plusmn;1% ở 25 &deg;C; trôi vài % trong dải &minus;40..+85 &deg;C</td><td><code>SYSCLK</code> mặc định ngay sau reset; khởi động cực nhanh; không cần linh kiện ngoài; dự phòng khi HSE hỏng</td></tr>
<tr><td><strong>HSE</strong></td><td>High-Speed External (thạch anh ngoài hoặc xung ngoài)</td><td><strong>4–26 MHz</strong> thạch anh (tới 50 MHz chế độ Bypass); <strong>8 MHz Bypass</strong> trên <code>NUCLEO-F446RE</code></td><td>Thường <strong>&plusmn;20 tới &plusmn;50 ppm</strong> (chính xác hơn RC hàng trăm lần!)</td><td>Đầu vào PLL chính xác cho USB (48 MHz), bus CAN, UART tốc độ cao, định thời chuẩn</td></tr>
<tr><td><strong>LSI</strong></td><td>Low-Speed Internal (dao động RC tốc độ thấp bên trong)</td><td>~<strong>32 kHz</strong> (~40 kHz trên <code>F103</code>)</td><td>Rất lỏng (có thể sai hàng chục %)</td><td>Cấp xung cho <strong>IWDG</strong> (Independent Watchdog — bộ canh chừng độc lập, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>) ngay cả khi xung chính chết</td></tr>
<tr><td><strong>LSE</strong></td><td>Low-Speed External (thạch anh đồng hồ ngoài)</td><td><strong>32,768 kHz</strong> (= 2<sup>15</sup> Hz)</td><td>Thường <strong>&plusmn;20 ppm</strong></td><td>Cấp xung cho <strong>RTC</strong> (lịch/giờ thực) và kiểm hạn chứng chỉ TLS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">bài 14.2</a>)</td></tr>
</tbody>
</table>

<p><strong>Đơn vị <code>ppm</code> là gì (giải thích từ số 0)?</strong> <code>ppm</code> viết tắt của <em>parts per million</em> (phần triệu) — nghĩa là cứ 1.000.000 nhịp thì sai lệch bao nhiêu nhịp. Hãy nhớ công thức đổi nhanh: <code>1% = 10.000 ppm</code>. Một viên thạch anh đồng hồ có sai số <code>20 ppm</code> tức chỉ lệch <code>0,002%</code>: chạy suốt 1 ngày (<code>86.400 giây</code>) chỉ chạy nhanh/chậm khoảng <code>86.400 &times; 20 / 1.000.000 &approx; 1,73 giây</code>. Ngược lại, mạch RC nội trôi <code>1%</code> (<code>10.000 ppm</code>) sẽ lệch tới <code>864 giây</code> — hơn <strong>14 phút mỗi ngày</strong>! Còn vì sao thạch anh <code>LSE</code> luôn có con số lẻ <code>32.768 Hz</code> thay vì <code>30.000 Hz</code>? Vì <code>32.768 = 2<sup>15</sup></code>: chỉ cần cho đi qua một chuỗi 15 mạch đếm nhị phân (flip-flop) cực gọn là ra chuẩn xác xung <strong>1 Hz (đúng 1 giây)</strong> mà hầu như không tốn điện!</p>

<h4>1.1 Lưới an toàn phần cứng: CSS (Clock Security System) — và đòn tấn công Clock Glitching của hacker</h4>
<ul>
<li><strong>Chuyện gì xảy ra nếu thạch anh ngoài bị vỡ trên xe robot hay bộ điều khiển động cơ rung lắc mạnh?</strong> Thạch anh là tinh thể mỏng nằm trong vỏ kim loại/gốm hàn trên mạch in. Nếu cú va đập làm nứt thạch anh khi STM32 đang chạy từ HSE + PLL, xung nhịp CPU lập tức đứng im — động cơ có thể kẹt cứng ở 100% công suất cực nguy hiểm! Khi bạn bật <strong>CSS</strong> (<code>RCC-&gt;CR |= RCC_CR_CSSON</code> hoặc <code>HAL_RCC_EnableCSS()</code>), một mạch giám sát độc lập trong silic sẽ canh chừng HSE liên tục: ngay khoảnh khắc HSE mất dao động, phần cứng <strong>tự động chuyển <code>SYSCLK</code> về <code>HSI 16 MHz</code> nội</strong>, tắt HSE/PLL bị hỏng, dựng cờ <code>CSSF</code> trong <code>RCC-&gt;CIR</code> và bắn ra một <strong>ngắt không thể che (NMI — Non-Maskable Interrupt, hàm <code>NMI_Handler</code>)</strong> — loại ngắt mà ngay cả lệnh <code>__disable_irq()</code> cũng không chặn được! Trong <code>NMI_Handler()</code>, firmware lập tức ngắt điện động cơ/relay về trạng thái an toàn rồi ghi log lỗi phần cứng.</li>
<li><strong>Góc kẻ tấn công — chích xung nhịp (Clock Glitching):</strong> mọi flip-flop đều cần một <em>setup time (thời gian thiết lập)</em> tối thiểu để tín hiệu logic ổn định trước cạnh lên kế tiếp. Kẻ tấn công điều khiển được đường xung ngoài (<code>OSC_IN</code>) có thể chèn thêm một xung rất hẹp đúng lúc bootloader kiểm tra <code>if (chu_ky_firmware_hop_le)</code>, làm CPU thực thi sai và có thể <strong>bỏ qua bước kiểm tra</strong>. <strong>CSS KHÔNG chống được glitch:</strong> nó chỉ phát hiện HSE <em>mất dao động</em>, mà chèn thêm một xung hẹp thì đâu có mất dao động. Cái giúp được: chạy bước xác thực khởi động bằng <strong>HSI</strong> nội hoặc PLL nội lấy nguồn HSI (không có đường xung ngoài để chích), kiểm tra lặp ở các điểm trọng yếu, và phát hiện kết quả bất nhất thì dừng an toàn. Những biện pháp này làm tấn công tốn công hơn chứ không làm nó bất khả thi (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>).</li>
</ul>

<p><strong>Ngắt CSS bắt buộc phải được xác nhận.</strong> Cờ <code>CSSF</code> giữ nguyên cho tới khi phần mềm ghi <code>CSSC</code> trong <code>RCC-&gt;CIR</code>. Thiếu lệnh này, vừa thoát handler là NMI lại được gọi, lặp mãi, chương trình chính không bao giờ chạy tiếp. Handler tối thiểu (chỉ chạy trên phần cứng, bài không chạy thử):</p>
<pre><code class="language-c">void NMI_Handler(void) {
    if (RCC-&gt;CIR &amp; RCC_CIR_CSSF) {
        RCC-&gt;CIR |= RCC_CIR_CSSC;   <span class="tok-comment">// BAT BUOC xoa co CSSF, khong thi NMI lap lai mai</span>
        SystemCoreClockUpdate();    <span class="tok-comment">// phan cung da tu lui ve HSI</span>
        motor_power_off();          <span class="tok-comment">// ham cua ban: dua ve trang thai an toan</span>
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>NUCLEO-F446RE</code> có hàn thạch anh thật, hoặc chạy USB / UART môi trường nóng bằng HSI!</strong> Hai lỗi cực hay gặp ngay bước chọn nguồn xung: (1) Trên board <strong><code>NUCLEO-F446RE</code></strong> tiêu chuẩn, vị trí thạch anh <code>X3</code> mặc định <strong>để trống (chưa hàn)</strong>! Thay vào đó, mạch nạp ST-Link V2-1 gắn sẵn trên board bơm trực tiếp một sóng vuông <strong>8 MHz</strong> vào chân <code>PH0 (OSC_IN)</code>. Vì vậy trong CubeMX bạn phải chọn <strong>HSE = BYPASS Clock Source</strong> (bật bit <code>HSEBYP = 1</code>), KHÔNG chọn <em>Crystal/Ceramic Resonator</em>. (Còn trên <strong>Blue Pill <code>STM32F103C8</code></strong> thì CÓ hàn thạch anh 8 MHz thật trên <code>PD0/PD1</code> nên mới chọn <em>Crystal/Ceramic Resonator</em>.) (2) Đừng bao giờ chạy <strong>USB Full-Speed</strong> bằng <code>HSI</code> nội trên STM32F446: chuẩn USB đòi hỏi sai số xung trong vòng &plusmn;0,25%, trong khi mạch RC nội HSI trôi từ &plusmn;1% tới vài % theo nhiệt độ! Ngay cả với <strong>UART</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">bài 10.1</a>), nếu cả hai thiết bị đều dùng RC rẻ tiền đặt trong tủ điện nóng, tổng độ trôi cộng dồn rất dễ đẩy điểm lấy mẫu Stop bit vượt ngưỡng và biến dòng log Serial thành toàn ký tự rác.</p></div>

<p><strong>Chạy thử từng bước (Demo 01).</strong> Biên dịch và chạy <code>chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</code> ngay trên máy tính để đo định lượng độ lệch khung UART, độ trôi đồng hồ RTC sau 1 ngày và 30 ngày của bốn nguồn xung, cùng cơ chế dự phòng CSS khi HSE hỏng đột ngột:</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c -lm</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

typedef struct {
    const char *name;
    double freq_hz;
    double drift_ppm;   <span class="tok-comment">// sai lech tan so gia dinh tinh theo ppm (1% = 10,000 ppm)</span>
    const char *role;
} ClockSourceSpec;

int main(void) {
    printf("=== DEMO 01: SO SANH HSI / HSE / LSI / LSE &amp; CO CHE AN TOAN CSS ===&#92;n");
    printf("(Luu y: muc sai lech ppm/phan tram la vi du gia dinh theo dac tinh RC vs thach anh)&#92;n&#92;n");

    <span class="tok-comment">// [1] Anh huong cua sai lech xung nhip len khung UART 10 bit (1 Start + 8 Data + 1 Stop)</span>
    <span class="tok-comment">// Diem lay mau ly tuong cua Stop bit o giua bit thu 10 (t = 9.5 * T_bit).</span>
    <span class="tok-comment">// Neu lech qua ~0.45 * T_bit (tuong duong ~4.5% tich luy qua 10 bit) -&gt; khung bi loi Framing Error.</span>
    const double uart_baud = 115200.0;
    const double bit_us = 1e6 / uart_baud;
    const double sample_bits = 9.5;
    const double max_shift_pct = 45.0;

    const struct {
        const char *label;
        double drift_pct;
    } uart_cases[] = {
        { "HSE thach anh (+50 ppm)       ", 0.005 },
        { "HSI 25 C hieu chuan (+1.0%)   ", 1.000 },
        { "HSI nong/lanh (+2.5%)         ", 2.500 },
        { "HSI troi manh (+4.0%)         ", 4.000 },
        { "HSI troi qua muc (+5.0%)      ", 5.000 },
    };

    printf("[1] Sai lech khung UART %.0f bps (T_bit = %.2f us) tai giua Stop bit (9.5 bit):&#92;n",
           uart_baud, bit_us);
    for (size_t i = 0; i &lt; sizeof(uart_cases) / sizeof(uart_cases[0]); i++) {
        double shift_bits = sample_bits * (uart_cases[i].drift_pct / 100.0);
        double shift_pct_of_bit = shift_bits * 100.0;
        const char *status = (shift_pct_of_bit &lt; 20.0) ? "AN TOAN"
                           : (shift_pct_of_bit &lt; max_shift_pct) ? "CANH BAO (de loi neu 2 dau cung troi)"
                           : "LOI KHUNG (Framing Error!)";
        printf("  %s | lech = %5.2f%% cua 1 bit -&gt; %s&#92;n",
               uart_cases[i].label, shift_pct_of_bit, status);
    }

    <span class="tok-comment">// [2] Sai lech dong ho thoi gian thuc (RTC) sau 1 ngay va 30 ngay</span>
    const ClockSourceSpec rtc_sources[] = {
        { "LSI RC noi (~32 kHz, gia dinh 5%)",     32000.0,  50000.0, "IWDG (Watchdog)" },
        { "HSI RC noi (16 MHz, gia dinh 1%)",  16000000.0,  10000.0, "SYSCLK mac dinh" },
        { "HSE thach anh (8 MHz, 50 ppm)",      8000000.0,     50.0, "PLL / UART / CAN / USB" },
        { "LSE thach anh (32.768 kHz, 20 ppm)",   32768.0,     20.0, "RTC lich/gio &amp; TLS" },
    };

    printf("&#92;n[2] Do troi dong ho sau 1 ngay (86.400 s) va 30 ngay (2.592.000 s):&#92;n");
    for (size_t i = 0; i &lt; sizeof(rtc_sources) / sizeof(rtc_sources[0]); i++) {
        double drift_1d_s  = 86400.0 * (rtc_sources[i].drift_ppm / 1e6);
        double drift_30d_s = 30.0 * drift_1d_s;
        printf("  %-36s | 1 ngay: %7.2f s | 30 ngay: %8.1f s (%.1f phut) | Dung cho: %s&#92;n",
               rtc_sources[i].name, drift_1d_s, drift_30d_s, drift_30d_s / 60.0, rtc_sources[i].role);
    }

    <span class="tok-comment">// [3] Mo phong co che Clock Security System (CSS) khi thach anh HSE hong dot ngot</span>
    printf("&#92;n[3] Mo phong Clock Security System (CSS) tren STM32F446RE:&#92;n");
    uint32_t sysclk_hz = 180000000U;
    int css_enabled = 1;
    int hse_alive = 1;
    int nmi_triggered = 0;
    const char *active_src = "PLL (tu HSE 8 MHz)";

    printf("  Trang thai binh thuong : SYSCLK = %3u MHz | Nguon = %s | CSS = %s&#92;n",
           sysclk_hz / 1000000U, active_src, css_enabled ? "BAT" : "TAT");

    hse_alive = 0;
    if (!hse_alive) {
        if (css_enabled) {
            sysclk_hz = 16000000U;
            active_src = "HSI 16 MHz (tu dong chuyen du phong)";
            nmi_triggered = 1;
        } else {
            sysclk_hz = 0U;
            active_src = "MAT XUNG (CPU TREO CUNG!)";
        }
    }
    printf("  Khi HSE hong dot ngot  : SYSCLK = %3u MHz | Nguon = %s | NMI = %s&#92;n",
           sysclk_hz / 1000000U, active_src, nmi_triggered ? "DA GOI NMI_Handler (co CSSF=1)" : "KHONG");

    return 0;
}</code></pre>
<div class="out">=== DEMO 01: SO SANH HSI / HSE / LSI / LSE &amp; CO CHE AN TOAN CSS ===
(Luu y: muc sai lech ppm/phan tram la vi du gia dinh theo dac tinh RC vs thach anh)

[1] Sai lech khung UART 115200 bps (T_bit = 8.68 us) tai giua Stop bit (9.5 bit):
  HSE thach anh (+50 ppm)        | lech =  0.05% cua 1 bit -&gt; AN TOAN
  HSI 25 C hieu chuan (+1.0%)    | lech =  9.50% cua 1 bit -&gt; AN TOAN
  HSI nong/lanh (+2.5%)          | lech = 23.75% cua 1 bit -&gt; CANH BAO (de loi neu 2 dau cung troi)
  HSI troi manh (+4.0%)          | lech = 38.00% cua 1 bit -&gt; CANH BAO (de loi neu 2 dau cung troi)
  HSI troi qua muc (+5.0%)       | lech = 47.50% cua 1 bit -&gt; LOI KHUNG (Framing Error!)

[2] Do troi dong ho sau 1 ngay (86.400 s) va 30 ngay (2.592.000 s):
  LSI RC noi (~32 kHz, gia dinh 5%)    | 1 ngay: 4320.00 s | 30 ngay: 129600.0 s (2160.0 phut) | Dung cho: IWDG (Watchdog)
  HSI RC noi (16 MHz, gia dinh 1%)     | 1 ngay:  864.00 s | 30 ngay:  25920.0 s (432.0 phut) | Dung cho: SYSCLK mac dinh
  HSE thach anh (8 MHz, 50 ppm)        | 1 ngay:    4.32 s | 30 ngay:    129.6 s (2.2 phut) | Dung cho: PLL / UART / CAN / USB
  LSE thach anh (32.768 kHz, 20 ppm)   | 1 ngay:    1.73 s | 30 ngay:     51.8 s (0.9 phut) | Dung cho: RTC lich/gio &amp; TLS

[3] Mo phong Clock Security System (CSS) tren STM32F446RE:
  Trang thai binh thuong : SYSCLK = 180 MHz | Nguon = PLL (tu HSE 8 MHz) | CSS = BAT
  Khi HSE hong dot ngot  : SYSCLK =  16 MHz | Nguon = HSI 16 MHz (tu dong chuyen du phong) | NMI = DA GOI NMI_Handler (co CSSF=1)</div>
<p>Nhìn Mục <code>[2]</code> mà xem: nếu bạn dùng mạch RC nội <code>LSI</code> (giả định trôi 5%) để đếm giờ, đồng hồ thiết bị IoT sẽ lệch tới <strong>72 phút chỉ sau 1 ngày</strong> — và sau 30 ngày thì lệch hẳn 36 tiếng! Với một viên thạch anh <code>LSE</code> 32,768 kHz (20 ppm), cả tháng mới lệch chưa đầy 1 phút.</p>

<h3>2. Bên trong bộ nhân tần PLL và cây xung nhịp STM32F4: nhân 8 MHz lên 180 MHz cho đúng luật</h3>
<p>Khoan đã: nếu xung ngoài trên <code>NUCLEO-F446RE</code> chỉ là <strong>8 MHz</strong>, làm sao lõi Cortex-M4 chạy được tới <strong>180 MHz</strong>? Sao người ta không hàn thẳng một viên thạch anh 180 MHz lên mạch cho gọn? Có hai lý do thực tế: (1) thạch anh tần số cao trên ~50 MHz rất đắt, dễ vỡ, tốn điện và biến các đường mạch đồng trên PCB thành ăng-ten phát nhiễu điện từ (<strong>EMI — Electromagnetic Interference</strong>); và (2) nhờ có bộ <strong>PLL (Phase-Locked Loop — vòng khoá pha)</strong> tích hợp ngay trong silic, chỉ cần một viên thạch anh 8 MHz rẻ tiền là bạn tự tổng hợp được gần như mọi tần số — 84 MHz, 168 MHz, 180 MHz, cộng thêm nhánh 48 MHz cho USB — hoàn toàn gói gọn bên trong con chip!</p>
<p><strong>Liên tưởng đời thường — hệ thống giữ ga tự động (cruise control) gắn hộp số.</strong> Bên trong PLL có một động cơ dao động nhanh điều chỉnh được bằng điện áp gọi là <strong>VCO (Voltage-Controlled Oscillator — bộ dao động điều khiển bằng điện áp)</strong>. Nếu thả rông, VCO chạy nhanh chậm rất thất thường. Vì vậy PLL lắp thêm một vòng hồi tiếp (feedback): nó chia nhịp chạy nhanh của VCO cho một số nguyên <code>N</code> (vd 180) rồi đem so sánh với nhịp chuẩn của thạch anh (vd 2 MHz) tại <strong>bộ so pha (Phase Detector)</strong>. Nếu VCO hơi chậm, bộ so pha tăng nhẹ điện áp điều khiển lên; nếu hơi nhanh, nó giảm xuống — khoá chặt VCO chạy ở đúng <em>chính xác</em> <code>N &times; f_ref</code> với độ chuẩn ngang thạch anh gốc! Khi vòng khoá đã ổn định, phần cứng bật cờ <code>PLLRDY = 1</code> trong thanh ghi <code>RCC-&gt;CR</code>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Chọn gốc</span><span class="lz-t">Chọn HSE hoặc HSI</span><span class="lz-d">Chọn <code>HSE = 8 MHz</code> (hoặc <code>HSI = 16 MHz</code>) qua bit <code>PLLSRC</code> trong <code>RCC-&gt;PLLCFGR</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · &divide; PLLM</span><span class="lz-t">Đưa về 1–2 MHz</span><span class="lz-d">Chia đầu vào cho <code>PLLM</code> (<code>2..63</code>) sao cho <code>f_VCO_in = Fin / PLLM</code> nằm trong <code>1–2 MHz</code> (ST khuyến nghị đúng <strong>2 MHz</strong> để giảm nhiễu pha / jitter).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · &times; PLLN</span><span class="lz-t">VCO 100–432 MHz</span><span class="lz-d">Nhân với <code>PLLN</code> (<code>50..432</code>): <code>f_VCO_out = f_VCO_in &times; PLLN</code> bắt buộc nằm gọn trong <code>100–432 MHz</code> (vd <code>2 &times; 180 = 360 MHz</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · &divide; PLLP / Q</span><span class="lz-t">Ra SYSCLK &amp; 48 MHz</span><span class="lz-d">Chia VCO cho <code>PLLP</code> (<code>2, 4, 6, 8</code>) ra <code>SYSCLK</code> (<code>360 / 2 = 180 MHz</code>), và chia cho <code>PLLQ</code> (<code>2..15</code>) ra <code>PLL48CLK</code> (48 MHz cho USB/SDIO).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Flash WS</span><span class="lz-t">Tăng Wait States TRƯỚC!</span><span class="lz-d">Trước khi gạt <code>SYSCLK</code> sang PLL, bắt buộc nâng <code>FLASH-&gt;ACR</code> (<strong>5 WS</strong> ở 180 MHz) và bật <strong>PWR Over-Drive</strong> (chế độ tăng áp lõi khi &gt; 168 MHz).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6 · Chia Bus</span><span class="lz-t">Chia AHB / APB1 / APB2</span><span class="lz-d">Đặt bộ chia để <code>HCLK &le; 180 MHz</code>, <code>PCLK1 &le; 45 MHz</code> (<code>/4</code>), <code>PCLK2 &le; 90 MHz</code> (<code>/2</code>), rồi mới gạt <code>SW = PLL</code> và chờ cờ <code>SWS == PLL</code>.</span></div>
</div>
<p><em>Hình trên (khi đã ghép ảnh): bên trong bộ vòng khoá pha PLL — sóng vuông chậm bên trái qua bộ chia PLLM vào bộ so pha, điều khiển bộ dao động VCO tốc độ cao được khoá chặt bởi vòng hồi tiếp chia PLLN, rồi tách ra hai nhánh chia PLLP (CPU) và PLLQ (USB).</em></p>

<h4>2.1 Giới hạn cứng của STM32F446RE &amp; bảng Flash Wait States (RM0390 / DS10693)</h4>
<p>Mọi tham số trên cây xung nhịp <code>STM32F446RE</code> đều có rào chắn vật lý chặt chẽ. Vượt rào, PLL sẽ không khoá được hoặc CPU đọc sai mã máy từ Flash. (Lưu ý thêm cho <strong>Blue Pill <code>STM32F103C8</code></strong>: họ F1 cũ dùng một bộ nhân đơn <code>PLLMUL</code> đơn giản hơn — vd <code>8 MHz &times; 9 = 72 MHz</code>, trần <code>PCLK1 = 36 MHz</code>, trần <code>PCLK2 = 72 MHz</code>, tối đa <code>2 WS</code> — trong khi các họ F4/G4/H7 hiện đại đều dùng kiến trúc 4 tham số <code>M / N / P / Q</code> linh hoạt như bảng dưới đây.)</p>
<table>
<thead><tr><th>Xung / Tham số</th><th>Dải hợp lệ / Trần trên <code>STM32F446RE</code></th><th>Mẫu 180 MHz (<code>HSE 8 MHz</code>)</th><th>Mẫu 168 MHz + USB (<code>HSE 8 MHz</code>)</th></tr></thead>
<tbody>
<tr><td><code>f_VCO_in = Fin / PLLM</code></td><td><code>1–2 MHz</code> (khuyến nghị 2 MHz)</td><td><code>8 / 4 = 2 MHz</code> (<code>PLLM = 4</code>)</td><td><code>8 / 4 = 2 MHz</code> (<code>PLLM = 4</code>)</td></tr>
<tr><td><code>f_VCO_out = f_VCO_in &times; PLLN</code></td><td><code>100–432 MHz</code> (<code>50 &le; N &le; 432</code>)</td><td><code>2 &times; 180 = 360 MHz</code></td><td><code>2 &times; 168 = 336 MHz</code></td></tr>
<tr><td><code>SYSCLK = f_VCO_out / PLLP</code></td><td>Tối đa <strong>180 MHz</strong> (<code>&gt; 168 MHz</code> bắt buộc Over-Drive)</td><td><code>360 / 2 = 180 MHz</code> (<code>OD = 1</code>)</td><td><code>336 / 2 = 168 MHz</code> (<code>OD = 0</code>)</td></tr>
<tr><td><code>PLL48CLK = f_VCO_out / PLLQ</code></td><td>Đúng chuẩn <strong>48,00 MHz</strong> cho USB FS</td><td><code>360 / 8 = 45 MHz</code> (USB phải dùng riêng <code>PLLSAI</code>!)</td><td><code>336 / 7 = 48,00 MHz</code> (chạy thẳng USB!)</td></tr>
<tr><td><code>HCLK</code> (bus AHB)</td><td>Tối đa <strong>180 MHz</strong></td><td><code>/1 &rarr; 180 MHz</code></td><td><code>/1 &rarr; 168 MHz</code></td></tr>
<tr><td><code>PCLK1</code> (APB1) / <code>TIM_APB1</code></td><td><code>PCLK1 &le; 45 MHz</code> (Timer &times;2 nếu chia &gt; 1)</td><td><code>/4 &rarr; 45 MHz</code> (Timer nhận <strong>90 MHz</strong>)</td><td><code>/4 &rarr; 42 MHz</code> (Timer nhận <strong>84 MHz</strong>)</td></tr>
<tr><td><code>PCLK2</code> (APB2) / <code>TIM_APB2</code></td><td><code>PCLK2 &le; 90 MHz</code> (Timer &times;2 nếu chia &gt; 1)</td><td><code>/2 &rarr; 90 MHz</code> (Timer nhận <strong>180 MHz</strong>)</td><td><code>/2 &rarr; 84 MHz</code> (Timer nhận <strong>168 MHz</strong>)</td></tr>
<tr><td><code>FLASH-&gt;ACR</code> Wait States (<code>2,7–3,6 V</code>)</td><td><code>0 WS (&le;30), 1 (&le;60), 2 (&le;90), 3 (&le;120), 4 (&le;150), 5 (&le;180 MHz)</code></td><td><strong>5 chu kỳ chờ</strong> (<code>FLASH_LATENCY_5</code>)</td><td><strong>5 chu kỳ chờ</strong> (<code>FLASH_LATENCY_5</code>)</td></tr>
</tbody>
</table>

<h4>2.2 Trình tự bắt buộc bên trong <code>SystemClock_Config()</code></h4>
<p>Khi CubeMX sinh hàm <code>SystemClock_Config()</code> (hoặc bạn tự viết bằng thanh ghi trần CMSIS), <strong>thứ tự các bước là bất khả xâm phạm</strong>. Hãy đọc kỹ đoạn mã CMSIS tinh gọn đưa <code>STM32F446RE</code> từ HSI 16 MHz lên PLL 180 MHz dưới đây (đoạn này chạy trên board STM32F446RE thật — logic kiểm tra chính xác mọi tham số nằm ở Demo 02 ngay sau; để ý cú pháp mặt nạ bit <code>&amp;= ~(...)</code>, <code>|=</code> đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a> và vòng chờ cờ sẵn sàng <code>while (!(reg &amp; FLAG))</code>):</p>
<pre><code class="language-c"><span class="tok-comment">// STM32F446RE (NUCLEO-F446RE, HSE Bypass 8 MHz -&gt; 180 MHz) — chay tren phan cung STM32, kiem chung o Demo 02</span>
int SystemClock_180MHz_CMSIS(void) {
    <span class="tok-comment">// 1. Bat clock cho khoi PWR &amp; chon Voltage Scale 1 (bat buoc cho tan so cao)</span>
    RCC-&gt;APB1ENR |= RCC_APB1ENR_PWREN;
    (void)RCC-&gt;APB1ENR;                      <span class="tok-comment">// doc lai (dummy read-back) cho do tre 2 chu ky</span>
    PWR-&gt;CR |= PWR_CR_VOS;                   <span class="tok-comment">// che do Scale 1 (bit [15:14] = 11)</span>

    <span class="tok-comment">// 2. Bat HSE che do Bypass (xung 8 MHz tu ST-Link) va cho co HSERDY, CO gioi han thoi gian</span>
    RCC-&gt;CR |= (RCC_CR_HSEBYP | RCC_CR_HSEON);
    uint32_t timeout = 100000UL;
    while (!(RCC-&gt;CR &amp; RCC_CR_HSERDY)) {
        if (--timeout == 0U) {
            RCC-&gt;CR &amp;= ~RCC_CR_HSEON;        <span class="tok-comment">// HSE hong: tat no di, o lai HSI 16 MHz</span>
            return -1;
        }
    }

    <span class="tok-comment">// 3. Cau hinh Main PLL: Fin=8 MHz, M=4 -&gt; 2 MHz, N=180 -&gt; 360 MHz, P=2 -&gt; 180 MHz, Q=8 -&gt; 45 MHz</span>
    <span class="tok-comment">// Luu y trong RM0390: truong bit PLLP ma hoa 00=/2, 01=/4, 10=/6, 11=/8</span>
    RCC-&gt;PLLCFGR = (4UL &lt;&lt; RCC_PLLCFGR_PLLM_Pos)
                 | (180UL &lt;&lt; RCC_PLLCFGR_PLLN_Pos)
                 | (0UL &lt;&lt; RCC_PLLCFGR_PLLP_Pos)     <span class="tok-comment">// 0 = chia 2</span>
                 | (8UL &lt;&lt; RCC_PLLCFGR_PLLQ_Pos)
                 | (2UL &lt;&lt; RCC_PLLCFGR_PLLR_Pos)     <span class="tok-comment">// PLLR (bit [30:28], rieng F446): reset la 2; 0 va 1 bi cam (RM0390), nen gan "=" phai ghi lai no</span>
                 | RCC_PLLCFGR_PLLSRC_HSE;

    <span class="tok-comment">// 4. Bat PLL va cho den khi khoa pha xong (PLLRDY == 1)</span>
    RCC-&gt;CR |= RCC_CR_PLLON;
    while (!(RCC-&gt;CR &amp; RCC_CR_PLLRDY)) { }

    <span class="tok-comment">// 5. Bat che do Over-Drive (bat buoc trong dai 168..180 MHz tren STM32F446RE)</span>
    PWR-&gt;CR |= PWR_CR_ODEN;
    while (!(PWR-&gt;CSR &amp; PWR_CSR_ODRDY)) { }
    PWR-&gt;CR |= PWR_CR_ODSWEN;
    while (!(PWR-&gt;CSR &amp; PWR_CSR_ODSWRDY)) { }

    <span class="tok-comment">// 6. SONG CON: Tang Flash Wait States len 5 WS + bat cache ART TRUOC khi chuyen SYSCLK!</span>
    FLASH-&gt;ACR = FLASH_ACR_ICEN | FLASH_ACR_DCEN | FLASH_ACR_PRFTEN | FLASH_ACR_LATENCY_5WS;

    <span class="tok-comment">// 7. Dat bo chia bus: AHB=/1 (180 MHz), APB1=/4 (45 MHz), APB2=/2 (90 MHz)</span>
    RCC-&gt;CFGR |= (RCC_CFGR_HPRE_DIV1 | RCC_CFGR_PPRE1_DIV4 | RCC_CFGR_PPRE2_DIV2);

    <span class="tok-comment">// 8. Chuyen SYSCLK sang PLL va cho phan cung xac nhan (SWS == PLL)</span>
    RCC-&gt;CFGR = (RCC-&gt;CFGR &amp; ~RCC_CFGR_SW) | RCC_CFGR_SW_PLL;
    while ((RCC-&gt;CFGR &amp; RCC_CFGR_SWS) != RCC_CFGR_SWS_PLL) { }

    <span class="tok-comment">// 9. Cap nhat bien toan cuc CMSIS &amp; bat he thong bao ve xung nhip CSS</span>
    SystemCoreClock = 180000000UL;
    RCC-&gt;CR |= RCC_CR_CSSON;
    return 0;
}</code></pre>

<h4>2.3 Nếu HSE không lên thì sao?</h4>
<p>Viết trần <code>while (!(RCC-&gt;CR &amp; RCC_CR_HSERDY)) { }</code> thì chip treo <strong>vĩnh viễn</strong> khi thạch anh nứt, hàn hở hoặc mất xung ngoài. CSS không cứu được đoạn này: nó chỉ được bật ở cuối hàm, sau khi HSE đã chạy. Vì thế đoạn mã trên đếm lùi. Con số đếm là số vòng lặp chứ không phải mili-giây, phụ thuộc trình biên dịch và xung đang chạy, nên hãy đo trên board của bạn và chừa dư nhiều so với thời gian khởi động của thạch anh. Khi thất bại, bạn có hai cách xử lý đàng hoàng: chạy tiếp bằng HSI ở chế độ suy giảm (và từ chối các tính năng cần xung chính xác như USB, CAN), hoặc dừng lại và báo lỗi. Tuyệt đối không chạy tiếp như thể đang ở 180 MHz:</p>
<pre><code class="language-c">if (SystemClock_180MHz_CMSIS() != 0) {
    SystemCoreClockUpdate();   <span class="tok-comment">// van la HSI: SystemCoreClock = 16 MHz</span>
    report_clock_fault();      <span class="tok-comment">// ham cua ban: ghi log, nhay LED, che do an toan</span>
}</code></pre>
<p>Dùng HAL thì việc này có sẵn: <code>HAL_RCC_OscConfig()</code> chờ có giới hạn thời gian (<code>HSE_STARTUP_TIMEOUT</code>) và trả về <code>HAL_TIMEOUT</code>, nên luôn kiểm giá trị trả về. Các vòng <code>while</code> còn lại (PLLRDY, Over-Drive, SWS) trong mã sản phẩm cũng nên làm tương tự.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tăng <code>SYSCLK</code> trước khi nâng <code>FLASH-&gt;ACR</code> Wait States làm chip rơi thẳng vào <code>HardFault</code>!</strong> Vì sao? Hãy hình dung bạn đang đọc sách giấy mà người bên cạnh lật 180 trang mỗi giây: bộ nhớ NOR Flash bên trong STM32F4 cần khoảng 30 ns để xuất ra một dòng lệnh 128 bit. Ở 16 MHz (1 chu kỳ = 62,5 ns), 0 chu kỳ chờ là dư dả. Lên tới 180 MHz (1 chu kỳ chỉ còn 5,56 ns), CPU buộc phải chờ thêm <strong>5 chu kỳ chờ (5 Wait States)</strong> (tổng 6 chu kỳ &approx; 33,3 ns) thì dữ liệu từ Flash mới ổn định (bộ đệm nạp trước ART của ST sẽ che phần lớn độ trễ này khi mã chạy tuần tự!). Nếu bạn đảo ngược Bước 6 và Bước 8 — gạt <code>SYSCLK</code> lên 180 MHz khi <code>FLASH-&gt;ACR</code> vẫn đang ở <code>0 WS</code> — CPU sẽ nạp phải byte mã lệnh lỗi ngay ở <em>lệnh tiếp theo</em> và sập thẳng vào <code>HardFault_Handler()</code>! (Và khi <em>hạ</em> xung để tiết kiệm điện thì làm ngược lại: chuyển xuống xung chậm trước, rồi mới giảm Wait States.)</p></div>

<p><strong>Chạy thử từng bước (Demo 02).</strong> Biên dịch và chạy <code>chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</code> — bộ kiểm tra cây xung nhịp theo đúng luật <code>RM0390</code> thử nghiệm 3 cấu hình chuẩn của STM32F446RE và bắt tại trận 2 lỗi chết người (quên tăng Flash Wait States và ép VCO/APB1 vượt trần):</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4 chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

typedef struct {
    const char *label;
    uint32_t src_hz;
    int is_hse;
    uint32_t pll_m;
    uint32_t pll_n;
    uint32_t pll_p;
    uint32_t pll_q;
    uint32_t ahb_pre;
    uint32_t apb1_pre;
    uint32_t apb2_pre;
    uint32_t flash_ws;
    int overdrive;
} Stm32F4ClockCfg;

<span class="tok-comment">// Bang Flash Wait States cho STM32F446RE o VDD = 2.7..3.6 V (RM0390 Table 5)</span>
static uint32_t required_flash_ws_f446(uint32_t hclk_hz) {
    if (hclk_hz &lt;=  30000000U) return 0U;
    if (hclk_hz &lt;=  60000000U) return 1U;
    if (hclk_hz &lt;=  90000000U) return 2U;
    if (hclk_hz &lt;= 120000000U) return 3U;
    if (hclk_hz &lt;= 150000000U) return 4U;
    return 5U;
}

static void check_clock_config(const Stm32F4ClockCfg *c) {
    int errors = 0;

    printf("------------------------------------------------------------------------&#92;n");
    printf("Cau hinh: %s&#92;n", c-&gt;label);
    printf("  Tham so: Fin=%.1f MHz | M=%u, N=%u, P=%u, Q=%u | AHB/%u, APB1/%u, APB2/%u | WS=%u, OD=%d&#92;n",
           c-&gt;src_hz / 1e6, c-&gt;pll_m, c-&gt;pll_n, c-&gt;pll_p, c-&gt;pll_q,
           c-&gt;ahb_pre, c-&gt;apb1_pre, c-&gt;apb2_pre, c-&gt;flash_ws, c-&gt;overdrive);

    double vco_in_hz  = (double)c-&gt;src_hz / (double)c-&gt;pll_m;
    double vco_out_hz = vco_in_hz * (double)c-&gt;pll_n;
    double sysclk_hz  = vco_out_hz / (double)c-&gt;pll_p;
    double pll48_hz   = vco_out_hz / (double)c-&gt;pll_q;
    double hclk_hz    = sysclk_hz / (double)c-&gt;ahb_pre;
    double pclk1_hz   = hclk_hz / (double)c-&gt;apb1_pre;
    double pclk2_hz   = hclk_hz / (double)c-&gt;apb2_pre;

    <span class="tok-comment">// Quy tac Timer x2 mac dinh (TIMPRE = 0 trong RCC-&gt;DCKCFGR):</span>
    double tim_apb1_hz = (c-&gt;apb1_pre == 1U) ? pclk1_hz : (2.0 * pclk1_hz);
    double tim_apb2_hz = (c-&gt;apb2_pre == 1U) ? pclk2_hz : (2.0 * pclk2_hz);
    uint32_t req_ws    = required_flash_ws_f446((uint32_t)hclk_hz);

    printf("  Ket qua: VCO_in=%.2f MHz | VCO_out=%.2f MHz | SYSCLK=HCLK=%.2f MHz&#92;n",
           vco_in_hz / 1e6, vco_out_hz / 1e6, hclk_hz / 1e6);
    printf("           PCLK1=%.2f MHz (TIM_APB1=%.2f MHz) | PCLK2=%.2f MHz (TIM_APB2=%.2f MHz)&#92;n",
           pclk1_hz / 1e6, tim_apb1_hz / 1e6, pclk2_hz / 1e6, tim_apb2_hz / 1e6);
    const char *usb_note = "khong dung 48 MHz (USB can PLLSAI)";
    if (pll48_hz &gt; 47.99e6 &amp;&amp; pll48_hz &lt; 48.01e6) {
        usb_note = c-&gt;is_hse ? "DAT USB 48 MHz (nguon HSE)" : "48 MHz nhung HSI khong du chuan cho USB";
    }
    printf("           PLL48(Q)=%.2f MHz (%s) | Flash WS: dat=%u, toi thieu=%u&#92;n",
           pll48_hz / 1e6, usb_note, c-&gt;flash_ws, req_ws);

    if (c-&gt;pll_m &lt; 2U || c-&gt;pll_m &gt; 63U || vco_in_hz &lt; 1.0e6 || vco_in_hz &gt; 2.0e6) {
        printf("  [LOI] VCO_in = %.2f MHz nam ngoai dai 1..2 MHz (RM0390)!&#92;n", vco_in_hz / 1e6);
        errors++;
    }
    if (c-&gt;pll_n &lt; 50U || c-&gt;pll_n &gt; 432U || vco_out_hz &lt; 100.0e6 || vco_out_hz &gt; 432.0e6) {
        printf("  [LOI] VCO_out = %.2f MHz nam ngoai dai 100..432 MHz (RM0390)!&#92;n", vco_out_hz / 1e6);
        errors++;
    }
    if (c-&gt;pll_p != 2U &amp;&amp; c-&gt;pll_p != 4U &amp;&amp; c-&gt;pll_p != 6U &amp;&amp; c-&gt;pll_p != 8U) {
        printf("  [LOI] PLLP = %u khong hop le (chi nhan 2, 4, 6, 8)!&#92;n", c-&gt;pll_p);
        errors++;
    }
    if (sysclk_hz &gt; 180.0e6) {
        printf("  [LOI] SYSCLK = %.2f MHz vuot nguong toi da 180 MHz cua STM32F446RE!&#92;n", sysclk_hz / 1e6);
        errors++;
    } else if (sysclk_hz &gt; 168.0e6 &amp;&amp; !c-&gt;overdrive) {
        printf("  [LOI] SYSCLK &gt; 168 MHz bat buoc bat PWR Over-Drive mode (OD=1)!&#92;n");
        errors++;
    }
    if (pclk1_hz &gt; 45.0e6) {
        printf("  [LOI] PCLK1 = %.2f MHz vuot nguong toi da 45 MHz cua APB1!&#92;n", pclk1_hz / 1e6);
        errors++;
    }
    if (pclk2_hz &gt; 90.0e6) {
        printf("  [LOI] PCLK2 = %.2f MHz vuot nguong toi da 90 MHz cua APB2!&#92;n", pclk2_hz / 1e6);
        errors++;
    }
    if (c-&gt;flash_ws &lt; req_ws) {
        printf("  [LOI] FLASH_ACR = %u WS &lt; %u WS toi thieu -&gt; CPU doc sai lenh -&gt; HARDFAULT!&#92;n",
               c-&gt;flash_ws, req_ws);
        errors++;
    }

    if (errors == 0) {
        printf("  =&gt; KET LUAN: HOP LE (0 loi)&#92;n");
    } else {
        printf("  =&gt; KET LUAN: KHONG HOP LE (%d loi)&#92;n", errors);
    }
}

int main(void) {
    printf("=== DEMO 02: BO KIEM TRA CAY XUNG NHIP &amp; PLL STM32F446RE (RM0390) ===&#92;n");

    const Stm32F4ClockCfg tests[] = {
        { "1) NUCLEO-F446RE Max 180 MHz (HSE Bypass 8 MHz)",
          8000000U, 1, 4U, 180U, 2U, 8U, 1U, 4U, 2U, 5U, 1 },
        { "2) NUCLEO-F446RE 168 MHz + USB dung 48 MHz (HSE 8 MHz)",
          8000000U, 1, 4U, 168U, 2U, 7U, 1U, 4U, 2U, 5U, 0 },
        { "3) Chi dung HSI 16 MHz -&gt; 84 MHz (khong can thach anh)",
         16000000U, 0, 8U, 168U, 4U, 7U, 1U, 2U, 1U, 2U, 0 },
        { "4) BAY 1: Len 180 MHz nhung QUEN tang Flash Wait States (WS=0)",
          8000000U, 1, 4U, 180U, 2U, 8U, 1U, 4U, 2U, 0U, 1 },
        { "5) BAY 2: Ep VCO=500 MHz va de APB1/2=125 MHz (vuot spec)",
          8000000U, 1, 4U, 250U, 2U, 8U, 1U, 2U, 2U, 5U, 1 },
    };

    for (size_t i = 0; i &lt; sizeof(tests) / sizeof(tests[0]); i++) {
        check_clock_config(&amp;tests[i]);
    }
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: BO KIEM TRA CAY XUNG NHIP &amp; PLL STM32F446RE (RM0390) ===
------------------------------------------------------------------------
Cau hinh: 1) NUCLEO-F446RE Max 180 MHz (HSE Bypass 8 MHz)
  Tham so: Fin=8.0 MHz | M=4, N=180, P=2, Q=8 | AHB/1, APB1/4, APB2/2 | WS=5, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=360.00 MHz | SYSCLK=HCLK=180.00 MHz
           PCLK1=45.00 MHz (TIM_APB1=90.00 MHz) | PCLK2=90.00 MHz (TIM_APB2=180.00 MHz)
           PLL48(Q)=45.00 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=5, toi thieu=5
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 2) NUCLEO-F446RE 168 MHz + USB dung 48 MHz (HSE 8 MHz)
  Tham so: Fin=8.0 MHz | M=4, N=168, P=2, Q=7 | AHB/1, APB1/4, APB2/2 | WS=5, OD=0
  Ket qua: VCO_in=2.00 MHz | VCO_out=336.00 MHz | SYSCLK=HCLK=168.00 MHz
           PCLK1=42.00 MHz (TIM_APB1=84.00 MHz) | PCLK2=84.00 MHz (TIM_APB2=168.00 MHz)
           PLL48(Q)=48.00 MHz (DAT USB 48 MHz (nguon HSE)) | Flash WS: dat=5, toi thieu=5
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 3) Chi dung HSI 16 MHz -&gt; 84 MHz (khong can thach anh)
  Tham so: Fin=16.0 MHz | M=8, N=168, P=4, Q=7 | AHB/1, APB1/2, APB2/1 | WS=2, OD=0
  Ket qua: VCO_in=2.00 MHz | VCO_out=336.00 MHz | SYSCLK=HCLK=84.00 MHz
           PCLK1=42.00 MHz (TIM_APB1=84.00 MHz) | PCLK2=84.00 MHz (TIM_APB2=84.00 MHz)
           PLL48(Q)=48.00 MHz (48 MHz nhung HSI khong du chuan cho USB) | Flash WS: dat=2, toi thieu=2
  =&gt; KET LUAN: HOP LE (0 loi)
------------------------------------------------------------------------
Cau hinh: 4) BAY 1: Len 180 MHz nhung QUEN tang Flash Wait States (WS=0)
  Tham so: Fin=8.0 MHz | M=4, N=180, P=2, Q=8 | AHB/1, APB1/4, APB2/2 | WS=0, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=360.00 MHz | SYSCLK=HCLK=180.00 MHz
           PCLK1=45.00 MHz (TIM_APB1=90.00 MHz) | PCLK2=90.00 MHz (TIM_APB2=180.00 MHz)
           PLL48(Q)=45.00 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=0, toi thieu=5
  [LOI] FLASH_ACR = 0 WS &lt; 5 WS toi thieu -&gt; CPU doc sai lenh -&gt; HARDFAULT!
  =&gt; KET LUAN: KHONG HOP LE (1 loi)
------------------------------------------------------------------------
Cau hinh: 5) BAY 2: Ep VCO=500 MHz va de APB1/2=125 MHz (vuot spec)
  Tham so: Fin=8.0 MHz | M=4, N=250, P=2, Q=8 | AHB/1, APB1/2, APB2/2 | WS=5, OD=1
  Ket qua: VCO_in=2.00 MHz | VCO_out=500.00 MHz | SYSCLK=HCLK=250.00 MHz
           PCLK1=125.00 MHz (TIM_APB1=250.00 MHz) | PCLK2=125.00 MHz (TIM_APB2=250.00 MHz)
           PLL48(Q)=62.50 MHz (khong dung 48 MHz (USB can PLLSAI)) | Flash WS: dat=5, toi thieu=5
  [LOI] VCO_out = 500.00 MHz nam ngoai dai 100..432 MHz (RM0390)!
  [LOI] SYSCLK = 250.00 MHz vuot nguong toi da 180 MHz cua STM32F446RE!
  [LOI] PCLK1 = 125.00 MHz vuot nguong toi da 45 MHz cua APB1!
  [LOI] PCLK2 = 125.00 MHz vuot nguong toi da 90 MHz cua APB2!
  =&gt; KET LUAN: KHONG HOP LE (4 loi)</div>
<p>Hãy để ý sự đánh đổi thực chiến cực hay giữa Cấu hình 1 và Cấu hình 2: ở <strong>180 MHz</strong>, <code>VCO_out = 360 MHz</code> KHÔNG chia hết cho 48 MHz (<code>360 / 48 = 7,5</code>), nên nếu sản phẩm cần chạy USB Full-Speed, bạn chỉ có hai cách: hạ nhẹ CPU xuống <strong>168 MHz</strong> (<code>VCO = 336 MHz, Q = 7 &rarr; đúng 48,00 MHz</code>!) hoặc bật thêm bộ <strong>PLLSAI</strong> riêng trên <code>STM32F446</code> để cấp riêng 48 MHz cho USB!</p>

<h3>3. Bật clock ngoại vi (Clock Gating): vì sao quên đúng 1 bit RCC là ngoại vi chết im lặng</h3>
<p>Đây chính là "lễ nhập môn" số 1 mà mọi lập trình viên STM32 đều từng dính: <strong>"Mã biên dịch sạch bóng, nối dây đúng 100%, nạp xong mà GPIO / UART / Timer chẳng nhúc nhích gì cả!"</strong> Chín phần mười thủ phạm là quên bật đúng một bit trong thanh ghi cấp xung nhịp <code>RCC</code>.</p>
<p><strong>Góc bên trong chip — chuyện gì xảy ra khi bit clock ngoại vi bằng 0?</strong> Mọi thanh ghi bên trong <code>GPIOA</code>, <code>TIM2</code> hay <code>USART2</code> đều được ghép từ các mạch chốt <strong>D flip-flop</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">bài 0.2</a>). Một D flip-flop CHỈ nhận dữ liệu mới từ bus đúng vào <strong>cạnh lên của xung nhịp (rising edge)</strong>. Giữa bus chính và mỗi khối ngoại vi có một <strong>cổng đóng ngắt xung nhịp (clock gate)</strong> không nhiễu (hình dung như một cổng AND được điều khiển bởi 1 bit trong <code>RCC-&gt;AHB1ENR</code>, <code>RCC-&gt;APB1ENR</code> hoặc <code>RCC-&gt;APB2ENR</code>). Khi bit đó là <code>0</code>, dây clock đi vào ngoại vi bị ghim phẳng ở mức <code>0 V</code>. Lúc CPU chạy lệnh <code>GPIOA-&gt;MODER = (GPIOA-&gt;MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10);</code>, địa chỉ và dữ liệu chạy tới bus AHB1 rồi <strong>dội ngược trong im lặng</strong> vì chẳng có flip-flop nào nhận được cạnh lên để chốt dữ liệu! Không có lỗi biên dịch, không bắn ngoại lệ, và nếu bạn đọc ngược lại <code>GPIOA-&gt;MODER</code>, nó trả về <code>0x00000000</code> — chỉ vì clock đang tắt, không phải vì thanh ghi chứa 0 hay có giá trị reset bằng 0.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>GPIOA-&gt;MODER = (1UL &lt;&lt; 10);</code> rồi mất luôn mạch nạp!</strong> Trên STM32F4 thật, <code>GPIOA-&gt;MODER</code> có giá trị reset là <code>0xA8000000</code> chứ không phải 0: <code>PA13</code>, <code>PA14</code>, <code>PA15</code> mặc định ở chế độ chức năng thay thế cho SWD/JTAG. Gán đè bằng <code>=</code> (khi clock đã bật) biến chúng thành ngõ vào, SWD đứt ngay khi dòng đó chạy và lần nạp sau thất bại. Luôn chỉ sửa đúng bit của mình: <code>MODER = (MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10);</code>. Lỡ bị khoá rồi? Dùng <strong>connect-under-reset</strong> (trong STM32CubeProgrammer chọn chế độ <em>Under reset</em>, có nối dây NRST): mạch nạp bám vào lúc mã lỗi chưa kịp chạy, rồi xoá và nạp lại firmware đã sửa.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;AHB1ENR</code> (Bus tốc độ cao, tới 180 MHz)</div><div class="lz-nsub">Cấp clock cho <code>GPIOA..GPIOH</code> (bit 0..7), <code>CRC</code> (bit 12), và <strong><code>DMA1 / DMA2</code></strong> (bit 21–22 — bạn sẽ dùng ngay ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>!). Lưu ý: trên Blue Pill <code>STM32F103</code> đời cũ, GPIO lại nằm trên <code>APB2ENR</code>!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;APB1ENR</code> (Bus ngoại vi tốc độ thấp, tối đa 45 MHz)</div><div class="lz-nsub">Cấp clock cho timer đa dụng <code>TIM2–TIM7</code>, <code>USART2/3</code>, <code>UART4/5</code>, <code>I2C1/2/3</code>, <code>SPI2/3</code>, <code>CAN1/2</code>, và <strong><code>PWR</code></strong> (bit 28, cần để chỉnh điện áp lõi và chế độ ngủ).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>RCC-&gt;APB2ENR</code> (Bus ngoại vi tốc độ cao, tối đa 90 MHz)</div><div class="lz-nsub">Cấp clock cho timer điều khiển động cơ nâng cao <code>TIM1/TIM8</code>, <code>USART1/6</code>, <code>ADC1/2/3</code>, <code>SPI1/4</code>, và khối rất hay bị quên là <strong><code>SYSCFG</code></strong> (bit 14, bắt buộc phải bật mới nối được chân GPIO vào ngắt ngoài <code>EXTI</code>!).</div></div></div>
</div>
<p><em>Hình trên (khi đã ghép ảnh): mặt cắt van đóng ngắt xung nhịp trong silic — khung trên cho thấy van màu đỏ đang đóng chặn mọi xung nhịp khiến lệnh ghi từ CPU dội ra và LED tắt; khung dưới cho thấy van xanh lục mở ra để xung nhịp chốt thanh ghi và làm đèn LED sáng.</em></p>

<h4>3.1 Vì sao macro bật clock của ST HAL có dòng <code>tmpreg = READ_BIT(...)</code> kỳ lạ?</h4>
<p>Nếu bạn bấm chuột phải vào <code>__HAL_RCC_GPIOA_CLK_ENABLE()</code> trong STM32CubeIDE rồi chọn <em>Go to Definition</em>, bạn sẽ thấy đoạn macro 4 dòng kỳ lạ này trong tệp <code>stm32f4xx_hal_rcc.h</code> (macro chạy trên phần cứng STM32 — được mô phỏng ở Demo 03 ngay dưới):</p>
<pre><code class="language-c"><span class="tok-comment">// Ben trong STMicroelectronics STM32CubeF4 (Drivers/STM32F4xx_HAL_Driver/Inc/stm32f4xx_hal_rcc.h)</span>
#define __HAL_RCC_GPIOA_CLK_ENABLE() do { &#92;
    __IO uint32_t tmpreg = 0x00U; &#92;
    SET_BIT(RCC-&gt;AHB1ENR, RCC_AHB1ENR_GPIOAEN); &#92;
    <span class="tok-comment">/* Cho tre sau khi bat clock ngoai vi RCC */</span> &#92;
    tmpreg = READ_BIT(RCC-&gt;AHB1ENR, RCC_AHB1ENR_GPIOAEN); &#92;
    UNUSED(tmpreg); &#92;
} while(0U)</code></pre>
<p>Tại sao ST lại tạo một biến <code>volatile</code> (<code>__IO</code>) tên <code>tmpreg</code>, đọc ngược đúng thanh ghi vừa ghi xong, rồi ném bỏ giá trị đó bằng <code>UNUSED(tmpreg)</code>? Thủ phạm là <strong>độ trễ 2 chu kỳ mở cổng clock RCC (2-cycle peripheral clock enable delay)</strong> được ST ghi trong errata sheet và Reference Manual của chip STM32! Lõi Cortex-M4 có bộ đệm ghi (write buffer) và cầu nối bus AHB/APB: sau khi CPU đẩy lệnh ghi vào <code>RCC-&gt;AHB1ENR</code>, nó có thể lao ngay sang lệnh C kế tiếp (<code>GPIOA-&gt;MODER |= ...</code>) <strong>trước khi</strong> van clock trong silic kịp mở hoàn toàn — làm lệnh ghi đầu tiên bị trượt mất! Đọc lại chính thanh ghi <code>RCC-&gt;AHB1ENR</code> (gọi là <strong>dummy read-back — đọc giả đồng bộ</strong>) ép giao diện bus của CPU phải dừng chờ cho tới khi thao tác ghi trước đó hoàn tất hẳn và van clock đã mở. Đó là lý do mọi driver thanh ghi trần viết chuẩn đều thêm dòng <code>(void)RCC-&gt;AHB1ENR;</code> ngay sau khi bật clock!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bật clock <code>SYSCFG</code> khi nối nút bấm ngắt ngoài (như nút <code>B1</code> chân <code>PC13</code> trên Nucleo)!</strong> Người mới nhớ bật clock <code>GPIOC</code> trong <code>RCC-&gt;AHB1ENR</code>, đặt <code>PC13</code> làm ngõ vào, ghi <code>SYSCFG-&gt;EXTICR[3]</code> để nối <code>EXTI13</code> vào Port C, bật ngắt trong <code>NVIC</code> — nhưng bấm nút không hề có phản ứng gì! Lý do: bộ chọn chân cho ngắt ngoài nằm trong ngoại vi <strong><code>SYSCFG</code></strong> trên bus <strong><code>APB2</code></strong> (bit 14 của <code>RCC-&gt;APB2ENR</code>), KHÔNG nằm trong <code>GPIOC</code>! Khi clock <code>SYSCFG</code> vẫn đang tắt, lệnh ghi vào <code>SYSCFG-&gt;EXTICR[3]</code> bốc hơi âm thầm và <code>EXTI13</code> vẫn cắm mặc định vào <code>PA13</code>!</p></div>

<p><strong>Chạy thử từng bước (Demo 03).</strong> Biên dịch và chạy <code>chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</code> để thấy tận mắt van clock nuốt chửng lệnh ghi khi quên bật bit, lỗi độ trễ 2 chu kỳ được chữa bằng dummy read-back, bẫy quên <code>SYSCFG</code> (mô hình giả định <code>MODER</code> ban đầu bằng 0; <code>GPIOA</code> thật bắt đầu ở <code>0xA8000000</code>), và mô hình minh hoạ mức tiết kiệm công suất động CMOS (<code>P = &alpha; C V&sup2; f</code>):</p>
<pre><code class="language-c"><span class="tok-comment">// chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</span>
<span class="tok-comment">// Bien dich: cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</span>
<span class="tok-comment">// Chay:      ./chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat</span>

#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

<span class="tok-comment">// Bit bat clock trong RCC tren STM32F446RE (RM0390)</span>
#define RCC_AHB1ENR_GPIOAEN   (1UL &lt;&lt; 0U)
#define RCC_AHB1ENR_GPIOCEN   (1UL &lt;&lt; 2U)
#define RCC_APB2ENR_SYSCFGEN  (1UL &lt;&lt; 14U)

typedef struct {
    uint32_t AHB1ENR;
    uint32_t APB1ENR;
    uint32_t APB2ENR;
    int gpioa_clk_ready_cycles; <span class="tok-comment">// mo phong do tre 2 chu ky mo cong clock</span>
} SimRcc;

typedef struct {
    uint32_t MODER;
    uint32_t ODR;
} SimGpio;

typedef struct {
    uint32_t EXTICR4; <span class="tok-comment">// chua EXTI12..EXTI15 (bit [7:4] la EXTI13)</span>
} SimSyscfg;

<span class="tok-comment">// Mo phong cong clock (Clock Gate): clock TAT hoac chua on dinh -&gt; ghi bi bo qua am tham!</span>
static void hw_write_gpioa_moder(const SimRcc *rcc, SimGpio *gpioa, uint32_t val) {
    if ((rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) &amp;&amp; rcc-&gt;gpioa_clk_ready_cycles == 0) {
        gpioa-&gt;MODER = val;
    }
}

// Clock dang tat thi doc thanh ghi ra 0 (du ben trong chua gi)
static uint32_t hw_read_gpioa_moder(const SimRcc *rcc, const SimGpio *gpioa) {
    return (rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) ? gpioa-&gt;MODER : 0U;
}

// Doc-sua-ghi: chi doi PA5 (bit [11:10]), giu nguyen PA13/PA14 (SWD)
static void set_pa5_output(const SimRcc *rcc, SimGpio *gpioa) {
    uint32_t v = hw_read_gpioa_moder(rcc, gpioa);
    hw_write_gpioa_moder(rcc, gpioa, (v &amp; ~(3UL &lt;&lt; 10U)) | (1UL &lt;&lt; 10U));
}

static void hw_write_gpioa_odr(const SimRcc *rcc, SimGpio *gpioa, uint32_t val) {
    if ((rcc-&gt;AHB1ENR &amp; RCC_AHB1ENR_GPIOAEN) &amp;&amp; rcc-&gt;gpioa_clk_ready_cycles == 0) {
        gpioa-&gt;ODR = val;
    }
}

static void hw_write_syscfg_exticr4(const SimRcc *rcc, SimSyscfg *syscfg, uint32_t val) {
    if (rcc-&gt;APB2ENR &amp; RCC_APB2ENR_SYSCFGEN) {
        syscfg-&gt;EXTICR4 = val;
    }
}

<span class="tok-comment">// Doc lai thanh ghi RCC (dummy read-back) ep CPU doi ghi xong -&gt; cong clock mo han</span>
static uint32_t rcc_dummy_readback(SimRcc *rcc) {
    rcc-&gt;gpioa_clk_ready_cycles = 0;
    return rcc-&gt;AHB1ENR;
}

int main(void) {
    printf("=== DEMO 03: QUEN BAT CLOCK = NGOAI VI CHET, TRE 2 CHU KY &amp; TIET KIEM DIEN ===&#92;n&#92;n");

    SimRcc rcc = {0, 0, 0, 0};
    SimGpio gpioa = {0, 0};
    SimSyscfg syscfg = {0};

    puts("(Mo phong gia dinh MODER ban dau = 0; chip that: GPIOA-&gt;MODER reset = 0xA8000000 cho SWD/JTAG)&#92;n");

    <span class="tok-comment">// [1] Quen bat RCC-&gt;AHB1ENR truoc khi cau hinh PA5</span>
    printf("[1] Quen bat clock GPIOA (RCC-&gt;AHB1ENR = 0x%08X):&#92;n", rcc.AHB1ENR);
    set_pa5_output(&amp;rcc, &amp;gpioa);
    hw_write_gpioa_odr(&amp;rcc, &amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Sau khi ghi MODER &amp; ODR -&gt; MODER=0x%08X, ODR=0x%04X -&gt; LED=%s (khong bao loi!)&#92;n&#92;n",
           gpioa.MODER, gpioa.ODR, (gpioa.ODR &amp; (1UL &lt;&lt; 5U)) ? "SANG" : "TAT CHET");

    <span class="tok-comment">// [2] Do tre 2 chu ky mo cong clock vs doc lai (dummy read-back) cua HAL</span>
    printf("[2] Bat GPIOAEN nhung truy cap ngay chu ky ke tiep vs co dummy read-back:&#92;n");
    rcc.AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
    rcc.gpioa_clk_ready_cycles = 2;
    set_pa5_output(&amp;rcc, &amp;gpioa);
    printf("  Khong read-back (chu ky 0): MODER=0x%08X (bi hut lenh ghi!)&#92;n", gpioa.MODER);

    uint32_t tmpreg = rcc_dummy_readback(&amp;rcc);
    (void)tmpreg;
    set_pa5_output(&amp;rcc, &amp;gpioa);
    hw_write_gpioa_odr(&amp;rcc, &amp;gpioa, (1UL &lt;&lt; 5U));
    printf("  Co READ_BIT(RCC-&gt;AHB1ENR) : MODER=0x%08X, ODR=0x%04X -&gt; LED=%s!&#92;n&#92;n",
           gpioa.MODER, gpioa.ODR, (gpioa.ODR &amp; (1UL &lt;&lt; 5U)) ? "SANG" : "TAT");

    <span class="tok-comment">// [3] Bay quen bat clock SYSCFG khi dung nut nhan ngat ngoai PC13 (EXTI13)</span>
    printf("[3] Bay quen bat clock SYSCFG (APB2 bit 14) cho nut nhan ngat PC13:&#92;n");
    rcc.AHB1ENR |= RCC_AHB1ENR_GPIOCEN;
    hw_write_syscfg_exticr4(&amp;rcc, &amp;syscfg, (2UL &lt;&lt; 4U)); <span class="tok-comment">// 0x2 = Port C cho EXTI13</span>
    printf("  Chi bat GPIOC (quen SYSCFG): EXTICR4=0x%04X -&gt; EXTI13 van noi PA13 (nut PC13 CHET!)&#92;n",
           syscfg.EXTICR4);
    rcc.APB2ENR |= RCC_APB2ENR_SYSCFGEN;
    hw_write_syscfg_exticr4(&amp;rcc, &amp;syscfg, (2UL &lt;&lt; 4U));
    printf("  Da bat them SYSCFGEN       : EXTICR4=0x%04X -&gt; EXTI13 da noi PC13 (CHAY DUNG!)&#92;n&#92;n",
           syscfg.EXTICR4);

    <span class="tok-comment">// [4] Mo hinh gia dinh minh hoa cong suat dong CMOS: P_dyn = alpha * C * V^2 * f</span>
    printf("[4] Mo hinh minh hoa cong suat dong CMOS P = alpha * C * V^2 * f (V = 3.3 V):&#92;n");
    printf("    (Gia dinh: loi CPU = 40 pF, moi ngoai vi hoat dong = 4 pF, tong 25 ngoai vi)&#92;n");
    const double vdd = 3.3;
    const double c_core_pf = 40.0;
    const double c_periph_pf = 4.0;
    const struct {
        const char *mode;
        double f_mhz;
        int active_periphs;
    } power_cases[] = {
        { "Bat tat ca 25 ngoai vi @ 180 MHz ", 180.0, 25 },
        { "Clock gating (chi 3 ngoai vi) @ 180 MHz", 180.0, 3 },
        { "Clock gating (3 ngoai vi) @ 16 MHz HSI ",  16.0, 3 },
    };
    double base_mw = 0.0;
    for (size_t i = 0; i &lt; sizeof(power_cases) / sizeof(power_cases[0]); i++) {
        double c_total_f = (c_core_pf + power_cases[i].active_periphs * c_periph_pf) * 1e-12;
        double f_hz = power_cases[i].f_mhz * 1e6;
        double p_mw = c_total_f * vdd * vdd * f_hz * 1000.0;
        if (i == 0) base_mw = p_mw;
        double save_pct = (1.0 - p_mw / base_mw) * 100.0;
        printf("  %-40s | P_dyn = %6.2f mW | Giam: %5.1f%%&#92;n",
               power_cases[i].mode, p_mw, save_pct);
    }

    return 0;
}</code></pre>
<div class="out">=== DEMO 03: QUEN BAT CLOCK = NGOAI VI CHET, TRE 2 CHU KY &amp; TIET KIEM DIEN ===

(Mo phong gia dinh MODER ban dau = 0; chip that: GPIOA-&gt;MODER reset = 0xA8000000 cho SWD/JTAG)

[1] Quen bat clock GPIOA (RCC-&gt;AHB1ENR = 0x00000000):
  Sau khi ghi MODER &amp; ODR -&gt; MODER=0x00000000, ODR=0x0000 -&gt; LED=TAT CHET (khong bao loi!)

[2] Bat GPIOAEN nhung truy cap ngay chu ky ke tiep vs co dummy read-back:
  Khong read-back (chu ky 0): MODER=0x00000000 (bi hut lenh ghi!)
  Co READ_BIT(RCC-&gt;AHB1ENR) : MODER=0x00000400, ODR=0x0020 -&gt; LED=SANG!

[3] Bay quen bat clock SYSCFG (APB2 bit 14) cho nut nhan ngat PC13:
  Chi bat GPIOC (quen SYSCFG): EXTICR4=0x0000 -&gt; EXTI13 van noi PA13 (nut PC13 CHET!)
  Da bat them SYSCFGEN       : EXTICR4=0x0020 -&gt; EXTI13 da noi PC13 (CHAY DUNG!)

[4] Mo hinh minh hoa cong suat dong CMOS P = alpha * C * V^2 * f (V = 3.3 V):
    (Gia dinh: loi CPU = 40 pF, moi ngoai vi hoat dong = 4 pF, tong 25 ngoai vi)
  Bat tat ca 25 ngoai vi @ 180 MHz         | P_dyn = 274.43 mW | Giam:   0.0%
  Clock gating (chi 3 ngoai vi) @ 180 MHz  | P_dyn = 101.93 mW | Giam:  62.9%
  Clock gating (3 ngoai vi) @ 16 MHz HSI   | P_dyn =   9.06 mW | Giam:  96.7%</div>

<h3>4. Tính tần số thực chiến: quy tắc Timer &times;2, thanh ghi UART BRR và bẫy lệch <code>HSE_VALUE</code></h3>
<p>Khi cây xung nhịp đã chạy và van clock ngoại vi đã mở, bước tiếp theo là tính đúng giá trị nạp vào bộ định thời (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>) và cổng UART (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">bài 10.1</a>). Ba công thức thực chiến — kèm hai cái bẫy kinh điển — phân biệt rõ người mới với kỹ sư STM32 lâu năm:</p>

<h4>4.1 Quy tắc Timer &times;2 kinh điển trên STM32 (<code>RM0390</code>)</h4>
<p>Nhìn kỹ tab Clock Configuration trong STM32CubeMX, bạn sẽ thấy một khối nhân <code>&times;2</code> nho nhỏ nằm chắn ngay trước đường xung đi vào các bộ định thời (Timer):</p>
<ul>
<li>Nếu bộ chia APB là <strong><code>/1</code></strong> (không chia), các Timer trên bus đó nhận đúng <strong><code>1 &times; PCLK</code></strong>.</li>
<li>Nếu bộ chia APB là <strong><code>/2, /4, /8</code> hoặc <code>/16</code></strong> (khác <code>/1</code>), phần cứng tự động nhân đôi cấp cho Timer <strong><code>2 &times; PCLK</code></strong>! (Đây là hành vi mặc định khi bit <code>RCC-&gt;DCKCFGR.TIMPRE = 0</code> trên STM32F446.)</li>
</ul>
<p>Xem con số thực tế trên <code>STM32F446RE</code> ở <strong>180 MHz</strong> (<code>APB1 = /4 &rarr; PCLK1 = 45 MHz</code>, <code>APB2 = /2 &rarr; PCLK2 = 90 MHz</code>): <code>USART2</code> nằm trên APB1 nhận <strong>45 MHz</strong>, còn <code>TIM2</code> nằm trên <em>chính bus APB1 đó</em> lại nhận <code>2 &times; 45 =</code> <strong>90 MHz</strong>! Tương tự, <code>USART1</code> trên APB2 nhận <strong>90 MHz</strong>, còn <code>TIM1</code> nhận <code>2 &times; 90 =</code> <strong>180 MHz</strong>! Bạn lắp nhầm <code>PCLK1</code> vào công thức <code>f_update = f_TIM_CLK / ((PSC + 1) &times; (ARR + 1))</code> là xung PWM hay ngắt định thời lập tức chạy <strong>nhanh gấp đôi</strong>!</p>

<h4>4.2 Tính thanh ghi <code>USART-&gt;BRR</code> (Baud Rate Register — thanh ghi tốc độ baud) trên STM32F4</h4>
<p>Ở chế độ lấy mẫu 16 lần tiêu chuẩn (<code>OVER8 = 0</code>), STM32F4 đóng gói hệ số chia baud vào <code>USART-&gt;BRR</code> gồm 12 bit phần nguyên (mantissa) và 4 bit phần thập phân (fraction): <code>USARTDIV = f_PCLK / (16 &times; Baud)</code>, với <code>BRR = (mantissa &lt;&lt; 4) | fraction</code> (trong đó <code>fraction = round(phần_lẻ &times; 16)</code>). Vì <code>USART2</code> bám <code>APB1</code> (<code>45 MHz</code>) còn <code>USART1</code> bám <code>APB2</code> (<code>90 MHz</code>), cùng tốc độ <code>115200 bps</code> nhưng giá trị <code>BRR</code> của hai cổng hoàn toàn khác nhau!</p>

<h4>4.3 Bẫy lệch <code>HSE_VALUE</code> &amp; cách đo xung nhịp thật an toàn qua chân <code>MCO1</code></h4>
<p>Giả sử bạn viết firmware trên <code>NUCLEO-F446RE</code> (<code>HSE_VALUE = 8.000.000</code> trong tệp <code>stm32f4xx_hal_conf.h</code>), rồi mang đúng file nạp đó nạp sang một mạch PCB tự thiết kế (hoặc board Black Pill) đang hàn <strong>thạch anh 25 MHz</strong> mà quên cập nhật <code>HSE_VALUE</code> và <code>PLLM</code>. Để thấy rõ ảnh hưởng, trước hết giả sử <code>SYSCLK</code> lấy <strong>thẳng từ HSE, không qua PLL</strong>. Con chip KHÔNG có mắt để đọc chữ "25.000" khắc trên vỏ thạch anh! Phần mềm vẫn ngây thơ tính <code>SysTick</code> và <code>USART-&gt;BRR</code> theo giả định 8 MHz trong khi silic chạy nhanh gấp <code>25 / 8 = 3,125 lần</code> — kết quả là <code>HAL_Delay(1000)</code> chỉ chờ <strong>320 ms</strong>, UART phát ở tận <strong>360.000 bps</strong> (toàn chữ rác trên màn hình!).</p>
<p><strong>Nếu có dùng PLL thì kiểu hỏng khác hẳn.</strong> Vẫn để <code>PLLM = 4</code>: <code>VCO_in = 25 / 4 = 6,25 MHz</code> (cho phép 1–2 MHz) và <code>VCO = 6,25 &times; 180 = 1125 MHz</code> (tối đa 432 MHz). Không thể trông đợi PLL chạy gọn gàng nhanh gấp 3,125 lần: nó có thể không bao giờ khoá (mã treo ở vòng chờ <code>PLLRDY</code>) hoặc chip chạy khó lường. Vì vậy hai con số 320 ms và 360.000 bps không áp dụng cho trường hợp này.</p>
<p><strong>Một tình huống giả định (không phải sự cố có thật).</strong> Một đội chuyển firmware sang board mới dùng thạch anh khác. Mã biên dịch được, LED vẫn nháy nên xuất xưởng; đến tay khách mới phát hiện log Serial toàn rác. Chỉ cần đo xung một lần trên board đầu tiên là bắt được: <strong>mã biên dịch xanh không nói lên gì về tần số thật</strong>. Bạn không chọc que vào chân thạch anh mà đưa một xung nội ra chân <strong><code>PA8 (MCO1 — Microcontroller Clock Output 1, ngõ ra xung nhịp vi điều khiển)</code></strong>, bộ chia chọn được <strong>1, 2, 3, 4 hoặc 5</strong>, rồi đo tại đó (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>).</p>
<table><thead><tr><th>Xuất ra MCO1</th><th>Tần số</th><th>Dụng cụ đo</th><th>Có kiểm được PLL không?</th></tr></thead><tbody>
<tr><td><code>PLLCLK / 4</code></td><td>45 MHz (khi chạy 180 MHz)</td><td>Máy hiện sóng đủ băng thông (nên từ 100 MHz trở lên)</td><td>Có</td></tr>
<tr><td><code>HSI / 4</code></td><td>4 MHz</td><td>Logic analyzer 24 MHz rẻ tiền là đủ</td><td>Không: HSI không đi qua PLL hay HSE</td></tr>
<tr><td><code>LSE</code> (sau khi bật LSE)</td><td>32,768 kHz</td><td>Logic analyzer rẻ tiền</td><td>Không: chỉ kiểm được LSE</td></tr>
</tbody></table>

<div class="callout danger"><p><strong>Cảnh báo an toàn điện &amp; đo đạc:</strong> (1) Chân clock và chân MCO trên STM32 chạy mức logic <strong>3,3 V</strong> — tuyệt đối không cấp 5 V vào chân không chịu 5 V và <strong>tuyệt đối không chạm kẹp mass máy hiện sóng vào mạch điện lưới 220 V AC</strong> (kẹp mass nối đất chạm dây nóng sẽ gây chập nổ cực kỳ nguy hiểm!). (2) <strong>Đừng bao giờ dí que đo máy hiện sóng chế độ 1&times; thẳng lên hai chân thạch anh <code>OSC_IN / OSC_OUT</code>!</strong> Mạch thạch anh chạy với hai tụ tải bé xíu 10–20 pF; que đo 1&times; mang điện dung ký sinh tới ~80–100 pF sẽ <strong>làm thạch anh tắt dao động ngay lập tức</strong> (khiến bạn tưởng nhầm thạch anh bị chết!). Luôn đo xung nhịp thông qua chân đệm <code>MCO1 (PA8)</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ cứng (hardcode) số <code>45000000UL</code> hoặc quên quy tắc Timer &times;2 khi đồng đội đổi tốc độ xung!</strong> Vài tuần sau, đồng đội giảm <code>SYSCLK</code> từ 180 MHz xuống 84 MHz để tiết kiệm pin, thế là mọi driver timer và UART gõ cứng con số tần số đều lệch nhịp âm thầm. Đừng bao giờ gõ cứng tần số bus trong driver — hãy luôn hỏi phần mềm lúc chạy qua <code>HAL_RCC_GetPCLK1Freq()</code> / <code>HAL_RCC_GetPCLK2Freq()</code> (và kiểm <code>(RCC-&gt;CFGR &amp; RCC_CFGR_PPRE1) != RCC_CFGR_PPRE1_DIV1</code> để áp đúng quy tắc Timer &times;2!).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm bit RCC đã = 1 chưa?</span><span class="lz-d">Soi lại <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> (nhớ cả <code>SYSCFG</code> cho ngắt ngoài EXTI và <code>PWR</code> cho nguồn lõi).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">So <code>HSE_VALUE</code> với thạch anh thật</span><span class="lz-d">Đối chiếu tần số khắc trên vỏ thạch anh PCB với <code>HSE_VALUE</code> trong <code>stm32f4xx_hal_conf.h</code> và ô nhập CubeMX.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Soi bus APB &amp; quy tắc Timer &times;2</span><span class="lz-d">Xác định ngoại vi thuộc APB1 hay APB2 và nhớ Timer luôn gấp đôi <code>PCLK</code> khi bộ chia APB &gt; 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xuất <code>MCO1</code> ra chân <code>PA8</code></span><span class="lz-d">Kiểm PLL thì xuất <code>PLLCLK / 4</code> (45 MHz) và đo bằng máy hiện sóng đủ băng thông; logic analyzer 24 MHz chỉ kiểm được <code>HSI / 4</code> hoặc <code>LSE</code>.</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 04).</strong> Chạy <code>node chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</code> để thấy tận mắt bẫy Timer &times;2 chạy nhanh gấp đôi, tính ra mã hex thanh ghi <code>USART-&gt;BRR</code> cho cả <code>USART1</code> và <code>USART2</code>, và xem bẫy lệch <code>HSE_VALUE</code> (SYSCLK lấy thẳng từ HSE) phá hỏng đồng thời <code>HAL_Delay()</code> lẫn tốc độ baud ra sao:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</span>
<span class="tok-comment">// Chay: node chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</span>

const SYSCLK_HZ = 180_000_000;
const APB1_PRE = 4;
const APB2_PRE = 2;
const PCLK1_HZ = SYSCLK_HZ / APB1_PRE; <span class="tok-comment">// 45 MHz</span>
const PCLK2_HZ = SYSCLK_HZ / APB2_PRE; <span class="tok-comment">// 90 MHz</span>
const TIM_APB1_HZ = APB1_PRE === 1 ? PCLK1_HZ : PCLK1_HZ * 2; <span class="tok-comment">// 90 MHz</span>
const TIM_APB2_HZ = APB2_PRE === 1 ? PCLK2_HZ : PCLK2_HZ * 2; <span class="tok-comment">// 180 MHz</span>

console.log('=== DEMO 04: TINH TAN SO TIMER (QUY TAC x2), UART BRR &amp; BAY SAI HSE_VALUE ===&#92;n');

<span class="tok-comment">// [1] Bay quen quy tac Timer x2 tren APB1/APB2</span>
console.log('[1] Bay quen quy tac Timer x2 (SYSCLK=180 MHz, APB1=/4 -&gt; PCLK1=45 MHz, TIM_APB1=90 MHz):');
const targetHz = 1000;
const wrongPsc = 44;   <span class="tok-comment">// lap trinh vien tuong TIM2 nhan 45 MHz</span>
const arr = 999;
const actualWrongHz = TIM_APB1_HZ / ((wrongPsc + 1) * (arr + 1));
const rightPsc = 89;   <span class="tok-comment">// dung: TIM2 nhan 90 MHz</span>
const actualRightHz = TIM_APB1_HZ / ((rightPsc + 1) * (arr + 1));

console.log(&#96;  Muon TIM2 chay &#36;{targetHz} Hz:&#96;);
console.log(&#96;  - Tinh NHAM theo PCLK1=45 MHz (PSC=&#36;{wrongPsc}, ARR=&#36;{arr}) -&gt; That te chay &#36;{actualWrongHz.toFixed(2)} Hz (NHANH GAP DOI!)&#96;);
console.log(&#96;  - Tinh DUNG theo TIM_APB1=90 MHz (PSC=&#36;{rightPsc}, ARR=&#36;{arr}) -&gt; That te chay &#36;{actualRightHz.toFixed(2)} Hz (CHUAN!)&#96;);

const tim1Psc = 179;
const tim1Hz = TIM_APB2_HZ / ((tim1Psc + 1) * (arr + 1));
console.log(&#96;  - TIM1 tren APB2 (/2 -&gt; TIM_APB2=180 MHz, PSC=&#36;{tim1Psc}, ARR=&#36;{arr}) -&gt; Chay &#36;{tim1Hz.toFixed(2)} Hz&#92;n&#96;);

<span class="tok-comment">// [2] Tinh thanh ghi USART-&gt;BRR tren STM32F4 (OVER8 = 0, lay mau 16 lan)</span>
function calcUsartBrr(pclkHz, baud) {
  const usartDiv = pclkHz / (16 * baud);
  let mantissa = Math.floor(usartDiv);
  let fraction = Math.round((usartDiv - mantissa) * 16);
  if (fraction === 16) {
    mantissa += 1;
    fraction = 0;
  }
  const brr = (mantissa &lt;&lt; 4) | (fraction &amp; 0x0f);
  const actualDiv = mantissa + fraction / 16;
  const actualBaud = pclkHz / (16 * actualDiv);
  const errPct = ((actualBaud - baud) / baud) * 100;
  return { brr, mantissa, fraction, actualBaud, errPct };
}

console.log('[2] Thanh ghi USART-&gt;BRR tren STM32F446RE (OVER8 = 0, 16x oversampling):');
const uartList = [
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 9600 },
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 115200 },
  { name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 921600 },
  { name: 'USART1 (APB2 = 90 MHz)', pclk: PCLK2_HZ, baud: 115200 },
  { name: 'USART1 (APB2 = 90 MHz)', pclk: PCLK2_HZ, baud: 921600 },
];
for (const u of uartList) {
  const r = calcUsartBrr(u.pclk, u.baud);
  console.log(
    &#96;  &#36;{u.name} @ &#36;{String(u.baud).padStart(6)} bps | BRR=0x&#36;{r.brr.toString(16).toUpperCase().padStart(4, '0')} (M=&#36;{r.mantissa}, F=&#36;{r.fraction}) | Thuc=&#36;{r.actualBaud.toFixed(1)} bps | Sai so=&#36;{r.errPct &gt;= 0 ? '+' : ''}&#36;{r.errPct.toFixed(3)}%&#96;
  );
}

<span class="tok-comment">// [3] Bay lech HSE_VALUE: firmware bien dich cho HSE=8 MHz nhung nap len board gan thach anh 25 MHz</span>
console.log('&#92;n[3] Bay lech HSE_VALUE, SYSCLK lay THANG tu HSE, khong PLL (code tuong 8 MHz, board gan 25 MHz):');
const swHseHz = 8_000_000;
const hwHseHz = 25_000_000;
const ratio = hwHseHz / swHseHz;
const swDelayMs = 1000;
const realDelayMs = swDelayMs / ratio;
const swBaud = 115200;
const realBaud = swBaud * ratio;
const baudErrPct = (ratio - 1) * 100;

console.log(&#96;  Ti le sai lech phan cung / phan mem : &#36;{hwHseHz / 1e6} MHz / &#36;{swHseHz / 1e6} MHz = &#36;{ratio.toFixed(3)}x&#96;);
console.log(&#96;  HAL_Delay(&#36;{swDelayMs}) thuc te chi cho     : &#36;{realDelayMs.toFixed(1)} ms (nhanh gap &#36;{ratio.toFixed(3)} lan!)&#96;);
console.log(&#96;  USART2 dat &#36;{swBaud} bps thuc te phat : &#36;{realBaud.toFixed(0)} bps (sai so +&#36;{baudErrPct.toFixed(1)}% -&gt; in toan ky tu rac!)&#96;);
console.log(&#96;  Neu thay vao do dung PLL (M=4, N=180): VCO_in = &#36;{hwHseHz / 4 / 1e6} MHz (cho phep 1..2), VCO = &#36;{(hwHseHz / 4 / 1e6) * 180} MHz (toi da 432)&#96;);
console.log('  -&gt; PLL ngoai spec: co the khong khoa (ket o vong cho PLLRDY) hoac chay sai; KHONG suy ra duoc 320 ms / 360000 bps.');</code></pre>
<div class="out">=== DEMO 04: TINH TAN SO TIMER (QUY TAC x2), UART BRR &amp; BAY SAI HSE_VALUE ===

[1] Bay quen quy tac Timer x2 (SYSCLK=180 MHz, APB1=/4 -&gt; PCLK1=45 MHz, TIM_APB1=90 MHz):
  Muon TIM2 chay 1000 Hz:
  - Tinh NHAM theo PCLK1=45 MHz (PSC=44, ARR=999) -&gt; That te chay 2000.00 Hz (NHANH GAP DOI!)
  - Tinh DUNG theo TIM_APB1=90 MHz (PSC=89, ARR=999) -&gt; That te chay 1000.00 Hz (CHUAN!)
  - TIM1 tren APB2 (/2 -&gt; TIM_APB2=180 MHz, PSC=179, ARR=999) -&gt; Chay 1000.00 Hz

[2] Thanh ghi USART-&gt;BRR tren STM32F446RE (OVER8 = 0, 16x oversampling):
  USART2 (APB1 = 45 MHz) @   9600 bps | BRR=0x1250 (M=293, F=0) | Thuc=9599.0 bps | Sai so=-0.011%
  USART2 (APB1 = 45 MHz) @ 115200 bps | BRR=0x0187 (M=24, F=7) | Thuc=115089.5 bps | Sai so=-0.096%
  USART2 (APB1 = 45 MHz) @ 921600 bps | BRR=0x0031 (M=3, F=1) | Thuc=918367.3 bps | Sai so=-0.351%
  USART1 (APB2 = 90 MHz) @ 115200 bps | BRR=0x030D (M=48, F=13) | Thuc=115236.9 bps | Sai so=+0.032%
  USART1 (APB2 = 90 MHz) @ 921600 bps | BRR=0x0062 (M=6, F=2) | Thuc=918367.3 bps | Sai so=-0.351%

[3] Bay lech HSE_VALUE, SYSCLK lay THANG tu HSE, khong PLL (code tuong 8 MHz, board gan 25 MHz):
  Ti le sai lech phan cung / phan mem : 25 MHz / 8 MHz = 3.125x
  HAL_Delay(1000) thuc te chi cho     : 320.0 ms (nhanh gap 3.125 lan!)
  USART2 dat 115200 bps thuc te phat : 360000 bps (sai so +212.5% -&gt; in toan ky tu rac!)
  Neu thay vao do dung PLL (M=4, N=180): VCO_in = 6.25 MHz (cho phep 1..2), VCO = 1125 MHz (toi da 432)
  -&gt; PLL ngoai spec: co the khong khoa (ket o vong cho PLLRDY) hoac chay sai; KHONG suy ra duoc 320 ms / 360000 bps.</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chưa cần board STM32 vẫn tập đọc được thanh ghi xung nhịp. Mở <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Raspberry Pi Pico</a> (chạy dự án mới không cần đăng nhập). RP2040 là chip <strong>ARM Cortex-M0+</strong> có thạch anh 12 MHz (XOSC) và bộ <strong>System PLL</strong> (<code>PLL_SYS</code> tại <code>0x40028000</code>) theo cùng ý tưởng chia vào / nhân / chia ra như STM32. Khối <code>RESETS</code> (<code>0x4000C000</code>) của nó chỉ giữ ngoại vi ở trạng thái <strong>reset</strong>, <strong>không phải</strong> công tắc clock. Trên RP2040, đóng ngắt clock nằm ở khối <code>CLOCKS</code>, hai thanh ghi <code>WAKE_EN</code> / <code>SLEEP_EN</code>.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới (Pi Pico)</th></tr></thead>
<tbody>
<tr><td>LED (Anode, chân dài)</td><td><code>A</code></td><td>Một đầu điện trở <code>220 &Omega;</code></td></tr>
<tr><td>Điện trở <code>220 &Omega;</code></td><td>Đầu còn lại</td><td><code>GP15</code></td></tr>
<tr><td>LED (Cathode, cạnh vát)</td><td><code>C</code></td><td><code>GND</code></td></tr>
<tr><td>Serial Monitor (có sẵn)</td><td>Mẫu mặc định</td><td><code>GP0 (TX)</code> / <code>GP1 (RX)</code> qua <code>Serial1</code></td></tr>
</tbody>
</table>
<p>Dán đoạn mã dưới đây vào Wokwi rồi bấm <strong>Start Simulation</strong>. Mã đã biên dịch thành công bằng PlatformIO (<code>platform = raspberrypi</code>, framework Arduino), nhưng <strong>khi soạn bài chưa được chạy trong Wokwi</strong>, nên ở đây không in output:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Cho Wokwi Pi Pico (https://wokwi.com/projects/new/pi-pico — ARM Cortex-M0+ RP2040)</span>
#include &lt;stdint.h&gt;

<span class="tok-comment">// Datasheet RP2040 Muc 2.18.4 (PLL_SYS) va Muc 2.14.3 (RESETS)</span>
#define PLL_SYS_CS         (*(volatile uint32_t *)0x40028000UL)
#define PLL_SYS_FBDIV_INT  (*(volatile uint32_t *)0x40028008UL)
#define PLL_SYS_PRIM       (*(volatile uint32_t *)0x4002800CUL)
#define RESETS_RESET_DONE  (*(volatile uint32_t *)0x4000C008UL)

const int LED_PIN = 15;

void setup() {
  Serial1.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  <span class="tok-comment">// 1. Doc thanh ghi PLL_SYS (thach anh ngoai XOSC = 12 MHz)</span>
  uint32_t cs    = PLL_SYS_CS;
  uint32_t fbdiv = PLL_SYS_FBDIV_INT &amp; 0xFFFU;
  uint32_t prim  = PLL_SYS_PRIM;

  uint32_t refdiv   = cs &amp; 0x3FU;
  uint32_t locked   = (cs &gt;&gt; 31U) &amp; 1U;
  uint32_t postdiv1 = (prim &gt;&gt; 16U) &amp; 0x7U;
  uint32_t postdiv2 = (prim &gt;&gt; 12U) &amp; 0x7U;

  <span class="tok-comment">// Chan: thanh ghi khong duoc mo phong co the doc ra 0 hoac 0xFFFFFFFF -&gt; khong chia cho 0</span>
  bool valid = cs != 0xFFFFFFFFUL &amp;&amp; prim != 0xFFFFFFFFUL &amp;&amp;
               refdiv != 0 &amp;&amp; postdiv1 != 0 &amp;&amp; postdiv2 != 0;

  Serial1.println("=== RP2040 PLL_SYS &amp; RESETS INSPECTOR ===");
  Serial1.print("XOSC = 12 MHz | LOCK = "); Serial1.print(locked);
  Serial1.print(" | REFDIV = ");           Serial1.print(refdiv);
  Serial1.print(" | FBDIV = ");            Serial1.print(fbdiv);
  Serial1.print(" | POSTDIV1/2 = ");       Serial1.print(postdiv1);
  Serial1.print("/");                      Serial1.println(postdiv2);
  if (valid) {
    uint32_t vco_mhz = (12U / refdiv) * fbdiv;
    uint32_t sys_mhz = vco_mhz / (postdiv1 * postdiv2);
    Serial1.print("VCO = ");                 Serial1.print(vco_mhz);
    Serial1.print(" MHz -&gt; SYSCLK = ");      Serial1.print(sys_mhz);
    Serial1.println(" MHz");
  } else {
    Serial1.println("PLL registers not usable here (0 or 0xFFFFFFFF) -&gt; skip math");
  }

  <span class="tok-comment">// 2. Xem ngoai vi nao da ra khoi reset (1 = da nha reset; KHONG noi gi ve clock)</span>
  uint32_t done = RESETS_RESET_DONE;
  Serial1.print("RESETS_DONE = 0x");       Serial1.println(done, HEX);
  Serial1.print("  IO_BANK0 (bit 5)  = "); Serial1.println((done &gt;&gt; 5U) &amp; 1U);
  Serial1.print("  TIMER    (bit 21) = "); Serial1.println((done &gt;&gt; 21U) &amp; 1U);
  Serial1.print("  UART0    (bit 22) = "); Serial1.println((done &gt;&gt; 22U) &amp; 1U);
}

void loop() {
  uint32_t t0 = micros();
  digitalWrite(LED_PIN, HIGH);
  delay(250);
  digitalWrite(LED_PIN, LOW);
  delay(250);
  uint32_t elapsed = micros() - t0;
  Serial1.print("1 blink period = ");
  Serial1.print(elapsed);
  Serial1.println(" us (expected ~500000 us)");
}</code></pre>
<p><strong>Cách đọc kết quả bạn nhận được (đối chiếu, đừng cho là chắc):</strong> nếu <code>LOCK = 1</code> và các bộ chia khác 0, hãy tự nhẩm lại — ví dụ core muốn 125 MHz từ 12 MHz sẽ dùng <code>12 &times; 125 / 6 / 2</code>. Nếu đọc ra 0 hoặc <code>0xFFFFFFFF</code> thì trình mô phỏng không cung cấp thanh ghi đó; sketch sẽ bỏ qua phép chia, và điều này không nói gì về chip thật. Số <code>1</code> trong <code>RESETS_DONE</code> chỉ có nghĩa "ngoại vi này đã ra khỏi reset", <strong>không</strong> có nghĩa "clock của nó đang chạy". Trình mô phỏng cũng có thể trả các bit này như hằng số, nên hành vi thanh ghi phải xác nhận trên phần cứng thật. LED ở <code>GP15</code> nên nháy với chu kỳ khoảng 0,5 giây.</p>
<p><strong>Nếu sau này có board <code>NUCLEO-F446RE</code> thật và logic analyzer 24 MHz:</strong> dán dòng HAL sau vào khối <code>/* USER CODE BEGIN 2 */</code> để đưa <code>HSI / 4 = 4 MHz</code> ra chân <code>PA8 (MCO1)</code>. Nó kiểm được cách đo và HSI, <strong>không kiểm được PLL</strong>; muốn kiểm PLL thì xuất <code>PLLCLK / 4</code> (45 MHz) và dùng máy hiện sóng.</p>
<pre><code class="language-c"><span class="tok-comment">// Chi chay tren NUCLEO-F446RE that — xuat HSI (16 MHz) / 4 = 4 MHz ra chan PA8 (MCO1) cho logic analyzer 24 MHz</span>
HAL_RCC_MCOConfig(RCC_MCO1, RCC_MCO1SOURCE_HSI, RCC_MCODIV_4);</code></pre>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Không bao giờ gõ cứng con số tần số trong driver ngoại vi:</strong> Mã sản xuất luôn gọi <code>HAL_RCC_GetPCLK1Freq()</code> / <code>HAL_RCC_GetPCLK2Freq()</code> (hoặc qua lớp bọc <code>bsp_clock.h</code>) để khi đổi <code>SYSCLK</code> cho phiên bản tiết kiệm pin, mọi tốc độ UART và bộ chia Timer đều tự tính lại chính xác.</li>
<li><strong>Khoá chặt <code>HSE_VALUE</code> ngay từ hệ thống build:</strong> Các đội firmware truyền <code>-DHSE_VALUE=8000000U</code> (hoặc <code>25000000U</code>) trực tiếp từ CMake/Makefile theo từng bản mạch và gắn kiểm tra <code>_Static_assert</code> để tuyệt đối không ai nạp nhầm file của Nucleo 8 MHz lên mạch thương mại chạy thạch anh 25 MHz.</li>
<li><strong>Kiểm định phần cứng (DVT — Design Validation Test) với <code>CSS</code> &amp; <code>MCO</code>:</strong> Trên bản mạch in đầu tiên (Rev A), kỹ sư phần cứng luôn kéo sẵn chân <code>MCO1 (PA8)</code> ra một điểm đo (test pad) nhỏ để đội firmware đo sai số ppm thật của thạch anh và kiểm PLL mà không đụng vào chân thạch anh. Khi kiểm tra an toàn mạch công nghiệp/động cơ, kỹ sư cố tình dùng nhíp chập nhẹ thạch anh để xác nhận <code>CSS</code> gọi ngay <code>NMI_Handler()</code>, lùi về <code>HSI</code> và ngắt công suất an toàn!</li>
<li><strong>Rà soát ngân sách điện bằng Clock Gating:</strong> Với thiết bị IoT chạy pin (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>), trước khi xuất xưởng kỹ sư soi từng bit của <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> và chủ động tắt clock ADC, Timer, UART mỗi khi chúng xong việc.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Bạn viết mã STM32 thanh ghi trần để nháy LED ở chân <code>PA5</code>. Mã biên dịch không lỗi, nạp thành công, nối dây đúng — nhưng LED không sáng và mở debugger soi <code>GPIOA-&gt;MODER</code> thấy vẫn bằng <code>0x00000000</code>. Nghi phạm số 1 là gì?"</strong><br><em>Trả lời ngắn:</em> Quên bật bit cấp xung nhịp cho <code>GPIOA</code> trong thanh ghi <code>RCC-&gt;AHB1ENR</code> (bit 0) — hoặc vừa bật xong đã ghi ngay mà thiếu lệnh đọc lại đồng bộ (dummy read-back) chờ độ trễ 2 chu kỳ. Vì STM32 tắt clock ngoại vi sau reset để tiết kiệm công suất động CMOS, mọi lệnh ghi vào ngoại vi chưa có clock đều bị bỏ qua âm thầm. Số 0 đọc được chỉ là do clock đang tắt: giá trị reset thật của <code>GPIOA-&gt;MODER</code> là <code>0xA8000000</code>, nên bật clock xong phải đọc-sửa-ghi, <code>MODER = (MODER &amp; ~(3UL &lt;&lt; 10)) | (1UL &lt;&lt; 10)</code>, kẻo mất SWD.</li>
<li><strong>"Con <code>STM32F446RE</code> đang chạy <code>SYSCLK = 180 MHz</code> với <code>APB1 = /4</code> và <code>APB2 = /2</code>. Hỏi xung cấp cho <code>USART2</code> (APB1), <code>TIM2</code> (APB1) và <code>TIM1</code> (APB2) lần lượt là bao nhiêu MHz?"</strong><br><em>Trả lời ngắn:</em> <code>PCLK1 = 180 / 4 = 45 MHz</code> nên <code>USART2</code> nhận <strong>45 MHz</strong>. Vì bộ chia <code>APB1 &gt; 1</code>, quy tắc Timer &times;2 (mặc định <code>TIMPRE = 0</code>) kích hoạt nên <code>TIM2</code> nhận <code>2 &times; 45 =</code> <strong>90 MHz</strong>. Tương tự trên APB2, <code>PCLK2 = 90 MHz</code> và bộ chia <code>&gt; 1</code> nên <code>TIM1</code> nhận <code>2 &times; 90 =</code> <strong>180 MHz</strong>.</li>
<li><strong>"Điều gì xảy ra nếu mã khởi động chuyển <code>SYSCLK</code> từ 16 MHz HSI lên 180 MHz PLL <em>trước</em> khi tăng số chu kỳ chờ <code>FLASH-&gt;ACR</code> Wait States?"</strong><br><em>Trả lời ngắn:</em> Bộ nhớ NOR Flash không kịp xuất lệnh trong 1 chu kỳ 5,56 ns ở 180 MHz, khiến CPU đọc phải mã lệnh hỏng và rơi thẳng vào <code>HardFault</code>. Bắt buộc phải tăng <code>FLASH-&gt;ACR</code> lên 5 WS (ở 2,7–3,6 V) <em>trước</em> khi tăng <code>SYSCLK</code> — và làm ngược lại khi hạ xung.</li>
<li><strong>"Khi nào bắt buộc dùng thạch anh ngoài <code>HSE</code> thay cho <code>HSI</code> nội, và đo xung nhịp vi điều khiển bằng máy hiện sóng thế nào cho đúng?"</strong><br><em>Trả lời ngắn:</em> Dùng <code>HSE</code> khi cần độ chính xác tần số cao — như USB Full-Speed (&plusmn;0,25%), CAN bus, UART tốc độ cao ở dải nhiệt rộng hay định thời chuẩn — vì RC nội trôi vài % theo nhiệt độ. Khi đo, xuất xung qua chân đệm <strong><code>MCO1 (PA8)</code></strong>, tuyệt đối không dí que đo 1&times; thẳng vào chân thạch anh <code>OSC_IN/OSC_OUT</code> vì điện dung que đo làm tắt dao động thạch anh.</li>
</ol>

<h3>Bài học liên quan</h3>
<ul>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Bài 2.2 — Bên trong ATmega328</a> (so sánh xung cố định 16 MHz của Arduino UNO với cây xung nhịp STM32).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">Bài 3.5 — Cổng logic CMOS</a> (gốc rễ vật lý của công thức <code>P = &alpha; C V&sup2; f</code> giải thích vì sao phải bật/tắt clock từng ngoại vi).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">Bài 7.2 — Timer phần cứng và PWM</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">Bài 10.1 — UART chuyên sâu</a> (ứng dụng tần số bus và Timer để tính PSC/ARR và sai số baud).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Bài 12.2 — STM32CubeIDE, HAL &amp; CMSIS</a> (bài trước) &rarr; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4 — DMA</a> (bài tiếp theo: bật clock <code>DMA1/DMA2</code> trên <code>AHB1ENR</code>!) &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Bài 12.5 — Gỡ lỗi SWD</a> (soi HardFault do clock ngay trong debugger).</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 — Kiến trúc máy tính</a> (chu kỳ xung CPU, ống lệnh pipeline và chu kỳ chờ bộ nhớ).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tắt CSS và thử thạch anh rẻ tiền (Demo 01):</strong> Mở tệp <code>chay/emb-12-3-clock-tree/01-so-sanh-nguon-xung-hsi-hse-lse.c</code>. Đổi <code>css_enabled = 1</code> thành <code>css_enabled = 0</code> và thêm 1 phần tử mới vào mảng <code>rtc_sources[]</code> cho viên thạch anh rẻ <code>32768.0</code> Hz với <code>drift_ppm = 100.0</code>. Biên dịch và chạy lại để xem chuyện gì xảy ra khi HSE chết mà không bật CSS cùng độ trôi 30 ngày của thạch anh 100 ppm.</li>
<li><strong>Thiết kế cây xung nhịp từ thạch anh 25 MHz &rarr; 96 MHz + USB 48 MHz (Demo 02):</strong> Mở tệp <code>chay/emb-12-3-clock-tree/02-bo-tinh-pll-va-cay-xung-stm32f4.c</code> và thêm cấu hình thứ 6 vào mảng <code>tests[]</code> cho board gắn thạch anh ngoài <code>25000000U</code> Hz (<code>is_hse = 1</code>) chạy <strong>96 MHz</strong> <code>SYSCLK</code> kèm đúng <strong>48 MHz</strong> USB: đặt <code>pll_m = 25U</code>, <code>pll_n = 192U</code>, <code>pll_p = 2U</code>, <code>pll_q = 4U</code>, <code>ahb_pre = 1U</code>, <code>apb1_pre = 4U</code> (thử nghĩ xem vì sao đặt <code>apb1_pre = 2U</code> lại báo lỗi?), <code>apb2_pre = 2U</code>, <code>flash_ws = 3U</code>, <code>overdrive = 0</code>. Biên dịch và chạy lại.</li>
<li><strong>Ép tiết kiệm điện CMOS xuống mức tối đa (Demo 03):</strong> Mở tệp <code>chay/emb-12-3-clock-tree/03-clock-gating-ngoai-vi-va-cong-suat.c</code>. Trong Mục <code>[4]</code>, thêm trường hợp thứ 4 vào <code>power_cases[]</code>: <code>{ "Clock gating (1 ngoai vi) @ 8 MHz", 8.0, 1 }</code>. Biên dịch và chạy lại.</li>
<li><strong>Tính PWM động cơ 20 kHz &amp; UART 57600 bps (Demo 04):</strong> Mở tệp <code>chay/emb-12-3-clock-tree/04-tinh-timer-uart-va-bay-hse-sai.mjs</code>. Thêm phép tính cho <code>TIM2</code> chạy ở <strong>20 kHz</strong> dùng <code>TIM_APB1_HZ</code> (90 MHz) với <code>PSC = 0, ARR = 4499</code>, và thêm <code>{ name: 'USART2 (APB1 = 45 MHz)', pclk: PCLK1_HZ, baud: 57600 }</code> vào mảng <code>uartList</code>. Chạy lại bằng <code>node</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) Demo 01 in ra <code>1 ngay: 8.64 s | 30 ngay: 259.2 s (4.3 phut)</code> và <code>SYSCLK = 0 MHz | Nguon = MAT XUNG (CPU TREO CUNG!)</code>; (2) Demo 02 in ra <code>SYSCLK=HCLK=96.00 MHz</code>, <code>PCLK1=24.00 MHz (TIM_APB1=48.00 MHz)</code>, <code>PLL48(Q)=48.00 MHz (DAT USB 48 MHz (nguon HSE))</code> và <code>HOP LE (0 loi)</code>; (3) Demo 03 in ra <code>P_dyn = 3.83 mW | Giam: 98.6%</code>; và (4) Demo 04 in ra <code>20000.00 Hz</code> cho TIM2 cùng <code>BRR=0x030D (M=48, F=13) | Thuc=57618.4 bps | Sai so=+0.032%</code> cho USART2 @ 57600 bps.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HSI / LSI (dao động RC nội)</span><span class="v">Bộ dao động RC tích hợp sẵn trong silic (16 MHz / ~32 kHz trên STM32F446) — không cần linh kiện ngoài nhưng kém chính xác hơn thạch anh.</span></div>
<div class="kv"><span class="k">HSE / LSE (dao động ngoài)</span><span class="v">Thạch anh ngoài hoặc xung Bypass (4–26 MHz / 32,768 kHz) — sai số chỉ vài chục ppm, dùng cho USB, CAN, UART và RTC.</span></div>
<div class="kv"><span class="k">PLL (vòng khoá pha)</span><span class="v">Mạch nhân tần số có hồi tiếp (<code>PLLM / PLLN / PLLP / PLLQ</code>) biến nguồn nhịp chậm ổn định thành xung CPU tốc độ cao.</span></div>
<div class="kv"><span class="k">VCO (bộ dao động điều áp)</span><span class="v">Động cơ dao động tần số cao bên trong PLL; trên STM32F446 bắt buộc nằm gọn trong dải <code>100–432 MHz</code>.</span></div>
<div class="kv"><span class="k">Prescaler (bộ chia tần)</span><span class="v">Bộ chia phần cứng giữ từng bus nội bộ dưới ngưỡng tối đa cho phép (180 / 45 / 90 MHz trên F446RE).</span></div>
<div class="kv"><span class="k">Clock Gating (đóng ngắt clock)</span><span class="v">Hệ thống van bật/tắt xung nhịp riêng từng ngoại vi trong <code>RCC-&gt;xxENR</code>, mặc định TẮT sau reset để tiết kiệm điện CMOS.</span></div>
<div class="kv"><span class="k">Flash Wait States (chu kỳ chờ Flash)</span><span class="v">Số chu kỳ CPU phải dừng chờ khi đọc lệnh từ NOR Flash ở xung cao (5 WS tại 180 MHz); phải tăng <em>trước</em> khi nâng SYSCLK.</span></div>
<div class="kv"><span class="k">CSS &amp; MCO (bảo vệ &amp; xuất xung)</span><span class="v">Clock Security System tự chuyển về HSI + gọi NMI khi HSE chết; MCO (<code>PA8</code>) xuất xung nội ra ngoài để đo an toàn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi chip STM32 đều khởi động bằng nguồn <strong>HSI</strong> nội và <strong>TẮT sẵn</strong> gần hết clock ngoại vi để tiết kiệm công suất động CMOS (<code>P = &alpha; C V&sup2; f</code>) và khởi động an toàn không cần thạch anh ngoài.</li>
<li>Dùng <strong>HSI</strong> cho mạch đơn giản tiết kiệm chi phí, <strong>HSE</strong> cho USB/CAN/UART tốc độ cao, <strong>LSI</strong> cho watchdog độc lập, và <strong>LSE (32,768 kHz)</strong> cho lịch RTC chuẩn — đồng thời bật <strong>CSS</strong> để thạch anh hỏng tự lùi về HSI thay vì làm treo CPU.</li>
<li>Cấu hình Main PLL của STM32F446RE phải tuân thủ chặt các trần silic (<code>VCO_in: 1–2 MHz</code>, <code>VCO_out: 100–432 MHz</code>, <code>HCLK &le; 180 MHz</code>, <code>PCLK1 &le; 45 MHz</code>, <code>PCLK2 &le; 90 MHz</code>) và LUÔN nâng <strong>Flash Wait States</strong> (cùng Over-Drive khi &gt; 168 MHz) <strong>trước</strong> khi chuyển <code>SYSCLK</code> lên cao.</li>
<li>Quên bật bit trong <code>RCC-&gt;AHB1ENR / APB1ENR / APB2ENR</code> (kể cả <code>SYSCFG</code> cho ngắt ngoài EXTI!) không gây lỗi biên dịch mà chỉ khiến mọi lệnh ghi vào ngoại vi biến mất âm thầm — và luôn đọc lại thanh ghi RCC (dummy read-back) sau khi bật để xử lý độ trễ 2 chu kỳ.</li>
<li>Nhớ nằm lòng <strong>quy tắc Timer &times;2</strong> trên STM32 (khi bộ chia APB &gt; 1, Timer chạy ở <code>2 &times; PCLK</code>), tính <code>USART-&gt;BRR</code> theo đúng tần số bus thực tế, và kiểm <code>HSE_VALUE</code> khớp đúng thạch anh hàn trên mạch.</li>
<li>Đo kiểm xung nhịp thực trên phần cứng an toàn qua chân đệm <strong><code>MCO1 (PA8)</code></strong> — tuyệt đối không dí que đo máy hiện sóng 1&times; thẳng lên chân thạch anh <code>OSC_IN / OSC_OUT</code>.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STMicroelectronics STM32CubeF4 (GitHub chính thức)</span><span class="lc-sub">Đọc thẳng mã nguồn <code>stm32f4xx_hal_rcc.c</code> và <code>system_stm32f4xx.c</code> để thấy cách ST viết PLL, Flash Wait States và macro đọc lại RCC.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Raspberry Pi Pico (ARM Cortex-M0+)</span><span class="lc-sub">Thử sketch đọc thanh ghi PLL và thanh ghi reset ngoại vi ngay trên trình duyệt, không cần tài khoản.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Wokwi Docs</span><span class="lc-sub">Tra cứu danh sách board ARM/STM32, linh kiện logic analyzer ảo và cách cấu hình Serial Monitor trên Wokwi.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức ATmega328P (Microchip)</span><span class="lc-sub">Đối chiếu Mục 9 (System Clock trên Arduino UNO) với cây xung nhịp nhiều bus có PLL của STM32.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — DMA: moving data without the CPU|||12.4 — DMA: chuyển dữ liệu không cần CPU",
      slug: "emb-12-4-dma",
      type: "LESSON",
      isFreePreview: true,
      description: "Cấu hình ADC + DMA và UART + DMA, dùng bộ đệm đôi đúng cách và nhận ra các lỗi làm dữ liệu lúc đúng lúc sai.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · DMA</span>
<h2>DMA carries the data for the CPU — hand over the job once, then process whole blocks</h2>
<p class="lead">How do you read a sensor tens of thousands of times a second and keep receiving UART commands while <code>loop()</code> stays free to drive the car? By the end you can configure <strong>ADC + DMA</strong> and <strong>UART + DMA</strong> on an STM32F446RE, use a <strong>double buffer</strong> correctly, and recognise the bugs that make data "sometimes right, sometimes wrong".</p>

<h3>0. The problem: the CPU is working as a porter</h3>
<p>↪ <strong>Already learned:</strong> <code>analogRead()</code> in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a> and receiving commands with <code>Serial.read()</code> in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>. <code>analogRead()</code> makes the CPU stand and wait for the ADC (analog-to-digital converter). <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Interrupts (lesson 7.3)</a> remove the waiting, but every byte still calls an interrupt function.</p>
<p><strong>DMA (Direct Memory Access)</strong> is a separate hardware circuit in the chip with one job: copy data from one address to another, without the CPU running any instruction per item.</p>
<p><strong>Everyday picture.</strong> You are the cook (CPU). Without DMA, every time the delivery brings one vegetable you leave the pan and carry it in. With DMA you hire a helper: "put whatever arrives into this basket, call me when it is half full". You keep cooking and turn around only for a whole batch.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">CPU hands over the job</span><span class="lz-d">Writes a few registers: from where, to where, how many, in what way.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Peripheral asks</span><span class="lz-d">When the ADC finishes or the UART receives a byte, it raises a request signal.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">DMA copies</span><span class="lz-d">Reads the data register, writes RAM, decrements a counter. The CPU does other work.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Report per block</span><span class="lz-d">When half or all of the buffer is full, DMA raises one interrupt.</span></div>
</div>
<p><em>Illustration (once the image is attached): the cook keeps cooking while a helper moves deliveries from the door into a basket. The cook is the CPU, the helper is DMA, the basket is the buffer in RAM.</em></p>

<h4>In numbers: what does one interrupt per item cost?</h4>
<p>This program does <em>not measure a real chip</em>. It calculates from the <strong>assumptions</strong> printed on the first output line. Type this in the folder that contains <code>chay/</code>:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/01-chi-phi-cpu chay/emb-12-4-dma/01-chi-phi-cpu.c
./chay/emb-12-4-dma/01-chi-phi-cpu</code></pre>
<div class="out">CHI PHI CPU @ 16 MHz (gia dinh 50 chu ky/ngat, 200 chu ky/khoi 256)
Nguon                 phan tu/s ngat tung cai DMA theo khoi
UART 9600 8N1               960        0.30%       0.005%
UART 115200 8N1           11520        3.60%       0.056%
UART 921600 8N1           92160       28.80%       0.450%
ADC 500000 mau/s         500000      156.25%       2.441%

ADC1: ADCCLK=8000000 Hz, 480+12 chu ky =&gt; 16260 mau/s
Bo dem 512 mau: nua bo dem day sau 15.74 ms</div>
<p>Reading the table (items per second, then per-item interrupts, then DMA by block): for a slow UART, one interrupt per byte is fine. At 500,000 samples/s the figure above 100% means the CPU <strong>cannot keep up</strong> under these assumptions, even doing nothing else. DMA by block cuts the number of interrupts by a factor of 256. The DMA column excludes the time to <em>process</em> the data: DMA removes the carrying, not the cooking.</p>
<p><strong>And the Arduino UNO?</strong> The ATmega328P <strong>has no DMA</strong>. To learn DMA you move to chips such as STM32, ESP32 or RP2040 (the chip on the Raspberry Pi Pico).</p>

<h3>1. Inside the chip: where DMA lives</h3>
<p>In an STM32, both the CPU and DMA are <strong>bus masters</strong> (allowed to start reads and writes on the bus). A bus is the shared set of wires to RAM and peripherals (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">lesson 5.1</a>). The bus matrix sits in the middle like a junction with traffic lights: different destinations can be used at the same time; the same RAM must be taken in turns.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Masters</span><span class="lz-v">Cortex-M4 core (CPU) · DMA1 · DMA2</span></div>
<div class="lz-layer"><span class="lz-k">Bus matrix</span><span class="lz-v">Routes, and arbitrates when two want the same target</span></div>
<div class="lz-layer"><span class="lz-k">Targets</span><span class="lz-v">SRAM (your buffer) · data registers ADC1-&gt;DR, USART2-&gt;DR · Flash (read source)</span></div>
</div>
<p>The STM32F446 has <strong>two DMA controllers</strong> with 8 <strong>streams</strong> (copy pipes) each. Every stream selects one of 8 <strong>channels</strong> (which peripheral's request it listens to). The stream/channel pair is <strong>not free to choose</strong>: look up "DMA request mapping" in Reference Manual RM0390. The three used here:</p>
<table>
<thead><tr><th>Request</th><th>Controller · Stream · Channel</th><th>Direction</th></tr></thead>
<tbody>
<tr><td>ADC1</td><td>DMA2 · Stream 0 · Channel 0</td><td>peripheral ⇒ RAM</td></tr>
<tr><td>USART2_RX (receive)</td><td>DMA1 · Stream 5 · Channel 4</td><td>peripheral ⇒ RAM</td></tr>
<tr><td>USART2_TX (send)</td><td>DMA1 · Stream 6 · Channel 4</td><td>RAM ⇒ peripheral</td></tr>
</tbody>
</table>
<p>On the F4 family only <strong>DMA2</strong> can copy RAM ⇒ RAM (memory-to-memory). Other families differ (the F103 has only "channels", no streams): always open the document of your exact chip.</p>
<p>The "job ticket" is a set of registers (a register is a panel of switches inside the chip, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>):</p>
<div class="kv-grid">
<div class="kv"><span class="k">PAR (peripheral address)</span><span class="v">Where to take from, e.g. the address of ADC1-&gt;DR.</span></div>
<div class="kv"><span class="k">M0AR (memory address)</span><span class="v">Where to put: the start of an array in RAM.</span></div>
<div class="kv"><span class="k">NDTR (items remaining)</span><span class="v">Counts down; at most 65535.</span></div>
<div class="kv"><span class="k">CR (control)</span><span class="v">Direction, item size, address increment, circular, which interrupts, on/off.</span></div>
</div>
<p>Four CR fields to remember: <code>MINC</code> (memory increment after each item), <code>PINC</code> (peripheral increment, usually OFF because the data register does not move), <code>PSIZE/MSIZE</code> (item size 8/16/32 bits), <code>CIRC</code> (circular).</p>
<p>C syntax you will meet:</p>
<pre><code class="language-c">volatile uint16_t buf[4];   // volatile: hardware may change it, so re-read RAM every time
uint32_t a = (uint32_t)&amp;buf[0];  // &amp; = "address of"; (uint32_t) = treat the address as a 32-bit number
cr |= (1u &lt;&lt; 10);           // set bit 10, keep all other bits
DMA2_Stream0-&gt;NDTR = 4;     // -&gt; : write field NDTR of the struct the pointer points to</code></pre>
<p>Demo 05 builds CR values and decodes them again, so you can see which switches one hex number holds (bit positions from RM0390). The program prints in unaccented Vietnamese: "ngoai vi" means peripheral.</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/05-thanh-ghi-cr chay/emb-12-4-dma/05-thanh-ghi-cr.c
./chay/emb-12-4-dma/05-thanh-ghi-cr</code></pre>
<div class="out">ADC1 -&gt; DMA2 Stream0: CR = 0x00002D18
  CHSEL=0 DIR=ngoai vi-&gt;RAM PSIZE=16 bit MSIZE=16 bit
  MINC=1 PINC=0 CIRC=1 HTIE=1 TCIE=1 EN=0
USART2_RX -&gt; DMA1 Stream5: CR = 0x08000518
  CHSEL=4 DIR=ngoai vi-&gt;RAM PSIZE=8 bit MSIZE=8 bit
  MINC=1 PINC=0 CIRC=1 HTIE=1 TCIE=1 EN=0
USART2_TX -&gt; DMA1 Stream6: CR = 0x08000450
  CHSEL=4 DIR=RAM-&gt;ngoai vi PSIZE=8 bit MSIZE=8 bit
  MINC=1 PINC=0 CIRC=0 HTIE=0 TCIE=1 EN=0</div>

<h3>2. Build a fake DMA: NDTR, circular, HT and TC</h3>
<p>Before touching real registers, run a DMA written in C. A <code>struct</code> (several variables bundled into one type) plays the register set. Each time the fake ADC finishes, we issue one request:</p>
<pre><code class="language-c">static void dma_request(dma_t *d) {
    if (!d-&gt;enabled) return;
    uint32_t index = d-&gt;reload - d-&gt;NDTR;
    d-&gt;M0AR[index] = *d-&gt;PAR;                 // move one item
    d-&gt;NDTR--;
    printf("req: RAM[%u] &lt;- %u, NDTR=%u&#92;n", (unsigned)index, d-&gt;M0AR[index], (unsigned)d-&gt;NDTR);
    if (d-&gt;NDTR == d-&gt;reload / 2) print_half("HT", 0);
    if (d-&gt;NDTR == 0) {
        print_half("TC", BUF_LEN / 2);
        if (d-&gt;circular) d-&gt;NDTR = d-&gt;reload; // auto-reload
        else d-&gt;enabled = false;
    }
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/02-dma-gia-lap chay/emb-12-4-dma/02-dma-gia-lap.c
./chay/emb-12-4-dma/02-dma-gia-lap</code></pre>
<div class="out">DMA gia: 8 phan tu, circular=1
req: RAM[0] &lt;- 1000, NDTR=7
req: RAM[1] &lt;- 1010, NDTR=6
req: RAM[2] &lt;- 1020, NDTR=5
req: RAM[3] &lt;- 1030, NDTR=4
  ngat HT: CPU xu ly [0..3] = 1000 1010 1020 1030  (tb=1015)
req: RAM[4] &lt;- 1040, NDTR=3
req: RAM[5] &lt;- 1050, NDTR=2
req: RAM[6] &lt;- 1060, NDTR=1
req: RAM[7] &lt;- 1070, NDTR=0
  ngat TC: CPU xu ly [4..7] = 1040 1050 1060 1070  (tb=1055)
req: RAM[0] &lt;- 1080, NDTR=7
req: RAM[1] &lt;- 1090, NDTR=6
req: RAM[2] &lt;- 1100, NDTR=5
req: RAM[3] &lt;- 1110, NDTR=4
  ngat HT: CPU xu ly [0..3] = 1080 1090 1100 1110  (tb=1095)
Ket thuc: enabled=1, NDTR=4</div>
<p>Three things to notice ("ngat" = interrupt, "tb" = average, "Ket thuc" = end):</p>
<ul>
<li><strong>NDTR counts down</strong>. Write position = buffer length − NDTR.</li>
<li><strong>HT (Half Transfer)</strong> and <strong>TC (Transfer Complete)</strong> are the two moments DMA calls the CPU.</li>
<li>In <strong>circular mode</strong> NDTR reloads at the end and overwrites from the start. In normal mode DMA stops and must be set up again.</li>
</ul>

<h3>3. ADC + DMA on the STM32F446RE (register level)</h3>
<p>Goal: a potentiometer on <code>PA0</code>, continuous conversion, DMA filling a 512-item 16-bit array, the CPU averaging each half. The chip runs from the 16 MHz HSI after reset (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">lesson 12.3</a>) and the ADC clock is half of that. Demo 01 computed about 16,260 samples/s, with half the buffer full after 15.74 ms. That is calculated from this configuration, not measured on a board.</p>
<p>(This runs on a real STM32 board and was <strong>not run</strong> for this lesson; the HT/TC logic matches demo 02.)</p>
<pre><code class="language-c">#include "stm32f4xx.h"

#define ADC_BUF_LEN 512
static volatile uint16_t adc_buf[ADC_BUF_LEN];   // global: lives as long as the program
static volatile uint8_t half_ready, full_ready;

void adc_dma_start(void) {
    // 1. Open the clocks (lesson 12.3): GPIOA, DMA2, ADC1
    RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN | RCC_AHB1ENR_DMA2EN;
    RCC-&gt;APB2ENR |= RCC_APB2ENR_ADC1EN;
    (void)RCC-&gt;APB2ENR;                          // read back so the clock is really on
    GPIOA-&gt;MODER |= 3u &lt;&lt; 0;                     // PA0 = analog mode

    // 2. Disable the stream, wait until it is off, clear old flags
    DMA2_Stream0-&gt;CR &amp;= ~DMA_SxCR_EN;
    while (DMA2_Stream0-&gt;CR &amp; DMA_SxCR_EN) { }
    DMA2-&gt;LIFCR = 0x3Du;                         // every flag of stream 0

    // 3. From where, to where, how many
    DMA2_Stream0-&gt;PAR  = (uint32_t)&amp;ADC1-&gt;DR;
    DMA2_Stream0-&gt;M0AR = (uint32_t)adc_buf;
    DMA2_Stream0-&gt;NDTR = ADC_BUF_LEN;            // number of ITEMS, not bytes
    DMA2_Stream0-&gt;CR   = DMA_SxCR_MSIZE_0 | DMA_SxCR_PSIZE_0   // 16 bit, CHSEL = 0
                       | DMA_SxCR_MINC | DMA_SxCR_CIRC
                       | DMA_SxCR_HTIE | DMA_SxCR_TCIE;        // = 0x00002D18
    NVIC_EnableIRQ(DMA2_Stream0_IRQn);
    DMA2_Stream0-&gt;CR  |= DMA_SxCR_EN;            // enable DMA BEFORE the ADC

    // 4. ADC: channel 0, 480-cycle sampling, continuous, request DMA
    ADC1-&gt;SMPR2 |= 7u &lt;&lt; 0;
    ADC1-&gt;SQR3   = 0;
    ADC1-&gt;CR2    = ADC_CR2_DMA | ADC_CR2_DDS | ADC_CR2_CONT;
    ADC1-&gt;CR2   |= ADC_CR2_ADON;
    for (volatile int i = 0; i &lt; 1000; i++) { }  // let the ADC settle
    ADC1-&gt;CR2   |= ADC_CR2_SWSTART;
}

void DMA2_Stream0_IRQHandler(void) {
    uint32_t flags = DMA2-&gt;LISR;
    if (flags &amp; DMA_LISR_HTIF0) { DMA2-&gt;LIFCR = DMA_LIFCR_CHTIF0; half_ready = 1; }
    if (flags &amp; DMA_LISR_TCIF0) { DMA2-&gt;LIFCR = DMA_LIFCR_CTCIF0; full_ready = 1; }
}</code></pre>
<p>The main loop processes only the half DMA is <em>not</em> writing:</p>
<pre><code class="language-c">static uint32_t average(const volatile uint16_t *p, int n) {  // p = pointer to the first item
    uint32_t sum = 0;
    for (int i = 0; i &lt; n; i++) sum += p[i];
    return sum / n;
}

static uint32_t overruns;   // missed deadlines; watch it in a debugger

int main(void) {
    adc_dma_start();
    while (1) {
        __disable_irq();    // mask interrupts: none can slip between "check" and "sleep"
        if (!half_ready &amp;&amp; !full_ready) __WFI();  // a pending interrupt still wakes WFI
        __enable_irq();     // unmask: only now does the handler run

        uint8_t h = half_ready, f = full_ready;
        if (h &amp;&amp; f) {       // both set = too late: count it, drop both
            overruns++;
            half_ready = full_ready = 0;
            continue;
        }
        if (h) {            // DMA is writing the SECOND half, read the first
            half_ready = 0;
            uint32_t v = average(&amp;adc_buf[0], ADC_BUF_LEN / 2);
            if (full_ready) overruns++;   // DMA came back while we read: discard v
            else (void)v;                 // use v: control, send it…
        }
        if (f) {            // DMA wrapped to the first half, read the second
            full_ready = 0;
            uint32_t v = average(&amp;adc_buf[ADC_BUF_LEN / 2], ADC_BUF_LEN / 2);
            if (half_ready) overruns++;
            else (void)v;
        }
    }
}</code></pre>
<p><strong>Why mask interrupts around <code>__WFI()</code>?</strong> If you just check the flags and then sleep, the interrupt can arrive exactly between the two. The flag is already 1 but the CPU still goes to sleep and only wakes at the next interrupt, about 15.7 ms later, just as DMA starts overwriting the half you have not processed:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Check the flags</span><span class="lz-d">Nothing to do yet.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">HT interrupt slips in</span><span class="lz-d">half_ready = 1, but the check has already passed.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">CPU sleeps anyway</span><span class="lz-d">Until the TC interrupt. Now both flags are 1 and the first half is being overwritten.</span></div>
</div>
<p>With interrupts masked by <code>__disable_irq()</code>, an interrupt arriving in that window just stays pending. <code>WFI</code> still wakes at once for a pending interrupt, and the handler runs after <code>__enable_irq()</code>. And if you find both flags set, or the other flag rises while you are reading, the CPU has missed its deadline: do not trust the result, count an error.</p>
<p><code>DDS</code> is the often-forgotten bit: without it the ADC stops issuing DMA requests after the first pass, even though DMA is circular. When the sampling rhythm must be exact (filters, FFT, PID), trigger the ADC from a <strong>timer</strong> instead of free-running (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — giving DMA a local array and returning.</strong> <code>void start(void) { uint16_t buf[64]; … start DMA … }</code> compiles. But after the function returns, that stack area is reused by other functions while DMA keeps writing into it. Result: unrelated variables change, occasional HardFault (a severe error that sends the CPU to a fault handler). Avoid it: the buffer is global or <code>static</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">lesson 6.1</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating NDTR as bytes, or mismatching item size.</strong> For <code>uint16_t buf[512]</code>, NDTR = 512, not <code>sizeof buf</code> (1024). Writing 1024 makes DMA run past the array and nothing stops it. The size in CR (16 bits) must also match the array type.</p></div>

<h3>4. UART + DMA: receiving commands of any length</h3>
<p>UART (the serial port, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">lesson 10.1</a>) is harder than the ADC in one way: you <strong>do not know the length</strong> in advance. Send "LED ON" with NDTR = 64 and TC never arrives. The answer has three pieces:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Circular DMA</div><div class="lz-nsub">Every byte lands in the buffer; nothing ever needs restarting.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">IDLE-line interrupt</div><div class="lz-nsub">The RX line stays quiet for about one frame after receiving: "the sender probably paused".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Two positions</div><div class="lz-nsub">write_pos comes from NDTR; read_pos is yours. What lies between is new.</div></div></div>
</div>
<p>IDLE does <strong>not</strong> mean "end of command": the sender may pause halfway. The protocol decides the boundary, here the newline character. The function that extracts bytes:</p>
<pre><code class="language-c">static void uart_take(uint32_t write_pos) {
    while (read_pos != write_pos) {
        char c = (char)rx_buf[read_pos];
        read_pos = (read_pos + 1) % RX_LEN;       // wrap to 0 at the end
        if (c == '&#92;n') {
            line[line_len] = '&#92;0';
            printf("    -&gt; lenh hoan chinh: &#92;"%s&#92;"&#92;n", line);
            line_len = 0;
        } else if (line_len &lt; (int)sizeof line - 1) {
            line[line_len++] = c;                 // guard against overflowing line
        }
    }
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/04-uart-idle chay/emb-12-4-dma/04-uart-idle.c
./chay/emb-12-4-dma/04-uart-idle</code></pre>
<div class="out">Bo dem vong 16 byte
IDLE 1: NDTR=9, write_pos=7, read_pos=0
    -&gt; lenh hoan chinh: "LED ON"
IDLE 2: NDTR=2, write_pos=14, read_pos=7
IDLE 3: NDTR=15, write_pos=1, read_pos=14
    -&gt; lenh hoan chinh: "SPEED 120"
IDLE 4: NDTR=16, write_pos=0, read_pos=1
    -&gt; lenh hoan chinh: "STATUS"
    -&gt; lenh hoan chinh: "LED OFF"</div>
<p>"lenh hoan chinh" means complete command. Look at event 2: only "SPEED 1" arrived, so nothing is printed without a newline. At event 3, <code>write_pos</code> is smaller than <code>read_pos</code> because the buffer wrapped, and the function still reads correctly. The demo calls it only on IDLE; real firmware should also call it on HT and TC so a long stream cannot overwrite unread data.</p>
<p>Register version (for a real board, not run):</p>
<pre><code class="language-c">#define RX_LEN 64
static volatile uint8_t rx_buf[RX_LEN];
static volatile uint32_t rx_write_pos;

// :This function assumes the following is already done:
// - GPIOA, USART2 and DMA1 clocks are on
// - PA2/PA3 are in AF7 mode (the USART2 alternate function)
// - the baud rate is set in USART2-&gt;BRR
// - UE, TE and RE are set in USART2-&gt;CR1
void uart_rx_dma_start(void) {
    DMA1_Stream5-&gt;CR &amp;= ~DMA_SxCR_EN;
    while (DMA1_Stream5-&gt;CR &amp; DMA_SxCR_EN) { }
    DMA1-&gt;HIFCR = DMA_HIFCR_CTCIF5 | DMA_HIFCR_CHTIF5 | DMA_HIFCR_CTEIF5
                | DMA_HIFCR_CDMEIF5 | DMA_HIFCR_CFEIF5;
    DMA1_Stream5-&gt;PAR  = (uint32_t)&amp;USART2-&gt;DR;
    DMA1_Stream5-&gt;M0AR = (uint32_t)rx_buf;
    DMA1_Stream5-&gt;NDTR = RX_LEN;
    DMA1_Stream5-&gt;CR   = (4u &lt;&lt; DMA_SxCR_CHSEL_Pos) | DMA_SxCR_MINC | DMA_SxCR_CIRC;
    DMA1_Stream5-&gt;CR  |= DMA_SxCR_EN;
    USART2-&gt;CR3 |= USART_CR3_DMAR;      // UART requests DMA for each byte
    USART2-&gt;CR1 |= USART_CR1_IDLEIE;    // interrupt when the line goes quiet
    NVIC_EnableIRQ(USART2_IRQn);
}

void USART2_IRQHandler(void) {
    if (USART2-&gt;SR &amp; USART_SR_IDLE) {
        (void)USART2-&gt;DR;               // read SR then DR to clear IDLE
        rx_write_pos = (RX_LEN - DMA1_Stream5-&gt;NDTR) % RX_LEN;
    }
}
// main(): call uart_take(rx_write_pos) — the very function from demo 04</code></pre>
<p>This snippet uses only IDLE to stay readable. For continuous streams also enable <code>HTIE</code>, <code>TCIE</code> and the handler <code>DMA1_Stream5_IRQHandler</code>. The HAL version (ST's library, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>) already bundles those three events:</p>
<pre><code class="language-c">// Required CubeMX settings:
// USART2_RX: add DMA, Circular mode, enable both interrupts (DMA and USART2)
// ADC1: Continuous Conversion Mode = Enable
// ADC1: DMA Continuous Requests = Enable (this is the DDS bit)
// ADC1 DMA: Circular mode; Data Width = Half Word for BOTH Peripheral and Memory
// Enable that DMA stream's interrupt (NVIC tab)
static uint8_t rx_buf[64];

void app_start(void) {
    HAL_UARTEx_ReceiveToIdle_DMA(&amp;huart2, rx_buf, sizeof rx_buf);
    HAL_ADC_Start_DMA(&amp;hadc1, (uint32_t *)adc_buf, ADC_BUF_LEN);
}

// Called on half, full or idle. Size = how far the buffer is written
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size) {
    if (huart-&gt;Instance == USART2) rx_write_pos = Size % sizeof rx_buf;
}
void HAL_ADC_ConvHalfCpltCallback(ADC_HandleTypeDef *hadc) { half_ready = 1; }
void HAL_ADC_ConvCpltCallback(ADC_HandleTypeDef *hadc)     { full_ready = 1; }</code></pre>
<p><strong>Sending (TX) with DMA</strong> goes the other way: DIR = RAM ⇒ peripheral, not circular. In HAL it is <code>HAL_UART_Transmit_DMA(&amp;huart2, data, len)</code>. The function returns while the data is <em>still being sent</em>: do not modify <code>data</code> until <code>HAL_UART_TxCpltCallback</code> is called.</p>

<h3>5. Double buffering: filler and emptier never collide</h3>
<p><strong>Picture:</strong> two buckets under a tap. The tap fills bucket A while you carry bucket B away; when A is full they swap. The tap never has to close.</p>
<p><em>Illustration (once the image is attached): one bucket is filling while the other is carried away. DMA is the tap, the buckets are the two buffers, the carrier is the CPU.</em></p>
<p>There are two ways:</p>
<table>
<thead><tr><th></th><th>One array, two halves</th><th>Two arrays (Double Buffer Mode)</th></tr></thead>
<tbody>
<tr><td>Hardware</td><td>CIRC + HT and TC interrupts</td><td>DBM bit, two addresses M0AR and M1AR (STM32F4 streams)</td></tr>
<tr><td>Which part is free</td><td>HT ⇒ first half; TC ⇒ second half</td><td>Read the CT (Current Target) bit</td></tr>
<tr><td>Strength</td><td>Simple, available on many chips</td><td>The idle buffer's address can be replaced, handing a whole buffer to another task without copying</td></tr>
</tbody>
</table>
<p>Demo 03 answers "what do we gain": the CPU is busy elsewhere and starts reading <em>late</em>. Columns: CPU delay in µs, whole buffer, half buffers; "hong" = corrupted, "kip" = in time.</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/03-bo-dem-doi chay/emb-12-4-dma/03-bo-dem-doi.c
./chay/emb-12-4-dma/03-bo-dem-doi</code></pre>
<div class="out">Bo dem 100 mau, 10 us/mau, CPU xu ly 2 us/mau
CPU tre (us)   ca bo dem (chi TC)     tung nua (HT+TC)      
0              hong   0/100           hong   0/50 
100            hong  12/100           hong   0/50 
300            hong  37/100           hong   0/50 
600            hong  75/100           hong  12/50 

Han chot khi xu ly tung nua: 500 us moi nua
   2 us/mau -&gt; can 100 us -&gt; kip
   9 us/mau -&gt; can 450 us -&gt; kip
  12 us/mau -&gt; can 600 us -&gt; KHONG kip: se mat du lieu</div>
<p>Waiting for the whole buffer: only 100 µs of delay already corrupts samples, because DMA wraps and overwrites immediately. With halves there is a real cushion. But look at the last lines: <strong>a double buffer does not make the CPU faster</strong>. Processing one half must take <em>less</em> time than DMA needs to fill one half. Otherwise lower the sampling rate, do lighter processing, or change chips.</p>
<p>Hardware DBM version (for a real board, not run):</p>
<pre><code class="language-c">static volatile uint16_t bufA[256], bufB[256];

// Set up while the stream is OFF
DMA2_Stream0-&gt;M0AR = (uint32_t)bufA;
DMA2_Stream0-&gt;M1AR = (uint32_t)bufB;
DMA2_Stream0-&gt;NDTR = 256;               // items in ONE buffer
DMA2_Stream0-&gt;CR  |= DMA_SxCR_DBM | DMA_SxCR_TCIE;

// :Inside the TC interrupt, after clearing the flag:
// CT says which one DMA is using NOW; the CPU takes the other
const volatile uint16_t *ready =
    (DMA2_Stream0-&gt;CR &amp; DMA_SxCR_CT) ? bufA : bufB;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">DMA writes A</span><span class="lz-d">CPU processes B.</span></div>
<div class="lz-step"><span class="lz-k">TC</span><span class="lz-t">Hardware swaps</span><span class="lz-d">CT flips and DMA moves to B at once.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">DMA writes B</span><span class="lz-d">CPU processes A and must finish before the next TC.</span></div>
</div>
<p>About <code>volatile</code> on the buffer: it forces the compiler to re-read RAM, but it does <strong>not</strong> lock DMA out and does not prevent reading a half-old, half-new block. What protects you is the rule of who owns which half.</p>
<div class="callout warn"><p><strong>Chips with a data cache, such as Cortex-M7 (STM32F7, H7):</strong> DMA writes RAM directly while the CPU may read a stale copy from cache. You must maintain the cache at the right moments or place buffers in a non-cached region. The F446's Cortex-M4 has no data cache, so this does not arise; code ported to a bigger chip that "suddenly breaks" often hits exactly this.</p></div>

<h3>6. When everything is silent: real bugs and how to look</h3>
<table>
<thead><tr><th>Symptom</th><th>Check</th></tr></thead>
<tbody>
<tr><td>Buffer stays all zeros</td><td>DMA clock on? Right stream/channel? Peripheral DMA request bit set (ADC <code>DMA</code>, UART <code>DMAR</code>)?</td></tr>
<tr><td>Works for one pass then stops</td><td><code>CIRC</code> missing, or <code>DDS</code> missing on the ADC</td></tr>
<tr><td>Configuration writes have no effect</td><td>Stream not fully disabled (<code>EN</code> still 1)</td></tr>
<tr><td>Will not restart</td><td>Old flags in LISR/HISR not cleared through LIFCR/HIFCR</td></tr>
<tr><td>Only the first item changes</td><td><code>MINC</code> forgotten</td></tr>
<tr><td>ADC stops after a while</td><td><code>OVR</code> flag (overrun: new data arrived before the old was taken): clear it, then reinitialise DMA and ADC</td></tr>
</tbody>
</table>
<p>Also enable the error interrupt (<code>TEIE</code>) and count errors in a variable. <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Lesson 12.5</a> shows how to watch NDTR and the buffer live in a debugger.</p>
<p><strong>What if…?</strong> If the CPU sleeps with <code>WFI</code> (Sleep mode), DMA keeps copying and HT/TC wake the CPU. In a deeper sleep that stops the clocks (Stop mode), DMA stops too (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>).</p>
<h4>Real stories: stolen cycles, and DMA in the wrong hands</h4>
<p><strong>Apollo 11, 1969.</strong> During the landing the lunar module computer raised alarms 1201/1202. According to Don Eyles (who wrote landing software, in <em>Tales from the Lunar Module Guidance Computer</em>), the rendezvous radar interface kept taking memory cycles from the computer, so work missed its deadlines. It was not STM32-style DMA, but the lesson is the same: "automatic" copying still consumes shared resources. The software survived by restarting and keeping the important jobs. Lesson: budget bus and time, and design a fallback for overload.</p>
<p><strong>Thunderspy, 2020</strong> (Björn Ruytenberg): weaknesses in Thunderbolt security let an attacker with physical access to a computer try to read memory through DMA from an external device. Defence: update firmware, enable DMA protection with an <strong>IOMMU</strong> (a guard that limits which RAM a device may touch), do not leave a running computer unattended.</p>
<p>On microcontrollers: DMA does not pass through the <strong>MPU</strong> (the core's memory protection unit, which checks CPU accesses only). So never take a copy length straight from outside data; always cap it at the buffer size (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a>).</p>

<h3>🔌 Try it in a simulator</h3>
<p>Use <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Raspberry Pi Pico</a> (a new project runs without signing in). The RP2040 uses different names from STM32 (channel, DREQ — the DMA request signal, chain) but the idea is identical: source, destination, count, who asks. If the project does not open as an Arduino one, pick the Arduino template for the Pi Pico.</p>
<table>
<thead><tr><th>Part · pin</th><th>Pico pin</th></tr></thead>
<tbody>
<tr><td>Potentiometer · VCC</td><td>3V3 (do <strong>not</strong> use 5 V)</td></tr>
<tr><td>Potentiometer · GND</td><td>GND</td></tr>
<tr><td>Potentiometer · SIG (middle)</td><td>GP26 (ADC0)</td></tr>
<tr><td>Serial Monitor · RX / TX</td><td>GP0 / GP1 (<code>Serial1</code>)</td></tr>
</tbody>
</table>
<p>Here the double buffer is two chained channels: when A is full the hardware starts B, and the other way round.</p>
<p>Part C of the sketch uses a <strong>FIFO</strong> (First In, First Out queue): the place where the ADC temporarily lines up its results. When the queue holds 1 sample or more (the <code>1</code> in <code>adc_fifo_setup(true, true, 1, …)</code>), the ADC raises DREQ so that DMA takes the sample away.</p>
<pre><code class="language-cpp">#include "hardware/adc.h"
#include "hardware/dma.h"
#include "hardware/irq.h"
#include "hardware/uart.h"

#define N 500                       // 500 samples = 0.5 s at 1000 samples/s
uint16_t bufA[N], bufB[N];
int chA, chB;
volatile int readyBuf = 0;          // 0 = none, 1 = A, 2 = B
uint32_t src[256], dst[256];

void onDma() {
  if (dma_channel_get_irq0_status(chA)) {
    dma_channel_acknowledge_irq0(chA);
    dma_channel_set_write_addr(chA, bufA, false);   // rewind, do not start yet
    readyBuf = 1;
  }
  if (dma_channel_get_irq0_status(chB)) {
    dma_channel_acknowledge_irq0(chB);
    dma_channel_set_write_addr(chB, bufB, false);
    readyBuf = 2;
  }
}

void setupAdcChannel(int ch, int next, uint16_t *buf, bool startNow) {
  dma_channel_config c = dma_channel_get_default_config(ch);
  channel_config_set_transfer_data_size(&amp;c, DMA_SIZE_16);
  channel_config_set_read_increment(&amp;c, false);     // source: always the ADC FIFO
  channel_config_set_write_increment(&amp;c, true);     // destination: walk the array
  channel_config_set_dreq(&amp;c, DREQ_ADC);            // move only when the ADC asks
  channel_config_set_chain_to(&amp;c, next);            // when done, start the other channel
  dma_channel_set_irq0_enabled(ch, true);
  dma_channel_configure(ch, &amp;c, buf, &amp;adc_hw-&gt;fifo, N, startNow);
}

void setup() {
  Serial1.begin(115200);

  // A. RAM -&gt; RAM copy by DMA
  for (int i = 0; i &lt; 256; i++) src[i] = i;
  int m = dma_claim_unused_channel(true);
  dma_channel_config c = dma_channel_get_default_config(m);
  channel_config_set_transfer_data_size(&amp;c, DMA_SIZE_32);
  channel_config_set_read_increment(&amp;c, true);
  channel_config_set_write_increment(&amp;c, true);
  dma_channel_configure(m, &amp;c, dst, src, 256, true);
  dma_channel_wait_for_finish_blocking(m);
  uint32_t sum = 0;
  for (int i = 0; i &lt; 256; i++) sum += dst[i];
  Serial1.print("A) tong dst = "); Serial1.println(sum);
  Serial1.flush();

  // B. UART TX by DMA: the CPU only hands over the job
  static const char msg[] = "B) dong nay do DMA gui ra UART&#92;r&#92;n";
  int t = dma_claim_unused_channel(true);
  dma_channel_config ct = dma_channel_get_default_config(t);
  channel_config_set_transfer_data_size(&amp;ct, DMA_SIZE_8);
  channel_config_set_read_increment(&amp;ct, true);
  channel_config_set_write_increment(&amp;ct, false);
  channel_config_set_dreq(&amp;ct, uart_get_dreq(uart0, true));
  dma_channel_configure(t, &amp;ct, &amp;uart_get_hw(uart0)-&gt;dr, msg, sizeof msg - 1, true);
  dma_channel_wait_for_finish_blocking(t);
  delay(20);

  // C. ADC + DMA with two chained buffers
  adc_init();
  adc_gpio_init(26);
  adc_select_input(0);
  adc_fifo_setup(true, true, 1, false, false);
  adc_set_clkdiv(47999);            // 48 MHz / 48000 = 1000 samples/s
  chA = dma_claim_unused_channel(true);
  chB = dma_claim_unused_channel(true);
  irq_add_shared_handler(DMA_IRQ_0, onDma, PICO_SHARED_IRQ_HANDLER_DEFAULT_ORDER_PRIORITY);
  irq_set_enabled(DMA_IRQ_0, true);
  setupAdcChannel(chB, chA, bufB, false);
  setupAdcChannel(chA, chB, bufA, true);
  adc_run(true);
}

void loop() {
  int r = readyBuf;
  if (r == 0) return;
  readyBuf = 0;
  const uint16_t *p = (r == 1) ? bufA : bufB;
  uint32_t sum = 0;
  for (int i = 0; i &lt; N; i++) sum += p[i];
  Serial1.print(r == 1 ? "bufA tb = " : "bufB tb = ");
  Serial1.println(sum / N);
}</code></pre>
<p><strong>What you should see</strong> (expected result, not run on Wokwi for this lesson): line A gives the sum 32640 (the numbers 0…255 added up); line B shows the whole sentence sent by DMA; then roughly every half second a line, alternating <code>bufA tb = …</code> and <code>bufB tb = …</code> ("tb" = average). Turn the potentiometer and the number moves within 0…4095. The simulator may not model every timing detail of DMA and ADC; if A and B work but part C stays silent, note it and try a real board when you have one.</p>
<p><strong>If you have a real kit:</strong> Pico and STM32 ADC pins accept voltages only within the chip's supply range. Never feed a 5 V signal straight in; use a voltage divider (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>) and a common ground.</p>

<h3>How it is done at work</h3>
<ul>
<li><strong>Keep a DMA allocation table</strong> from the start: which peripheral owns which stream/channel. CubeMX reports conflicts, but reviewers still check the RM.</li>
<li><strong>Code review</strong> asks: how long does the buffer live? who owns it when? how are errors and overruns handled? what is the deadline per block?</li>
<li><strong>Measure the deadline</strong>: raise a GPIO pin when block processing starts, lower it when done, watch with a logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>).</li>
<li><strong>Separate logic</strong> like <code>uart_take()</code> and test it on a computer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>), including wrap-around and overflow cases.</li>
<li>Read the <strong>errata</strong> (the chip's list of known bugs) before blaming your own code.</li>
</ul>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>"How does DMA differ from interrupts?"</strong> With interrupts the CPU still copies the data and merely avoids waiting. DMA copies by itself; interrupts only report per block. The price: more complex setup, and data arrives in batches so latency is higher.</li>
<li><strong>"Receiving UART data of unknown length?"</strong> Circular DMA + IDLE interrupt + HT/TC, keep read_pos, derive write_pos from NDTR, split packets by protocol.</li>
<li><strong>"Data is occasionally half right, half wrong. Why?"</strong> The CPU reads what DMA is writing, or processing misses its deadline; on Cortex-M7 also think about the cache.</li>
</ul>
<p><strong>Web link-up:</strong> it resembles Node.js handing I/O to the layer below and getting a callback: you do not wait for each byte. A double buffer also resembles blue/green deployment: one copy serves while the other is prepared. For the hardware view see <a href="/courses/computer-organization-and-architecture">CEA201</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run demo 02. In <code>02-dma-gia-lap.c</code> change <code>circular_mode = true</code> to <code>false</code>; predict the output, then run.</li>
<li>In <code>03-bo-dem-doi.c</code> change <code>300</code> in the <code>latency[]</code> array to <code>450</code>. Explain why the two columns differ.</li>
<li>In <code>04-uart-idle.c</code> change <code>RX_LEN 16</code> to <code>8</code>. Which command disappears and which is cut? Why?</li>
<li>In <code>01-chi-phi-cpu.c</code> change <code>HALF_LEN</code> to <code>32.0</code>. What do small blocks gain and lose?</li>
<li>Open Wokwi, paste the sketch, turn the potentiometer and record three averages.</li>
</ol>
<p><strong>Done when:</strong> (1) the last line is <code>Ket thuc: enabled=0, NDTR=0</code>; (2) the 450 µs row shows <code>hong  56/100</code> for the whole buffer and <code>hong   0/50</code> for halves; (3) <code>STATUS</code> is gone and only <code>"ED OFF"</code> remains, and you can explain that 15 bytes were poured into an 8-byte buffer before the CPU read; (4) the ADC row in the DMA column shows <code>19.531%</code>; (5) the Serial Monitor shows lines A and B (for part C, write down what you actually see).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DMA</span><span class="v">Circuit that copies data between peripherals and RAM by itself.</span></div>
<div class="kv"><span class="k">Stream / Channel</span><span class="v">A copy pipe and the request signal selected for it.</span></div>
<div class="kv"><span class="k">NDTR</span><span class="v">Number of items still to copy.</span></div>
<div class="kv"><span class="k">Circular mode</span><span class="v">At the end of the buffer, start over.</span></div>
<div class="kv"><span class="k">HT / TC</span><span class="v">Half and complete: the two moments DMA reports.</span></div>
<div class="kv"><span class="k">IDLE line</span><span class="v">UART event when RX goes quiet after receiving.</span></div>
<div class="kv"><span class="k">Double buffer</span><span class="v">One part is written while the other is processed.</span></div>
<div class="kv"><span class="k">Overrun</span><span class="v">New data arrives before the old was taken.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>DMA carries the data; the CPU processes blocks.</li>
<li>The job ticket: source, destination, item count, size, direction, and the correct stream/channel from the RM.</li>
<li>ADC + DMA: circular, HT/TC, remember the DDS bit.</li>
<li>UART + DMA: ring buffer + IDLE; IDLE is not a command boundary.</li>
<li>A double buffer gives breathing room, not speed: deadlines still apply.</li>
<li>A buffer must live long enough, be big enough, and be touched by one side at a time.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (official ST GitHub)</span><span class="lc-sub">Examples and HAL source for DMA, ADC and UART on the F4 family.</span></span>
</a>
<a class="link-card" href="https://github.com/raspberrypi/pico-sdk" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Raspberry Pi Pico SDK (official GitHub)</span><span class="lc-sub">See the hardware_dma folder to understand each function in the sketch.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Pi Pico project</span><span class="lc-sub">Run the DMA sketch in the browser.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · DMA</span>
<h2>DMA chở dữ liệu thay CPU — CPU chỉ giao việc một lần rồi xử lý cả khối</h2>
<p class="lead">Làm sao đọc cảm biến hàng chục nghìn lần mỗi giây, nhận lệnh UART liên tục mà <code>loop()</code> vẫn rảnh để điều khiển xe? Học xong bài này bạn cấu hình được <strong>ADC + DMA</strong> và <strong>UART + DMA</strong> trên STM32F446RE, dùng đúng <strong>bộ đệm đôi</strong>, và nhận ra các lỗi làm dữ liệu "lúc đúng lúc sai".</p>

<h3>0. Vấn đề: CPU đang làm nghề khuân vác</h3>
<p>↪ <strong>Đã học:</strong> <code>analogRead()</code> ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a> và nhận lệnh bằng <code>Serial.read()</code> ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>. <code>analogRead()</code> bắt CPU đứng chờ ADC (bộ đổi tương tự sang số) đổi xong. <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Ngắt (bài 7.3)</a> giúp khỏi chờ, nhưng mỗi byte vẫn phải gọi một hàm ngắt.</p>
<p><strong>DMA (Direct Memory Access — truy cập bộ nhớ trực tiếp)</strong> là một mạch phần cứng riêng trong chip, chỉ làm một việc: chép dữ liệu từ địa chỉ này sang địa chỉ khác, không cần CPU chạy lệnh nào cho từng phần tử.</p>
<p><strong>Liên tưởng đời thường.</strong> Bạn là đầu bếp (CPU). Không có DMA, mỗi khi xe rau giao một cọng, bạn bỏ chảo chạy ra cửa bê vào. Có DMA, bạn thuê một phụ bếp: "hàng tới cửa thì xếp vào rổ này, đầy nửa rổ thì gọi tôi". Bạn vẫn nấu, và chỉ quay sang khi có cả mẻ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">CPU giao việc</span><span class="lz-d">Ghi vài thanh ghi: lấy ở đâu, để đâu, bao nhiêu, kiểu gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ngoại vi xin phục vụ</span><span class="lz-d">ADC đổi xong hoặc UART nhận xong một byte thì phát "request" (tín hiệu yêu cầu).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">DMA chép</span><span class="lz-d">Đọc thanh ghi dữ liệu, ghi vào RAM, giảm bộ đếm. CPU làm việc khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Báo theo khối</span><span class="lz-d">Đầy nửa hoặc đầy cả bộ đệm thì DMA gọi một ngắt.</span></div>
</div>
<p><em>Hình minh hoạ (khi đã ghép ảnh): người đầu bếp tiếp tục nấu trong lúc phụ bếp chuyển hàng từ cửa vào rổ. Đầu bếp là CPU, phụ bếp là DMA, rổ là bộ đệm trong RAM.</em></p>

<h4>Đo bằng số: ngắt từng phần tử tốn bao nhiêu?</h4>
<p>Chương trình sau <em>không đo chip thật</em>. Nó tính theo <strong>giả định</strong> ghi ở dòng đầu output. Gõ ở thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/01-chi-phi-cpu chay/emb-12-4-dma/01-chi-phi-cpu.c
./chay/emb-12-4-dma/01-chi-phi-cpu</code></pre>
<div class="out">CHI PHI CPU @ 16 MHz (gia dinh 50 chu ky/ngat, 200 chu ky/khoi 256)
Nguon                 phan tu/s ngat tung cai DMA theo khoi
UART 9600 8N1               960        0.30%       0.005%
UART 115200 8N1           11520        3.60%       0.056%
UART 921600 8N1           92160       28.80%       0.450%
ADC 500000 mau/s         500000      156.25%       2.441%

ADC1: ADCCLK=8000000 Hz, 480+12 chu ky =&gt; 16260 mau/s
Bo dem 512 mau: nua bo dem day sau 15.74 ms</div>
<p>Đọc bảng: UART chậm thì ngắt từng byte vẫn ổn. Với 500.000 mẫu/s, con số vượt 100% nghĩa là CPU <strong>không thể kịp</strong> theo giả định này, dù không làm gì khác. DMA theo khối giảm số lần ngắt đi 256 lần. Con số DMA chưa gồm thời gian <em>xử lý</em> dữ liệu: DMA chỉ bỏ được công khuân vác, không bỏ được công nấu.</p>
<p><strong>Arduino UNO thì sao?</strong> ATmega328P <strong>không có DMA</strong>. Muốn học DMA phải sang chip như STM32, ESP32 hay RP2040 (chip trên Raspberry Pi Pico).</p>

<h3>1. Bên trong chip: DMA nằm ở đâu</h3>
<p>Trong STM32, CPU và DMA đều là <strong>bus master (bên được quyền chủ động đọc/ghi bus)</strong>. Bus là bó dây chung nối tới RAM và ngoại vi (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">bài 5.1</a>). Ma trận bus đứng giữa như ngã tư có đèn: hai bên đi hai đường khác nhau thì đi cùng lúc; cùng muốn vào một RAM thì phải luân phiên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bên chủ động</span><span class="lz-v">Lõi Cortex-M4 (CPU) · DMA1 · DMA2</span></div>
<div class="lz-layer"><span class="lz-k">Ma trận bus</span><span class="lz-v">Phân đường, phân xử khi hai bên cùng đòi một đích</span></div>
<div class="lz-layer"><span class="lz-k">Đích</span><span class="lz-v">SRAM (bộ đệm của bạn) · thanh ghi dữ liệu ADC1-&gt;DR, USART2-&gt;DR · Flash (nguồn đọc)</span></div>
</div>
<p>STM32F446 có <strong>hai bộ DMA</strong>, mỗi bộ 8 <strong>stream (luồng chép)</strong>. Mỗi stream chọn một trong 8 <strong>channel (kênh yêu cầu — chọn xem nghe tín hiệu của ngoại vi nào)</strong>. Cặp stream/channel <strong>không chọn tuỳ ý</strong>: phải tra bảng "DMA request mapping" trong Reference Manual RM0390. Ba cặp dùng trong bài:</p>
<table>
<thead><tr><th>Yêu cầu</th><th>Bộ DMA · Stream · Channel</th><th>Hướng</th></tr></thead>
<tbody>
<tr><td>ADC1</td><td>DMA2 · Stream 0 · Channel 0</td><td>ngoại vi ⇒ RAM</td></tr>
<tr><td>USART2_RX (nhận)</td><td>DMA1 · Stream 5 · Channel 4</td><td>ngoại vi ⇒ RAM</td></tr>
<tr><td>USART2_TX (gửi)</td><td>DMA1 · Stream 6 · Channel 4</td><td>RAM ⇒ ngoại vi</td></tr>
</tbody>
</table>
<p>Chép RAM ⇒ RAM (memory-to-memory) trên họ F4 chỉ <strong>DMA2</strong> làm được. Chip khác họ đặt tên khác (F103 chỉ có "channel", không có stream): luôn mở đúng tài liệu của chip.</p>
<p>Cầm tờ "phiếu giao việc" gồm các thanh ghi (thanh ghi = bảng công tắc trong chip, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>):</p>
<div class="kv-grid">
<div class="kv"><span class="k">PAR (địa chỉ ngoại vi)</span><span class="v">Lấy ở đâu, ví dụ địa chỉ của ADC1-&gt;DR.</span></div>
<div class="kv"><span class="k">M0AR (địa chỉ bộ nhớ)</span><span class="v">Để vào đâu: đầu mảng trong RAM.</span></div>
<div class="kv"><span class="k">NDTR (số phần tử còn lại)</span><span class="v">Đếm lùi; tối đa 65535.</span></div>
<div class="kv"><span class="k">CR (điều khiển)</span><span class="v">Hướng, cỡ phần tử, có tăng địa chỉ không, chạy vòng, ngắt nào, bật/tắt.</span></div>
</div>
<p>Bốn bit trong CR đáng nhớ: <code>MINC</code> (memory increment — tăng địa chỉ RAM sau mỗi lần chép), <code>PINC</code> (tăng địa chỉ ngoại vi, thường TẮT vì thanh ghi dữ liệu đứng yên), <code>PSIZE/MSIZE</code> (cỡ một phần tử 8/16/32 bit), <code>CIRC</code> (circular — chạy vòng).</p>
<p>Cú pháp C sẽ gặp:</p>
<pre><code class="language-c">volatile uint16_t buf[4];   // volatile: giá trị có thể bị phần cứng đổi, lần nào cũng đọc lại RAM
uint32_t a = (uint32_t)&amp;buf[0];  // &amp; = "địa chỉ của"; (uint32_t) = coi địa chỉ là một số 32 bit
cr |= (1u &lt;&lt; 10);           // bật bit 10, giữ nguyên các bit khác
DMA2_Stream0-&gt;NDTR = 4;     // -&gt; : ghi vào trường NDTR của struct mà con trỏ trỏ tới</code></pre>
<p>Demo 05 ghép giá trị CR rồi giải mã ngược, để bạn thấy một con số hex chứa những công tắc nào (vị trí bit theo RM0390):</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/05-thanh-ghi-cr chay/emb-12-4-dma/05-thanh-ghi-cr.c
./chay/emb-12-4-dma/05-thanh-ghi-cr</code></pre>
<div class="out">ADC1 -&gt; DMA2 Stream0: CR = 0x00002D18
  CHSEL=0 DIR=ngoai vi-&gt;RAM PSIZE=16 bit MSIZE=16 bit
  MINC=1 PINC=0 CIRC=1 HTIE=1 TCIE=1 EN=0
USART2_RX -&gt; DMA1 Stream5: CR = 0x08000518
  CHSEL=4 DIR=ngoai vi-&gt;RAM PSIZE=8 bit MSIZE=8 bit
  MINC=1 PINC=0 CIRC=1 HTIE=1 TCIE=1 EN=0
USART2_TX -&gt; DMA1 Stream6: CR = 0x08000450
  CHSEL=4 DIR=RAM-&gt;ngoai vi PSIZE=8 bit MSIZE=8 bit
  MINC=1 PINC=0 CIRC=0 HTIE=0 TCIE=1 EN=0</div>

<h3>2. Tự tay dựng một DMA giả: NDTR, chạy vòng, HT và TC</h3>
<p>Trước khi đụng thanh ghi thật, hãy chạy một DMA viết bằng C. <code>struct</code> (gói nhiều biến vào một kiểu) đóng vai bộ thanh ghi. Mỗi lần ADC giả đổi xong, ta gọi một "request":</p>
<pre><code class="language-c">static void dma_request(dma_t *d) {
    if (!d-&gt;enabled) return;
    uint32_t index = d-&gt;reload - d-&gt;NDTR;
    d-&gt;M0AR[index] = *d-&gt;PAR;                 // chép 1 phần tử
    d-&gt;NDTR--;
    printf("req: RAM[%u] &lt;- %u, NDTR=%u&#92;n", (unsigned)index, d-&gt;M0AR[index], (unsigned)d-&gt;NDTR);
    if (d-&gt;NDTR == d-&gt;reload / 2) print_half("HT", 0);
    if (d-&gt;NDTR == 0) {
        print_half("TC", BUF_LEN / 2);
        if (d-&gt;circular) d-&gt;NDTR = d-&gt;reload; // tự nạp lại
        else d-&gt;enabled = false;
    }
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/02-dma-gia-lap chay/emb-12-4-dma/02-dma-gia-lap.c
./chay/emb-12-4-dma/02-dma-gia-lap</code></pre>
<div class="out">DMA gia: 8 phan tu, circular=1
req: RAM[0] &lt;- 1000, NDTR=7
req: RAM[1] &lt;- 1010, NDTR=6
req: RAM[2] &lt;- 1020, NDTR=5
req: RAM[3] &lt;- 1030, NDTR=4
  ngat HT: CPU xu ly [0..3] = 1000 1010 1020 1030  (tb=1015)
req: RAM[4] &lt;- 1040, NDTR=3
req: RAM[5] &lt;- 1050, NDTR=2
req: RAM[6] &lt;- 1060, NDTR=1
req: RAM[7] &lt;- 1070, NDTR=0
  ngat TC: CPU xu ly [4..7] = 1040 1050 1060 1070  (tb=1055)
req: RAM[0] &lt;- 1080, NDTR=7
req: RAM[1] &lt;- 1090, NDTR=6
req: RAM[2] &lt;- 1100, NDTR=5
req: RAM[3] &lt;- 1110, NDTR=4
  ngat HT: CPU xu ly [0..3] = 1080 1090 1100 1110  (tb=1095)
Ket thuc: enabled=1, NDTR=4</div>
<p>Ba điều cần thấy:</p>
<ul>
<li><strong>NDTR đếm lùi</strong>. Vị trí đang ghi = độ dài bộ đệm − NDTR.</li>
<li><strong>HT (Half Transfer — chép xong nửa)</strong> và <strong>TC (Transfer Complete — chép xong cả)</strong> là hai thời điểm DMA gọi CPU.</li>
<li>Ở <strong>chế độ vòng</strong>, hết bộ đệm thì NDTR tự nạp lại và ghi đè từ đầu. Chế độ thường thì DMA dừng, muốn chạy tiếp phải cấu hình lại.</li>
</ul>

<h3>3. ADC + DMA trên STM32F446RE (mức thanh ghi)</h3>
<p>Mục tiêu: biến trở ở chân <code>PA0</code>, ADC đổi liên tục, DMA đổ vào mảng 512 phần tử 16 bit, CPU lấy trung bình mỗi nửa. Chip đang chạy HSI 16 MHz sau reset (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">bài 12.3</a>), ADC lấy clock bằng một nửa. Demo 01 đã tính: khoảng 16.260 mẫu/s, nửa bộ đệm đầy sau 15,74 ms. Đây là con số tính từ giả định cấu hình đó, chưa đo trên board.</p>
<p>(Đoạn này chạy trên board STM32 thật, bài <strong>chưa chạy thử</strong>; logic HT/TC giống demo 02.)</p>
<pre><code class="language-c">#include "stm32f4xx.h"

#define ADC_BUF_LEN 512
static volatile uint16_t adc_buf[ADC_BUF_LEN];   // toàn cục: sống suốt chương trình
static volatile uint8_t half_ready, full_ready;

void adc_dma_start(void) {
    // 1. Mở clock (bài 12.3): GPIOA, DMA2, ADC1
    RCC-&gt;AHB1ENR |= RCC_AHB1ENR_GPIOAEN | RCC_AHB1ENR_DMA2EN;
    RCC-&gt;APB2ENR |= RCC_APB2ENR_ADC1EN;
    (void)RCC-&gt;APB2ENR;                          // đọc lại cho clock kịp bật
    GPIOA-&gt;MODER |= 3u &lt;&lt; 0;                     // PA0 = chế độ analog

    // 2. Tắt stream, chờ tắt hẳn, xoá cờ cũ
    DMA2_Stream0-&gt;CR &amp;= ~DMA_SxCR_EN;
    while (DMA2_Stream0-&gt;CR &amp; DMA_SxCR_EN) { }
    DMA2-&gt;LIFCR = 0x3Du;                         // mọi cờ của stream 0

    // 3. Từ đâu, tới đâu, bao nhiêu
    DMA2_Stream0-&gt;PAR  = (uint32_t)&amp;ADC1-&gt;DR;
    DMA2_Stream0-&gt;M0AR = (uint32_t)adc_buf;
    DMA2_Stream0-&gt;NDTR = ADC_BUF_LEN;            // số PHẦN TỬ, không phải số byte
    DMA2_Stream0-&gt;CR   = DMA_SxCR_MSIZE_0 | DMA_SxCR_PSIZE_0   // 16 bit, CHSEL = 0
                       | DMA_SxCR_MINC | DMA_SxCR_CIRC
                       | DMA_SxCR_HTIE | DMA_SxCR_TCIE;        // = 0x00002D18
    NVIC_EnableIRQ(DMA2_Stream0_IRQn);
    DMA2_Stream0-&gt;CR  |= DMA_SxCR_EN;            // bật DMA TRƯỚC ADC

    // 4. ADC: kênh 0, lấy mẫu 480 chu kỳ, đổi liên tục, xin DMA
    ADC1-&gt;SMPR2 |= 7u &lt;&lt; 0;
    ADC1-&gt;SQR3   = 0;
    ADC1-&gt;CR2    = ADC_CR2_DMA | ADC_CR2_DDS | ADC_CR2_CONT;
    ADC1-&gt;CR2   |= ADC_CR2_ADON;
    for (volatile int i = 0; i &lt; 1000; i++) { }  // chờ ADC ổn định
    ADC1-&gt;CR2   |= ADC_CR2_SWSTART;
}

void DMA2_Stream0_IRQHandler(void) {
    uint32_t flags = DMA2-&gt;LISR;
    if (flags &amp; DMA_LISR_HTIF0) { DMA2-&gt;LIFCR = DMA_LIFCR_CHTIF0; half_ready = 1; }
    if (flags &amp; DMA_LISR_TCIF0) { DMA2-&gt;LIFCR = DMA_LIFCR_CTCIF0; full_ready = 1; }
}</code></pre>
<p>Vòng lặp chính chỉ xử lý nửa mà DMA <em>không</em> đang ghi:</p>
<pre><code class="language-c">static uint32_t average(const volatile uint16_t *p, int n) {  // p = con trỏ tới phần tử đầu
    uint32_t sum = 0;
    for (int i = 0; i &lt; n; i++) sum += p[i];
    return sum / n;
}

static uint32_t overruns;   // số lần trễ hạn; xem bằng debugger

int main(void) {
    adc_dma_start();
    while (1) {
        __disable_irq();    // khoá ngắt: không ngắt nào chen được giữa "kiểm cờ" và "ngủ"
        if (!half_ready &amp;&amp; !full_ready) __WFI();  // ngắt đang chờ vẫn đánh thức WFI
        __enable_irq();     // mở khoá: lúc này hàm ngắt mới chạy

        uint8_t h = half_ready, f = full_ready;
        if (h &amp;&amp; f) {       // cả hai cùng 1 = đã trễ: đếm lỗi, bỏ cả hai
            overruns++;
            half_ready = full_ready = 0;
            continue;
        }
        if (h) {            // DMA đang ghi nửa SAU, đọc nửa đầu
            half_ready = 0;
            uint32_t v = average(&amp;adc_buf[0], ADC_BUF_LEN / 2);
            if (full_ready) overruns++;   // DMA đã quay lại trong lúc đọc: bỏ v
            else (void)v;                 // dùng v: điều khiển, gửi đi…
        }
        if (f) {            // DMA đã quay về nửa đầu, đọc nửa sau
            full_ready = 0;
            uint32_t v = average(&amp;adc_buf[ADC_BUF_LEN / 2], ADC_BUF_LEN / 2);
            if (half_ready) overruns++;
            else (void)v;
        }
    }
}</code></pre>
<p><strong>Vì sao phải khoá ngắt quanh <code>__WFI()</code>?</strong> Nếu chỉ kiểm cờ rồi ngủ, ngắt có thể đến đúng giữa hai việc đó. Cờ đã bằng 1 nhưng CPU vẫn đi ngủ, và chỉ thức ở ngắt kế tiếp, khoảng 15,7 ms sau, đúng lúc DMA bắt đầu ghi đè nửa chưa xử lý:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm cờ</span><span class="lz-d">Chưa có gì để làm.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ngắt HT chen vào</span><span class="lz-d">half_ready = 1, nhưng phép kiểm đã qua rồi.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">CPU vẫn ngủ</span><span class="lz-d">Tới tận ngắt TC. Lúc này cả hai cờ bằng 1 và nửa đầu đang bị ghi.</span></div>
</div>
<p>Khi đã khoá bằng <code>__disable_irq()</code>, ngắt đến trong khoảng đó chỉ nằm chờ (pending). <code>WFI</code> vẫn thức ngay khi có ngắt đang chờ, và hàm ngắt chạy sau <code>__enable_irq()</code>. Còn nếu thấy cả hai cờ cùng bằng 1, hoặc cờ kia bật lên trong lúc đang đọc, thì CPU đã trễ hạn: đừng tin kết quả, hãy đếm lỗi.</p>
<p><code>DDS</code> là bit hay bị quên: không bật nó, ADC ngừng gửi yêu cầu DMA sau lượt đầu, dù DMA đã đặt chạy vòng. Cần nhịp lấy mẫu chính xác (lọc, FFT, PID) thì cho <strong>timer</strong> kích ADC thay vì đổi liên tục (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa cho DMA một mảng cục bộ rồi thoát hàm.</strong> <code>void start(void) { uint16_t buf[64]; … bật DMA … }</code> biên dịch được. Nhưng khi hàm thoát, vùng stack (ngăn xếp) đó được hàm khác dùng lại, còn DMA vẫn ghi vào. Kết quả: biến lạ tự đổi, thỉnh thoảng HardFault (lỗi nặng làm CPU nhảy vào hàm bắt lỗi). Cách tránh: bộ đệm là biến toàn cục hoặc <code>static</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">bài 6.1</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ NDTR là số byte, hoặc để lệch cỡ phần tử.</strong> Mảng <code>uint16_t buf[512]</code> thì NDTR = 512, không phải <code>sizeof buf</code> (1024). Ghi nhầm 1024 là DMA ghi tràn ra sau mảng, không ai chặn. Cỡ trong CR (16 bit) cũng phải khớp kiểu của mảng.</p></div>

<h3>4. UART + DMA: nhận lệnh dài ngắn bất kỳ</h3>
<p>UART (cổng nối tiếp, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">bài 10.1</a>) khó hơn ADC ở một điểm: bạn <strong>không biết trước độ dài</strong> tin nhắn. Gửi "LED ON" mà đặt NDTR = 64 thì TC chưa tới. Lời giải gồm ba mảnh:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">DMA chạy vòng</div><div class="lz-nsub">Byte nào tới cũng vào bộ đệm, không bao giờ phải khởi động lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ngắt IDLE (đường truyền rảnh)</div><div class="lz-nsub">Đường RX im trong khoảng một khung sau khi đã nhận dữ liệu: "có lẽ người gửi vừa ngừng".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hai con trỏ</div><div class="lz-nsub">write_pos do NDTR cho biết; read_pos do bạn giữ. Phần nằm giữa là byte mới.</div></div></div>
</div>
<p>IDLE <strong>không phải</strong> "hết lệnh": người gửi có thể ngừng giữa chừng. Ranh giới lệnh phải do giao thức quyết định, ở đây là ký tự xuống dòng. Hàm tách byte:</p>
<pre><code class="language-c">static void uart_take(uint32_t write_pos) {
    while (read_pos != write_pos) {
        char c = (char)rx_buf[read_pos];
        read_pos = (read_pos + 1) % RX_LEN;       // hết mảng thì quay về 0
        if (c == '&#92;n') {
            line[line_len] = '&#92;0';
            printf("    -&gt; lenh hoan chinh: &#92;"%s&#92;"&#92;n", line);
            line_len = 0;
        } else if (line_len &lt; (int)sizeof line - 1) {
            line[line_len++] = c;                 // chống tràn mảng line
        }
    }
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/04-uart-idle chay/emb-12-4-dma/04-uart-idle.c
./chay/emb-12-4-dma/04-uart-idle</code></pre>
<div class="out">Bo dem vong 16 byte
IDLE 1: NDTR=9, write_pos=7, read_pos=0
    -&gt; lenh hoan chinh: "LED ON"
IDLE 2: NDTR=2, write_pos=14, read_pos=7
IDLE 3: NDTR=15, write_pos=1, read_pos=14
    -&gt; lenh hoan chinh: "SPEED 120"
IDLE 4: NDTR=16, write_pos=0, read_pos=1
    -&gt; lenh hoan chinh: "STATUS"
    -&gt; lenh hoan chinh: "LED OFF"</div>
<p>Để ý lần 2: chỉ có "SPEED 1", chưa in gì vì chưa có xuống dòng. Lần 3, <code>write_pos</code> nhỏ hơn <code>read_pos</code> vì đã quay vòng, mà hàm vẫn đọc đúng. Demo chỉ gọi hàm ở sự kiện IDLE; firmware thật nên gọi cả ở HT và TC, để chuỗi dài không đè lên phần chưa đọc.</p>
<p>Bản thanh ghi (chạy trên board thật, chưa chạy thử):</p>
<pre><code class="language-c">#define RX_LEN 64
static volatile uint8_t rx_buf[RX_LEN];
static volatile uint32_t rx_write_pos;

// Hàm này giả sử đã làm xong từ trước
// - bật clock GPIOA, USART2, DMA1
// - PA2/PA3 ở chế độ AF7 (chức năng thay thế của USART2)
// - đã đặt baud trong USART2-&gt;BRR
// - đã bật UE, TE, RE trong USART2-&gt;CR1
void uart_rx_dma_start(void) {
    DMA1_Stream5-&gt;CR &amp;= ~DMA_SxCR_EN;
    while (DMA1_Stream5-&gt;CR &amp; DMA_SxCR_EN) { }
    DMA1-&gt;HIFCR = DMA_HIFCR_CTCIF5 | DMA_HIFCR_CHTIF5 | DMA_HIFCR_CTEIF5
                | DMA_HIFCR_CDMEIF5 | DMA_HIFCR_CFEIF5;
    DMA1_Stream5-&gt;PAR  = (uint32_t)&amp;USART2-&gt;DR;
    DMA1_Stream5-&gt;M0AR = (uint32_t)rx_buf;
    DMA1_Stream5-&gt;NDTR = RX_LEN;
    DMA1_Stream5-&gt;CR   = (4u &lt;&lt; DMA_SxCR_CHSEL_Pos) | DMA_SxCR_MINC | DMA_SxCR_CIRC;
    DMA1_Stream5-&gt;CR  |= DMA_SxCR_EN;
    USART2-&gt;CR3 |= USART_CR3_DMAR;      // UART xin DMA khi có byte
    USART2-&gt;CR1 |= USART_CR1_IDLEIE;    // ngắt khi đường truyền im
    NVIC_EnableIRQ(USART2_IRQn);
}

void USART2_IRQHandler(void) {
    if (USART2-&gt;SR &amp; USART_SR_IDLE) {
        (void)USART2-&gt;DR;               // đọc SR rồi đọc DR để xoá cờ IDLE
        rx_write_pos = (RX_LEN - DMA1_Stream5-&gt;NDTR) % RX_LEN;
    }
}
// main(): gọi uart_take(rx_write_pos) — đúng hàm trong demo 04</code></pre>
<p>Đoạn trên chỉ có IDLE cho dễ đọc. Với dòng dữ liệu liên tục, bật thêm <code>HTIE</code>, <code>TCIE</code> và hàm ngắt <code>DMA1_Stream5_IRQHandler</code>. Bản HAL (thư viện của ST, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>) gộp sẵn ba sự kiện đó:</p>
<pre><code class="language-c">// Cần cấu hình trong CubeMX:
// USART2_RX: thêm DMA, mode Circular, bật cả hai ngắt (DMA và USART2)
// ADC1: Continuous Conversion Mode = Enable
// ADC1: DMA Continuous Requests = Enable (chính là bit DDS)
// DMA của ADC1: mode Circular; Data Width = Half Word ở CẢ Peripheral và Memory
// Bật ngắt của DMA stream đó (tab NVIC)
static uint8_t rx_buf[64];

void app_start(void) {
    HAL_UARTEx_ReceiveToIdle_DMA(&amp;huart2, rx_buf, sizeof rx_buf);
    HAL_ADC_Start_DMA(&amp;hadc1, (uint32_t *)adc_buf, ADC_BUF_LEN);
}

// Gọi khi nửa đầy, đầy, hoặc đường im. Size = vị trí đã ghi tới
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size) {
    if (huart-&gt;Instance == USART2) rx_write_pos = Size % sizeof rx_buf;
}
void HAL_ADC_ConvHalfCpltCallback(ADC_HandleTypeDef *hadc) { half_ready = 1; }
void HAL_ADC_ConvCpltCallback(ADC_HandleTypeDef *hadc)     { full_ready = 1; }</code></pre>
<p><strong>Gửi (TX) bằng DMA</strong> ngược chiều: DIR = RAM ⇒ ngoại vi, không chạy vòng. Với HAL là <code>HAL_UART_Transmit_DMA(&amp;huart2, data, len)</code>. Hàm trả về ngay khi dữ liệu <em>chưa gửi xong</em>: đừng sửa mảng <code>data</code> cho tới khi callback <code>HAL_UART_TxCpltCallback</code> được gọi.</p>

<h3>5. Bộ đệm đôi: người múc và người đổ không giẫm chân nhau</h3>
<p><strong>Liên tưởng:</strong> hai cái xô dưới vòi nước. Vòi hứng vào xô A trong khi bạn bê xô B đi đổ; xô A đầy thì đổi chỗ. Vòi không bao giờ phải khoá.</p>
<p><em>Hình minh hoạ (khi đã ghép ảnh): một xô đang hứng nước, xô kia được mang đi. DMA là vòi nước, hai xô là hai bộ đệm, người bê xô là CPU.</em></p>
<p>Có hai cách làm:</p>
<table>
<thead><tr><th></th><th>Một mảng, chia hai nửa</th><th>Hai mảng (Double Buffer Mode)</th></tr></thead>
<tbody>
<tr><td>Phần cứng</td><td>CIRC + ngắt HT, TC</td><td>Bit DBM, hai địa chỉ M0AR và M1AR (stream của STM32F4)</td></tr>
<tr><td>Biết phần nào rảnh</td><td>HT ⇒ nửa đầu; TC ⇒ nửa sau</td><td>Đọc bit CT (Current Target — đích hiện tại)</td></tr>
<tr><td>Hay ở chỗ</td><td>Đơn giản, có ở nhiều chip</td><td>Đổi được địa chỉ bộ đệm đang rảnh, chuyển cả bộ đệm cho tác vụ khác mà không chép</td></tr>
</tbody>
</table>
<p>Demo 03 trả lời "được gì": CPU bận việc khác nên bắt đầu đọc <em>trễ</em>.</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-12-4-dma/03-bo-dem-doi chay/emb-12-4-dma/03-bo-dem-doi.c
./chay/emb-12-4-dma/03-bo-dem-doi</code></pre>
<div class="out">Bo dem 100 mau, 10 us/mau, CPU xu ly 2 us/mau
CPU tre (us)   ca bo dem (chi TC)     tung nua (HT+TC)      
0              hong   0/100           hong   0/50 
100            hong  12/100           hong   0/50 
300            hong  37/100           hong   0/50 
600            hong  75/100           hong  12/50 

Han chot khi xu ly tung nua: 500 us moi nua
   2 us/mau -&gt; can 100 us -&gt; kip
   9 us/mau -&gt; can 450 us -&gt; kip
  12 us/mau -&gt; can 600 us -&gt; KHONG kip: se mat du lieu</div>
<p>Chờ đầy cả bộ đệm rồi mới đọc: chỉ trễ 100 µs đã hỏng mẫu, vì DMA quay lại ghi đè ngay. Chia nửa: có hẳn một khoảng đệm. Nhưng nhìn dòng cuối: <strong>bộ đệm đôi không làm CPU nhanh hơn</strong>. Thời gian xử lý một nửa phải <em>nhỏ hơn</em> thời gian DMA làm đầy một nửa. Không đạt thì phải giảm tần số lấy mẫu, xử lý nhẹ hơn, hoặc đổi chip.</p>
<p>Bản phần cứng DBM (chạy trên board thật, chưa chạy thử):</p>
<pre><code class="language-c">static volatile uint16_t bufA[256], bufB[256];

// Đặt khi stream đang TẮT
DMA2_Stream0-&gt;M0AR = (uint32_t)bufA;
DMA2_Stream0-&gt;M1AR = (uint32_t)bufB;
DMA2_Stream0-&gt;NDTR = 256;               // số mẫu của MỘT bộ đệm
DMA2_Stream0-&gt;CR  |= DMA_SxCR_DBM | DMA_SxCR_TCIE;

// Trong ngắt TC, sau khi xoá cờ
// CT cho biết DMA ĐANG dùng bộ nào, CPU lấy bộ còn lại
const volatile uint16_t *ready =
    (DMA2_Stream0-&gt;CR &amp; DMA_SxCR_CT) ? bufA : bufB;</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">DMA ghi A</span><span class="lz-d">CPU xử lý B.</span></div>
<div class="lz-step"><span class="lz-k">TC</span><span class="lz-t">Phần cứng tự đổi</span><span class="lz-d">CT lật, DMA chuyển sang B ngay.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">DMA ghi B</span><span class="lz-d">CPU xử lý A, phải xong trước TC kế tiếp.</span></div>
</div>
<p>Thấy <code>volatile</code> trên bộ đệm: nó buộc trình biên dịch đọc lại RAM, nhưng <strong>không</strong> khoá DMA lại và không ngăn đọc phải dữ liệu nửa cũ nửa mới. Thứ bảo vệ bạn là quy tắc "ai đang sở hữu nửa nào".</p>
<div class="callout warn"><p><strong>Chip có data cache (bộ nhớ đệm dữ liệu), như Cortex-M7 (STM32F7, H7):</strong> DMA ghi thẳng RAM còn CPU có thể đọc bản cũ trong cache. Phải làm mới cache đúng lúc hoặc đặt bộ đệm ở vùng không cache. Lõi Cortex-M4 của F446 không có data cache nên không gặp chuyện này; mã chuyển sang chip mạnh hơn lại "tự dưng sai" thường vì đây.</p></div>

<h3>6. Khi mọi thứ im lặng: lỗi thật và cách soi</h3>
<table>
<thead><tr><th>Triệu chứng</th><th>Kiểm tra</th></tr></thead>
<tbody>
<tr><td>Bộ đệm toàn 0</td><td>Clock DMA bật chưa? Đúng stream/channel chưa? Ngoại vi đã bật bit xin DMA (ADC <code>DMA</code>, UART <code>DMAR</code>) chưa?</td></tr>
<tr><td>Chạy đúng một lượt rồi đứng</td><td>Thiếu <code>CIRC</code>, hoặc ADC thiếu <code>DDS</code></td></tr>
<tr><td>Ghi cấu hình không ăn</td><td>Stream chưa tắt hẳn (<code>EN</code> còn 1) khi ghi</td></tr>
<tr><td>Bật lại không chạy</td><td>Cờ cũ trong LISR/HISR chưa xoá bằng LIFCR/HIFCR</td></tr>
<tr><td>Chỉ phần tử đầu thay đổi</td><td>Quên <code>MINC</code></td></tr>
<tr><td>ADC dừng sau một lúc</td><td>Cờ <code>OVR</code> (overrun — dữ liệu mới đè khi cái cũ chưa lấy): xoá cờ rồi khởi tạo lại DMA và ADC</td></tr>
</tbody>
</table>
<p>Nên bật cả ngắt lỗi (<code>TEIE</code>) và đếm số lần lỗi vào một biến. <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Bài 12.5</a> sẽ chỉ cách xem trực tiếp NDTR và bộ đệm bằng debugger.</p>
<p><strong>Nếu… thì sao?</strong> Nếu CPU ngủ bằng <code>WFI</code> (chế độ Sleep), DMA vẫn chép và ngắt HT/TC đánh thức CPU. Nhưng ở chế độ ngủ sâu làm tắt clock (Stop), DMA cũng dừng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>).</p>
<h4>Chuyện thật: "ai đó" lấy trộm chu kỳ, và DMA trong tay kẻ xấu</h4>
<p><strong>Apollo 11, năm 1969.</strong> Trong lúc hạ cánh, máy tính tàu đổ bộ báo lỗi 1201/1202. Theo Don Eyles (người viết phần mềm hạ cánh, bài <em>Tales from the Lunar Module Guidance Computer</em>), phần cứng giao tiếp với radar hẹn gặp liên tục "lấy" chu kỳ bộ nhớ của máy, khiến công việc không kịp hạn. Đó không phải DMA kiểu STM32, nhưng cùng bài học: việc chép "tự động" vẫn tiêu tài nguyên chung. Phần mềm đã sống sót nhờ khởi động lại và giữ các việc quan trọng. Bài học: tính ngân sách bus và thời gian, thiết kế đường lui khi quá tải.</p>
<p><strong>Thunderspy, năm 2020</strong> (Björn Ruytenberg): các lỗ hổng trong bảo mật Thunderbolt cho phép kẻ có thể chạm tay vào máy tính tìm cách dùng thiết bị cắm ngoài đọc bộ nhớ qua DMA. Phòng: cập nhật firmware, bật bảo vệ DMA bằng <strong>IOMMU</strong> (bộ canh giới hạn thiết bị được đụng vùng RAM nào), không để máy đang bật không ai trông.</p>
<p>Trên vi điều khiển: DMA không đi qua <strong>MPU</strong> (bộ bảo vệ bộ nhớ của lõi, chỉ kiểm truy cập từ CPU). Vì vậy đừng bao giờ để độ dài chép lấy thẳng từ dữ liệu bên ngoài gửi vào; luôn chặn trên bằng cỡ bộ đệm (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a>).</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Dùng <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Raspberry Pi Pico</a> (dự án mới chạy được không cần đăng nhập). Chip RP2040 gọi tên khác STM32 (channel, DREQ — tín hiệu xin DMA, chain — nối chuỗi) nhưng ý tưởng giống hệt: nguồn, đích, số lượng, ai xin. Nếu dự án mở ra không phải kiểu Arduino, chọn mẫu Arduino cho Pi Pico.</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>Nối tới chân Pico</th></tr></thead>
<tbody>
<tr><td>Biến trở (potentiometer) · VCC</td><td>3V3 (<strong>không</strong> dùng 5 V)</td></tr>
<tr><td>Biến trở · GND</td><td>GND</td></tr>
<tr><td>Biến trở · SIG (chân giữa)</td><td>GP26 (ADC0)</td></tr>
<tr><td>Serial Monitor · RX / TX</td><td>GP0 / GP1 (<code>Serial1</code>)</td></tr>
</tbody>
</table>
<p>Hai bộ đệm ở đây là hai channel nối chuỗi: A đầy thì phần cứng khởi động B, và ngược lại.</p>
<p>Trong phần C của sketch có chữ <strong>FIFO</strong> (First In, First Out — hàng đợi vào trước, ra trước): đó là chỗ ADC xếp tạm kết quả. Khi trong hàng có từ 1 mẫu trở lên (số <code>1</code> trong <code>adc_fifo_setup(true, true, 1, …)</code>), ADC phát DREQ để DMA lấy mẫu đi.</p>
<pre><code class="language-cpp">#include "hardware/adc.h"
#include "hardware/dma.h"
#include "hardware/irq.h"
#include "hardware/uart.h"

#define N 500                       // 500 mẫu = 0,5 s ở 1000 mẫu/s
uint16_t bufA[N], bufB[N];
int chA, chB;
volatile int readyBuf = 0;          // 0 = chưa có, 1 = A, 2 = B
uint32_t src[256], dst[256];

void onDma() {
  if (dma_channel_get_irq0_status(chA)) {
    dma_channel_acknowledge_irq0(chA);
    dma_channel_set_write_addr(chA, bufA, false);   // trỏ lại đầu mảng, chưa chạy
    readyBuf = 1;
  }
  if (dma_channel_get_irq0_status(chB)) {
    dma_channel_acknowledge_irq0(chB);
    dma_channel_set_write_addr(chB, bufB, false);
    readyBuf = 2;
  }
}

void setupAdcChannel(int ch, int next, uint16_t *buf, bool startNow) {
  dma_channel_config c = dma_channel_get_default_config(ch);
  channel_config_set_transfer_data_size(&amp;c, DMA_SIZE_16);
  channel_config_set_read_increment(&amp;c, false);     // nguồn: luôn là FIFO của ADC
  channel_config_set_write_increment(&amp;c, true);     // đích: đi dọc mảng
  channel_config_set_dreq(&amp;c, DREQ_ADC);            // chỉ chép khi ADC xin
  channel_config_set_chain_to(&amp;c, next);            // xong thì gọi kênh kia
  dma_channel_set_irq0_enabled(ch, true);
  dma_channel_configure(ch, &amp;c, buf, &amp;adc_hw-&gt;fifo, N, startNow);
}

void setup() {
  Serial1.begin(115200);

  // A. Chép RAM -&gt; RAM bằng DMA
  for (int i = 0; i &lt; 256; i++) src[i] = i;
  int m = dma_claim_unused_channel(true);
  dma_channel_config c = dma_channel_get_default_config(m);
  channel_config_set_transfer_data_size(&amp;c, DMA_SIZE_32);
  channel_config_set_read_increment(&amp;c, true);
  channel_config_set_write_increment(&amp;c, true);
  dma_channel_configure(m, &amp;c, dst, src, 256, true);
  dma_channel_wait_for_finish_blocking(m);
  uint32_t sum = 0;
  for (int i = 0; i &lt; 256; i++) sum += dst[i];
  Serial1.print("A) tong dst = "); Serial1.println(sum);
  Serial1.flush();

  // B. UART TX bằng DMA: CPU chỉ "giao việc"
  static const char msg[] = "B) dong nay do DMA gui ra UART&#92;r&#92;n";
  int t = dma_claim_unused_channel(true);
  dma_channel_config ct = dma_channel_get_default_config(t);
  channel_config_set_transfer_data_size(&amp;ct, DMA_SIZE_8);
  channel_config_set_read_increment(&amp;ct, true);
  channel_config_set_write_increment(&amp;ct, false);
  channel_config_set_dreq(&amp;ct, uart_get_dreq(uart0, true));
  dma_channel_configure(t, &amp;ct, &amp;uart_get_hw(uart0)-&gt;dr, msg, sizeof msg - 1, true);
  dma_channel_wait_for_finish_blocking(t);
  delay(20);

  // C. ADC + DMA với hai bộ đệm nối chuỗi
  adc_init();
  adc_gpio_init(26);
  adc_select_input(0);
  adc_fifo_setup(true, true, 1, false, false);
  adc_set_clkdiv(47999);            // 48 MHz / 48000 = 1000 mẫu/s
  chA = dma_claim_unused_channel(true);
  chB = dma_claim_unused_channel(true);
  irq_add_shared_handler(DMA_IRQ_0, onDma, PICO_SHARED_IRQ_HANDLER_DEFAULT_ORDER_PRIORITY);
  irq_set_enabled(DMA_IRQ_0, true);
  setupAdcChannel(chB, chA, bufB, false);
  setupAdcChannel(chA, chB, bufA, true);
  adc_run(true);
}

void loop() {
  int r = readyBuf;
  if (r == 0) return;
  readyBuf = 0;
  const uint16_t *p = (r == 1) ? bufA : bufB;
  uint32_t sum = 0;
  for (int i = 0; i &lt; N; i++) sum += p[i];
  Serial1.print(r == 1 ? "bufA tb = " : "bufB tb = ");
  Serial1.println(sum / N);
}</code></pre>
<p><strong>Bạn sẽ thấy</strong> (kết quả mong đợi, bài chưa chạy thử trên Wokwi): dòng A cho tổng 32640 (tổng các số 0…255); dòng B hiện nguyên câu do DMA gửi; sau đó cứ khoảng nửa giây một dòng, luân phiên <code>bufA tb = …</code> và <code>bufB tb = …</code>. Xoay biến trở, số đổi trong dải 0…4095. Trình mô phỏng có thể không mô phỏng đủ mọi chi tiết thời gian của DMA và ADC; nếu A, B chạy mà phần C im lặng thì ghi lại và thử trên board thật khi có.</p>
<p><strong>Nếu có kit thật:</strong> chân ADC của Pico và STM32 chỉ nhận điện áp trong dải cấp nguồn của chip. Đừng đưa tín hiệu 5 V vào thẳng; dùng cầu chia áp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>) và nối chung GND.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Lập bảng phân bổ DMA</strong> từ đầu dự án: ngoại vi nào chiếm stream/channel nào, để không đụng nhau. CubeMX báo xung đột, nhưng người review vẫn đối chiếu RM.</li>
<li><strong>Review mã</strong> hỏi: bộ đệm sống bao lâu? ai sở hữu lúc nào? xử lý lỗi và overrun ra sao? hạn chót mỗi khối là bao nhiêu?</li>
<li><strong>Đo hạn chót</strong>: bật một chân GPIO khi bắt đầu xử lý khối, tắt khi xong, soi bằng logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>).</li>
<li><strong>Tách logic</strong> như <code>uart_take()</code> để kiểm thử trên máy tính (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>), gồm ca quay vòng và ca tràn.</li>
<li>Đọc <strong>errata</strong> (danh sách lỗi đã biết của chip) trước khi đổ lỗi cho mã của mình.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"DMA khác ngắt thế nào?"</strong> Ngắt vẫn để CPU chép dữ liệu, chỉ khỏi phải chờ. DMA tự chép; ngắt chỉ báo theo khối. Đổi lại: cấu hình phức tạp hơn, dữ liệu tới tay theo mẻ nên trễ hơn.</li>
<li><strong>"Nhận UART độ dài không biết trước?"</strong> DMA vòng + ngắt IDLE + HT/TC, giữ read_pos, tính write_pos từ NDTR, tách gói theo giao thức.</li>
<li><strong>"Dữ liệu thỉnh thoảng sai nửa đầu nửa sau, vì sao?"</strong> CPU đọc phần DMA đang ghi, hoặc xử lý quá hạn; trên Cortex-M7 còn phải nghĩ tới cache.</li>
</ul>
<p><strong>Liên hệ web:</strong> giống Node.js giao việc I/O cho tầng dưới rồi nhận callback: bạn không đứng chờ từng byte. Bộ đệm đôi cũng giống triển khai blue/green: một bản phục vụ, một bản đang chuẩn bị. Đọc thêm góc phần cứng ở <a href="/courses/computer-organization-and-architecture">CEA201</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy demo 02. Trong <code>02-dma-gia-lap.c</code> đổi <code>circular_mode = true</code> thành <code>false</code>, đoán output trước rồi chạy.</li>
<li>Trong <code>03-bo-dem-doi.c</code> đổi số <code>300</code> trong mảng <code>latency[]</code> thành <code>450</code>. Giải thích vì sao hai cột khác nhau.</li>
<li>Trong <code>04-uart-idle.c</code> đổi <code>RX_LEN 16</code> thành <code>8</code>. Lệnh nào biến mất, lệnh nào bị cụt? Vì sao?</li>
<li>Trong <code>01-chi-phi-cpu.c</code> đổi <code>HALF_LEN</code> thành <code>32.0</code>. Khối nhỏ thì được gì, mất gì?</li>
<li>Mở Wokwi, dán sketch, xoay biến trở và ghi lại ba giá trị trung bình.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) dòng cuối là <code>Ket thuc: enabled=0, NDTR=0</code>; (2) dòng 450 µs cho cột "cả bộ đệm" <code>hong  56/100</code> và cột "từng nửa" <code>hong   0/50</code>; (3) bạn thấy <code>STATUS</code> không còn và chỉ còn <code>"ED OFF"</code>, giải thích được là 15 byte đổ vào bộ đệm 8 byte trước khi CPU đọc; (4) dòng ADC ở cột DMA là <code>19.531%</code>; (5) Serial Monitor có dòng A và B (phần C: ghi đúng điều bạn thấy).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DMA (truy cập bộ nhớ trực tiếp)</span><span class="v">Mạch tự chép dữ liệu giữa ngoại vi và RAM.</span></div>
<div class="kv"><span class="k">Stream / Channel (luồng / kênh)</span><span class="v">Đường chép và tín hiệu yêu cầu được chọn cho nó.</span></div>
<div class="kv"><span class="k">NDTR (bộ đếm phần tử)</span><span class="v">Số phần tử còn phải chép.</span></div>
<div class="kv"><span class="k">Circular mode (chế độ vòng)</span><span class="v">Hết bộ đệm thì quay lại đầu.</span></div>
<div class="kv"><span class="k">HT / TC (xong nửa / xong cả)</span><span class="v">Hai thời điểm DMA báo cho CPU.</span></div>
<div class="kv"><span class="k">IDLE line (đường truyền rảnh)</span><span class="v">Sự kiện UART khi đường RX im sau khi nhận.</span></div>
<div class="kv"><span class="k">Double buffer (bộ đệm đôi)</span><span class="v">Một phần được ghi, phần kia được xử lý.</span></div>
<div class="kv"><span class="k">Overrun (tràn đè)</span><span class="v">Dữ liệu mới tới khi cái cũ chưa được lấy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>DMA khuân dữ liệu, CPU xử lý theo khối.</li>
<li>Phiếu giao việc: nguồn, đích, số phần tử, cỡ, hướng, và đúng stream/channel theo RM.</li>
<li>ADC + DMA: chạy vòng, HT/TC, nhớ bit DDS.</li>
<li>UART + DMA: bộ đệm vòng + IDLE; IDLE không phải ranh giới lệnh.</li>
<li>Bộ đệm đôi cho thời gian thở, không làm CPU nhanh hơn: phải kịp hạn chót.</li>
<li>Bộ đệm phải sống đủ lâu, đủ lớn, và mỗi lúc chỉ một bên được đụng.</li>
</ul>

<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (GitHub chính thức của ST)</span><span class="lc-sub">Ví dụ và mã nguồn HAL DMA, ADC, UART cho họ F4.</span></span>
</a>
<a class="link-card" href="https://github.com/raspberrypi/pico-sdk" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Raspberry Pi Pico SDK (GitHub chính thức)</span><span class="lc-sub">Xem thư mục hardware_dma để hiểu từng hàm trong sketch.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Pi Pico mới</span><span class="lc-sub">Chạy sketch DMA ngay trên trình duyệt.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — Debugging with SWD: breakpoints, watch, GDB|||12.5 — Gỡ lỗi bằng SWD: breakpoint, theo dõi biến, GDB",
      slug: "emb-12-5-go-loi-swd",
      type: "LESSON",
      isFreePreview: true,
      description: "Nối ST-Link qua SWD, dùng breakpoint và watchpoint, đọc HardFault để tìm đúng dòng lỗi, và tập gỡ lỗi trên máy tính và Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · Debugging with SWD</span>
<h2>Do not guess what the chip is doing: halt it, look inside, then fix it</h2>
<p class="lead">Your circuit misbehaves and <code>Serial.println</code> cannot tell you why? This lesson teaches you to use a <strong>debugger</strong>: wire an ST-Link, set breakpoints, step line by line, watch a variable, and read a <strong>HardFault</strong> to find the exact line that caused it.</p>

<h3>0. Why printing is not enough</h3>
<p>↪ <strong>Already learned:</strong> printing values over the serial port in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>. It is very useful, but it has three limits. You must guess in advance what to print, then edit and upload again. Printing takes time, so it changes the program's timing. And once the chip has hung, it prints nothing.</p>
<p><strong>Everyday picture.</strong> <code>println</code> is like asking someone in a closed room to shout out each thing they do. A debugger is a window into the room: you say "freeze", look in every drawer, then say "take one step".</p>
<p>Web developers know this already: <code>node inspect</code> and the browser's Sources tab have breakpoints too. The difference is that here the program runs on <em>another chip</em>, so you need a cable and a device in the middle.</p>
<table>
<thead><tr><th>Method</th><th>What you get</th><th>What it costs</th></tr></thead>
<tbody>
<tr><td>Serial printing</td><td>Easy, shows behaviour over time</td><td>Code must change; slows it down; a hung chip is silent</td></tr>
<tr><td>Blink an LED / toggle a GPIO pin</td><td>Very fast, measurable with a logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>)</td><td>Carries very little information</td></tr>
<tr><td>Debugger over SWD</td><td>Halt, inspect variables, registers, memory; no print statements</td><td>Halting breaks real-time behaviour; needs a probe</td></tr>
</tbody>
</table>

<h3>1. ST-Link and SWD: the wire into the chip</h3>
<p><strong>SWD (Serial Wire Debug)</strong> is Arm's standard that lets an outside machine read and write inside a Cortex-M chip. <strong>ST-Link</strong> is ST's <em>debug probe</em>: one end plugs into USB, the other connects a few wires to the chip. Nucleo boards have an ST-Link built in; the Blue Pill does not (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Computer</span><span class="lz-t">IDE / GDB</span><span class="lz-d">Knows the source: function names, line numbers, variable names (from the .elf file).</span></div>
<div class="lz-step"><span class="lz-k">Bridge software</span><span class="lz-t">GDB server</span><span class="lz-d">OpenOCD or the ST-LINK GDB server turns GDB requests into probe commands.</span></div>
<div class="lz-step"><span class="lz-k">USB</span><span class="lz-t">ST-Link</span><span class="lz-d">Converts USB into SWD signals.</span></div>
<div class="lz-step"><span class="lz-k">Two wires</span><span class="lz-t">STM32 chip</span><span class="lz-d">The debug block in the core halts the CPU and reads and writes memory.</span></div>
</div>
<table>
<thead><tr><th>Probe wire</th><th>STM32 pin</th><th>Job</th></tr></thead>
<tbody>
<tr><td>SWDIO</td><td>PA13</td><td>Data, both directions</td></tr>
<tr><td>SWCLK</td><td>PA14</td><td>Clock driven by the probe</td></tr>
<tr><td>GND</td><td>GND</td><td>Common ground, mandatory (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a>)</td></tr>
<tr><td>3V3 / VAPP</td><td>VDD</td><td>Depends on the probe: some <em>sense</em> the board voltage, some <em>supply</em> power. Read the label and the manual first.</td></tr>
<tr><td>NRST (recommended)</td><td>NRST</td><td>Lets the probe hold the chip in reset</td></tr>
<tr><td>SWO (optional)</td><td>PB3</td><td>One-way message output from the chip; Cortex-M0/M0+ cores do not have it</td></tr>
</tbody>
</table>
<p><em>Illustration (once the image is attached): a small debug probe plugged into a laptop over USB, with a few wires going to a microcontroller board.</em></p>
<p><strong>On a Nucleo-F446RE:</strong> according to ST's UM1724 manual, with both CN2 jumpers fitted the on-board ST-Link programs the on-board chip (default). With both removed, the ST-Link serves an external circuit through the CN4 connector.</p>
<div class="callout danger"><p><strong>Safety.</strong> Do not let two supplies fight (USB and the probe's 3V3 pin at once). Never connect SWD to a circuit that touches 220 V mains: its ground may carry a dangerous voltage straight into your laptop. That is only done under supervision with isolation equipment.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using PA13/PA14 as ordinary pins and "losing" the chip.</strong> If firmware turns these two pins into GPIO, the probe may no longer connect. Avoid it: in CubeMX select <code>SYS → Debug → Serial Wire</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>). Already happened: try <em>connect under reset</em>, which needs the NRST wire.</p></div>

<h3>2. A GDB session on a real board</h3>
<p><strong>GDB (GNU Debugger)</strong> is a command-line debugger. STM32CubeIDE offers buttons for the same actions and uses GDB underneath. This part needs a board and ARM tools; it was <strong>not run</strong> while writing the lesson. Without a kit, read it to understand, then practise in section 4 and 🔌.</p>
<div class="callout warn"><p><strong>This is a sample command list, not a script to type in one go.</strong> Each command fits one situation. Example: you are halted in <code>main</code> and the current line is <code>avg = average(&amp;s);</code>. Type <code>step</code> to enter <code>average</code>; only now does <code>print sum</code> make sense (do a few <code>next</code> so <code>sum</code> gets assigned); then <code>finish</code> to run to the end of the function and return to <code>main</code>. Typing <code>print sum</code> while still in <code>main</code> may report that there is no symbol <code>sum</code>.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">In main</span><span class="lz-t">step</span><span class="lz-d">Go into the average function.</span></div><div class="lz-step"><span class="lz-k">In average</span><span class="lz-t">next, print sum</span><span class="lz-d">The function's local variables are now visible.</span></div><div class="lz-step"><span class="lz-k">Still in average</span><span class="lz-t">finish</span><span class="lz-d">Run until it returns; GDB prints the return value.</span></div><div class="lz-step"><span class="lz-k">Back in main</span><span class="lz-t">next</span><span class="lz-d">Carry on line by line.</span></div></div>
<pre><code class="language-bash"># SAMPLE COMMAND LIST: do NOT type it all in one go. Pick the command that fits where the program is halted.

# Terminal 1: OpenOCD talks to the ST-Link and opens port 3333 for GDB
openocd -f interface/stlink.cfg -f target/stm32f4x.cfg

# Terminal 2: GDB for ARM, given the .elf file (it holds names and line numbers)
arm-none-eabi-gdb build/app.elf

# (a) once per session: connect, reset, flash, run to main
(gdb) target extended-remote :3333
(gdb) monitor reset halt
(gdb) load
(gdb) break main
(gdb) continue

# (b) while halted, move forward
(gdb) next            # run this line, do not enter functions
(gdb) step            # when this line calls a function you want to see inside
(gdb) finish          # only AFTER you are inside a called function; in main it is an error

# (c) while halted, look
(gdb) print sum       # only inside a function that has a variable named sum
(gdb) watch sensor.guard   # only if your firmware declares a variable named sensor; then continue
(gdb) x/4wx 0x40020000     # raw memory: GPIOA registers
(gdb) info registers       # CPU registers
(gdb) backtrace            # who called whom to get here</code></pre>
<p>Build the debug version with <code>-g3</code> (record names and lines) and <code>-Og</code> (light optimisation, easy to follow).</p>
<div class="kv-grid">
<div class="kv"><span class="k">next (step over)</span><span class="v">Run the whole current line without entering called functions.</span></div>
<div class="kv"><span class="k">step (step into)</span><span class="v">At a function call, go inside.</span></div>
<div class="kv"><span class="k">finish (step out)</span><span class="v">Run until the current function returns.</span></div>
<div class="kv"><span class="k">print / x</span><span class="v">Show a variable / show raw memory at an address. <code>x/4wx</code> means four 32-bit words in hex.</span></div>
<div class="kv"><span class="k">backtrace</span><span class="v">Who called whom to reach this line.</span></div>
</div>
<p>The address <code>0x40020000</code> in the example is the GPIOA register block of the STM32F446 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>). Looking at registers directly answers "was this pin really configured?". Note: for some registers merely <em>reading</em> changes state (clears a flag), even when the debugger does the reading.</p>

<p><strong>The same actions in STM32CubeIDE</strong> (the tool you used in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">lesson 12.2</a>; the steps below were not tried while writing):</p>
<ol>
<li>Plug in the board, select the project, press <strong>F11</strong> (Run → Debug). The first time, keep the ST-LINK configuration with the SWD interface, press OK and accept the switch to the Debug perspective. The program usually halts at the start of <code>main</code>.</li>
<li><strong>Double-click the left margin</strong> next to a line number to set a breakpoint; double-click again to remove it.</li>
<li>Control execution with the keys in the table below (some laptops also need the Fn key).</li>
<li>While halted: the <strong>Variables</strong> view shows local variables; in <strong>Expressions</strong> you add your own, such as <code>sum</code> or <code>s.guard</code>; <strong>SFRs</strong> shows peripheral registers (GPIOA, TIM…). If a view is missing, open it from Window → Show View.</li>
<li>To see a <strong>global variable</strong> change <em>while the chip is running</em>: add it to the <strong>Live Expressions</strong> view, then press F8. Local variables cannot be watched this way.</li>
</ol>
<table><thead><tr><th>Key</th><th>Action</th><th>Matching GDB command</th></tr></thead><tbody><tr><td>F5</td><td>Step into</td><td><code>step</code></td></tr><tr><td>F6</td><td>Step over</td><td><code>next</code></td></tr><tr><td>F7</td><td>Step return</td><td><code>finish</code></td></tr><tr><td>F8</td><td>Resume</td><td><code>continue</code></td></tr></tbody></table>
<p><strong>Variable-tracking example:</strong> declare <code>volatile uint32_t loop_count;</code> outside all functions, increment it inside <code>while (1)</code>, and add <code>loop_count</code> to Live Expressions: the number should keep rising. If it stands still, the main loop is stuck somewhere.</p>

<h3>3. Inside the chip: how breakpoints and watchpoints work</h3>
<p>A <strong>breakpoint</strong> answers "stop when the CPU <em>reaches this line</em>". A <strong>watchpoint</strong> answers "stop when <em>this memory cell</em> changes", whichever line changes it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hardware breakpoint</span><span class="lz-v">The FPB block in the core compares instruction addresses. Works for code in Flash. Only a few exist.</span></div>
<div class="lz-layer"><span class="lz-k">Software breakpoint</span><span class="lz-v">A BKPT instruction overwrites the original. Easy for code in RAM; for Flash it must be rewritten.</span></div>
<div class="lz-layer"><span class="lz-k">Hardware watchpoint</span><span class="lz-v">The DWT block in the core compares data addresses. Also only a few.</span></div>
<div class="lz-layer"><span class="lz-k">Software watchpoint</span><span class="lz-v">GDB must single-step and compare the value: far slower.</span></div>
</div>
<p>How many hardware breakpoints and watchpoints exist depends on the chip; check the document of your exact part. GDB also has <code>rwatch</code> (stop on read) and <code>awatch</code> (read or write); both need hardware support.</p>
<p>To see the idea, here is a toy CPU that halts itself and watches a cell. The core of it:</p>
<pre><code class="language-c">int bp_addr = 2;
uint8_t saved = code[bp_addr];   // keep the original instruction
code[bp_addr] = OP_BKPT;         // overwrite it with "stop here"
// ...
if (op == OP_BKPT) {             // CPU hits it and halts
    code[pc] = saved;            // restore, then continue
    continue;
}</code></pre>
<p>The snippet above is only the core taken from the author's full program: it <strong>does not compile on its own</strong>; just read the output below (the practice tasks do not use it).</p>
<div class="out">Đặt breakpoint ở địa chỉ 2: cất DOUBLE, ghi BKPT
DỪNG tại pc=2 (breakpoint), reg=2
WATCH ram[0]: 0 -&gt; 4 (do lệnh ở pc=3)
WATCH ram[0]: 4 -&gt; 5 (do lệnh ở pc=5)
Chạy xong: reg=5, ram[0]=5</div>
<p>The program prints in Vietnamese ("DỪNG tại" means "halted at"). The breakpoint stops <em>before</em> <code>DOUBLE</code> runs, so <code>reg</code> is still 2. The watchpoint reports both writes and which instruction made each.</p>

<h3>4. Step by step: catch a real bug on your computer</h3>
<p>This program reads 4 sensor samples around 500 and averages them. New syntax: <code>*s</code> is a <strong>pointer</strong> (a variable holding an address); <code>(const uint16_t *)s</code> is a <strong>cast</strong> (tell the compiler to view that address as another type). The code deliberately reads into the neighbouring cell; standard C does not guarantee the result of such access, so never write this in a project.</p>
<p><strong>Run it yourself:</strong> make an empty folder, copy each full listing into a file with the exact name given just above it, then type the commands inside that folder. You need a C compiler (<code>cc</code>); the <code>.mjs</code> file needs Node.js.</p>
<p>File <code>01-loi-trung-binh.c</code> (copy it whole, keeping blank lines so the line numbers match):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define N 4

struct sensor {
    uint16_t samples[N];
    uint16_t guard;      /* sits right after the array in RAM */
};

static uint32_t average(const struct sensor *s) {
    const uint16_t *p = (const uint16_t *)s;
    uint32_t sum = 0;
    for (int i = 0; i &lt;= N; i++) {   /* DELIBERATE BUG: must be i &lt; N */
        sum += p[i];
    }
    return sum / N;
}

int main(void) {
    struct sensor s = { {500, 502, 498, 500}, 4000 };
    uint32_t avg = average(&amp;s);
    printf("Trung bình đọc được: %u (mong đợi 500)&#92;n", (unsigned)avg);
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-loi-trung-binh 01-loi-trung-binh.c
./01-loi-trung-binh</code></pre>
<div class="out">Trung bình đọc được: 1500 (mong đợi 500)</div>
<p>The line says "average read: 1500 (expected 500)". There is no error message, only a wrong number. Now follow the method: <strong>guess → set a breakpoint → look → conclude</strong>. Type the commands below (line 15 is <code>sum += p[i];</code>). No output is printed for this session because it was not run to completion while writing. On macOS the system may ask permission for developer tools the first time.</p>
<pre><code class="language-bash">cc -std=c11 -g -O0 -o bug-g 01-loi-trung-binh.c

# macOS (lldb)
lldb bug-g
(lldb) breakpoint set -f 01-loi-trung-binh.c -l 15
(lldb) run
(lldb) frame variable i sum
(lldb) watchpoint set variable sum
(lldb) continue
(lldb) bt

# Linux / Windows + MinGW (gdb)
gdb bug-g
(gdb) break 01-loi-trung-binh.c:15
(gdb) run
(gdb) print i
(gdb) print sum
(gdb) watch sum
(gdb) continue
(gdb) backtrace</code></pre>
<p>You should see <code>i</code> reach 4 although the array only has cells 0 to 3. If you cannot use a debugger yet, this per-iteration printout gives the same information ("ngoài mảng" means "outside the array"):</p>
<p>File <code>05-tung-buoc.c</code>:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define N 4

int main(void) {
    const uint16_t ram[N + 1] = { 500, 502, 498, 500, 4000 }; /* the last cell is the "guard" */
    uint32_t sum = 0;
    for (int i = 0; i &lt;= N; i++) {
        sum += ram[i];
        printf("i=%d đọc=%4u sum=%4u%s&#92;n", i, (unsigned)ram[i], (unsigned)sum,
               i &gt;= N ? "  &lt;-- ngoài mảng!" : "");
    }
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-tung-buoc 05-tung-buoc.c
./05-tung-buoc</code></pre>
<div class="out">i=0 đọc= 500 sum= 500
i=1 đọc= 502 sum=1002
i=2 đọc= 498 sum=1500
i=3 đọc= 500 sum=2000
i=4 đọc=4000 sum=6000  &lt;-- ngoài mảng!</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Reproduce</span><span class="lz-d">Make the bug happen again whenever you want.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Guess</span><span class="lz-d">"A strange number got into the sum."</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Observe</span><span class="lz-d">Break inside the loop, look at i and sum.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Fix and check</span><span class="lz-d">Change to i &lt; N, run again, keep a test (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>).</span></div>
</div>
<p>To train this reasoning further: the course <a href="/courses/debug-co-phuong-phap">Systematic debugging</a> (optional reading).</p>

<h3>5. HardFault and how to read it</h3>
<p>When a Cortex-M CPU hits something it cannot continue from (accessing a nonexistent address, executing garbage…), it jumps into a special function called a <strong>fault handler</strong>. The default handler generated by CubeMX is an endless loop, so from outside the board just looks "frozen".</p>
<p><strong>Picture:</strong> a HardFault is like a circuit breaker tripping. It fixes nothing, but it leaves a scene: if you can read it, you know where things happened.</p>
<p>At the moment of the fault the CPU automatically saves 8 words of 32 bits on the <strong>stack (a pile-shaped area of RAM, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">lesson 6.3</a>)</strong>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">R0, R1, R2, R3, R12</div><div class="lz-nsub">Working registers of the CPU (SP+0 to SP+16).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">LR (SP+20)</div><div class="lz-nsub">Link register, the return address: usually tells who called.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PC (SP+24)</div><div class="lz-nsub">Program counter: where execution was at the fault.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">xPSR (SP+28)</div><div class="lz-nsub">Status register.</div></div></div>
</div>
<p>(A chip with an FPU that is using floating point may save extra registers above these 8 words.) Cortex-M3/M4/M7 cores also have registers that record the <em>reason</em>:</p>
<table>
<thead><tr><th>Register</th><th>Address</th><th>What it says</th></tr></thead>
<tbody>
<tr><td>CFSR</td><td>0xE000ED28</td><td>Detailed cause: memory, bus or instruction-usage fault</td></tr>
<tr><td>HFSR</td><td>0xE000ED2C</td><td>Bit 30 (FORCED): a lower fault was escalated to HardFault</td></tr>
<tr><td>MMFAR</td><td>0xE000ED34</td><td>Faulting memory address, trust only if MMARVALID is set</td></tr>
<tr><td>BFAR</td><td>0xE000ED38</td><td>Faulting bus address, trust only if BFARVALID is set</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Cortex-M0/M0+</strong> (STM32F0, G0, and the RP2040 on the Pi Pico) do not have CFSR/HFSR/BFAR as above. There you rely mainly on the saved PC and LR.</p></div>
<p>The crime-scene code below is for a real STM32F4; it was <strong>not compiled or run</strong> while writing. If CubeMX already generated a <code>HardFault_Handler</code> in <code>stm32f4xx_it.c</code>, remove that one to avoid a duplicate definition.</p>
<pre><code class="language-c">#include "stm32f4xx.h"   // register names from ST/Arm (CMSIS)

// ordinary globals: readable ONLY with a debugger attached; a reset wipes them
volatile uint32_t fault_pc, fault_lr, fault_cfsr, fault_hfsr, fault_bfar;

void hardfault_report(uint32_t *sp) {   // sp points at the 8 words the CPU saved
    fault_lr   = sp[5];
    fault_pc   = sp[6];
    fault_cfsr = SCB-&gt;CFSR;             // -&gt; reads a field through a pointer
    fault_hfsr = SCB-&gt;HFSR;
    fault_bfar = SCB-&gt;BFAR;
    if (CoreDebug-&gt;DHCSR &amp; CoreDebug_DHCSR_C_DEBUGEN_Msk)  // &amp; mask: is that bit set?
        __BKPT(0);                      // halt only if a debugger is attached
    NVIC_SystemReset();
}

__attribute__((naked)) void HardFault_Handler(void) {  // naked: compiler adds no entry code
    __asm volatile(
        "tst   lr, #4          &#92;n"      // bit 2 of EXC_RETURN: which stack?
        "ite   eq              &#92;n"
        "mrseq r0, msp         &#92;n"
        "mrsne r0, psp         &#92;n"
        "b     hardfault_report&#92;n");
}</code></pre>
<div class="callout warn"><p><strong>The version above lets you see the scene only with a debugger attached</strong> (the CPU halts at <code>__BKPT</code>, and you read <code>fault_pc</code>, <code>fault_cfsr</code>… then). Without a debugger, <code>NVIC_SystemReset()</code> runs at once, startup code zeroes the <code>.bss</code> area (where these variables live), and every trace is gone.</p></div>
<p><strong>To keep it across a reset:</strong> put the record in a RAM area named <code>.noinit</code> that startup code leaves alone. The area must be declared in the <em>linker script</em> (the <code>.ld</code> file, the map that divides memory for the program). Because RAM holds junk right after power-up, add a <strong>magic number</strong> to tell whether the record is real. The two snippets below were <strong>not compiled or run</strong>:</p>
<pre><code class="language-text">/* inside SECTIONS of the .ld file, after .bss */
.noinit (NOLOAD) :
{
  . = ALIGN(4);
  KEEP(*(.noinit*))
  . = ALIGN(4);
} &gt;RAM</code></pre>
<pre><code class="language-c">#define FAULT_MAGIC 0xC0DEFA17u   // "this record is real" mark

struct fault_record { uint32_t magic, pc, lr, cfsr, hfsr; };

__attribute__((section(".noinit")))     // startup code does not zero this area
volatile struct fault_record last_fault;

// in hardfault_report(), before NVIC_SystemReset():
last_fault.pc    = sp[6];
last_fault.lr    = sp[5];
last_fault.cfsr  = SCB-&gt;CFSR;
last_fault.hfsr  = SCB-&gt;HFSR;
last_fault.magic = FAULT_MAGIC;         // written last
__DSB();                                // finish the writes before reset

// early in main(), on the next boot:
if (last_fault.magic == FAULT_MAGIC) {
    // send or print last_fault here
    last_fault.magic = 0;               // do not report it twice
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Fault</span><span class="lz-t">Write the record</span><span class="lz-d">PC, LR, CFSR, HFSR into .noinit, magic number last.</span></div><div class="lz-step"><span class="lz-k">Reset</span><span class="lz-t">.bss is wiped</span><span class="lz-d">.noinit is left intact.</span></div><div class="lz-step"><span class="lz-k">Boot</span><span class="lz-t">Check the magic</span><span class="lz-d">If it matches, send the report and clear the mark.</span></div></div>
<p>RAM is still lost when power is lost, and a bootloader (if any) must not reuse this area. To keep it longer, write it to Flash.</p>
<p>Some points. <code>MSP</code> and <code>PSP</code> are two stack pointers (main stack, and a task's stack under an RTOS). On entering an interrupt, LR holds a special code, EXC_RETURN; its bit 2 says which stack received the 8 words. <code>__BKPT</code> with <em>no</em> debugger attached causes another fault, so check first. <code>volatile</code> stops the compiler from discarding these variables.</p>
<p>By default the three lower fault types are disabled, so everything lands in HardFault. Enable them to separate causes (you then need the matching handlers):</p>
<pre><code class="language-c">// call early in main()
SCB-&gt;SHCSR |= SCB_SHCSR_MEMFAULTENA_Msk     // |= turns bits on, keeps the others
            | SCB_SHCSR_BUSFAULTENA_Msk
            | SCB_SHCSR_USGFAULTENA_Msk;
SCB-&gt;CCR   |= SCB_CCR_DIV_0_TRP_Msk;        // trap integer divide by zero</code></pre>
<p>Now practise decoding on your computer. The register values below are <em>examples chosen by the author</em>; the bit positions follow Arm's CMSIS header. The program prints Vietnamese descriptions; the bit names are the standard English ones.</p>
<p>File <code>03-giai-ma-fault.c</code>:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

struct bit_name { int bit; const char *name; const char *meaning; };

static const struct bit_name CFSR_BITS[] = {
    {  0, "IACCVIOL",    "nạp lệnh từ vùng cấm" },
    {  1, "DACCVIOL",    "đọc/ghi dữ liệu vùng cấm (MPU)" },
    {  7, "MMARVALID",   "MMFAR đang giữ địa chỉ đúng" },
    {  8, "IBUSERR",     "lỗi bus khi nạp lệnh" },
    {  9, "PRECISERR",   "lỗi bus dữ liệu, PC chỉ đúng lệnh" },
    { 10, "IMPRECISERR", "lỗi bus dữ liệu, PC có thể đã chạy qua" },
    { 15, "BFARVALID",   "BFAR đang giữ địa chỉ đúng" },
    { 16, "UNDEFINSTR",  "gặp mã lệnh không tồn tại" },
    { 17, "INVSTATE",    "trạng thái sai (thường: nhảy tới địa chỉ chẵn)" },
    { 18, "INVPC",       "giá trị trở về từ ngắt không hợp lệ" },
    { 19, "NOCP",        "dùng bộ đồng xử lý (vd FPU) khi chưa bật" },
    { 24, "UNALIGNED",   "truy cập lệch địa chỉ" },
    { 25, "DIVBYZERO",   "chia số nguyên cho 0 (khi đã bật bẫy)" },
};

static void decode(const char *title, uint32_t hfsr, uint32_t cfsr, uint32_t bfar) {
    printf("== %s&#92;n", title);
    printf("HFSR=0x%08X CFSR=0x%08X&#92;n", (unsigned)hfsr, (unsigned)cfsr);
    if (hfsr &amp; (1u &lt;&lt; 30)) printf("  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR&#92;n");
    for (size_t i = 0; i &lt; sizeof CFSR_BITS / sizeof CFSR_BITS[0]; i++)
        if (cfsr &amp; (1u &lt;&lt; CFSR_BITS[i].bit))
            printf("  bit %2d %-11s %s&#92;n", CFSR_BITS[i].bit, CFSR_BITS[i].name, CFSR_BITS[i].meaning);
    if (cfsr &amp; (1u &lt;&lt; 15)) printf("  địa chỉ gây lỗi (BFAR) = 0x%08X&#92;n", (unsigned)bfar);
}

static void show_frame(const uint32_t *sp) {
    static const char *REG[8] = { "R0", "R1", "R2", "R3", "R12", "LR", "PC", "xPSR" };
    for (int i = 0; i &lt; 8; i++)
        printf("  SP+%2d %-4s = 0x%08X&#92;n", i * 4, REG[i], (unsigned)sp[i]);
}

int main(void) {
    /* three EXAMPLE value sets chosen by the author, not read from a real chip */
    decode("Ca 1: đọc từ địa chỉ không có thiết bị", 0x40000000u, 0x00008200u, 0x60000000u);
    decode("Ca 2: chia cho 0", 0x40000000u, 0x02000000u, 0);
    decode("Ca 3: gọi con trỏ hàm rỗng", 0x40000000u, 0x00020000u, 0);

    const uint32_t frame[8] = { 0x60000000u, 0x2Au, 0, 0, 0, 0x08000233u, 0x080001A6u, 0x21000000u };
    printf("== Khung ngăn xếp ví dụ (ca 1)&#92;n");
    show_frame(frame);
    return 0;
}</code></pre>
<p>File <code>04-tim-ham.mjs</code>:</p>
<pre><code class="language-javascript">// EXAMPLE symbol table (like what a .elf / .map holds): [start address, size, name]
const symbols = [
  [0x08000188, 0x14, 'Reset_Handler'],
  [0x0800019c, 0x24, 'sensor_read'],
  [0x08000200, 0x60, 'main'],
];

function lookup(addr) {
  const a = addr &amp; ~1; // drop bit 0 (Thumb flag)
  const hit = symbols.find(([start, size]) =&gt; a &gt;= start &amp;&amp; a &lt; start + size);
  if (!hit) return '??? (không thuộc hàm nào)';
  return &#96;&#36;{hit[2]} + 0x&#36;{(a - hit[0]).toString(16)}&#96;;
}

const hex = (n) =&gt; '0x' + n.toString(16).padStart(8, '0').toUpperCase();
for (const [label, addr] of [['PC', 0x080001a6], ['LR', 0x08000233], ['PC', 0x00000000]]) {
  console.log(&#96;&#36;{label} = &#36;{hex(addr)} -&gt; &#36;{lookup(addr)}&#96;);
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-giai-ma-fault 03-giai-ma-fault.c
./03-giai-ma-fault
node 04-tim-ham.mjs</code></pre>
<div class="out">== Ca 1: đọc từ địa chỉ không có thiết bị
HFSR=0x40000000 CFSR=0x00008200
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit  9 PRECISERR   lỗi bus dữ liệu, PC chỉ đúng lệnh
  bit 15 BFARVALID   BFAR đang giữ địa chỉ đúng
  địa chỉ gây lỗi (BFAR) = 0x60000000
== Ca 2: chia cho 0
HFSR=0x40000000 CFSR=0x02000000
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit 25 DIVBYZERO   chia số nguyên cho 0 (khi đã bật bẫy)
== Ca 3: gọi con trỏ hàm rỗng
HFSR=0x40000000 CFSR=0x00020000
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit 17 INVSTATE    trạng thái sai (thường: nhảy tới địa chỉ chẵn)
== Khung ngăn xếp ví dụ (ca 1)
  SP+ 0 R0   = 0x60000000
  SP+ 4 R1   = 0x0000002A
  SP+ 8 R2   = 0x00000000
  SP+12 R3   = 0x00000000
  SP+16 R12  = 0x00000000
  SP+20 LR   = 0x08000233
  SP+24 PC   = 0x080001A6
  SP+28 xPSR = 0x21000000</div>
<p>With the PC in hand, turn it into a function name and line. The demo uses an example symbol table:</p>
<div class="out">PC = 0x080001A6 -&gt; sensor_read + 0xa
LR = 0x08000233 -&gt; main + 0x32
PC = 0x00000000 -&gt; ??? (không thuộc hàm nào)</div>
<p>In a real project, tools that read the <code>.elf</code> file do this (not run here). The .elf must be exactly the build inside the chip:</p>
<pre><code class="language-bash">arm-none-eabi-addr2line -f -e build/app.elf 0x080001A6
arm-none-eabi-gdb build/app.elf -batch -ex "info line *0x080001A6"</code></pre>
<p>The LR value in the demo is odd (<code>0x08000233</code>): bit 0 is a flag meaning Thumb instruction state, not part of the address. For the same reason, calling a null function pointer (bit 0 = 0) raises INVSTATE.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the PC completely on IMPRECISERR.</strong> The CPU may hand a write to a buffer and carry on; by the time the bus reports the error, the PC is already further down. What to do: look for the write <em>before</em> the PC. On Cortex-M3/M4 you can temporarily set DISDEFWBUF in ACTLR to make the fault precise (slower, debugging only).</p></div>
<p><strong>And the Arduino UNO?</strong> AVR chips have no HardFault. A stray write usually just corrupts another variable silently, or the board restarts. That makes memory bugs on the UNO harder to find.</p>

<h3>6. Debugging without wrecking the system</h3>
<p><strong>What if you halt the CPU while the car is driving?</strong> The CPU stops, but peripherals such as timers may keep running and the PWM pin keeps feeding the motor driver. The car keeps going while the control code sleeps. Lift the wheels off the table, or cut motor power while debugging.</p>
<p><strong>What if there is a watchdog (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>)?</strong> While you sit at a breakpoint the watchdog keeps counting and resets the chip. On STM32F4 you can freeze it while the core is halted with <code>__HAL_DBGMCU_FREEZE_IWDG()</code>.</p>
<p><strong>What if the bug only appears when not debugging?</strong> Halting changes timing, so race conditions (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>) may vanish. Switch to light tracing: toggle a pin and view it with a logic analyzer.</p>
<p><strong>True stories.</strong> In 1997 Mars Pathfinder reset repeatedly on Mars because of priority inversion in the VxWorks operating system; it was fixed remotely by enabling priority inheritance. Lesson: remote devices need to leave traces and need an update path. In 1996 Ariane 5 flight 501 destroyed itself after an overflow when converting a 64-bit floating-point number to a 16-bit integer in the guidance software. Lesson: decide in advance "what does the system do when a fault happens", not only "how do we avoid faults".</p>
<div class="callout warn"><p><strong>The attacker's view.</strong> An open SWD port means whoever holds the device can read the firmware and the secrets inside it. STM32 offers <strong>RDP (Readout Protection)</strong> with three levels:</p>
<table><thead><tr><th>RDP level</th><th>Meaning</th><th>Reversible?</th></tr></thead><tbody><tr><td>0</td><td>Open: a debugger reads and writes Flash freely</td><td>The usual state of a learning board</td></tr><tr><td>1</td><td>Blocks reading Flash through the debugger</td><td>Can go back to 0, but Flash is erased completely</td></tr><tr><td>2</td><td>Debugging locked permanently</td><td>No, it cannot be undone. Do not try it on a learning board</td></tr></tbody></table>
<p>Enabling RDP is <strong>not absolute security</strong>: level 1 has been bypassed on some STM32 families. So never put one secret key shared by all devices in the firmware; with one key per unit, one leaked unit does not expose the whole batch. See <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Wokwi runs new projects without sign-in: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">open an Arduino UNO</a>. According to the Wokwi docs, the button-driven debugger (in beta) supports UNO, Nano, Mega and ATtiny85. This is <em>not</em> SWD and not an ARM chip, but halting, stepping and inspecting work the same way.</p>
<table>
<thead><tr><th>Part · pin</th><th>Connect to</th></tr></thead>
<tbody>
<tr><td>Potentiometer · VCC</td><td>UNO 5V</td></tr>
<tr><td>Potentiometer · GND</td><td>UNO GND</td></tr>
<tr><td>Potentiometer · SIG</td><td>UNO A0</td></tr>
<tr><td>UNO pin 9</td><td>220 Ω resistor</td></tr>
<tr><td>Other end of the resistor</td><td>LED · anode (positive leg)</td></tr>
<tr><td>LED · cathode</td><td>UNO GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">const uint8_t N = 4;
const uint8_t LED_PIN = 9;

struct Sensor {
  uint16_t samples[N];
  uint16_t guard;                 // neighbour of the array
};

volatile Sensor sensor = {{0, 0, 0, 0}, 4000};  // volatile: always really read/write RAM
volatile uint16_t avg = 0;
uint8_t slot = 0;

uint16_t average() {
  const volatile uint16_t *p = sensor.samples;  // address of the first cell
  uint32_t sum = 0;
  for (uint8_t i = 0; i &lt;= N; i++) {            // DELIBERATE BUG
    sum += p[i];
  }
  return sum / N;
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  sensor.samples[slot] = analogRead(A0);
  slot = (slot + 1) % N;
  avg = average();
  digitalWrite(LED_PIN, avg &gt; 600);   // "too high" alarm
  Serial.println(avg);
  delay(200);
}</code></pre>
<p>(This runs on Wokwi or a real board; its bug matches the demo in section 4. It was not tried on Wokwi for this lesson.)</p>
<p><strong>What you should see:</strong> the LED is on even with the potentiometer turned to 0, and the printed number is around 1000 instead of 0. Then:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open the debugger</span><span class="lz-d">Press the menu button in the simulator toolbar and choose Debug.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Set a breakpoint</span><span class="lz-d">Click the left margin next to sum += p[i].</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Step and look</span><span class="lz-d">Use Continue and Step over; watch the Variables and Call stack panes.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix</span><span class="lz-d">Change &lt;= to &lt; and rerun: the printed number follows the potentiometer.</span></div>
</div>
<p>Some local variables may not appear because the compiler optimised them. <strong>To type GDB commands:</strong> in the code editor press F1, type "GDB", choose "Start Web GDB Session (debug build)" (the Wokwi docs mention Arduino and Pi Pico; the first load may take a while). Try <code>tbreak setup</code>, <code>c</code>, <code>next</code>. This lesson does not rely on Wokwi simulating STM32 HardFaults: practise that with the decoder demo in section 5.</p>

<h3>How it is done at a company</h3>
<ul>
<li>A new board always keeps an SWD header or test pads on the PCB; schematic reviewers check for it.</li>
<li>Every release archives the exact <code>.elf</code> and <code>.map</code> files with the commit, so a PC from the field can be decoded later.</li>
<li>The fault handler stores PC, LR and CFSR in RAM that survives reset (or in Flash), then resets; the next boot sends the report to a server. For a Node.js backend developer this is crash-log collection (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">lesson 14.4</a>).</li>
<li>Production units get the debug port locked through a reviewed procedure.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"The board hits a HardFault, what do you do?"</strong> Attach a debugger or read the log; take PC and LR from the saved stack; read HFSR, CFSR, BFAR; look up the PC in the matching .elf; reproduce, fix, add a test.</li>
<li><strong>"Breakpoint versus watchpoint?"</strong> One stops on an instruction address, the other on a data access. Use a watchpoint when a variable changes and you do not know who changed it.</li>
<li><strong>"Why does the bug disappear under the debugger?"</strong> Timing, optimisation level or initial RAM contents differ. Think of races, a missing <code>volatile</code>, an uninitialised variable.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>01-loi-trung-binh.c</code> from section 4, compile, run, and explain why it prints 1500.</li>
<li>With lldb or gdb, break at <code>sum += p[i];</code> and note <code>i</code> and <code>sum</code> at each stop.</li>
<li>Change <code>i &lt;= N</code> to <code>i &lt; N</code>, rebuild and run.</li>
<li>Copy <code>03-giai-ma-fault.c</code> from section 5. In <code>main</code>, add the line <code>decode("Ca 4", 0x40000000u, 0x00000400u, 0);</code>, predict the bit name, then compile and run.</li>
<li>Repeat steps 2–3 with the sketch on Wokwi.</li>
</ol><p><strong>Done when:</strong> the fixed program reports an average of 500; the new call prints a line containing IMPRECISERR; on Wokwi, turning the potentiometer to 0 switches the LED off after a few readings.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Debugger</span><span class="v">A tool that halts a program and looks inside.</span></div>
<div class="kv"><span class="k">SWD</span><span class="v">SWDIO + SWCLK, the way into a Cortex-M debug block.</span></div>
<div class="kv"><span class="k">ST-Link (debug probe)</span><span class="v">ST's bridge between USB and SWD.</span></div>
<div class="kv"><span class="k">Breakpoint</span><span class="v">Stops when the CPU reaches an instruction.</span></div>
<div class="kv"><span class="k">Watchpoint</span><span class="v">Stops when a memory cell is accessed.</span></div>
<div class="kv"><span class="k">HardFault</span><span class="v">The exception taken when a Cortex-M cannot continue normally.</span></div>
<div class="kv"><span class="k">PC / LR</span><span class="v">Where it is running / where it will return.</span></div>
<div class="kv"><span class="k">ELF file</span><span class="v">Machine code plus function names and line numbers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A debugger lets you halt, step and look instead of guessing and printing.</li>
<li>SWD needs SWDIO, SWCLK and GND; keep PA13/PA14 for debugging.</li>
<li>Breakpoints guard instructions, watchpoints guard data; hardware units are limited.</li>
<li>HardFault: take the saved PC and LR, read CFSR/HFSR, look them up in the matching .elf.</li>
<li>Halting the CPU does not halt the world: mind motors, watchdogs and timing.</li>
<li>A shipped product must consider locking the debug port.</li>
</ul>
<a class="link-card" href="https://docs.wokwi.com/guides/debugger" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">Wokwi — Interactive debugger</span><span class="lc-sub">How to open the button-driven debugger for AVR boards.</span></span></a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener"><span class="lc-ico">🐞</span><span class="lc-body"><span class="lc-title">Wokwi — GDB Debugging</span><span class="lc-sub">Open a GDB session in the browser.</span></span></a>
<a class="link-card" href="https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">GDB manual — Setting Watchpoints</span><span class="lc-sub">watch, rwatch, awatch and hardware limits.</span></span></a>
<a class="link-card" href="https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">ST UM1724 — STM32 Nucleo-64 boards</span><span class="lc-sub">CN2 jumpers, the CN4 connector and SWD pins on Nucleo.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · Gỡ lỗi bằng SWD</span>
<h2>Đừng đoán chip đang làm gì: dừng nó lại, nhìn vào bên trong, rồi mới sửa</h2>
<p class="lead">Mạch chạy sai mà <code>Serial.println</code> không đủ để biết vì sao? Bài này dạy bạn dùng <strong>debugger (trình gỡ lỗi)</strong>: nối ST-Link, đặt breakpoint (điểm dừng), đi từng dòng, canh một biến, và đọc <strong>HardFault (lỗi nặng của chip ARM)</strong> để tìm ra đúng dòng mã gây lỗi.</p>

<h3>0. Vì sao in ra màn hình là chưa đủ</h3>
<p>↪ <strong>Đã học:</strong> in giá trị qua cổng nối tiếp ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>. Cách đó rất hữu ích, nhưng có ba giới hạn. Bạn phải đoán trước cần in gì, rồi sửa mã và nạp lại. Việc in tốn thời gian nên làm thay đổi nhịp chạy. Và khi chip đã treo thì nó không in được gì nữa.</p>
<p><strong>Liên tưởng đời thường.</strong> <code>println</code> giống nhờ người trong phòng kín hô vọng ra từng việc họ làm. Debugger giống mở cửa sổ vào phòng: bạn bảo "đứng yên", nhìn mọi ngăn tủ, rồi bảo "làm tiếp một bước".</p>
<p>Người làm web đã quen việc này: <code>node inspect</code> hay tab Sources của trình duyệt cũng có điểm dừng. Khác biệt là ở đây chương trình chạy trên <em>một con chip khác</em>, nên cần một sợi dây và một thiết bị trung gian.</p>
<table>
<thead><tr><th>Cách</th><th>Được gì</th><th>Mất gì</th></tr></thead>
<tbody>
<tr><td>In ra Serial</td><td>Dễ, xem được diễn biến theo thời gian</td><td>Phải sửa mã; làm chậm; chip treo thì im lặng</td></tr>
<tr><td>Nháy LED / bật một chân GPIO</td><td>Rất nhanh, đo được bằng logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>)</td><td>Chỉ nói được rất ít thông tin</td></tr>
<tr><td>Debugger qua SWD</td><td>Dừng, xem biến, thanh ghi, bộ nhớ; không cần chèn lệnh in</td><td>Dừng chip làm hỏng nhịp thời gian thực; cần mạch nạp</td></tr>
</tbody>
</table>

<h3>1. ST-Link và SWD: sợi dây đi vào bên trong chip</h3>
<p><strong>SWD (Serial Wire Debug — gỡ lỗi qua hai dây nối tiếp)</strong> là chuẩn của Arm để máy ngoài đọc và ghi vào bên trong chip Cortex-M. <strong>ST-Link</strong> là <em>debug probe (đầu dò gỡ lỗi)</em> của hãng ST: một đầu cắm USB vào máy tính, đầu kia nối vài dây vào chip. Board Nucleo đã gắn sẵn một ST-Link; Blue Pill thì không (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Máy tính</span><span class="lz-t">IDE / GDB</span><span class="lz-d">Biết mã nguồn: tên hàm, số dòng, tên biến (lấy từ tệp .elf).</span></div>
<div class="lz-step"><span class="lz-k">Phần mềm cầu</span><span class="lz-t">GDB server</span><span class="lz-d">OpenOCD hoặc ST-LINK GDB server dịch yêu cầu của GDB thành lệnh cho probe.</span></div>
<div class="lz-step"><span class="lz-k">USB</span><span class="lz-t">ST-Link</span><span class="lz-d">Đổi USB thành tín hiệu SWD.</span></div>
<div class="lz-step"><span class="lz-k">Hai dây</span><span class="lz-t">Chip STM32</span><span class="lz-d">Khối gỡ lỗi trong lõi dừng CPU, đọc và ghi bộ nhớ.</span></div>
</div>
<table>
<thead><tr><th>Dây trên probe</th><th>Chân STM32</th><th>Việc</th></tr></thead>
<tbody>
<tr><td>SWDIO</td><td>PA13</td><td>Dữ liệu hai chiều</td></tr>
<tr><td>SWCLK</td><td>PA14</td><td>Xung nhịp do probe phát</td></tr>
<tr><td>GND</td><td>GND</td><td>Mass chung, bắt buộc (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a>)</td></tr>
<tr><td>3V3 / VAPP</td><td>VDD</td><td>Tuỳ loại probe: có loại <em>đo</em> điện áp board, có loại <em>cấp</em> điện ra. Đọc nhãn và tài liệu trước khi nối.</td></tr>
<tr><td>NRST (nên có)</td><td>NRST</td><td>Cho probe giữ chip ở trạng thái reset</td></tr>
<tr><td>SWO (tuỳ chọn)</td><td>PB3</td><td>Đường in thông báo một chiều từ chip ra; lõi Cortex-M0/M0+ không có</td></tr>
</tbody>
</table>
<p><em>Hình minh hoạ (khi có ảnh): một đầu dò gỡ lỗi nhỏ cắm USB vào laptop, vài sợi dây nối sang board vi điều khiển.</em></p>
<p><strong>Trên Nucleo-F446RE:</strong> theo tài liệu UM1724 của ST, hai jumper CN2 cắm vào thì ST-Link trên board nạp chip trên board (mặc định). Rút cả hai thì ST-Link được dùng cho mạch ngoài qua đầu CN4.</p>
<div class="callout danger"><p><strong>An toàn.</strong> Không cấp hai nguồn đá nhau (vừa USB vừa chân 3V3 của probe). Không nối SWD vào mạch đang chạm điện lưới 220 V: mass của mạch có thể mang điện áp nguy hiểm và đi thẳng vào laptop. Việc này chỉ làm khi có người hướng dẫn và thiết bị cách ly.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng PA13/PA14 làm chân thường rồi "mất" chip.</strong> Nếu firmware đổi hai chân này thành GPIO, probe có thể không nối được nữa. Cách tránh: trong CubeMX chọn <code>SYS → Debug → Serial Wire</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>). Lỡ rồi: thử chế độ <em>connect under reset</em> (kết nối khi đang giữ reset), cần dây NRST.</p></div>

<h3>2. Một phiên GDB trên board thật</h3>
<p><strong>GDB (GNU Debugger)</strong> là trình gỡ lỗi dòng lệnh. STM32CubeIDE có nút bấm cho cùng các việc này, bên dưới cũng dùng GDB. Phần này cần board và công cụ ARM; <strong>chưa chạy</strong> khi soạn bài. Chưa có kit thì đọc để hiểu, rồi tập ở mục 4 và 🔌.</p>
<div class="callout warn"><p><strong>Đây là danh sách lệnh mẫu, không gõ liền một mạch.</strong> Mỗi lệnh chỉ đúng ở một tình huống. Ví dụ: đang dừng ở <code>main</code>, dòng hiện tại là <code>avg = average(&amp;s);</code>. Gõ <code>step</code> để vào <code>average</code>; lúc này <code>print sum</code> mới có nghĩa (đi vài <code>next</code> để <code>sum</code> được gán); rồi <code>finish</code> để chạy hết hàm và quay về <code>main</code>. Nếu gõ <code>print sum</code> ngay ở <code>main</code>, GDB có thể báo không có ký hiệu <code>sum</code>.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Ở main</span><span class="lz-t">step</span><span class="lz-d">Đi vào hàm average.</span></div><div class="lz-step"><span class="lz-k">Trong average</span><span class="lz-t">next, print sum</span><span class="lz-d">Biến cục bộ của hàm đã nhìn thấy được.</span></div><div class="lz-step"><span class="lz-k">Vẫn trong average</span><span class="lz-t">finish</span><span class="lz-d">Chạy tới khi trả về, GDB in giá trị trả về.</span></div><div class="lz-step"><span class="lz-k">Về main</span><span class="lz-t">next</span><span class="lz-d">Đi tiếp từng dòng.</span></div></div>
<pre><code class="language-bash"># DANH SÁCH LỆNH MẪU: KHÔNG gõ liền một mạch. Chọn lệnh hợp với chỗ chương trình đang dừng.

# Cửa sổ 1: OpenOCD nói chuyện với ST-Link, mở cổng 3333 cho GDB
openocd -f interface/stlink.cfg -f target/stm32f4x.cfg

# Cửa sổ 2: GDB cho ARM, nạp tệp .elf (chứa tên hàm, số dòng)
arm-none-eabi-gdb build/app.elf

# (a) làm một lần đầu phiên: nối, reset, nạp, chạy tới main
(gdb) target extended-remote :3333
(gdb) monitor reset halt
(gdb) load
(gdb) break main
(gdb) continue

# (b) khi đang dừng, đi tiếp
(gdb) next            # chạy hết dòng này, không chui vào hàm
(gdb) step            # khi dòng này gọi hàm mà bạn muốn xem bên trong
(gdb) finish          # chỉ dùng SAU khi đã vào trong hàm được gọi; đứng ở main sẽ báo lỗi

# (c) khi đang dừng, quan sát
(gdb) print sum       # chỉ khi đang trong hàm có biến tên sum
(gdb) watch sensor.guard   # chỉ khi firmware có khai biến tên sensor; sau đó gõ continue
(gdb) x/4wx 0x40020000     # xem thẳng bộ nhớ: thanh ghi GPIOA
(gdb) info registers       # thanh ghi CPU
(gdb) backtrace            # ai gọi ai để tới đây</code></pre>
<p>Hãy biên dịch bản gỡ lỗi với <code>-g3</code> (ghi thông tin tên và dòng) và <code>-Og</code> (tối ưu nhẹ, dễ theo dõi).</p>
<div class="kv-grid">
<div class="kv"><span class="k">next (bước qua)</span><span class="v">Chạy hết dòng hiện tại, không chui vào hàm được gọi.</span></div>
<div class="kv"><span class="k">step (bước vào)</span><span class="v">Gặp lời gọi hàm thì đi vào bên trong.</span></div>
<div class="kv"><span class="k">finish (chạy ra)</span><span class="v">Chạy tới khi hàm hiện tại trả về.</span></div>
<div class="kv"><span class="k">print / x</span><span class="v">Xem biến / xem thẳng bộ nhớ ở một địa chỉ. <code>x/4wx</code> nghĩa là 4 từ 32 bit, dạng hex.</span></div>
<div class="kv"><span class="k">backtrace (dấu vết gọi hàm)</span><span class="v">Ai gọi ai để tới được dòng này.</span></div>
</div>
<p>Địa chỉ <code>0x40020000</code> trong ví dụ là khối thanh ghi GPIOA của STM32F446 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>). Nhìn thẳng thanh ghi giúp trả lời câu "chân này đã thật sự được cấu hình chưa?". Lưu ý: với vài thanh ghi, chỉ <em>đọc</em> cũng làm đổi trạng thái (xoá cờ), kể cả khi debugger đọc.</p>

<p><strong>Cùng việc đó trong STM32CubeIDE</strong> (công cụ bạn dùng ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">bài 12.2</a>; các bước dưới chưa chạy thử khi soạn bài):</p>
<ol>
<li>Cắm board, chọn dự án, nhấn <strong>F11</strong> (Run → Debug). Lần đầu, giữ cấu hình ST-LINK, giao tiếp SWD, bấm OK và đồng ý chuyển sang màn hình Debug. Chương trình thường dừng sẵn ở đầu <code>main</code>.</li>
<li><strong>Bấm đúp vào lề trái</strong> cạnh số dòng để đặt breakpoint; bấm đúp lần nữa để bỏ.</li>
<li>Điều khiển bằng phím theo bảng dưới (trên một số laptop phải giữ thêm phím Fn).</li>
<li>Khi đang dừng: khung <strong>Variables</strong> hiện biến cục bộ; khung <strong>Expressions</strong> để tự thêm biểu thức như <code>sum</code> hay <code>s.guard</code>; khung <strong>SFRs</strong> hiện thanh ghi ngoại vi (GPIOA, TIM…). Không thấy khung nào thì mở ở Window → Show View.</li>
<li>Muốn xem một <strong>biến toàn cục</strong> đổi <em>trong lúc chip đang chạy</em>: thêm nó vào khung <strong>Live Expressions</strong> rồi nhấn F8. Biến cục bộ không xem kiểu này được.</li>
</ol>
<table><thead><tr><th>Phím</th><th>Việc</th><th>Lệnh GDB tương ứng</th></tr></thead><tbody><tr><td>F5</td><td>Step into (bước vào)</td><td><code>step</code></td></tr><tr><td>F6</td><td>Step over (bước qua)</td><td><code>next</code></td></tr><tr><td>F7</td><td>Step return (chạy ra)</td><td><code>finish</code></td></tr><tr><td>F8</td><td>Resume (chạy tiếp)</td><td><code>continue</code></td></tr></tbody></table>
<p><strong>Ví dụ theo dõi biến:</strong> khai <code>volatile uint32_t loop_count;</code> ở ngoài mọi hàm, tăng nó trong <code>while (1)</code>, thêm <code>loop_count</code> vào Live Expressions: con số phải tăng dần. Nếu đứng yên, vòng lặp chính đang kẹt ở đâu đó.</p>

<h3>3. Bên trong chip: breakpoint và watchpoint làm việc thế nào</h3>
<p><strong>Breakpoint (điểm dừng)</strong> trả lời "dừng khi CPU <em>tới dòng này</em>". <strong>Watchpoint (điểm canh dữ liệu)</strong> trả lời "dừng khi <em>ô nhớ này</em> bị đổi", bất kể dòng nào đổi nó.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Breakpoint phần cứng</span><span class="lz-v">Khối FPB trong lõi so địa chỉ lệnh. Dùng được với mã trong Flash. Số lượng ít.</span></div>
<div class="lz-layer"><span class="lz-k">Breakpoint phần mềm</span><span class="lz-v">Ghi đè lệnh BKPT lên lệnh gốc. Dễ làm với mã trong RAM; với Flash phải ghi lại Flash.</span></div>
<div class="lz-layer"><span class="lz-k">Watchpoint phần cứng</span><span class="lz-v">Khối DWT trong lõi so địa chỉ dữ liệu. Số lượng cũng ít.</span></div>
<div class="lz-layer"><span class="lz-k">Watchpoint phần mềm</span><span class="lz-v">GDB phải đi từng lệnh rồi so giá trị: chậm hơn rất nhiều.</span></div>
</div>
<p>Số breakpoint và watchpoint phần cứng tuỳ chip; xem tài liệu của đúng chip bạn dùng. Trong GDB có thêm <code>rwatch</code> (dừng khi bị đọc) và <code>awatch</code> (đọc hoặc ghi); hai lệnh này cần phần cứng hỗ trợ.</p>
<p>Để thấy ý tưởng, đây là một CPU đồ chơi tự dừng và tự canh ô nhớ. Đoạn cốt lõi:</p>
<pre><code class="language-c">int bp_addr = 2;
uint8_t saved = code[bp_addr];   // cất lệnh gốc
code[bp_addr] = OP_BKPT;         // ghi đè lệnh "dừng ở đây"
// ...
if (op == OP_BKPT) {             // CPU gặp nó thì dừng
    code[pc] = saved;            // trả lệnh gốc rồi chạy tiếp
    continue;
}</code></pre>
<p>Đoạn trên chỉ là phần cốt lõi trích từ chương trình đầy đủ của người soạn: <strong>không biên dịch riêng được</strong>, bạn chỉ cần đọc output dưới đây (bài thực hành không dùng tới nó).</p>
<div class="out">Đặt breakpoint ở địa chỉ 2: cất DOUBLE, ghi BKPT
DỪNG tại pc=2 (breakpoint), reg=2
WATCH ram[0]: 0 -&gt; 4 (do lệnh ở pc=3)
WATCH ram[0]: 4 -&gt; 5 (do lệnh ở pc=5)
Chạy xong: reg=5, ram[0]=5</div>
<p>Breakpoint dừng <em>trước</em> khi lệnh <code>DOUBLE</code> chạy, nên <code>reg</code> còn là 2. Watchpoint thì báo cả hai lần ghi, và chỉ ra lệnh nào đã ghi.</p>

<h3>4. Chạy thử từng bước: bắt một lỗi thật trên máy tính</h3>
<p>Chương trình sau đọc 4 mẫu cảm biến quanh mức 500 rồi tính trung bình. Cú pháp mới: <code>*s</code> là <strong>con trỏ</strong> (biến chứa địa chỉ); <code>(const uint16_t *)s</code> là <strong>ép kiểu</strong> (bảo trình biên dịch nhìn địa chỉ đó theo kiểu khác). Mã cố ý đọc lấn sang ô bên cạnh; C chuẩn không bảo đảm kết quả của kiểu truy cập này, nên đừng viết như vậy trong dự án.</p>
<p><strong>Tự chạy:</strong> tạo một thư mục trống, chép từng đoạn mã đầy đủ vào tệp đúng tên được ghi ngay trên đoạn đó, rồi gõ lệnh trong thư mục ấy. Cần trình biên dịch C (<code>cc</code>); riêng tệp <code>.mjs</code> cần Node.js.</p>
<p>Tệp <code>01-loi-trung-binh.c</code> (chép nguyên, giữ cả dòng trống để số dòng khớp):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define N 4

struct sensor {
    uint16_t samples[N];
    uint16_t guard;      /* nằm ngay sau mảng trong RAM */
};

static uint32_t average(const struct sensor *s) {
    const uint16_t *p = (const uint16_t *)s;
    uint32_t sum = 0;
    for (int i = 0; i &lt;= N; i++) {   /* LỖI CỐ Ý: phải là i &lt; N */
        sum += p[i];
    }
    return sum / N;
}

int main(void) {
    struct sensor s = { {500, 502, 498, 500}, 4000 };
    uint32_t avg = average(&amp;s);
    printf("Trung bình đọc được: %u (mong đợi 500)&#92;n", (unsigned)avg);
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-loi-trung-binh 01-loi-trung-binh.c
./01-loi-trung-binh</code></pre>
<div class="out">Trung bình đọc được: 1500 (mong đợi 500)</div>
<p>Không có thông báo lỗi nào, chỉ có con số sai. Giờ làm đúng quy trình: <strong>đoán → đặt điểm dừng → nhìn → kết luận</strong>. Gõ các lệnh sau (dòng 15 là <code>sum += p[i];</code>). Bài không in output của phiên này vì nó chưa được chạy hết khi soạn. Trên macOS, hệ thống có thể hỏi quyền cho công cụ lập trình ở lần chạy đầu.</p>
<pre><code class="language-bash">cc -std=c11 -g -O0 -o bug-g 01-loi-trung-binh.c

# macOS (lldb)
lldb bug-g
(lldb) breakpoint set -f 01-loi-trung-binh.c -l 15
(lldb) run
(lldb) frame variable i sum
(lldb) watchpoint set variable sum
(lldb) continue
(lldb) bt

# Linux / Windows + MinGW (gdb)
gdb bug-g
(gdb) break 01-loi-trung-binh.c:15
(gdb) run
(gdb) print i
(gdb) print sum
(gdb) watch sum
(gdb) continue
(gdb) backtrace</code></pre>
<p>Bạn cần thấy: <code>i</code> đi tới 4 trong khi mảng chỉ có ô 0 đến 3. Nếu chưa dùng được debugger, bản in từng vòng dưới đây cho cùng thông tin:</p>
<p>Tệp <code>05-tung-buoc.c</code>:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define N 4

int main(void) {
    const uint16_t ram[N + 1] = { 500, 502, 498, 500, 4000 }; /* ô cuối là "guard" */
    uint32_t sum = 0;
    for (int i = 0; i &lt;= N; i++) {
        sum += ram[i];
        printf("i=%d đọc=%4u sum=%4u%s&#92;n", i, (unsigned)ram[i], (unsigned)sum,
               i &gt;= N ? "  &lt;-- ngoài mảng!" : "");
    }
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-tung-buoc 05-tung-buoc.c
./05-tung-buoc</code></pre>
<div class="out">i=0 đọc= 500 sum= 500
i=1 đọc= 502 sum=1002
i=2 đọc= 498 sum=1500
i=3 đọc= 500 sum=2000
i=4 đọc=4000 sum=6000  &lt;-- ngoài mảng!</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tái hiện</span><span class="lz-d">Làm cho lỗi xảy ra lại được theo ý mình.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đoán</span><span class="lz-d">"Có một số lạ lọt vào tổng."</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quan sát</span><span class="lz-d">Điểm dừng trong vòng lặp, xem i và sum.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sửa và kiểm</span><span class="lz-d">Đổi thành i &lt; N, chạy lại, giữ một test (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>).</span></div>
</div>
<p>Muốn luyện cách suy luận này sâu hơn: khoá <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> (đọc thêm).</p>

<h3>5. HardFault và cách đọc</h3>
<p>Khi CPU Cortex-M gặp việc không thể làm tiếp (truy cập địa chỉ không tồn tại, chạy mã lệnh rác…), nó nhảy vào một hàm đặc biệt gọi là <strong>fault handler (hàm xử lý lỗi)</strong>. Handler mặc định do CubeMX sinh ra là một vòng lặp vô tận, nên bên ngoài bạn chỉ thấy board "đơ".</p>
<p><strong>Liên tưởng:</strong> HardFault giống cầu dao tự nhảy. Nó không sửa lỗi, nhưng để lại hiện trường: nếu biết đọc, bạn biết chuyện xảy ra ở đâu.</p>
<p>Ngay khi lỗi xảy ra, CPU tự cất 8 từ 32 bit lên <strong>ngăn xếp (stack — vùng RAM xếp chồng, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">bài 6.3</a>)</strong>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">R0, R1, R2, R3, R12</div><div class="lz-nsub">Các thanh ghi tạm của CPU (SP+0 đến SP+16).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">LR (SP+20)</div><div class="lz-nsub">Địa chỉ trở về: thường cho biết ai đã gọi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PC (SP+24)</div><div class="lz-nsub">Bộ đếm chương trình: chỗ đang chạy khi lỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">xPSR (SP+28)</div><div class="lz-nsub">Thanh ghi trạng thái.</div></div></div>
</div>
<p>(Chip có FPU đang dùng phép tính số thực có thể cất thêm thanh ghi phía trên 8 từ này.) Ngoài ra lõi Cortex-M3/M4/M7 có các thanh ghi ghi lại <em>lý do</em>:</p>
<table>
<thead><tr><th>Thanh ghi</th><th>Địa chỉ</th><th>Nói gì</th></tr></thead>
<tbody>
<tr><td>CFSR</td><td>0xE000ED28</td><td>Lý do chi tiết: lỗi bộ nhớ, lỗi bus, lỗi cách dùng lệnh</td></tr>
<tr><td>HFSR</td><td>0xE000ED2C</td><td>Bit 30 (FORCED): lỗi con bị đẩy lên thành HardFault</td></tr>
<tr><td>MMFAR</td><td>0xE000ED34</td><td>Địa chỉ gây lỗi bộ nhớ, chỉ tin khi bit MMARVALID bật</td></tr>
<tr><td>BFAR</td><td>0xE000ED38</td><td>Địa chỉ gây lỗi bus, chỉ tin khi bit BFARVALID bật</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Cortex-M0/M0+</strong> (STM32F0, G0, và RP2040 trên Pi Pico) không có CFSR/HFSR/BFAR như trên. Ở đó bạn chủ yếu dựa vào PC và LR đã cất.</p></div>
<p>Mã bắt hiện trường dưới đây chạy trên STM32F4 thật; <strong>chưa biên dịch hay chạy</strong> khi soạn bài. Nếu CubeMX đã sinh sẵn <code>HardFault_Handler</code> trong <code>stm32f4xx_it.c</code>, bỏ bản đó đi để không bị định nghĩa trùng.</p>
<pre><code class="language-c">#include "stm32f4xx.h"   // tên thanh ghi của ST/Arm (CMSIS)

// biến toàn cục thường: CHỈ xem được khi đang gắn debugger; reset là mất
volatile uint32_t fault_pc, fault_lr, fault_cfsr, fault_hfsr, fault_bfar;

void hardfault_report(uint32_t *sp) {   // sp trỏ vào 8 từ mà CPU đã tự cất
    fault_lr   = sp[5];
    fault_pc   = sp[6];
    fault_cfsr = SCB-&gt;CFSR;             // -&gt; đọc một ô qua con trỏ
    fault_hfsr = SCB-&gt;HFSR;
    fault_bfar = SCB-&gt;BFAR;
    if (CoreDebug-&gt;DHCSR &amp; CoreDebug_DHCSR_C_DEBUGEN_Msk)  // &amp; mặt nạ: bit đó có bật không?
        __BKPT(0);                      // chỉ dừng khi đang có debugger
    NVIC_SystemReset();
}

__attribute__((naked)) void HardFault_Handler(void) {  // naked: trình biên dịch không chèn mã mở đầu
    __asm volatile(
        "tst   lr, #4          &#92;n"      // bit 2 của EXC_RETURN: ngăn xếp nào?
        "ite   eq              &#92;n"
        "mrseq r0, msp         &#92;n"
        "mrsne r0, psp         &#92;n"
        "b     hardfault_report&#92;n");
}</code></pre>
<div class="callout warn"><p><strong>Bản trên chỉ xem được hiện trường khi đang gắn debugger</strong> (CPU dừng ở <code>__BKPT</code>, lúc đó đọc <code>fault_pc</code>, <code>fault_cfsr</code>…). Không có debugger thì <code>NVIC_SystemReset()</code> chạy ngay, mã khởi động xoá vùng <code>.bss</code> (nơi chứa các biến này) về 0, và mọi dấu vết mất hết.</p></div>
<p><strong>Muốn giữ qua reset:</strong> đặt bản ghi vào một vùng RAM tên <code>.noinit</code> mà mã khởi động không đụng tới. Vùng này phải khai trong <em>linker script</em> (tệp <code>.ld</code>, bản đồ chia bộ nhớ cho chương trình). Vì RAM lúc mới cấp điện chứa rác, cần thêm một <strong>số đánh dấu</strong> để biết bản ghi có thật hay không. Hai đoạn dưới <strong>chưa biên dịch hay chạy</strong>:</p>
<pre><code class="language-text">/* trong khối SECTIONS của tệp .ld, đặt sau .bss */
.noinit (NOLOAD) :
{
  . = ALIGN(4);
  KEEP(*(.noinit*))
  . = ALIGN(4);
} &gt;RAM</code></pre>
<pre><code class="language-c">#define FAULT_MAGIC 0xC0DEFA17u   // số đánh dấu "bản ghi này là thật"

struct fault_record { uint32_t magic, pc, lr, cfsr, hfsr; };

__attribute__((section(".noinit")))     // mã khởi động không xoá vùng này
volatile struct fault_record last_fault;

// trong hardfault_report(), trước NVIC_SystemReset():
last_fault.pc    = sp[6];
last_fault.lr    = sp[5];
last_fault.cfsr  = SCB-&gt;CFSR;
last_fault.hfsr  = SCB-&gt;HFSR;
last_fault.magic = FAULT_MAGIC;         // ghi sau cùng
__DSB();                                // ghi xong hẳn rồi mới reset

// đầu main(), ở lần khởi động sau:
if (last_fault.magic == FAULT_MAGIC) {
    // gửi hoặc in last_fault ở đây
    last_fault.magic = 0;               // để không báo lại lần nữa
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lỗi</span><span class="lz-t">Ghi bản ghi</span><span class="lz-d">PC, LR, CFSR, HFSR vào .noinit, số đánh dấu ghi sau cùng.</span></div><div class="lz-step"><span class="lz-k">Reset</span><span class="lz-t">.bss bị xoá</span><span class="lz-d">.noinit còn nguyên.</span></div><div class="lz-step"><span class="lz-k">Khởi động</span><span class="lz-t">Kiểm số đánh dấu</span><span class="lz-d">Đúng thì gửi báo cáo rồi xoá dấu.</span></div></div>
<p>RAM vẫn mất khi mất điện, và bootloader (nếu có) không được dùng đè vùng này. Cần giữ lâu hơn thì ghi vào Flash.</p>
<p>Vài ý trong đoạn trên. <code>MSP</code> và <code>PSP</code> là hai con trỏ ngăn xếp (ngăn xếp chính, và ngăn xếp của task khi có RTOS). Khi vào ngắt, thanh ghi LR chứa mã đặc biệt EXC_RETURN; bit 2 của nó cho biết 8 từ đã được cất lên ngăn xếp nào. <code>__BKPT</code> khi <em>không</em> có debugger sẽ tự gây lỗi tiếp, vì vậy phải kiểm tra trước. <code>volatile</code> giữ cho trình biên dịch không bỏ mất các biến này.</p>
<p>Mặc định, ba loại lỗi con chưa bật nên đều dồn thành HardFault. Bật chúng để tách lỗi rõ hơn (khi đó cần viết thêm handler tương ứng):</p>
<pre><code class="language-c">// gọi sớm trong main()
SCB-&gt;SHCSR |= SCB_SHCSR_MEMFAULTENA_Msk     // |= bật thêm bit, giữ nguyên bit khác
            | SCB_SHCSR_BUSFAULTENA_Msk
            | SCB_SHCSR_USGFAULTENA_Msk;
SCB-&gt;CCR   |= SCB_CCR_DIV_0_TRP_Msk;        // bẫy phép chia nguyên cho 0</code></pre>
<p>Giờ tập giải mã trên máy tính. Các giá trị thanh ghi dưới đây là <em>ví dụ do người soạn đặt</em>, còn vị trí bit lấy theo tệp tiêu đề CMSIS của Arm.</p>
<p>Tệp <code>03-giai-ma-fault.c</code>:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

struct bit_name { int bit; const char *name; const char *meaning; };

static const struct bit_name CFSR_BITS[] = {
    {  0, "IACCVIOL",    "nạp lệnh từ vùng cấm" },
    {  1, "DACCVIOL",    "đọc/ghi dữ liệu vùng cấm (MPU)" },
    {  7, "MMARVALID",   "MMFAR đang giữ địa chỉ đúng" },
    {  8, "IBUSERR",     "lỗi bus khi nạp lệnh" },
    {  9, "PRECISERR",   "lỗi bus dữ liệu, PC chỉ đúng lệnh" },
    { 10, "IMPRECISERR", "lỗi bus dữ liệu, PC có thể đã chạy qua" },
    { 15, "BFARVALID",   "BFAR đang giữ địa chỉ đúng" },
    { 16, "UNDEFINSTR",  "gặp mã lệnh không tồn tại" },
    { 17, "INVSTATE",    "trạng thái sai (thường: nhảy tới địa chỉ chẵn)" },
    { 18, "INVPC",       "giá trị trở về từ ngắt không hợp lệ" },
    { 19, "NOCP",        "dùng bộ đồng xử lý (vd FPU) khi chưa bật" },
    { 24, "UNALIGNED",   "truy cập lệch địa chỉ" },
    { 25, "DIVBYZERO",   "chia số nguyên cho 0 (khi đã bật bẫy)" },
};

static void decode(const char *title, uint32_t hfsr, uint32_t cfsr, uint32_t bfar) {
    printf("== %s&#92;n", title);
    printf("HFSR=0x%08X CFSR=0x%08X&#92;n", (unsigned)hfsr, (unsigned)cfsr);
    if (hfsr &amp; (1u &lt;&lt; 30)) printf("  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR&#92;n");
    for (size_t i = 0; i &lt; sizeof CFSR_BITS / sizeof CFSR_BITS[0]; i++)
        if (cfsr &amp; (1u &lt;&lt; CFSR_BITS[i].bit))
            printf("  bit %2d %-11s %s&#92;n", CFSR_BITS[i].bit, CFSR_BITS[i].name, CFSR_BITS[i].meaning);
    if (cfsr &amp; (1u &lt;&lt; 15)) printf("  địa chỉ gây lỗi (BFAR) = 0x%08X&#92;n", (unsigned)bfar);
}

static void show_frame(const uint32_t *sp) {
    static const char *REG[8] = { "R0", "R1", "R2", "R3", "R12", "LR", "PC", "xPSR" };
    for (int i = 0; i &lt; 8; i++)
        printf("  SP+%2d %-4s = 0x%08X&#92;n", i * 4, REG[i], (unsigned)sp[i]);
}

int main(void) {
    /* ba bộ giá trị VÍ DỤ do người soạn đặt, không đọc từ chip thật */
    decode("Ca 1: đọc từ địa chỉ không có thiết bị", 0x40000000u, 0x00008200u, 0x60000000u);
    decode("Ca 2: chia cho 0", 0x40000000u, 0x02000000u, 0);
    decode("Ca 3: gọi con trỏ hàm rỗng", 0x40000000u, 0x00020000u, 0);

    const uint32_t frame[8] = { 0x60000000u, 0x2Au, 0, 0, 0, 0x08000233u, 0x080001A6u, 0x21000000u };
    printf("== Khung ngăn xếp ví dụ (ca 1)&#92;n");
    show_frame(frame);
    return 0;
}</code></pre>
<p>Tệp <code>04-tim-ham.mjs</code>:</p>
<pre><code class="language-javascript">// Bảng ký hiệu VÍ DỤ (giống thứ nằm trong tệp .elf / .map): [địa chỉ đầu, kích thước, tên]
const symbols = [
  [0x08000188, 0x14, 'Reset_Handler'],
  [0x0800019c, 0x24, 'sensor_read'],
  [0x08000200, 0x60, 'main'],
];

function lookup(addr) {
  const a = addr &amp; ~1; // bỏ bit 0 (cờ Thumb)
  const hit = symbols.find(([start, size]) =&gt; a &gt;= start &amp;&amp; a &lt; start + size);
  if (!hit) return '??? (không thuộc hàm nào)';
  return &#96;&#36;{hit[2]} + 0x&#36;{(a - hit[0]).toString(16)}&#96;;
}

const hex = (n) =&gt; '0x' + n.toString(16).padStart(8, '0').toUpperCase();
for (const [label, addr] of [['PC', 0x080001a6], ['LR', 0x08000233], ['PC', 0x00000000]]) {
  console.log(&#96;&#36;{label} = &#36;{hex(addr)} -&gt; &#36;{lookup(addr)}&#96;);
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-giai-ma-fault 03-giai-ma-fault.c
./03-giai-ma-fault
node 04-tim-ham.mjs</code></pre>
<div class="out">== Ca 1: đọc từ địa chỉ không có thiết bị
HFSR=0x40000000 CFSR=0x00008200
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit  9 PRECISERR   lỗi bus dữ liệu, PC chỉ đúng lệnh
  bit 15 BFARVALID   BFAR đang giữ địa chỉ đúng
  địa chỉ gây lỗi (BFAR) = 0x60000000
== Ca 2: chia cho 0
HFSR=0x40000000 CFSR=0x02000000
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit 25 DIVBYZERO   chia số nguyên cho 0 (khi đã bật bẫy)
== Ca 3: gọi con trỏ hàm rỗng
HFSR=0x40000000 CFSR=0x00020000
  FORCED: lỗi con bị đẩy lên HardFault, xem CFSR
  bit 17 INVSTATE    trạng thái sai (thường: nhảy tới địa chỉ chẵn)
== Khung ngăn xếp ví dụ (ca 1)
  SP+ 0 R0   = 0x60000000
  SP+ 4 R1   = 0x0000002A
  SP+ 8 R2   = 0x00000000
  SP+12 R3   = 0x00000000
  SP+16 R12  = 0x00000000
  SP+20 LR   = 0x08000233
  SP+24 PC   = 0x080001A6
  SP+28 xPSR = 0x21000000</div>
<p>Có PC rồi, đổi nó thành tên hàm và số dòng. Demo dùng một bảng ký hiệu ví dụ:</p>
<div class="out">PC = 0x080001A6 -&gt; sensor_read + 0xa
LR = 0x08000233 -&gt; main + 0x32
PC = 0x00000000 -&gt; ??? (không thuộc hàm nào)</div>
<p>Với dự án thật, công cụ đọc tệp <code>.elf</code> làm việc đó (chưa chạy ở đây). Tệp .elf phải đúng bản đang nằm trong chip:</p>
<pre><code class="language-bash">arm-none-eabi-addr2line -f -e build/app.elf 0x080001A6
arm-none-eabi-gdb build/app.elf -batch -ex "info line *0x080001A6"</code></pre>
<p>Địa chỉ trong LR của demo là số lẻ (<code>0x08000233</code>): bit 0 là cờ cho biết đang ở chế độ lệnh Thumb, không phải một phần địa chỉ. Cũng vì thế, gọi con trỏ hàm bằng 0 (bit 0 = 0) gây lỗi INVSTATE.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin PC tuyệt đối khi gặp IMPRECISERR.</strong> CPU có thể ghi dữ liệu qua một bộ đệm rồi chạy tiếp; tới lúc bus báo lỗi thì PC đã ở dòng sau. Cách xử lý: tìm lệnh ghi ở <em>phía trước</em> PC. Trên Cortex-M3/M4 có thể tạm bật bit DISDEFWBUF trong thanh ghi ACTLR để lỗi thành chính xác (chạy chậm hơn, chỉ dùng khi gỡ lỗi).</p></div>
<p><strong>Còn Arduino UNO?</strong> Chip AVR không có HardFault. Ghi lạc địa chỉ thường chỉ âm thầm làm hỏng biến khác, hoặc board tự khởi động lại. Vì vậy lỗi bộ nhớ trên UNO khó tìm hơn.</p>

<h3>6. Gỡ lỗi mà không làm hỏng hệ thống</h3>
<p><strong>Nếu dừng CPU khi xe đang chạy thì sao?</strong> CPU đứng, nhưng ngoại vi như timer có thể vẫn chạy, và chân PWM vẫn cấp cho mạch lái động cơ. Xe tiếp tục lao đi mà mã điều khiển đã ngủ. Hãy kê bánh xe lên khỏi mặt bàn, hoặc ngắt nguồn động cơ khi gỡ lỗi.</p>
<p><strong>Nếu có watchdog (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>)?</strong> Bạn đang đứng ở điểm dừng, watchdog vẫn đếm và reset chip. Trên STM32F4 có thể đóng băng nó khi lõi bị dừng bằng <code>__HAL_DBGMCU_FREEZE_IWDG()</code>.</p>
<p><strong>Nếu lỗi chỉ xuất hiện khi không gỡ lỗi?</strong> Dừng chip làm đổi nhịp thời gian, nên các lỗi đua dữ liệu (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>) có thể biến mất. Khi đó chuyển sang ghi vết nhẹ: bật/tắt một chân rồi xem bằng logic analyzer.</p>
<p><strong>Chuyện thật.</strong> Năm 1997, Mars Pathfinder trên sao Hoả tự reset nhiều lần vì đảo ngược ưu tiên trong hệ điều hành VxWorks; lỗi được sửa từ xa bằng cách bật kế thừa ưu tiên. Bài học: thiết bị ở xa cần để lại dấu vết và cần đường cập nhật. Năm 1996, tên lửa Ariane 5 chuyến 501 tự huỷ sau một lỗi tràn số khi đổi số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường. Bài học: phải nghĩ trước "khi lỗi xảy ra thì hệ thống làm gì", không chỉ "làm sao để không lỗi".</p>
<div class="callout warn"><p><strong>Góc kẻ xấu.</strong> Cổng SWD để mở nghĩa là người cầm được thiết bị có thể đọc firmware và khoá bí mật trong đó. STM32 có <strong>RDP (Readout Protection — chống đọc ra)</strong> với ba mức:</p>
<table><thead><tr><th>Mức RDP</th><th>Ý nghĩa</th><th>Quay lại?</th></tr></thead><tbody><tr><td>0</td><td>Mở: debugger đọc, ghi Flash tự do</td><td>Đây là trạng thái thường của board học</td></tr><tr><td>1</td><td>Chặn đọc Flash qua debugger</td><td>Hạ về 0 được, nhưng Flash bị xoá sạch</td></tr><tr><td>2</td><td>Khoá hẳn gỡ lỗi</td><td>Không, không đảo lại được. Đừng thử trên board học</td></tr></tbody></table>
<p>Bật RDP <strong>không phải an toàn tuyệt đối</strong>: mức 1 từng bị vượt qua trên một số dòng STM32. Vì vậy đừng để một khoá bí mật dùng chung cho mọi thiết bị; mỗi máy một khoá thì lộ một máy không kéo theo cả lô. Xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Wokwi chạy dự án mới không cần đăng nhập: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">mở Arduino UNO</a>. Theo tài liệu Wokwi, trình gỡ lỗi có nút bấm (đang ở bản beta) hỗ trợ UNO, Nano, Mega và ATtiny85. Đây <em>không phải</em> SWD và không phải chip ARM, nhưng thao tác dừng, bước, xem biến thì giống.</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>Biến trở · VCC</td><td>UNO 5V</td></tr>
<tr><td>Biến trở · GND</td><td>UNO GND</td></tr>
<tr><td>Biến trở · SIG</td><td>UNO A0</td></tr>
<tr><td>UNO chân 9</td><td>Điện trở 220 Ω</td></tr>
<tr><td>Đầu kia của điện trở</td><td>LED · anode (chân dương)</td></tr>
<tr><td>LED · cathode</td><td>UNO GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">const uint8_t N = 4;
const uint8_t LED_PIN = 9;

struct Sensor {
  uint16_t samples[N];
  uint16_t guard;                 // hàng xóm của mảng
};

volatile Sensor sensor = {{0, 0, 0, 0}, 4000};  // volatile: luôn đọc/ghi RAM thật
volatile uint16_t avg = 0;
uint8_t slot = 0;

uint16_t average() {
  const volatile uint16_t *p = sensor.samples;  // địa chỉ ô đầu tiên
  uint32_t sum = 0;
  for (uint8_t i = 0; i &lt;= N; i++) {            // LỖI CỐ Ý
    sum += p[i];
  }
  return sum / N;
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  sensor.samples[slot] = analogRead(A0);
  slot = (slot + 1) % N;
  avg = average();
  digitalWrite(LED_PIN, avg &gt; 600);   // đèn báo "quá cao"
  Serial.println(avg);
  delay(200);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật; lỗi trong nó giống demo ở mục 4. Bài chưa chạy thử nó trên Wokwi.)</p>
<p><strong>Bạn sẽ thấy (mong đợi):</strong> LED sáng kể cả khi vặn biến trở về 0, và số in ra vào khoảng 1000 thay vì 0. Sau đó:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở debugger</span><span class="lz-d">Bấm nút menu trên thanh công cụ mô phỏng, chọn Debug.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt điểm dừng</span><span class="lz-d">Bấm lề trái cạnh dòng sum += p[i].</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bước và nhìn</span><span class="lz-d">Dùng Continue, Step over; xem khung Variables và Call stack.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa</span><span class="lz-d">Đổi &lt;= thành &lt;, chạy lại: số in ra bám theo biến trở.</span></div>
</div>
<p>Một số biến cục bộ có thể không hiện do trình biên dịch tối ưu. <strong>Muốn gõ lệnh GDB:</strong> trong khung soạn mã nhấn F1, gõ "GDB", chọn "Start Web GDB Session (debug build)" (tài liệu Wokwi nói cho Arduino và Pi Pico; lần đầu có thể phải chờ). Thử <code>tbreak setup</code>, <code>c</code>, <code>next</code>. Bài này không dựa vào việc mô phỏng HardFault của STM32 trên Wokwi: phần đó bạn tập bằng demo giải mã ở mục 5.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Board mới luôn chừa đầu nối SWD hoặc các điểm chạm (test pad) trên mạch in; người review sơ đồ kiểm mục này.</li>
<li>Mỗi bản phát hành lưu lại đúng tệp <code>.elf</code> và <code>.map</code> cùng mã commit, để sau này giải được PC từ hiện trường.</li>
<li>Fault handler ghi PC, LR, CFSR vào vùng RAM không bị xoá khi reset (hoặc Flash), rồi reset; lần khởi động sau gửi báo cáo về server. Với bạn làm backend Node.js, đây giống thu thập crash log (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">bài 14.4</a>).</li>
<li>Bản sản xuất khoá cổng gỡ lỗi theo quy trình có người duyệt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Board bị HardFault, bạn làm gì?"</strong> Gắn debugger hoặc đọc log; lấy PC, LR từ ngăn xếp đã cất; đọc HFSR, CFSR, BFAR; tra PC trong tệp .elf đúng phiên bản; tái hiện, sửa, thêm test.</li>
<li><strong>"Breakpoint khác watchpoint?"</strong> Một cái dừng theo địa chỉ lệnh, một cái dừng theo truy cập dữ liệu. Dùng watchpoint khi biến bị đổi mà không biết ai đổi.</li>
<li><strong>"Vì sao chạy dưới debugger thì hết lỗi?"</strong> Nhịp thời gian, mức tối ưu hoặc giá trị ban đầu của RAM khác đi. Nghĩ tới đua dữ liệu, thiếu <code>volatile</code>, biến chưa khởi tạo.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>01-loi-trung-binh.c</code> ở mục 4, biên dịch, chạy, tự giải thích vì sao ra 1500.</li>
<li>Dùng lldb hoặc gdb đặt điểm dừng ở dòng <code>sum += p[i];</code>, ghi lại <code>i</code> và <code>sum</code> qua từng lần dừng.</li>
<li>Sửa <code>i &lt;= N</code> thành <code>i &lt; N</code>, biên dịch và chạy lại.</li>
<li>Chép <code>03-giai-ma-fault.c</code> ở mục 5. Trong <code>main</code>, thêm dòng <code>decode("Ca 4", 0x40000000u, 0x00000400u, 0);</code>, đoán trước tên bit rồi biên dịch và chạy.</li>
<li>Làm lại bước 2–3 với sketch trên Wokwi.</li>
</ol><p><strong>Đạt khi:</strong> chương trình đã sửa in trung bình đọc được là 500; lời gọi mới in ra dòng có chữ IMPRECISERR; trên Wokwi, vặn biến trở về 0 thì LED tắt sau vài lần đọc.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Debugger (trình gỡ lỗi)</span><span class="v">Công cụ dừng chương trình và nhìn vào bên trong.</span></div>
<div class="kv"><span class="k">SWD (gỡ lỗi hai dây)</span><span class="v">SWDIO + SWCLK, đường vào khối gỡ lỗi của Cortex-M.</span></div>
<div class="kv"><span class="k">ST-Link (đầu dò gỡ lỗi)</span><span class="v">Cầu nối USB và SWD của hãng ST.</span></div>
<div class="kv"><span class="k">Breakpoint (điểm dừng)</span><span class="v">Dừng khi CPU tới một lệnh.</span></div>
<div class="kv"><span class="k">Watchpoint (điểm canh dữ liệu)</span><span class="v">Dừng khi một ô nhớ bị truy cập.</span></div>
<div class="kv"><span class="k">HardFault (lỗi nặng)</span><span class="v">Ngoại lệ khi CPU Cortex-M không thể chạy tiếp bình thường.</span></div>
<div class="kv"><span class="k">PC / LR (bộ đếm chương trình / địa chỉ trở về)</span><span class="v">Đang chạy ở đâu / sẽ quay về đâu.</span></div>
<div class="kv"><span class="k">ELF (tệp chương trình có ký hiệu)</span><span class="v">Chứa mã máy kèm tên hàm và số dòng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Debugger cho bạn dừng, bước và nhìn, thay vì đoán rồi in.</li>
<li>SWD cần SWDIO, SWCLK và GND; giữ PA13/PA14 cho gỡ lỗi.</li>
<li>Breakpoint canh dòng lệnh, watchpoint canh dữ liệu; số bộ phần cứng có hạn.</li>
<li>HardFault: lấy PC và LR đã cất, đọc CFSR/HFSR, tra trong đúng tệp .elf.</li>
<li>Dừng CPU không dừng cả thế giới: coi chừng động cơ, watchdog và nhịp thời gian.</li>
<li>Sản phẩm xuất xưởng phải nghĩ tới việc khoá cổng gỡ lỗi.</li>
</ul>
<a class="link-card" href="https://docs.wokwi.com/guides/debugger" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">Wokwi — Interactive debugger</span><span class="lc-sub">Cách mở trình gỡ lỗi có nút bấm cho board AVR.</span></span></a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener"><span class="lc-ico">🐞</span><span class="lc-body"><span class="lc-title">Wokwi — GDB Debugging</span><span class="lc-sub">Mở phiên GDB ngay trên trình duyệt.</span></span></a>
<a class="link-card" href="https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">GDB manual — Setting Watchpoints</span><span class="lc-sub">watch, rwatch, awatch và giới hạn phần cứng.</span></span></a>
<a class="link-card" href="https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">ST UM1724 — STM32 Nucleo-64 boards</span><span class="lc-sub">Jumper CN2, đầu CN4 và các chân SWD trên Nucleo.</span></span></a>
</div>
`,
    },
    {
      title: "12.6 — 🧪 Lab 12: STM32 registers, clock tree, DMA & HardFault + 🛠 Project milestone 12|||12.6 — 🧪 Lab 12: thanh ghi, cây xung nhịp, DMA và HardFault trên STM32 + 🛠 Mốc dự án 12",
      slug: "emb-12-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách bằng mã C chạy thật trên máy tính (thanh ghi và ưu tiên NVIC, cây xung nhịp STM32F446RE, DMA vòng với lệnh UART, đọc hiện trường HardFault), rubric chấm điểm, lời giải, mô phỏng Wokwi và Mốc dự án 12 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.6 · 🧪 Chapter 12 lab + 🛠 Project milestone 12</span>
<h2>Four STM32 bugs in one night: fix four groups of C functions until GREEN, then apply them to your own project</h2>
<p class="lead">This lesson gathers the whole of Chapter 12 — registers and the NVIC, the clock tree, DMA, HardFault — into one lab that runs on your computer with no board. You will see four test programs go RED, fix the functions until they go GREEN, then do Project Milestone 12 for your own topic.</p>

<h3>🎯 Scenario: a student team moves from Arduino UNO to a Nucleo-F446RE and hits four bugs in one night</h3>
<p>↪ <em>Covered earlier in IOT102</em>: you looked inside the ATmega328 in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2 (Inside the ATmega328)</a>, kept exact timing with timer interrupts in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>, sent commands to the board over Serial in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>, and built, tested and defended a project in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 11.3</a>. Chapter 12 took those jobs down to the register level on an ARM Cortex-M chip. This lab checks that you have mastered that level.</p>
<p><strong>Hypothetical scenario</strong> (invented for practice, not a real event): four students build a “vibration logger for a water pump”. They move from an Arduino UNO to a NUCLEO-F446RE board because they need faster sampling and a link to a computer. The night before the demo, four bugs strike at once — each one matches a lesson of Chapter 12:</p>
<ol>
<li><strong>A silent pin and interrupts that block each other (lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1</a> + <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a>):</strong> pin PA8 should output pulses but nothing happens, because the code only “turns on more” bits in <code>MODER</code> without clearing the two old bits; the emergency-stop button has the same priority as the UART interrupt, so they wait for each other.</li>
<li><strong>A wrongly computed clock (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a>):</strong> the UART prints garbage because the baud rate is computed wrongly; a timer runs twice too fast because the “timer doubling” rule was forgotten; the chip was raised to 180 MHz without adding Flash wait states.</li>
<li><strong>A cut-off UART command (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a>):</strong> the command “STATUS” is lost halfway whenever it straddles the end of the ring buffer; processing each half of the buffer is slower than the rate at which it fills.</li>
<li><strong>A board that hangs and nobody knows why (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a>):</strong> the team has only the number <code>0x00008200</code> and eight other numbers on the debug screen, and nobody can read them.</li>
</ol>


<p>You play the fixer. Each bug is reduced to a group of pure C functions (no board needed) with an automatic test that prints a green or a red result line. This is also how professional firmware engineers work: calculation logic is written as pure functions and tested on a computer (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>), and the part that touches hardware is only a thin outer layer.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Challenge 1 (12.1–12.2)</span><span class="lz-t">The switchboard and interrupt priority</span><span class="lz-d">Set a pin mode with bit masks, write BSRR atomically, encode NVIC priority, and answer “which interrupt may preempt which”.</span></div>
<div class="lz-step"><span class="lz-k">Challenge 2 (12.3)</span><span class="lz-t">The clock tree</span><span class="lz-d">Compute SYSCLK, PCLK, timer ×2, Flash wait states, the UART BRR register and the timer overflow frequency; catch configurations that break the limits.</span></div>
<div class="lz-step"><span class="lz-k">Challenge 3 (12.4)</span><span class="lz-t">Circular DMA and UART commands</span><span class="lz-d">Turn NDTR into a write position, extract a command that wraps around the end of the ring, check the deadline for processing a half buffer.</span></div>
<div class="lz-step"><span class="lz-k">Challenge 4 (12.5)</span><span class="lz-t">Reading the HardFault scene</span><span class="lz-d">Translate CFSR into names, take PC from the stacked frame, look the function up in a map, and know whether the frame sits on MSP or PSP.</span></div>
</div>

<div class="callout ok"><p><strong>Two real incidents, one lesson.</strong> Mars Pathfinder (1997): the system reset itself several times because of priority inversion in VxWorks; engineers fixed it by switching on priority inheritance remotely. Ariane 5 flight 501 (4 June 1996): the rocket destroyed itself because of an overflow when converting a 64-bit floating-point number to a 16-bit integer in the inertial navigation software (the ESA inquiry board report is linked at the end of this lesson). The shared lesson: priority order and error handling must be <em>designed and tested beforehand</em>, not guessed after an incident. The four challenges below train exactly that habit at small scale.</p></div>

<h3>🛠 Setup and workflow: run RED first, fix until GREEN</h3>
<p>You need a C compiler (Mac: type <code>cc</code>, and install the Xcode command line tools if it is missing; Windows: <code>gcc</code> through MSYS2 or WSL) and Node.js 22 or newer for the project milestone. No board, no extra packages.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create a folder</span><span class="lz-d">Make a folder called lab12 and copy the four starter code blocks below into four .c files.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compile and run</span><span class="lz-d">Run each file and note the score: every red line is a function that is still wrong.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Find the TODO</span><span class="lz-d">Every wrong function has a TODO comment; read the name of the red test to see what the function must do.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix one, run again</span><span class="lz-d">Fix ONE function, run again, watch the green count rise. Repeat until the score is full.</span></div>
</div>
<pre><code class="language-bash">mkdir lab12 &amp;&amp; cd lab12
cc -std=c11 -Wall -O2 -o 01-khoi-dau 01-khoi-dau.c -lm
./01-khoi-dau
echo $?</code></pre>
<p>The command <code>echo $?</code> prints the exit code of the program: 0 means every test is green, 1 means something is still red. <code>-Wall</code> turns on compiler warnings (do not ignore them), <code>-lm</code> links the math library (needed for <code>lround</code>).</p>

<h4>Three pieces of C to remember (taught in lessons 5.3 and 6.2, recapped in 2–3 lines)</h4>
<p><code>uint32_t</code> is an unsigned integer of exactly 32 bits — like a chip register. Three bit operators: <code>~</code> flips bits, <code>&amp;</code> keeps only the chosen bits, <code>|</code> turns bits on. Clearing and then setting are two separate steps:</p>
<pre><code class="language-c">// Khởi động: xoá rồi bật bit trên một "thanh ghi giả" 32 bit
// Biên dịch: cc -std=c11 -Wall -O2 -o 00-bit-co-ban 00-bit-co-ban.c
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

int main(void) {
    uint32_t r = 0x00030000u;            // bit 16 và 17 đang bằng 1 (chế độ analog = 11)
    printf("ban đầu          r = 0x%08X&#92;n", (unsigned)r);
    r &amp;= ~(3u &lt;&lt; 16);                    // xoá hai bit 16, 17
    printf("sau khi xoá      r = 0x%08X&#92;n", (unsigned)r);
    r |= (1u &lt;&lt; 16);                     // bật bit 16 (chế độ ra = 01)
    printf("sau khi bật bit  r = 0x%08X&#92;n", (unsigned)r);
    uint32_t sai = 0x00030000u | (1u &lt;&lt; 16);   // quên xoá: OR không đưa 11 về 01
    printf("quên xoá, chỉ OR r = 0x%08X&#92;n", (unsigned)sai);
    return 0;
}</code></pre>
<div class="out">ban đầu          r = 0x00030000
sau khi xoá      r = 0x00000000
sau khi bật bit  r = 0x00010000
quên xoá, chỉ OR r = 0x00030000</div>
<p>The last line shows the trap: OR alone leaves the two old bits (11) in place, so the mode does not become 01.</p>
<p>A <strong>macro</strong> is text pasted in before compiling. Every test uses the macro <code>KIEM(ten, dieu_kien)</code> (“check(name, condition)”): it evaluates the condition, adds a point if true, and prints a GREEN or RED line. A <strong>pointer</strong> such as <code>uint16_t *p2p</code> is “the address of a memory cell where the function writes its result” — like giving someone the address of your mailbox so they can drop a letter in it.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — editing the test to make it green.</strong> The quickest way to see all GREEN is to delete or change a <code>KIEM(...)</code> line. That fools only yourself: the program is green but the function is still wrong. The lab rule: <strong>edit only the bodies of functions marked TODO</strong>, never <code>main</code> or the <code>KIEM</code> macro. In real work, a test edited just to “let it pass” is the first thing a code reviewer asks about.</p></div>

<h3>1️⃣ Challenge 1 — The switchboard and “who may preempt whom” (lessons 12.1 + 12.2)</h3>
<p><strong>Everyday picture:</strong> the <code>MODER</code> register is like a panel of wall switches: each pin has two small switches that together make a number from 0 to 3 (00 input, 01 output, 10 alternate function, 11 analog). “Turning more bits on” without “flipping back to 0” first leaves the two old switches in place: 11 OR 10 is still 11, the pin stays analog and silent. The <code>BSRR</code> register is like a push button that “turns on or off exactly the lamps I point at” — the hardware does the whole job, and you do not read, modify and write back.</p>
<p><strong>What if…?</strong> If you use <code>ODR |= ...</code> (read-modify-write) in the main program and an interrupt changes the same port exactly between your read and your write, the bit the interrupt just changed is overwritten and lost; lesson 12.2 ran this example. <code>BSRR</code> avoids it because each write touches only the bits you choose.</p>
<p><strong>Inside the chip:</strong> each <code>NVIC_IPR</code> byte holds the priority of one interrupt, but the STM32F4 implements only 4 bits and places them in the <em>four high bits</em> (bits 7 to 4), so level 5 is stored as <code>0x50</code>. A smaller number means more important. The priority-group setting splits those 4 bits into a “preempt part” and a “sub part”: two interrupts preempt each other only when the <em>preempt part</em> of the new one is smaller.</p>
<h4>Requirements</h4>
<ol>
<li><code>moder_set</code>: set the mode of one pin without damaging the other pins (the two old bits must be cleared).</li>
<li><code>bsrr_make</code>: build the value written to BSRR from a set mask and a reset mask.</li>
<li><code>bsrr_write</code>: simulate what the hardware does with BSRR on ODR (when the same bit is both set and reset, SET wins).</li>
<li><code>nvic_ip_byte</code>: place the 4-bit priority into the four high bits of the byte.</li>
<li><code>nvic_preempts</code>: can the new interrupt preempt the running one when the group has <code>preempt_bits</code> preempt bits.</li>
</ol>
<p>Goal: 10/10 GREEN. Copy the block below into <code>01-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 1 — "Bảng công tắc" và "ai được ngắt ai" (bài 12.1, 12.2)
// Biên dịch: cc -std=c11 -Wall -O2 -o 01-khoi-dau 01-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

typedef struct { uint32_t MODER, ODR; } GPIO_Gia;   // chỉ 2 thanh ghi cho gọn

// (a) đặt chế độ cho một chân: mỗi chân chiếm 2 bit trong MODER (00 vào, 01 ra, 10 AF, 11 analog)
static uint32_t moder_set(uint32_t moder, int pin, uint32_t mode) {
    return moder | (mode &lt;&lt; (pin * 2));            // TODO: còn thiếu một bước
}

// (b) giá trị ghi vào BSRR: nửa thấp = bật bit, nửa cao = tắt bit
static uint32_t bsrr_make(uint16_t set_mask, uint16_t reset_mask) {
    return set_mask | reset_mask;                  // TODO
}

// (c) phần cứng BSRR làm gì với ODR (nếu cùng một bit vừa bật vừa tắt thì BẬT thắng)
static void bsrr_write(GPIO_Gia *g, uint32_t v) {
    g-&gt;ODR |= v;                                   // TODO
}

// (d) mức ưu tiên 4 bit nằm ở 4 bit CAO của byte NVIC_IPR
static uint8_t nvic_ip_byte(uint8_t prio4) {
    return prio4;                                  // TODO
}

// (e) ngắt mới có chen ngang được ngắt đang chạy không? (số nhỏ = quan trọng hơn)
static int nvic_preempts(uint8_t new_prio, uint8_t cur_prio, int preempt_bits) {
    return new_prio &lt; cur_prio;                    // TODO: chưa tính nhóm ưu tiên
}

int main(void) {
    printf("== Thử thách 1: bảng công tắc và ngắt ==&#92;n");
    KIEM("moder_set: PA5 -&gt; ra (01) trên MODER=0", moder_set(0, 5, 1) == 0x00000400u);
    KIEM("moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước", moder_set(0x00030000u, 8, 2) == 0x00020000u);
    KIEM("moder_set: PA5 ra -&gt; vào (00)", moder_set(0x00000400u, 5, 0) == 0u);
    KIEM("bsrr_make: bật PA5, tắt PA6 = 0x00400020", bsrr_make(1u &lt;&lt; 5, 1u &lt;&lt; 6) == 0x00400020u);
    GPIO_Gia g = { 0, 0x0060u };
    bsrr_write(&amp;g, bsrr_make(0x0001u, 0x0020u));
    KIEM("bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041", g.ODR == 0x0041u);
    g.ODR = 0;
    bsrr_write(&amp;g, bsrr_make(1u &lt;&lt; 3, 1u &lt;&lt; 3));
    KIEM("bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng", g.ODR == 0x0008u);
    KIEM("nvic_ip_byte(5) = 0x50", nvic_ip_byte(5) == 0x50u);
    KIEM("preempt_bits=4: 4 chen được 5", nvic_preempts(4, 5, 4) == 1);
    KIEM("preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen", nvic_preempts(4, 5, 2) == 0);
    KIEM("preempt_bits=2: 0 chen được 5", nvic_preempts(0, 5, 2) == 1);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>The first run of the starter version (real output; four functions are wrong, so only 4/10 are green):</p>
<div class="out">== Thử thách 1: bảng công tắc và ngắt ==
  [XANH] moder_set: PA5 -&gt; ra (01) trên MODER=0
  [ĐỎ  ] moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước
  [ĐỎ  ] moder_set: PA5 ra -&gt; vào (00)
  [ĐỎ  ] bsrr_make: bật PA5, tắt PA6 = 0x00400020
  [ĐỎ  ] bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041
  [XANH] bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng
  [ĐỎ  ] nvic_ip_byte(5) = 0x50
  [XANH] preempt_bits=4: 4 chen được 5
  [ĐỎ  ] preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen
  [XANH] preempt_bits=2: 0 chen được 5
Kết quả: 4/10 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>1 &lt;&lt; 31</code> with a signed number.</strong> A bare <code>1</code> has type <code>int</code>, signed and 32 bits wide; shifting into the sign bit is undefined behaviour in C. For pin 15 of <code>MODER</code> you shift <code>3u &lt;&lt; 30</code>, so always write the <code>u</code> (unsigned) suffix, as the solution code does. Rule sets such as MISRA C and static-analysis tools catch exactly this kind of mistake.</p></div>

<h3>2️⃣ Challenge 2 — The STM32F446RE clock tree (lesson 12.3)</h3>
<p><strong>Everyday picture:</strong> the PLL is like cruise control plus a gearbox: it takes one small reference beat (an 8 MHz crystal), multiplies it up, then divides it into several beats for the “workshops” (CPU, buses, timers, UART). Each workshop has its own top speed; go above it and the chip misbehaves or hangs.</p>
<p><strong>What if…?</strong> If the code computes the UART speed from the 16 MHz of the HSI but the chip runs at 45 MHz on the APB1 bus, every byte goes out at the wrong speed and the receiver sees garbage — exactly the team’s bug. If SYSCLK is raised to 180 MHz while Flash waits 0 cycles, the CPU cannot fetch instructions in time, so the program may run wrongly, hang, or fall into a HardFault.</p>
<p><strong>Inside the chip:</strong> the register <code>USART-&gt;BRR</code> (when <code>OVER8 = 0</code>) holds a divider in “12-bit integer + 4-bit fraction” form: <code>USARTDIV = pclk / (16 × baud)</code>; the fraction is multiplied by 16 and rounded. For timers: if the APB prescaler is greater than 1, the clock fed to the timer is <em>twice</em> the bus clock (the ×2 rule of lesson 12.3). Note: running above 168 MHz also needs the power block’s Over-Drive mode (lesson 12.3); the lab function checks only the frequency limits, not this.</p>
<h4>Requirements</h4>
<ol>
<li><code>clock_calc</code>: from HSE, M, N, P, Q and the three AHB/APB1/APB2 dividers, compute VCO, SYSCLK, PCLK1, PCLK2, the timer clocks, PLL48 and the number of Flash wait states; return error flags when a limit is broken (VCO input 1–2 MHz, VCO output 100–432 MHz, SYSCLK ≤ 180 MHz, PCLK1 ≤ 45 MHz, PCLK2 ≤ 90 MHz) or a parameter is invalid (P may only be 2, 4, 6 or 8). The limits come from RM0390 and DS10693 as in lesson 12.3.</li>
<li><code>uart_brr</code>: compute the value written to BRR, handling the case where rounding the fraction overflows into the integer part.</li>
<li><code>tim_hz</code>: the timer overflow frequency from the input clock, PSC and ARR.</li>
</ol>
<p>Goal: 12/12 GREEN. Copy into <code>02-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 2 — "Cây xung nhịp" cho STM32F446RE (bài 12.3). Số liệu giới hạn: RM0390 / DS10693.
// Biên dịch: cc -std=c11 -Wall -O2 -o 02-khoi-dau 02-khoi-dau.c -lm
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

enum { E_THAM_SO = 1, E_VCO_IN = 2, E_VCO_OUT = 4, E_SYSCLK = 8, E_PCLK1 = 16, E_PCLK2 = 32 };

typedef struct {
    double vco_in, vco_out, sysclk, hclk, pclk1, pclk2, tim1, tim2, pll48;
    int flash_ws;
    unsigned loi;        // tập cờ E_*
} Clk;

// Tính cả cây xung nhịp. Trả về số cờ lỗi (0 = hợp lệ).
static unsigned clock_calc(double hse_hz, int M, int N, int P, int Q,
                           int ahb_div, int apb1_div, int apb2_div, Clk *c) {
    c-&gt;loi = 0;
    if (M &lt; 2 || M &gt; 63 || N &lt; 50 || N &gt; 432 || Q &lt; 2 || Q &gt; 15) { c-&gt;loi = E_THAM_SO; return c-&gt;loi; }   // TODO: P?
    c-&gt;vco_in  = hse_hz / M;
    c-&gt;vco_out = c-&gt;vco_in * N;
    c-&gt;sysclk  = c-&gt;vco_out / P;
    c-&gt;pll48   = c-&gt;vco_out / Q;
    c-&gt;hclk    = c-&gt;sysclk / ahb_div;
    c-&gt;pclk1   = c-&gt;hclk / apb1_div;
    c-&gt;pclk2   = c-&gt;hclk / apb2_div;
    c-&gt;tim1    = c-&gt;pclk2;                                    // TODO
    c-&gt;tim2    = c-&gt;pclk1;
    c-&gt;flash_ws = (int)(c-&gt;hclk / 30000000.0);       // TODO
    if (c-&gt;vco_in &lt; 1e6 - 1 || c-&gt;vco_in &gt; 2e6 + 1)    c-&gt;loi |= E_VCO_IN;
    if (c-&gt;vco_out &lt; 100e6 - 1 || c-&gt;vco_out &gt; 432e6 + 1) c-&gt;loi |= E_VCO_OUT;
    if (c-&gt;sysclk &gt; 180e6 + 1) c-&gt;loi |= E_SYSCLK;
    if (c-&gt;pclk1 &gt; 45e6 + 1)   c-&gt;loi |= E_PCLK1;
    if (c-&gt;pclk2 &gt; 90e6 + 1)   c-&gt;loi |= E_PCLK2;
    return c-&gt;loi;
}

// USARTDIV = pclk / (16 * baud); BRR = (phần nguyên &lt;&lt; 4) | (phần lẻ * 16, làm tròn). OVER8 = 0.
static uint16_t uart_brr(double pclk, double baud) {
    return (uint16_t)(pclk / (16.0 * baud));      // TODO
}

// tần số tràn của timer: f = clk / ((PSC+1) * (ARR+1))
static double tim_hz(double clk, uint32_t psc, uint32_t arr) {
    return clk / ((double)psc * (double)arr);     // TODO
}

int main(void) {
    printf("== Thử thách 2: cây xung nhịp STM32F446RE ==&#92;n");
    Clk c;
    unsigned e = clock_calc(8e6, 4, 180, 2, 8, 1, 4, 2, &amp;c);
    printf("  180 MHz: VCO %.0f MHz, SYSCLK %.0f, PCLK1 %.0f, PCLK2 %.0f, TIM2 %.0f, TIM1 %.0f, WS %d&#92;n",
           c.vco_out / 1e6, c.sysclk / 1e6, c.pclk1 / 1e6, c.pclk2 / 1e6, c.tim2 / 1e6, c.tim1 / 1e6, c.flash_ws);
    KIEM("180 MHz hợp lệ (0 lỗi)", e == 0);
    KIEM("180 MHz: SYSCLK = 180 MHz", c.sysclk == 180e6);
    KIEM("180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)", c.pclk1 == 45e6 &amp;&amp; c.tim2 == 90e6);
    KIEM("180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)", c.pclk2 == 90e6 &amp;&amp; c.tim1 == 180e6);
    KIEM("180 MHz: cần 5 chu kỳ chờ Flash", c.flash_ws == 5);
    e = clock_calc(8e6, 4, 168, 2, 7, 1, 4, 2, &amp;c);
    KIEM("168 MHz + PLL48 = 48 MHz đúng cho USB", e == 0 &amp;&amp; c.pll48 == 48e6 &amp;&amp; c.sysclk == 168e6);
    e = clock_calc(25e6, 8, 192, 2, 4, 1, 4, 2, &amp;c);
    KIEM("HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN", (e &amp; E_VCO_IN) != 0);
    e = clock_calc(8e6, 4, 180, 2, 8, 1, 2, 2, &amp;c);
    KIEM("APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1", (e &amp; E_PCLK1) != 0);
    e = clock_calc(8e6, 4, 180, 3, 8, 1, 4, 2, &amp;c);
    KIEM("P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số", e == E_THAM_SO);
    KIEM("BRR: USART2 45 MHz, 57600 baud = 0x030D", uart_brr(45e6, 57600) == 0x030Du);
    KIEM("BRR: 16 MHz, 115200 baud = 0x008B", uart_brr(16e6, 115200) == 0x008Bu);
    KIEM("timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz", fabs(tim_hz(90e6, 89, 999) - 1000.0) &lt; 1e-9);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>The first run of the starter version (5/12 green):</p>
<div class="out">== Thử thách 2: cây xung nhịp STM32F446RE ==
  180 MHz: VCO 360 MHz, SYSCLK 180, PCLK1 45, PCLK2 90, TIM2 45, TIM1 90, WS 6
  [XANH] 180 MHz hợp lệ (0 lỗi)
  [XANH] 180 MHz: SYSCLK = 180 MHz
  [ĐỎ  ] 180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)
  [ĐỎ  ] 180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)
  [ĐỎ  ] 180 MHz: cần 5 chu kỳ chờ Flash
  [XANH] 168 MHz + PLL48 = 48 MHz đúng cho USB
  [XANH] HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN
  [XANH] APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1
  [ĐỎ  ] P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số
  [ĐỎ  ] BRR: USART2 45 MHz, 57600 baud = 0x030D
  [ĐỎ  ] BRR: 16 MHz, 115200 baud = 0x008B
  [ĐỎ  ] timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz
Kết quả: 5/12 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing floating-point numbers with <code>==</code>.</strong> In this lab the divisions give exact round numbers (360 000 000 Hz), so <code>c.sysclk == 180e6</code> works. In general, floating-point numbers carry rounding error: with an unusual HSE or N the equality test can fail even though the formula is right. Outside the lab, compare against a small tolerance (for example absolute difference &lt; 1 Hz), or compute in integers.</p></div>

<h3>3️⃣ Challenge 3 — Circular DMA, UART commands and the half-buffer deadline (lesson 12.4)</h3>
<p><strong>Everyday picture:</strong> a ring buffer is like a round conveyor belt in a canteen: the person placing trays (DMA) walks one way, and the person taking trays (CPU) follows behind. The <code>NDTR</code> register is a sign saying “how many free slots remain until the end of the belt” — it <em>counts down</em>, so the position DMA has just written to is <code>size − NDTR</code>, not <code>NDTR</code>.</p>
<p><strong>What if…?</strong> If the CPU processes slower than DMA fills, DMA goes round a full lap and overwrites data not yet processed; NDTR will not tell you. The cure from lesson 12.4: process in halves (half-full interrupt HT and full interrupt TC) and compute the deadline beforehand.</p>
<p><strong>Inside the chip:</strong> when the UART stays silent for longer than one character time, the IDLE flag rises; the code reads <code>NDTR</code> at that moment to learn how far DMA has written and cut out exactly one command. Here we simulate that with the function <code>dma_feed</code> (a fake DMA) in the test program.</p>
<h4>Requirements</h4>
<ol>
<li><code>ring_write_pos</code>: turn NDTR into the write position.</li>
<li><code>ring_extract</code>: copy the new bytes from the read position to the write position (wrapping at the end), update the read position, return the byte count.</li>
<li><code>half_ok</code>: is processing one half done before the other half fills.</li>
</ol>
<p>Goal: 9/9 GREEN. Copy into <code>03-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 3 — DMA vòng + UART IDLE + hạn chót nửa bộ đệm (bài 12.4)
// Biên dịch: cc -std=c11 -Wall -O2 -o 03-khoi-dau 03-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

#define RING 16

// "DMA giả": mỗi byte đến thì ghi vào buf[RING - ndtr], NDTR giảm, về 0 thì nạp lại RING
static void dma_feed(uint8_t *buf, size_t *ndtr, const char *s) {
    for (; *s; s++) {
        buf[RING - *ndtr] = (uint8_t)*s;
        if (--(*ndtr) == 0) *ndtr = RING;
    }
}

// vị trí DMA đang ghi tới (ô tiếp theo sẽ được ghi)
static size_t ring_write_pos(size_t size, size_t ndtr) {
    return ndtr;                                  // TODO
}

// lấy các byte MỚI từ read_pos tới write_pos (có vòng), cập nhật read_pos; trả số byte
static size_t ring_extract(const uint8_t *buf, size_t size, size_t ndtr,
                           size_t *read_pos, char *out, size_t out_max) {
    size_t w = ring_write_pos(size, ndtr), r = *read_pos, n = 0;
    while (r != w &amp;&amp; r &lt; size &amp;&amp; n + 1 &lt; out_max) {   // TODO: chưa quay vòng
        out[n++] = (char)buf[r];
        r = r + 1;
    }
    out[n] = '&#92;0';
    *read_pos = r;
    return n;
}

// xử lý tung nửa bộ đệm: đủ thời gian không? (so sánh số nguyên micro giây)
static int half_ok(unsigned size, unsigned sample_us, unsigned cpu_us) {
    unsigned half = size / 2;
    return size * cpu_us &lt;= half * sample_us;     // TODO
}

int main(void) {
    printf("== Thử thách 3: DMA vòng và lệnh UART ==&#92;n");
    uint8_t buf[RING] = {0};
    size_t ndtr = RING, rd = 0;
    char cmd[32];

    KIEM("write_pos(16, NDTR=16) = 0", ring_write_pos(16, 16) == 0);
    KIEM("write_pos(16, NDTR=9) = 7", ring_write_pos(16, 9) == 7);
    KIEM("write_pos(16, NDTR=1) = 15", ring_write_pos(16, 1) == 15);

    dma_feed(buf, &amp;ndtr, "LED ON");
    size_t n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 1: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;"&#92;n", ndtr, n, cmd);
    KIEM("lệnh 1 = &#92;"LED ON&#92;"", n == 6 &amp;&amp; strcmp(cmd, "LED ON") == 0);

    dma_feed(buf, &amp;ndtr, "SPEED 120");
    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 2: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;"&#92;n", ndtr, n, cmd);
    KIEM("lệnh 2 = &#92;"SPEED 120&#92;"", n == 9 &amp;&amp; strcmp(cmd, "SPEED 120") == 0);

    dma_feed(buf, &amp;ndtr, "STATUS");               // lệnh này nằm vắt qua cuối vòng
    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 3: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;" (vắt qua cuối vòng)&#92;n", ndtr, n, cmd);
    KIEM("lệnh 3 = &#92;"STATUS&#92;" dù nằm vắt qua cuối vòng", n == 6 &amp;&amp; strcmp(cmd, "STATUS") == 0);

    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    KIEM("không có byte mới -&gt; trả 0", n == 0);

    KIEM("100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp", half_ok(100, 10, 9) == 1);
    KIEM("100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp", half_ok(100, 10, 12) == 0);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>The first run of the starter version (2/9 green; notice the command “SPEED 120” cut down to “D 120”):</p>
<div class="out">== Thử thách 3: DMA vòng và lệnh UART ==
  [ĐỎ  ] write_pos(16, NDTR=16) = 0
  [ĐỎ  ] write_pos(16, NDTR=9) = 7
  [ĐỎ  ] write_pos(16, NDTR=1) = 15
  IDLE 1: NDTR=10, đọc 10 byte: "LED ON"
  [ĐỎ  ] lệnh 1 = "LED ON"
  IDLE 2: NDTR=1, đọc 6 byte: "D 120"
  [ĐỎ  ] lệnh 2 = "SPEED 120"
  IDLE 3: NDTR=11, đọc 0 byte: "" (vắt qua cuối vòng)
  [ĐỎ  ] lệnh 3 = "STATUS" dù nằm vắt qua cuối vòng
  [XANH] không có byte mới -&gt; trả 0
  [ĐỎ  ] 100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp
Kết quả: 2/9 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using NDTR as a position.</strong> NDTR is the number of items left, falling from the size down to 1 and then reloading. Using it directly as an array index gives a “mirrored” wrong position (right in the middle of a lap by coincidence, wrong everywhere else). Always convert with <code>size − NDTR</code>.</p></div>

<h3>4️⃣ Challenge 4 — Reading the HardFault scene (lesson 12.5)</h3>
<p><strong>Everyday picture:</strong> a HardFault is like a road accident that leaves two things behind: a <em>report</em> (the CFSR register, each bit one kind of fault) and a <em>photo of the scene</em> (the stacked frame of eight 32-bit words the CPU saves automatically on exception entry). Knowing how to read both tells you where the program died.</p>
<p><strong>What if…?</strong> If you look up the PC address in the <code>.elf</code> file of a different firmware build than the one running, you point at the wrong function and fix the wrong place. That is why companies keep the <code>.elf</code> and <code>.map</code> of every release together with the commit id (lesson 12.5).</p>
<p><strong>Inside the chip:</strong> the stacked frame has a fixed order R0, R1, R2, R3, R12, LR, PC, xPSR, so PC is at index 6. On exception entry the LR register holds a special code EXC_RETURN; its bit 2 tells you whether the frame is on the main stack (MSP, bit equals 0) or the task stack (PSP, bit equals 1). Note: the F446 has an FPU, so once your code uses <code>float</code> you will often see EXC_RETURN = <code>0xFFFFFFE9</code> / <code>0xFFFFFFED</code> instead of <code>0xFFFFFFF9</code> / <code>0xFFFFFFFD</code>. Bit 2 still decides MSP/PSP (<code>E9</code> → MSP, <code>ED</code> → PSP), and bit 4 = 0 means the frame is the extended one that also holds FPU registers (up to 26 words, with lazy stacking). PC is still at index 6, because the 8 basic words always come first in the frame.</p>
<h4>Requirements</h4>
<ol>
<li><code>cfsr_decode</code>: write the names of the set bits of CFSR (from low bit to high, separated by commas), return how many bits are set.</li>
<li><code>frame_pc</code> and <code>frame_lr</code>: take PC and LR from the frame.</li>
<li><code>exc_return_uses_psp</code>: is the frame on PSP or MSP.</li>
<li><code>tim_ham</code> (already written): look PC up in the function map — use it to find which function failed.</li>
</ol>
<p>Goal: 10/10 GREEN. Copy into <code>04-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 4 — đọc hiện trường HardFault (bài 12.5)
// Biên dịch: cc -std=c11 -Wall -O2 -o 04-khoi-dau 04-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

typedef struct { int bit; const char *ten; } BitTen;
static const BitTen CFSR[] = {
    {0, "IACCVIOL"}, {1, "DACCVIOL"}, {7, "MMARVALID"},
    {8, "IBUSERR"}, {9, "PRECISERR"}, {10, "IMPRECISERR"}, {15, "BFARVALID"},
    {16, "UNDEFINSTR"}, {17, "INVSTATE"}, {18, "INVPC"}, {19, "NOCP"},
    {24, "UNALIGNED"}, {25, "DIVBYZERO"},
};

// ghi tên các bit đang bật (từ bit thấp đến cao), cách nhau ", "; trả số bit bật
static int cfsr_decode(uint32_t cfsr, char *out, size_t max) {
    int dem = 0;
    out[0] = '&#92;0';
    for (size_t i = 0; i &lt; sizeof CFSR / sizeof CFSR[0]; i++) {
        if (cfsr &amp; (1u &lt;&lt; (CFSR[i].bit + 1))) {        // TODO
            if (dem++) strncat(out, ", ", max - strlen(out) - 1);
            strncat(out, CFSR[i].ten, max - strlen(out) - 1);
        }
    }
    return dem;
}

// khung ngăn xếp: R0 R1 R2 R3 R12 LR PC xPSR  =&gt; PC ở chỉ số 6, LR ở chỉ số 5
static uint32_t frame_pc(const uint32_t *frame) { return frame[7]; }   // TODO
static uint32_t frame_lr(const uint32_t *frame) { return frame[5]; }

// bit 2 của EXC_RETURN: 1 = khung nằm trên PSP (task), 0 = MSP
static int exc_return_uses_psp(uint32_t exc_return) { return (exc_return &amp; 8u) != 0; }   // TODO

// bản đồ hàm giả (như tệp .map): [bắt đầu, kết thúc)
typedef struct { const char *ten; uint32_t dau, cuoi; } Ham;
static const Ham MAP[] = {
    {"main",        0x08000200u, 0x08000260u},
    {"sensor_read", 0x0800019Cu, 0x080001C0u},
    {"Reset_Handler", 0x08000100u, 0x08000140u},
};
static const char *tim_ham(uint32_t pc) {
    for (size_t i = 0; i &lt; sizeof MAP / sizeof MAP[0]; i++)
        if (pc &gt;= MAP[i].dau &amp;&amp; pc &lt; MAP[i].cuoi) return MAP[i].ten;
    return "???";
}

int main(void) {
    printf("== Thử thách 4: đọc hiện trường HardFault ==&#92;n");
    char s[128];
    int n = cfsr_decode(0x00008200u, s, sizeof s);
    printf("  CFSR=0x00008200 -&gt; %s&#92;n", s);
    KIEM("0x00008200 = PRECISERR, BFARVALID", n == 2 &amp;&amp; strcmp(s, "PRECISERR, BFARVALID") == 0);
    n = cfsr_decode(0x02000000u, s, sizeof s);
    KIEM("0x02000000 = DIVBYZERO", n == 1 &amp;&amp; strcmp(s, "DIVBYZERO") == 0);
    n = cfsr_decode(0x00020000u, s, sizeof s);
    KIEM("0x00020000 = INVSTATE", n == 1 &amp;&amp; strcmp(s, "INVSTATE") == 0);
    n = cfsr_decode(0x00000082u, s, sizeof s);
    KIEM("0x00000082 = DACCVIOL, MMARVALID", n == 2 &amp;&amp; strcmp(s, "DACCVIOL, MMARVALID") == 0);
    n = cfsr_decode(0, s, sizeof s);
    KIEM("0 = không bit nào bật", n == 0 &amp;&amp; s[0] == '&#92;0');

    const uint32_t frame[8] = { 0x60000000u, 0x2Au, 0, 0, 0, 0x08000233u, 0x080001A6u, 0x21000000u };
    printf("  PC = 0x%08X -&gt; %s&#92;n", (unsigned)frame_pc(frame), tim_ham(frame_pc(frame)));
    printf("  LR = 0x%08X -&gt; %s&#92;n", (unsigned)frame_lr(frame), tim_ham(frame_lr(frame)));
    KIEM("PC lấy đúng chỉ số 6", frame_pc(frame) == 0x080001A6u);
    KIEM("PC 0x080001A6 nằm trong sensor_read", strcmp(tim_ham(0x080001A6u), "sensor_read") == 0);
    KIEM("PC 0 không thuộc hàm nào", strcmp(tim_ham(0), "???") == 0);
    KIEM("EXC_RETURN 0xFFFFFFF9 -&gt; MSP", exc_return_uses_psp(0xFFFFFFF9u) == 0);
    KIEM("EXC_RETURN 0xFFFFFFFD -&gt; PSP", exc_return_uses_psp(0xFFFFFFFDu) == 1);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>The first run of the starter version (4/10 green; notice that PC was read as xPSR so the function cannot be found):</p>
<div class="out">== Thử thách 4: đọc hiện trường HardFault ==
  CFSR=0x00008200 -&gt; IBUSERR
  [ĐỎ  ] 0x00008200 = PRECISERR, BFARVALID
  [ĐỎ  ] 0x02000000 = DIVBYZERO
  [ĐỎ  ] 0x00020000 = INVSTATE
  [ĐỎ  ] 0x00000082 = DACCVIOL, MMARVALID
  [XANH] 0 = không bit nào bật
  PC = 0x21000000 -&gt; ???
  LR = 0x08000233 -&gt; main
  [ĐỎ  ] PC lấy đúng chỉ số 6
  [XANH] PC 0x080001A6 nằm trong sensor_read
  [XANH] PC 0 không thuộc hàm nào
  [ĐỎ  ] EXC_RETURN 0xFFFFFFF9 -&gt; MSP
  [XANH] EXC_RETURN 0xFFFFFFFD -&gt; PSP
Kết quả: 4/10 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting PC when the bus fault is “imprecise”.</strong> The PRECISERR bit means PC points at the exact faulting instruction; IMPRECISERR means the faulting instruction may already be several instructions behind. Reading PC in the second case without noticing leads you to an innocent line of code. Check which bit is set before trusting PC.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try first. If stuck, read tier 1; still stuck, tier 2; only then tier 3.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 (direction)</th><th>Tier 2 (where to suspect)</th><th>Tier 3 (near the answer)</th></tr></thead><tbody>
<tr><td>1 — registers and NVIC</td><td>The function must do two things: clear the old value, then set the new one. For priority: drop the sub part, then compare.</td><td>The two-bit mask of pin <code>pin</code> is <code>3u &lt;&lt; (pin*2)</code>. The NVIC byte uses only its four high bits.</td><td>Clear with <code>&amp; ~mask</code>, set with <code>| (mode &lt;&lt; (pin*2))</code>. BSRR: the high half resets. Group: shift right by <code>4 - preempt_bits</code> bits.</td></tr>
<tr><td>2 — clock tree</td><td>Write the steps in the order the signal travels: divide by M, multiply by N, divide by P, divide by the bus prescaler.</td><td>A timer is doubled only when the APB prescaler is greater than 1. Flash wait states rise one step per 30 MHz.</td><td>Wait states = <code>(hclk − 1) / 30 000 000</code> (integer). BRR: fraction = <code>lround((div − m) × 16)</code>; if it equals 16, increase m. Timer: divide by <code>(psc+1)(arr+1)</code>.</td></tr>
<tr><td>3 — circular DMA</td><td>Draw a ring of 16 cells and two arrows: read and write. The command lies between the arrows.</td><td>When the read index reaches the end of the buffer it must wrap to 0.</td><td>Write = <code>size − ndtr</code>. Loop: copy <code>buf[r]</code>, set <code>r = (r + 1) % size</code> until <code>r == w</code>. <code>half_ok</code> uses the same <code>half</code> on both sides.</td></tr>
<tr><td>4 — HardFault</td><td>Each bit in the table is a name; walk the table and test each bit.</td><td>The mask of bit <code>b</code> is <code>1u &lt;&lt; b</code>, not <code>b</code> or <code>b+1</code>. PC is not the last element of the frame.</td><td>PC is at <code>frame[6]</code>. EXC_RETURN: test <code>(x &amp; 4u) != 0</code> for PSP.</td></tr>
</tbody></table>

<h3>📊 Rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How to check</th></tr></thead><tbody>
<tr><td>Challenge 1: 10/10 GREEN</td><td>2</td><td>Run <code>01-khoi-dau</code> after fixing; last line shows 10/10 passed</td></tr>
<tr><td>Challenge 2: 12/12 GREEN</td><td>2</td><td>Last line shows 12/12 passed</td></tr>
<tr><td>Challenge 3: 9/9 GREEN</td><td>2</td><td>Last line shows 9/9 passed</td></tr>
<tr><td>Challenge 4: 10/10 GREEN</td><td>1.5</td><td>Last line shows 10/10 passed</td></tr>
<tr><td>Explain in words why each function was wrong in the starter (1–2 sentences per challenge)</td><td>1.5</td><td>Write it in a notes file; name the exact mechanism (clearing bits, NDTR counts down, the ×2 factor, the PC index…)</td></tr>
<tr><td>The KIEM macro and main were not edited</td><td>1</td><td>Compare with the original: only the TODO function bodies changed</td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Below are the corrected functions. If you did it differently but every test is green and you understand why, you still pass.</p>
<h4>Challenge 1</h4>
<pre><code class="language-c">// (a) đặt chế độ cho một chân: mỗi chân chiếm 2 bit trong MODER (00 vào, 01 ra, 10 AF, 11 analog)
static uint32_t moder_set(uint32_t moder, int pin, uint32_t mode) {
    return (moder &amp; ~(3u &lt;&lt; (pin * 2))) | (mode &lt;&lt; (pin * 2));
}

// (b) giá trị ghi vào BSRR: nửa thấp = bật bit, nửa cao = tắt bit
static uint32_t bsrr_make(uint16_t set_mask, uint16_t reset_mask) {
    return ((uint32_t)reset_mask &lt;&lt; 16) | set_mask;
}

// (c) phần cứng BSRR làm gì với ODR (nếu cùng một bit vừa bật vừa tắt thì BẬT thắng)
static void bsrr_write(GPIO_Gia *g, uint32_t v) {
    uint32_t set = v &amp; 0xFFFFu, rst = v &gt;&gt; 16;
    g-&gt;ODR = (g-&gt;ODR &amp; ~rst) | set;
}

// (d) mức ưu tiên 4 bit nằm ở 4 bit CAO của byte NVIC_IPR
static uint8_t nvic_ip_byte(uint8_t prio4) {
    return (uint8_t)(prio4 &lt;&lt; 4);
}

// (e) ngắt mới có chen ngang được ngắt đang chạy không? (số nhỏ = quan trọng hơn)
static int nvic_preempts(uint8_t new_prio, uint8_t cur_prio, int preempt_bits) {
    int shift = 4 - preempt_bits;               // bỏ phần "ưu tiên phụ"
    return (new_prio &gt;&gt; shift) &lt; (cur_prio &gt;&gt; shift);
}</code></pre>
<p>Bugs in the starter: <code>moder |= …</code> did not clear the two old bits, so analog (11) OR alternate function (10) stays 11; <code>bsrr_make</code> mixed both masks into the same half instead of putting the reset mask in the high half; <code>bsrr_write</code> ORed the entire 32-bit value into ODR and ignored that the high half must <em>clear</em> bits; <code>nvic_ip_byte</code> forgot to shift into the four high bits; <code>nvic_preempts</code> ignored the sub-priority part and treated two interrupts of the same group as able to preempt. Output after the fix (real):</p>
<div class="out">== Thử thách 1: bảng công tắc và ngắt ==
  [XANH] moder_set: PA5 -&gt; ra (01) trên MODER=0
  [XANH] moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước
  [XANH] moder_set: PA5 ra -&gt; vào (00)
  [XANH] bsrr_make: bật PA5, tắt PA6 = 0x00400020
  [XANH] bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041
  [XANH] bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng
  [XANH] nvic_ip_byte(5) = 0x50
  [XANH] preempt_bits=4: 4 chen được 5
  [XANH] preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen
  [XANH] preempt_bits=2: 0 chen được 5
Kết quả: 10/10 xanh</div>
<h4>Challenge 2</h4>
<pre><code class="language-c">// Tính cả cây xung nhịp. Trả về số cờ lỗi (0 = hợp lệ).
static unsigned clock_calc(double hse_hz, int M, int N, int P, int Q,
                           int ahb_div, int apb1_div, int apb2_div, Clk *c) {
    c-&gt;loi = 0;
    if (M &lt; 2 || M &gt; 63 || N &lt; 50 || N &gt; 432 || Q &lt; 2 || Q &gt; 15 ||
        !(P == 2 || P == 4 || P == 6 || P == 8)) { c-&gt;loi = E_THAM_SO; return c-&gt;loi; }
    c-&gt;vco_in  = hse_hz / M;
    c-&gt;vco_out = c-&gt;vco_in * N;
    c-&gt;sysclk  = c-&gt;vco_out / P;
    c-&gt;pll48   = c-&gt;vco_out / Q;
    c-&gt;hclk    = c-&gt;sysclk / ahb_div;
    c-&gt;pclk1   = c-&gt;hclk / apb1_div;
    c-&gt;pclk2   = c-&gt;hclk / apb2_div;
    c-&gt;tim1    = (apb2_div &gt; 1) ? 2 * c-&gt;pclk2 : c-&gt;pclk2;   // quy tắc timer x2
    c-&gt;tim2    = (apb1_div &gt; 1) ? 2 * c-&gt;pclk1 : c-&gt;pclk1;
    c-&gt;flash_ws = (int)(((uint32_t)c-&gt;hclk - 1u) / 30000000u); // 2,7–3,6 V: mỗi 30 MHz thêm 1 WS
    if (c-&gt;vco_in &lt; 1e6 - 1 || c-&gt;vco_in &gt; 2e6 + 1)    c-&gt;loi |= E_VCO_IN;
    if (c-&gt;vco_out &lt; 100e6 - 1 || c-&gt;vco_out &gt; 432e6 + 1) c-&gt;loi |= E_VCO_OUT;
    if (c-&gt;sysclk &gt; 180e6 + 1) c-&gt;loi |= E_SYSCLK;
    if (c-&gt;pclk1 &gt; 45e6 + 1)   c-&gt;loi |= E_PCLK1;
    if (c-&gt;pclk2 &gt; 90e6 + 1)   c-&gt;loi |= E_PCLK2;
    return c-&gt;loi;
}

// USARTDIV = pclk / (16 * baud); BRR = (phần nguyên &lt;&lt; 4) | (phần lẻ * 16, làm tròn). OVER8 = 0.
static uint16_t uart_brr(double pclk, double baud) {
    double div = pclk / (16.0 * baud);
    uint32_t m = (uint32_t)div;
    uint32_t f = (uint32_t)lround((div - m) * 16.0);
    if (f == 16) { m++; f = 0; }                 // làm tròn tràn sang phần nguyên
    return (uint16_t)((m &lt;&lt; 4) | f);
}

// tần số tràn của timer: f = clk / ((PSC+1) * (ARR+1))
static double tim_hz(double clk, uint32_t psc, uint32_t arr) {
    return clk / ((double)(psc + 1) * (double)(arr + 1));
}</code></pre>
<p>Bugs in the starter: the timer clock was not doubled when the APB prescaler is above 1; Flash was divided by 30 MHz as a floating-point number, so 180 MHz gave 6 instead of 5; P was not checked; BRR truncated the fraction; <code>tim_hz</code> forgot to add 1 to PSC and ARR (the real counts are PSC+1 and ARR+1). Output after the fix (real):</p>
<div class="out">== Thử thách 2: cây xung nhịp STM32F446RE ==
  180 MHz: VCO 360 MHz, SYSCLK 180, PCLK1 45, PCLK2 90, TIM2 90, TIM1 180, WS 5
  [XANH] 180 MHz hợp lệ (0 lỗi)
  [XANH] 180 MHz: SYSCLK = 180 MHz
  [XANH] 180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)
  [XANH] 180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)
  [XANH] 180 MHz: cần 5 chu kỳ chờ Flash
  [XANH] 168 MHz + PLL48 = 48 MHz đúng cho USB
  [XANH] HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN
  [XANH] APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1
  [XANH] P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số
  [XANH] BRR: USART2 45 MHz, 57600 baud = 0x030D
  [XANH] BRR: 16 MHz, 115200 baud = 0x008B
  [XANH] timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz
Kết quả: 12/12 xanh</div>
<h4>Challenge 3</h4>
<pre><code class="language-c">// vị trí DMA đang ghi tới (ô tiếp theo sẽ được ghi)
static size_t ring_write_pos(size_t size, size_t ndtr) {
    return size - ndtr;
}

// lấy các byte MỚI từ read_pos tới write_pos (có vòng), cập nhật read_pos; trả số byte
static size_t ring_extract(const uint8_t *buf, size_t size, size_t ndtr,
                           size_t *read_pos, char *out, size_t out_max) {
    size_t w = ring_write_pos(size, ndtr), r = *read_pos, n = 0;
    while (r != w &amp;&amp; n + 1 &lt; out_max) {
        out[n++] = (char)buf[r];
        r = (r + 1) % size;                    // chạm cuối thì quay về 0
    }
    out[n] = '&#92;0';
    *read_pos = r;
    return n;
}

// xử lý tung nửa bộ đệm: đủ thời gian không? (so sánh số nguyên micro giây)
static int half_ok(unsigned size, unsigned sample_us, unsigned cpu_us) {
    unsigned half = size / 2;
    return half * cpu_us &lt;= half * sample_us;
}</code></pre>
<p>Bugs in the starter: NDTR was used directly as the position; there was no wrap-around at the end, so a command straddling the end was lost; <code>half_ok</code> compared a whole buffer against half the time. Output after the fix (real):</p>
<div class="out">== Thử thách 3: DMA vòng và lệnh UART ==
  [XANH] write_pos(16, NDTR=16) = 0
  [XANH] write_pos(16, NDTR=9) = 7
  [XANH] write_pos(16, NDTR=1) = 15
  IDLE 1: NDTR=10, đọc 6 byte: "LED ON"
  [XANH] lệnh 1 = "LED ON"
  IDLE 2: NDTR=1, đọc 9 byte: "SPEED 120"
  [XANH] lệnh 2 = "SPEED 120"
  IDLE 3: NDTR=11, đọc 6 byte: "STATUS" (vắt qua cuối vòng)
  [XANH] lệnh 3 = "STATUS" dù nằm vắt qua cuối vòng
  [XANH] không có byte mới -&gt; trả 0
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp
Kết quả: 9/9 xanh</div>
<h4>Challenge 4</h4>
<pre><code class="language-c">// ghi tên các bit đang bật (từ bit thấp đến cao), cách nhau ", "; trả số bit bật
static int cfsr_decode(uint32_t cfsr, char *out, size_t max) {
    int dem = 0;
    out[0] = '&#92;0';
    for (size_t i = 0; i &lt; sizeof CFSR / sizeof CFSR[0]; i++) {
        if (cfsr &amp; (1u &lt;&lt; CFSR[i].bit)) {
            if (dem++) strncat(out, ", ", max - strlen(out) - 1);
            strncat(out, CFSR[i].ten, max - strlen(out) - 1);
        }
    }
    return dem;
}

// khung ngăn xếp: R0 R1 R2 R3 R12 LR PC xPSR  =&gt; PC ở chỉ số 6, LR ở chỉ số 5
static uint32_t frame_pc(const uint32_t *frame) { return frame[6]; }

// bit 2 của EXC_RETURN: 1 = khung nằm trên PSP (task), 0 = MSP
static int exc_return_uses_psp(uint32_t exc_return) { return (exc_return &amp; 4u) != 0; }</code></pre>
<p>Bugs in the starter: the mask was off by one bit (<code>bit + 1</code>) so every name was wrong; the last frame element (xPSR) was taken as PC; bit 3 was tested instead of bit 2 of EXC_RETURN. Output after the fix (real):</p>
<div class="out">== Thử thách 4: đọc hiện trường HardFault ==
  CFSR=0x00008200 -&gt; PRECISERR, BFARVALID
  [XANH] 0x00008200 = PRECISERR, BFARVALID
  [XANH] 0x02000000 = DIVBYZERO
  [XANH] 0x00020000 = INVSTATE
  [XANH] 0x00000082 = DACCVIOL, MMARVALID
  [XANH] 0 = không bit nào bật
  PC = 0x080001A6 -&gt; sensor_read
  LR = 0x08000233 -&gt; main
  [XANH] PC lấy đúng chỉ số 6
  [XANH] PC 0x080001A6 nằm trong sensor_read
  [XANH] PC 0 không thuộc hàm nào
  [XANH] EXC_RETURN 0xFFFFFFF9 -&gt; MSP
  [XANH] EXC_RETURN 0xFFFFFFFD -&gt; PSP
Kết quả: 10/10 xanh</div>

<h3>🚀 Stretch challenges (for those who want to go further)</h3>
<ul>
<li>Add a priority-bits parameter to <code>nvic_ip_byte</code> so it also works for the F0/G0 families (only 2 priority bits, lesson 12.1) and the F4 (4 bits).</li>
<li>Write a loop that tries every M (2–63), N (50–432) and P for an 8 MHz HSE to find <em>all</em> configurations giving SYSCLK = 168 MHz with PLL48 exactly 48 MHz; count how many valid configurations exist (count with the program, do not guess).</li>
<li>Add to <code>ring_extract</code> a counter of the total bytes written so it can detect that DMA has gone more than one lap ahead of the read pointer (overrun).</li>
<li>Rewrite the frame reader of the milestone (06-them.mjs) so it survives a frame split across two data chunks.</li>
</ul>

<h3>🛠 Project milestone 12 — The STM32 file for your topic: clock, interrupt priority, DMA and the scene of a fault</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">lesson 0.8</a>. The table says what it means for each suggested topic; a self-chosen topic follows the same requirements — if one does not fit, write in the README which part of your topic practises that skill instead. No board yet? No problem: everything below runs on your computer.</p>
<h4>✅ Required</h4>
<ol>
<li><code>docs/clock-plan.md</code>: the clock tree for the board you plan to use, <em>computed by a program</em> (your <code>clock_calc</code>): SYSCLK, PCLK1/2, timer clocks, Flash wait states, and the frequency of the main timer/UART in your topic. Include one deliberately wrong configuration and the error the program reports.</li>
<li><code>docs/ngat.md</code>: a table of at least three interrupts of your topic (name, priority, reason) and two <code>nvic_preempts</code> tests (one that preempts, one that does not).</li>
<li><code>docs/dma.md</code> with a program: one data stream of your topic through a ring buffer; compute the half-buffer deadline with <em>stated assumptions</em>; include at least one test for a frame/command straddling the end of the ring.</li>
<li><code>docs/fault.md</code>: one HardFault case (EXAMPLE values you choose, stated as not measured from a chip), decoded with <code>cfsr_decode</code> and looked up with a function map.</li>
<li>One test file that runs on your computer and prints “X/X xanh”.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul>
<li>A Node.js side that reads CRC-protected frames from a serial port (like 06-them.mjs below) and inserts them into your PostgreSQL.</li>
<li>Run an extended version of the Wokwi sketch in the 🔌 section with a command of your own topic.</li>
</ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>The pedestrian button on an external interrupt; a priority table for the button, the 1 ms tick and the UART log; compute PSC/ARR for the 1 ms tick from the clock tree</td></tr>
<tr><td>Mini elevator</td><td>Limit switch and emergency stop with the highest priority; compute PSC/ARR for the stepper pulses; one sample HardFault case</td></tr>
<tr><td>Code + card door lock</td><td>Commands from a card reader/PC enter a ring buffer, split when the UART goes idle; test a command that wraps around the ring</td></tr>
<tr><td>Weather / air-quality station</td><td>Read the ADC with DMA into a ring buffer and compute the deadline; send a CRC frame to Node.js</td></tr>
<tr><td>Smart home</td><td>Switch an isolated relay module with BSRR (atomic); door-sensor interrupt; simulation only, never wire mains electricity yourself</td></tr>
<tr><td>Line-following / obstacle-avoiding car</td><td>Compute PSC/ARR for the motor PWM; sensor array through ADC + DMA; encoder interrupt with high priority</td></tr>
<tr><td>Two-wheeled self-balancing robot</td><td>A PID loop in a fixed-period timer interrupt with the top priority; compute the deadline from the period; test the calculation functions</td></tr>
<tr><td>Mini self-driving car</td><td>Steering commands from a computer/camera through UART + DMA; emergency-stop interrupt with the top priority; record the fault scene</td></tr>
<tr><td>IoT device fleet with OTA</td><td>CRC-protected data frames between device and gateway; a HardFault handler that saves PC/CFSR to report to the server</td></tr>
</tbody></table>
<h4>▶️ Minimal working example — sample topic “Vibration logger for a water pump”</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. Every number below is an <strong>example with assumptions</strong>: an 8 MHz HSE crystal (bypass mode from the ST-Link), 4000 Hz sampling, a 256-sample buffer, 2 µs of CPU work per sample, and a vibration signal the program generates itself (a 50 Hz wave plus pseudo-noise). The programs were run for REAL on a computer; the output is pasted unchanged.</p>
<div class="callout danger"><p><strong>Electrical safety.</strong> A real pump usually runs on 220 V mains, which can kill. In this lesson you work only with <em>signals</em> (simulated data) and do not wire anything to a pump. If you later attach a vibration sensor to a real pump housing, ask a qualified person and mount it only on the outside; never connect a microcontroller pin directly to a motor or relay (always use a buffer stage or an isolated module).</p></div>
<p>The sample's data passes through these layers, from sensor to your database:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PostgreSQL + Node.js</span><span class="lz-v">Store the readings, draw charts, raise an alarm over a threshold (lesson 13.x).</span></div>
<div class="lz-layer"><span class="lz-k">UART frame with CRC</span><span class="lz-v">8 bytes per half buffer: AA 55, length, two 16-bit numbers, CRC-8.</span></div>
<div class="lz-layer"><span class="lz-k">CPU processes each half buffer</span><span class="lz-v">Computes amplitude and RMS in the HT/TC interrupt; deadline 32 ms.</span></div>
<div class="lz-layer"><span class="lz-k">DMA copies ADC into the ring buffer</span><span class="lz-v">No CPU cost per sample; NDTR counts down.</span></div>
<div class="lz-layer"><span class="lz-k">TIM2 triggers the ADC at 4000 Hz</span><span class="lz-v">A 90 MHz clock divided by PSC and ARR from the clock tree.</span></div>
</div>
<pre><code class="language-c">// Mốc dự án 12 — VÍ DỤ MẪU: "Bộ ghi rung cho máy bơm" trên STM32F446RE (NUCLEO-F446RE).
// Toàn bộ chạy trên máy tính: tính kế hoạch xung nhịp/DMA/UART rồi phân tích hai nửa bộ đệm.
// Biên dịch: cc -std=c11 -Wall -O2 -o 05-mau-moc 05-mau-moc.c -lm
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

#define PI 3.14159265358979323846
#define N_BUF 256                 // bộ đệm DMA vòng: 256 mẫu 16 bit
#define FS_HZ 4000u               // tần số lấy mẫu mục tiêu

static uint8_t crc8(const uint8_t *p, int n) {            // CRC-8, đa thức 0x07, khởi đầu 0
    uint8_t c = 0;
    for (int i = 0; i &lt; n; i++) {
        c ^= p[i];
        for (int b = 0; b &lt; 8; b++) c = (c &amp; 0x80) ? (uint8_t)((c &lt;&lt; 1) ^ 0x07) : (uint8_t)(c &lt;&lt; 1);
    }
    return c;
}

static uint32_t lcg = 12345u;                              // nhiễu giả, lặp lại được
static int noise(void) { lcg = lcg * 1103515245u + 12345u; return (int)((lcg &gt;&gt; 16) % 41u) - 20; }

static void fill_signal(uint16_t *buf, int n0, int n, double amp) {   // ADC 12 bit, trung tâm 2048
    for (int i = 0; i &lt; n; i++) {
        double t = (double)(n0 + i) / FS_HZ;
        double v = 2048.0 + amp * sin(2 * PI * 50.0 * t) + noise();
        buf[i] = (uint16_t)(v &lt; 0 ? 0 : v &gt; 4095 ? 4095 : v + 0.5);
    }
}

static void analyse_half(const uint16_t *h, int n, uint16_t *p2p, uint16_t *rms) {
    uint16_t lo = 65535, hi = 0; double sum = 0, sq = 0;
    for (int i = 0; i &lt; n; i++) { if (h[i] &lt; lo) lo = h[i]; if (h[i] &gt; hi) hi = h[i]; sum += h[i]; }
    double mean = sum / n;
    for (int i = 0; i &lt; n; i++) sq += (h[i] - mean) * (h[i] - mean);
    *p2p = (uint16_t)(hi - lo);
    *rms = (uint16_t)(sqrt(sq / n) + 0.5);
}

int main(void) {
    printf("== 1. Kế hoạch xung nhịp (ví dụ: HSE 8 MHz Bypass từ ST-Link) ==&#92;n");
    double hse = 8e6; int M = 4, N = 180, P = 2;
    double sysclk = hse / M * N / P, pclk1 = sysclk / 4, tim2 = 2 * pclk1;   // APB1/4 =&gt; timer x2
    printf("SYSCLK = %.0f MHz, PCLK1 = %.0f MHz, TIM2 = %.0f MHz&#92;n", sysclk / 1e6, pclk1 / 1e6, tim2 / 1e6);
    uint32_t psc = 89, arr = (uint32_t)(tim2 / (psc + 1) / FS_HZ) - 1;
    printf("TIM2: PSC=%u, ARR=%u -&gt; TRGO %.2f Hz (kích ADC)&#92;n", (unsigned)psc, (unsigned)arr, tim2 / ((psc + 1.0) * (arr + 1.0)));

    printf("== 2. Lịch DMA ==&#92;n");
    int half = N_BUF / 2;
    double half_ms = 1000.0 * half / FS_HZ;
    double cpu_us_per_sample = 2.0;                        // GIẢ ĐỊNH ví dụ: hàm phân tích tốn 2 µs/mẫu
    double need_ms = half * cpu_us_per_sample / 1000.0;
    printf("Bộ đệm %d mẫu = %d byte; nửa bộ đệm %d mẫu đầy sau %.1f ms&#92;n", N_BUF, N_BUF * 2, half, half_ms);
    printf("CPU cần %.3f ms mỗi nửa (giả định %.1f µs/mẫu) -&gt; chiếm %.2f%% hạn chót %s&#92;n",
           need_ms, cpu_us_per_sample, 100.0 * need_ms / half_ms, need_ms &lt; half_ms ? "(kịp)" : "(KHÔNG kịp)");

    printf("== 3. Băng thông UART 115200 8N1 ==&#92;n");
    double uart_bps = 115200.0 / 10.0;                     // 10 bit/byte: start + 8 + stop
    double raw_bps = FS_HZ * 2.0;
    double frames_per_s = (double)FS_HZ / half;
    int frame_len = 2 + 1 + 4 + 1;                         // AA 55 | len | p2p(2) rms(2) | crc
    printf("Dữ liệu thô: %.0f byte/s (%.0f%% đường truyền)&#92;n", raw_bps, 100.0 * raw_bps / uart_bps);
    printf("Khung tóm tắt %d byte x %.2f khung/s = %.1f byte/s (%.2f%% đường truyền)&#92;n",
           frame_len, frames_per_s, frame_len * frames_per_s, 100.0 * frame_len * frames_per_s / uart_bps);

    printf("== 4. Phân tích hai nửa bộ đệm ==&#92;n");
    const double bien_do[2] = { 300.0, 900.0 };           // bơm tốt / bơm rung mạnh (ví dụ)
    const char *ten[2] = { "bơm bình thường", "ổ bi mòn (rung mạnh)" };
    for (int k = 0; k &lt; 2; k++) {
        uint16_t buf[N_BUF], p2p, rms;
        fill_signal(buf, 0, N_BUF, bien_do[k]);
        analyse_half(buf, half, &amp;p2p, &amp;rms);
        uint8_t f[8] = { 0xAA, 0x55, 4, (uint8_t)(p2p &amp; 0xFF), (uint8_t)(p2p &gt;&gt; 8), (uint8_t)(rms &amp; 0xFF), (uint8_t)(rms &gt;&gt; 8), 0 };
        f[7] = crc8(&amp;f[2], 5);
        printf("%-22s p2p=%4u rms=%4u (%.0f mV) -&gt; %s&#92;n", ten[k], p2p, rms, rms * 3300.0 / 4095.0, rms &gt; 400 ? "BÁO ĐỘNG" : "bình thường");
        printf("  khung gửi PC:");
        for (int i = 0; i &lt; 8; i++) printf(" %02X", f[i]);
        printf("&#92;n");
    }
    return 0;
}</code></pre>
<div class="out">== 1. Kế hoạch xung nhịp (ví dụ: HSE 8 MHz Bypass từ ST-Link) ==
SYSCLK = 180 MHz, PCLK1 = 45 MHz, TIM2 = 90 MHz
TIM2: PSC=89, ARR=249 -&gt; TRGO 4000.00 Hz (kích ADC)
== 2. Lịch DMA ==
Bộ đệm 256 mẫu = 512 byte; nửa bộ đệm 128 mẫu đầy sau 32.0 ms
CPU cần 0.256 ms mỗi nửa (giả định 2.0 µs/mẫu) -&gt; chiếm 0.80% hạn chót (kịp)
== 3. Băng thông UART 115200 8N1 ==
Dữ liệu thô: 8000 byte/s (69% đường truyền)
Khung tóm tắt 8 byte x 31.25 khung/s = 250.0 byte/s (2.17% đường truyền)
== 4. Phân tích hai nửa bộ đệm ==
bơm bình thường   p2p= 627 rms= 198 (160 mV) -&gt; bình thường
  khung gửi PC: AA 55 04 73 02 C6 00 C2
ổ bi mòn (rung mạnh) p2p=1820 rms= 597 (481 mV) -&gt; BÁO ĐỘNG
  khung gửi PC: AA 55 04 1C 07 55 02 55</div>
<p>Reading the result: an 8 MHz HSE with M=4, N=180, P=2 gives 180 MHz; APB1 is divided by 4 so PCLK1 = 45 MHz and the APB1 timer clock = 90 MHz (×2). With PSC=89 the timer counts at 1 MHz; ARR=249 gives exactly 4000 Hz to trigger the ADC. Half the buffer (128 samples) fills in 32 ms and the CPU needs about 0.256 ms, so there is plenty of margin. Sending raw data would take most of a 115200 UART link, while sending summary frames (8 bytes, 31.25 frames per second) takes only a very small part. The two hex frames at the end are what the computer will receive; the next step is the Node.js side that reads them:</p>
<pre><code class="language-javascript">// Mốc 12 — phía máy tính (Node.js): đọc dòng byte UART từ STM32, tìm khung AA 55, kiểm CRC-8, tự đồng bộ lại.
// Chạy: node 06-them.mjs
const crc8 = (bytes) =&gt; {
  let c = 0;
  for (const b of bytes) { c ^= b; for (let i = 0; i &lt; 8; i++) c = (c &amp; 0x80) ? ((c &lt;&lt; 1) ^ 0x07) &amp; 0xFF : (c &lt;&lt; 1) &amp; 0xFF; }
  return c;
};
const hex = (a) =&gt; [...a].map((b) =&gt; b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
const dungKhung = (p2p, rms) =&gt; {
  const f = [0xAA, 0x55, 4, p2p &amp; 0xFF, p2p &gt;&gt; 8, rms &amp; 0xFF, rms &gt;&gt; 8];
  f.push(crc8(f.slice(2)));
  return f;
};

// 1) kiểm chéo với chương trình C (05-mau-moc.c): cùng số liệu phải ra cùng byte
const tuC = { 'bình thường': 'AA 55 04 73 02 C6 00 C2', 'báo động': 'AA 55 04 1C 07 55 02 55' };
console.log('== Kiểm chéo C &lt;-&gt; Node.js ==');
for (const [ten, p2p, rms] of [['bình thường', 627, 198], ['báo động', 1820, 597]]) {
  const js = hex(dungKhung(p2p, rms));
  console.log(&#96;&#36;{ten}: Node.js &#36;{js} | C &#36;{tuC[ten]} | &#36;{js === tuC[ten] ? 'KHỚP' : 'LỆCH'}&#96;);
}

// 2) dòng byte "bẩn": rác đầu dòng, một khung hỏng CRC, một khung hoàn chỉnh sau đó
const luong = [0x00, 0x13, ...dungKhung(627, 198), 0x7E, ...dungKhung(1820, 597)];
luong[luong.indexOf(0x7E) - 3] ^= 0x10;           // làm hỏng một bit trong khung thứ nhất
const ketQua = [];
let i = 0, rac = 0, hong = 0;
while (i &lt; luong.length) {
  if (luong[i] === 0xAA &amp;&amp; luong[i + 1] === 0x55 &amp;&amp; i + 3 &lt;= luong.length) {
    const len = luong[i + 2], het = i + 3 + len + 1;
    if (het &lt;= luong.length) {
      const body = luong.slice(i + 2, het - 1);
      if (crc8(body) === luong[het - 1]) {
        ketQua.push({ p2p: body[1] | (body[2] &lt;&lt; 8), rms: body[3] | (body[4] &lt;&lt; 8) });
        i = het; continue;
      }
      hong++; i += 2; continue;                    // CRC sai: bỏ 2 byte đầu, tìm AA 55 kế tiếp
    }
  }
  rac++; i++;
}
console.log('== Đọc dòng byte UART có nhiễu ==');
console.log(&#96;tổng &#36;{luong.length} byte | khung đúng: &#36;{ketQua.length} | khung hỏng CRC: &#36;{hong} | byte rác bỏ qua: &#36;{rac}&#96;);
for (const k of ketQua) console.log(&#96;khung đúng: p2p=&#36;{k.p2p} rms=&#36;{k.rms} -&gt; &#36;{k.rms &gt; 400 ? 'BÁO ĐỘNG' : 'bình thường'}&#96;);</code></pre>
<div class="out">== Kiểm chéo C &lt;-&gt; Node.js ==
bình thường: Node.js AA 55 04 73 02 C6 00 C2 | C AA 55 04 73 02 C6 00 C2 | KHỚP
báo động: Node.js AA 55 04 1C 07 55 02 55 | C AA 55 04 1C 07 55 02 55 | KHỚP
== Đọc dòng byte UART có nhiễu ==
tổng 19 byte | khung đúng: 1 | khung hỏng CRC: 1 | byte rác bỏ qua: 9
khung đúng: p2p=1820 rms=597 -&gt; BÁO ĐỘNG</div>
<p>The hex values of the C program and of Node.js match (a cross-check between two languages), showing that both sides compute CRC-8 the same way. The part that reads the “dirty” byte stream skips garbage, rejects frames with a bad CRC and re-synchronises on the next good frame — lessons 10.1 and 12.4 taught the ideas of framing and splitting commands.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li>The five required items are in the repo; the numbers in <code>docs/clock-plan.md</code> were printed by a program (not typed by hand).</li>
<li>Each item has a “deliberately wrong” case that the program catches (a red line or an error flag) and that turns green after the fix.</li>
<li>The interrupt table gives a reason for every priority level, not only a number.</li>
<li>Every assumption (µs per sample, sampling rate…) is stated as an assumption.</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone (for example tag <code>moc-12</code>)</li><li>screenshot of the test program output and the interrupt table</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>The STM32 part needs a board or a specialised simulator; here we try the <em>idea</em> of Challenge 3 on Wokwi with an Arduino UNO: the Arduino Serial library keeps a ring buffer in RAM filled by the UART receive interrupt (playing the part of DMA in spirit), and the code below waits for the UART to be “idle” for 20 ms to know a command has ended (playing the part of the IDLE flag). Wokwi runs a new project without logging in: open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>.</p>
<table><thead><tr><th>Part · pin</th><th>Connect to</th></tr></thead><tbody>
<tr><td>UNO pin 8</td><td>220 Ω resistor</td></tr>
<tr><td>Other end of the resistor</td><td>LED · anode (positive leg)</td></tr>
<tr><td>LED · cathode (negative leg)</td><td>UNO GND</td></tr>
</tbody></table>
<p>If you leave out the resistor, on a real board the LED and the microcontroller pin can be destroyed (the ATmega328P datasheet rev. 7810D gives 40 mA as the absolute maximum per pin). Paste this code into <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: nhận lệnh UART theo kiểu "đợi hết lời" (giống cờ IDLE của STM32 ở bài 12.4).
// Thư viện Serial của Arduino đã có sẵn bộ đệm vòng do ngắt UART lấp đầy (giống DMA về ý tưởng).
const uint8_t LED_PIN = 8;          // LED + điện trở 220 ohm nối chân 8
const uint8_t BUF = 24;
char cmd[BUF];
uint8_t n = 0;
unsigned long lastByteMs = 0;

void xuLy(const char *s) {
  if (strcmp(s, "LED ON") == 0) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println(F("OK: den bat"));
  } else if (strcmp(s, "LED OFF") == 0) {
    digitalWrite(LED_PIN, LOW);
    Serial.println(F("OK: den tat"));
  } else if (strcmp(s, "STATUS") == 0) {
    Serial.print(F("LED="));
    Serial.println(digitalRead(LED_PIN));
  } else {
    Serial.println(F("ERR: lenh la"));
  }
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("San sang. Go: LED ON | LED OFF | STATUS"));
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '&#92;r' || c == '&#92;n') continue;       // bỏ ký tự xuống dòng
    if (n &lt; BUF - 1) cmd[n++] = c;
    lastByteMs = millis();
  }
  if (n &gt; 0 &amp;&amp; millis() - lastByteMs &gt;= 20) {   // 20 ms không có byte mới = "IDLE"
    cmd[n] = '&#92;0';
    xuLy(cmd);
    n = 0;
  }
}</code></pre>
<p>(This code runs on Wokwi or a real board — see 🔌; the idea of splitting commands when the line goes quiet is the same as in demo 03 above. This lesson has not yet run it on Wokwi.)</p>
<div class="callout ok"><p><strong>You will see (expected):</strong> after you press run, the Serial window shows “San sang. Go: LED ON | LED OFF | STATUS”. Type <code>LED ON</code> and send: the LED lights and “OK: den bat” appears. Type <code>STATUS</code>: “LED=1” appears. Type <code>LED OFF</code>: the LED goes out and “OK: den tat” appears. Type any other command: “ERR: lenh la” appears. 20 ms is about 19 times the duration of one byte (a byte is 10 bits, about 1.04 ms at 9600 baud), enough to know the sender has finished.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Calculation logic (clock tree, frame splitting, fault decoding) is written as pure functions and tested on a computer in a continuous-integration (CI) system on every push; the code that touches hardware is tested separately on a real board.</li>
<li>Schematic and firmware reviews include a clock table and an interrupt-priority table: the reviewer asks “why is this interrupt above that one”, and the answer must live in the documentation, not in one person’s head.</li>
<li>Rule sets such as MISRA C and static-analysis tools are used to catch mistakes like shifting signed numbers or lossy casts — the same family of bug as Ariane 5 above.</li>
<li>Every release stores the <code>.elf</code>, the <code>.map</code> and the commit id; the HardFault handler saves PC, LR and CFSR and reports to the server on the next boot — for you as a Node.js developer this is an endpoint that collects crash logs (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">lesson 14.4</a>).</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>“Why is <code>GPIOA-&gt;MODER |= (1 &lt;&lt; 16)</code> not guaranteed to set the mode?”</strong> Each pin has two bits; if the old bits are not 00, OR only adds a bit and does not bring the value to 01. Clear both bits with a mask first, then set; write constants with the <code>u</code> suffix.</li>
<li><strong>“How do you know how far DMA has written in a ring buffer?”</strong> Read NDTR (items left, counting down) and subtract it from the size; compare with the CPU read position to find the new bytes; handle wrap-around and the half-buffer deadline.</li>
<li><strong>“The board hits a HardFault — what do you read first?”</strong> HFSR and CFSR for the kind of fault, BFAR if its valid flag is set; decide whether the frame is on MSP or PSP; take PC and LR; look PC up in the correct-version <code>.elf</code> using the function map or <code>arm-none-eabi-addr2line</code>.</li>
</ul>

<h3>Related knowledge and next lessons</h3>
<ul>
<li>Revisit the concepts: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 NVIC</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3 clock tree</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 DMA</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5 SWD debugging</a>.</li>
<li>Quick check of the chapter: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-7-quiz">lesson 12.7</a>. The next chapter takes data to the cloud: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">13.1 MQTT</a>.</li>
<li>Debugging in general: <a href="/courses/debug-co-phuong-phap">the methodical debugging course</a>; for your Node.js server side: <a href="/courses/nodejs">the Node.js course</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>01-khoi-dau.c</code> through <code>04-khoi-dau.c</code>, run all four and note the starting red scores (4/10, 5/12, 2/9, 4/10). Fix each TODO function until all four are green.</li>
<li>In <code>02-khoi-dau.c</code> (after fixing), add to <code>main</code> a call <code>clock_calc(25e6, 25, 192, 2, 4, 1, 4, 2, &amp;c)</code> and print the return value, <code>c.sysclk</code>, <code>c.pll48</code> and <code>c.flash_ws</code>.</li>
<li>In <code>03-khoi-dau.c</code> (after fixing), call <code>dma_feed</code> with the string “STATUS”, then call <code>ring_extract</code> twice in a row with <code>out_max</code> equal to 4.</li>
<li>In <code>04-khoi-dau.c</code> (after fixing), call <code>cfsr_decode(0x00000100u, s, sizeof s)</code> and print <code>s</code>.</li>
</ol><p><strong>Done when:</strong> every program reports N/N tests passed, with N equal to its number of tests; step 2 prints return value 0 (no error), SYSCLK = 96 MHz, PLL48 = 48 MHz and 3 Flash wait states; step 3 returns 3 bytes “STA” the first time and 3 bytes “TUS” the second time; step 4 prints “IBUSERR”.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Unit test</span><span class="v">A small program that calls one function with known input and compares the result with the correct answer.</span></div>
<div class="kv"><span class="k">MODER (pin mode register)</span><span class="v">Two bits per pin: 00 input, 01 output, 10 alternate function, 11 analog.</span></div>
<div class="kv"><span class="k">BSRR (bit set/reset register)</span><span class="v">Write the low half to set and the high half to reset exactly the chosen pins, with no read-modify-write.</span></div>
<div class="kv"><span class="k">Preempt</span><span class="v">A new interrupt interrupts the running one when its preempt-priority part is smaller.</span></div>
<div class="kv"><span class="k">PLL (phase-locked loop)</span><span class="v">A circuit that multiplies a small reference clock up and divides it into beats for each block.</span></div>
<div class="kv"><span class="k">Ring buffer</span><span class="v">An array with a write pointer and a read pointer that wrap to the start at the end.</span></div>
<div class="kv"><span class="k">NDTR (number of data to transfer)</span><span class="v">The DMA register counting down the items not yet moved; write position equals size minus NDTR.</span></div>
<div class="kv"><span class="k">HardFault</span><span class="v">A Cortex-M exception raised when the CPU meets a serious error; CFSR tells the exact kind.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>To change a pin mode you must clear the two old bits before setting the new ones; to change several pins safely, write BSRR instead of read-modify-write on ODR.</li>
<li>NVIC priority lives in the high bits of the byte, a smaller number is more important, and only the “preempt” part decides who may interrupt whom.</li>
<li>The clock tree has hard limits on each branch; a timer doubles its clock when the APB prescaler is above 1, and Flash needs extra wait states as frequency rises.</li>
<li>NDTR counts down, so the position DMA has written to is size minus NDTR; always handle wrap-around and the half-buffer deadline.</li>
<li>Read a HardFault with CFSR for the kind of fault, the stacked frame for PC, and the correct-version .elf for the line of code.</li>
<li>Write firmware logic as pure functions and test them on a computer: the cheapest way to catch bugs before touching hardware.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (ST, GitHub)</span><span class="lc-sub">Official source of HAL, LL and examples for STM32F4; read it to compare the register and function names used in chapter 12.</span></span>
</a>
<a class="link-card" href="https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">UM1724 — STM32 Nucleo-64 boards user manual</span><span class="lc-sub">Pins, clock sources and ST-Link circuit of the NUCLEO-F446RE board.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report</span><span class="lc-sub">The official account of the 1996 self-destruction caused by a conversion overflow.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — GDB debugging</span><span class="lc-sub">How to pause, step and watch variables in a Wokwi simulation when you extend the 🔌 section.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.6 · 🧪 Lab chương 12 + 🛠 Mốc dự án 12</span>
<h2>Bốn lỗi STM32 trong một đêm: sửa bốn nhóm hàm C cho tới khi XANH, rồi áp vào dự án của bạn</h2>
<p class="lead">Bài này gom cả Chương 12 — thanh ghi và NVIC, cây xung nhịp, DMA, HardFault — thành một bài lab chạy ngay trên máy tính, không cần board. Bạn sẽ thấy bốn chương trình kiểm thử ĐỎ, sửa từng hàm cho tới khi XANH, rồi làm Mốc dự án 12 cho đề tài của chính bạn.</p>

<h3>🎯 Bối cảnh: nhóm đồ án đổi từ Arduino UNO sang Nucleo-F446RE và dính bốn lỗi trong một đêm</h3>
<p>↪ <em>Đã học ở IOT102</em>: bạn đã nhìn thấy chip bên trong ATmega328 ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2 (Bên trong ATmega328)</a>, làm đúng nhịp bằng ngắt định thời ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>, gửi lệnh xuống board qua Serial ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-serial-sau">IOT102 7.3</a>, và dựng-kiểm thử-bảo vệ đồ án ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 11.3</a>. Chương 12 đưa những việc đó xuống mức thanh ghi trên một chip ARM Cortex-M. Bài lab này kiểm xem bạn đã làm chủ được mức đó chưa.</p>
<p><strong>Tình huống giả định</strong> (do người soạn đặt ra để luyện tập, không phải sự kiện có thật): một nhóm bốn bạn làm đồ án “Bộ ghi rung cho máy bơm”. Họ chuyển từ Arduino UNO sang board NUCLEO-F446RE vì cần lấy mẫu nhanh hơn và gửi dữ liệu lên máy tính. Đêm trước buổi demo, bốn lỗi xảy ra cùng lúc — mỗi lỗi ứng với một bài của Chương 12:</p>
<ol>
<li><strong>Chân im lặng và ngắt chen nhau (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1</a> + <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a>):</strong> chân PA8 đáng ra xuất xung nhưng không có gì, vì mã chỉ “bật thêm” bit vào <code>MODER</code> mà không xoá hai bit cũ; nút dừng khẩn thì cùng mức ưu tiên với ngắt UART nên phải chờ nhau.</li>
<li><strong>Xung nhịp tính sai (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a>):</strong> UART in ra chữ rác vì tính tốc độ baud sai; timer chạy nhanh gấp đôi vì quên quy tắc “timer nhân đôi”; nâng lên 180 MHz mà quên tăng số chu kỳ chờ Flash.</li>
<li><strong>Lệnh UART bị cắt (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a>):</strong> lệnh “STATUS” bị mất nửa chừng mỗi khi nó nằm vắt qua cuối bộ đệm vòng; xử lý mỗi nửa bộ đệm thì chậm hơn tốc độ lấp đầy.</li>
<li><strong>Board đứng mà không biết vì sao (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a>):</strong> cả nhóm chỉ có một số <code>0x00008200</code> và tám con số khác trên màn hình gỡ lỗi, không ai đọc được.</li>
</ol>


<p>Bạn sẽ đóng vai người sửa. Mỗi lỗi được rút thành một nhóm hàm C thuần (không cần board), kèm bộ kiểm thử tự động in <strong>[XANH]</strong> hoặc <strong>[ĐỎ]</strong>. Đây cũng là cách người làm firmware chuyên nghiệp làm việc: logic tính toán được viết thành hàm thuần rồi kiểm thử trên máy tính (xem lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>), còn phần chạm phần cứng chỉ là lớp mỏng bên ngoài.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Thử thách 1 (12.1–12.2)</span><span class="lz-t">Bảng công tắc và ưu tiên ngắt</span><span class="lz-d">Đặt chế độ chân bằng mặt nạ bit, ghi BSRR nguyên tử, mã hoá mức ưu tiên NVIC và trả lời “ngắt nào chen được ngắt nào”.</span></div>
<div class="lz-step"><span class="lz-k">Thử thách 2 (12.3)</span><span class="lz-t">Cây xung nhịp</span><span class="lz-d">Tính SYSCLK, PCLK, timer ×2, số chu kỳ chờ Flash, thanh ghi BRR của UART và tần số tràn của timer; bắt cấu hình vượt giới hạn.</span></div>
<div class="lz-step"><span class="lz-k">Thử thách 3 (12.4)</span><span class="lz-t">DMA vòng và lệnh UART</span><span class="lz-d">Đổi NDTR thành vị trí ghi, lấy lệnh nằm vắt qua cuối vòng, kiểm hạn chót xử lý nửa bộ đệm.</span></div>
<div class="lz-step"><span class="lz-k">Thử thách 4 (12.5)</span><span class="lz-t">Đọc hiện trường HardFault</span><span class="lz-d">Dịch CFSR thành tên lỗi, lấy PC từ khung ngăn xếp, tra hàm trong bản đồ, biết khung nằm trên MSP hay PSP.</span></div>
</div>

<div class="callout ok"><p><strong>Hai sự cố thật cùng một bài học.</strong> Mars Pathfinder (1997): hệ thống tự khởi động lại nhiều lần vì đảo ngược ưu tiên (priority inversion) trong VxWorks; kỹ sư sửa bằng cách bật priority inheritance từ xa. Ariane 5 chuyến bay 501 (4/6/1996): tên lửa tự huỷ vì lỗi tràn khi đổi số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường quán tính (báo cáo của hội đồng điều tra ESA nằm ở phần liên kết cuối bài). Bài học chung: thứ tự ưu tiên và cách xử lý lỗi phải được <em>thiết kế và kiểm thử trước</em>, không phải đoán khi sự cố đã xảy ra. Bốn thử thách dưới đây luyện đúng thói quen đó ở quy mô nhỏ.</p></div>

<h3>🛠 Chuẩn bị và cách làm: chạy ĐỎ trước, sửa tới khi XANH</h3>
<p>Bạn cần một trình biên dịch C (máy Mac: gõ <code>cc</code>, nếu thiếu thì cài công cụ dòng lệnh của Xcode; Windows: <code>gcc</code> qua MSYS2 hoặc WSL) và Node.js 22 trở lên cho phần Mốc dự án. Không cần board, không cần cài thêm gói nào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo thư mục</span><span class="lz-d">Tạo thư mục lab12 và chép bốn khối mã khởi đầu bên dưới thành bốn tệp .c.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên dịch + chạy</span><span class="lz-d">Chạy từng tệp, ghi lại điểm: mỗi dòng [ĐỎ] là một hàm còn sai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tìm chỗ TODO</span><span class="lz-d">Mỗi hàm sai có một dòng chú thích TODO; đọc tên bài kiểm thử đỏ để biết hàm cần làm gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa hàm, chạy lại</span><span class="lz-d">Sửa MỘT hàm, chạy lại, xem số XANH tăng. Lặp lại đến khi đủ điểm.</span></div>
</div>
<pre><code class="language-bash">mkdir lab12 &amp;&amp; cd lab12
cc -std=c11 -Wall -O2 -o 01-khoi-dau 01-khoi-dau.c -lm
./01-khoi-dau
echo $?</code></pre>
<p>Lệnh <code>echo $?</code> in mã thoát của chương trình: 0 nghĩa là mọi kiểm thử xanh, 1 nghĩa là còn đỏ. <code>-Wall</code> bật cảnh báo của trình biên dịch (đừng bỏ qua cảnh báo), <code>-lm</code> nối thư viện toán (cần cho <code>lround</code>).</p>

<h4>Ba mẩu C bạn cần nhớ (đã học ở bài 5.3 và 6.2, nhắc lại 2–3 dòng)</h4>
<p><code>uint32_t</code> là số nguyên không dấu đúng 32 bit — giống một thanh ghi của chip. Ba toán tử bit: <code>~</code> đảo bit, <code>&amp;</code> chỉ giữ bit được chọn, <code>|</code> bật bit. Xoá rồi bật là hai bước riêng:</p>
<pre><code class="language-c">// Khởi động: xoá rồi bật bit trên một "thanh ghi giả" 32 bit
// Biên dịch: cc -std=c11 -Wall -O2 -o 00-bit-co-ban 00-bit-co-ban.c
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

int main(void) {
    uint32_t r = 0x00030000u;            // bit 16 và 17 đang bằng 1 (chế độ analog = 11)
    printf("ban đầu          r = 0x%08X&#92;n", (unsigned)r);
    r &amp;= ~(3u &lt;&lt; 16);                    // xoá hai bit 16, 17
    printf("sau khi xoá      r = 0x%08X&#92;n", (unsigned)r);
    r |= (1u &lt;&lt; 16);                     // bật bit 16 (chế độ ra = 01)
    printf("sau khi bật bit  r = 0x%08X&#92;n", (unsigned)r);
    uint32_t sai = 0x00030000u | (1u &lt;&lt; 16);   // quên xoá: OR không đưa 11 về 01
    printf("quên xoá, chỉ OR r = 0x%08X&#92;n", (unsigned)sai);
    return 0;
}</code></pre>
<div class="out">ban đầu          r = 0x00030000
sau khi xoá      r = 0x00000000
sau khi bật bit  r = 0x00010000
quên xoá, chỉ OR r = 0x00030000</div>
<p>Dòng cuối cho thấy bẫy: chỉ OR thì hai bit cũ (11) vẫn còn, chế độ không đổi thành 01.</p>
<p><strong>Macro</strong> là phép “dán chữ” trước khi biên dịch. Mỗi bài kiểm thử dùng macro <code>KIEM(ten, dieu_kien)</code>: nó tính điều kiện, cộng điểm nếu đúng và in một dòng XANH hoặc ĐỎ. <strong>Con trỏ</strong> như <code>uint16_t *p2p</code> là “địa chỉ một ô nhớ để hàm ghi kết quả vào” — giống cách bạn đưa cho người khác địa chỉ hộp thư để họ bỏ thư vào.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa bài kiểm thử cho ra xanh.</strong> Cách nhanh nhất để thấy toàn XANH là xoá hoặc đổi dòng <code>KIEM(...)</code>. Làm vậy bạn lừa chính mình: chương trình xanh nhưng hàm vẫn sai. Quy tắc của lab: <strong>chỉ sửa thân hàm có chú thích TODO</strong>, không đụng vào phần <code>main</code> và macro <code>KIEM</code>. Ngoài đời, một bài kiểm thử bị sửa để “cho qua” là điều người review mã sẽ hỏi đầu tiên.</p></div>

<h3>1️⃣ Thử thách 1 — Bảng công tắc và “ai được chen ngang ai” (bài 12.1 + 12.2)</h3>
<p><strong>Liên tưởng đời thường:</strong> thanh ghi <code>MODER</code> giống một bảng công tắc trên tường, mỗi chân có hai công tắc nhỏ ghép thành một số từ 0 đến 3 (00 vào, 01 ra, 10 chức năng thay thế, 11 analog). “Bật thêm” bit mà không “gạt về 0” trước thì hai công tắc cũ vẫn còn đó: 11 OR 10 vẫn là 11, chân vẫn là analog và im lặng. Thanh ghi <code>BSRR</code> thì giống một nút bấm “bật hoặc tắt đúng những bóng tôi chỉ định” — phần cứng làm trọn việc, không cần bạn đọc rồi sửa rồi ghi lại.</p>
<p><strong>Nếu… thì sao?</strong> Nếu bạn dùng <code>ODR |= ...</code> (đọc-sửa-ghi) trong chương trình chính và một ngắt cũng đổi cùng cổng đúng lúc giữa lúc đọc và lúc ghi, bit mà ngắt vừa đổi bị ghi đè mất; bài 12.2 đã chạy ví dụ này. <code>BSRR</code> tránh được vì mỗi lệnh ghi chỉ động tới đúng các bit bạn chọn.</p>
<p><strong>Bên trong chip:</strong> mỗi byte <code>NVIC_IPR</code> chứa mức ưu tiên của một ngắt, nhưng STM32F4 chỉ cài 4 bit và đặt chúng ở <em>bốn bit cao</em> (bit 7 đến 4), nên mức 5 được ghi là <code>0x50</code>. Số nhỏ hơn nghĩa là quan trọng hơn. Thanh ghi nhóm ưu tiên chia 4 bit đó thành “phần chen ngang” (preempt) và “phần phụ” (sub): hai ngắt chỉ chen nhau được khi <em>phần chen ngang</em> của ngắt mới nhỏ hơn.</p>
<h4>Yêu cầu</h4>
<ol>
<li><code>moder_set</code>: đặt chế độ cho một chân mà không làm hỏng các chân khác (phải xoá hai bit cũ).</li>
<li><code>bsrr_make</code>: ghép giá trị ghi vào BSRR từ mặt nạ bật và mặt nạ tắt.</li>
<li><code>bsrr_write</code>: mô phỏng việc phần cứng áp BSRR vào ODR (cùng một bit vừa bật vừa tắt thì BẬT thắng).</li>
<li><code>nvic_ip_byte</code>: đặt mức ưu tiên 4 bit vào bốn bit cao của byte.</li>
<li><code>nvic_preempts</code>: ngắt mới có chen được ngắt đang chạy không, khi nhóm có <code>preempt_bits</code> bit chen ngang.</li>
</ol>
<p>Mục tiêu: 10/10 XANH. Chép khối dưới đây thành <code>01-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 1 — "Bảng công tắc" và "ai được ngắt ai" (bài 12.1, 12.2)
// Biên dịch: cc -std=c11 -Wall -O2 -o 01-khoi-dau 01-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

typedef struct { uint32_t MODER, ODR; } GPIO_Gia;   // chỉ 2 thanh ghi cho gọn

// (a) đặt chế độ cho một chân: mỗi chân chiếm 2 bit trong MODER (00 vào, 01 ra, 10 AF, 11 analog)
static uint32_t moder_set(uint32_t moder, int pin, uint32_t mode) {
    return moder | (mode &lt;&lt; (pin * 2));            // TODO: còn thiếu một bước
}

// (b) giá trị ghi vào BSRR: nửa thấp = bật bit, nửa cao = tắt bit
static uint32_t bsrr_make(uint16_t set_mask, uint16_t reset_mask) {
    return set_mask | reset_mask;                  // TODO
}

// (c) phần cứng BSRR làm gì với ODR (nếu cùng một bit vừa bật vừa tắt thì BẬT thắng)
static void bsrr_write(GPIO_Gia *g, uint32_t v) {
    g-&gt;ODR |= v;                                   // TODO
}

// (d) mức ưu tiên 4 bit nằm ở 4 bit CAO của byte NVIC_IPR
static uint8_t nvic_ip_byte(uint8_t prio4) {
    return prio4;                                  // TODO
}

// (e) ngắt mới có chen ngang được ngắt đang chạy không? (số nhỏ = quan trọng hơn)
static int nvic_preempts(uint8_t new_prio, uint8_t cur_prio, int preempt_bits) {
    return new_prio &lt; cur_prio;                    // TODO: chưa tính nhóm ưu tiên
}

int main(void) {
    printf("== Thử thách 1: bảng công tắc và ngắt ==&#92;n");
    KIEM("moder_set: PA5 -&gt; ra (01) trên MODER=0", moder_set(0, 5, 1) == 0x00000400u);
    KIEM("moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước", moder_set(0x00030000u, 8, 2) == 0x00020000u);
    KIEM("moder_set: PA5 ra -&gt; vào (00)", moder_set(0x00000400u, 5, 0) == 0u);
    KIEM("bsrr_make: bật PA5, tắt PA6 = 0x00400020", bsrr_make(1u &lt;&lt; 5, 1u &lt;&lt; 6) == 0x00400020u);
    GPIO_Gia g = { 0, 0x0060u };
    bsrr_write(&amp;g, bsrr_make(0x0001u, 0x0020u));
    KIEM("bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041", g.ODR == 0x0041u);
    g.ODR = 0;
    bsrr_write(&amp;g, bsrr_make(1u &lt;&lt; 3, 1u &lt;&lt; 3));
    KIEM("bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng", g.ODR == 0x0008u);
    KIEM("nvic_ip_byte(5) = 0x50", nvic_ip_byte(5) == 0x50u);
    KIEM("preempt_bits=4: 4 chen được 5", nvic_preempts(4, 5, 4) == 1);
    KIEM("preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen", nvic_preempts(4, 5, 2) == 0);
    KIEM("preempt_bits=2: 0 chen được 5", nvic_preempts(0, 5, 2) == 1);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>Lần chạy đầu của bản khởi đầu (output thật, bốn hàm sai nên chỉ 4/10 xanh):</p>
<div class="out">== Thử thách 1: bảng công tắc và ngắt ==
  [XANH] moder_set: PA5 -&gt; ra (01) trên MODER=0
  [ĐỎ  ] moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước
  [ĐỎ  ] moder_set: PA5 ra -&gt; vào (00)
  [ĐỎ  ] bsrr_make: bật PA5, tắt PA6 = 0x00400020
  [ĐỎ  ] bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041
  [XANH] bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng
  [ĐỎ  ] nvic_ip_byte(5) = 0x50
  [XANH] preempt_bits=4: 4 chen được 5
  [ĐỎ  ] preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen
  [XANH] preempt_bits=2: 0 chen được 5
Kết quả: 4/10 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>1 &lt;&lt; 31</code> với số có dấu.</strong> Số <code>1</code> trần là kiểu <code>int</code> có dấu 32 bit; dịch nó vào bit dấu là hành vi không xác định trong C. Với chân 15 của <code>MODER</code> bạn dịch <code>3u &lt;&lt; 30</code>, nên luôn viết hậu tố <code>u</code> (không dấu), như mã lời giải đã làm. Các bộ quy tắc như MISRA C và công cụ phân tích tĩnh bắt đúng loại lỗi này.</p></div>

<h3>2️⃣ Thử thách 2 — Cây xung nhịp STM32F446RE (bài 12.3)</h3>
<p><strong>Liên tưởng đời thường:</strong> PLL giống bộ cruise control kèm hộp số: nó lấy một nhịp chuẩn nhỏ (thạch anh 8 MHz) nhân lên rồi chia ra nhiều nhịp cho các “phân xưởng” (CPU, bus, timer, UART). Mỗi phân xưởng có tốc độ tối đa riêng; vượt trần thì chip chạy sai hoặc treo.</p>
<p><strong>Nếu… thì sao?</strong> Nếu mã tính tốc độ UART theo 16 MHz của HSI nhưng chip đang chạy 45 MHz trên bus APB1, mọi byte gửi ra sẽ sai tốc độ và bên nhận thấy chữ rác — đúng lỗi của nhóm trong bối cảnh. Nếu nâng SYSCLK lên 180 MHz mà để Flash chờ 0 chu kỳ, CPU đọc lệnh không kịp nên chương trình chạy sai, treo, hoặc rơi vào HardFault.</p>
<p><strong>Bên trong chip:</strong> thanh ghi <code>USART-&gt;BRR</code> (khi <code>OVER8 = 0</code>) chứa số chia dạng “12 bit phần nguyên + 4 bit phần lẻ”: <code>USARTDIV = pclk / (16 × baud)</code>; phần lẻ nhân 16 rồi làm tròn. Còn timer: nếu bộ chia của bus APB lớn hơn 1 thì xung đưa vào timer bằng <em>hai lần</em> xung bus (quy tắc ×2 của bài 12.3). Lưu ý: chạy trên 168 MHz còn cần bật chế độ Over-Drive của khối nguồn (bài 12.3); hàm của lab chỉ kiểm các giới hạn tần số, không kiểm điều này.</p>
<h4>Yêu cầu</h4>
<ol>
<li><code>clock_calc</code>: từ HSE, M, N, P, Q và ba bộ chia AHB/APB1/APB2 tính ra VCO, SYSCLK, PCLK1, PCLK2, xung timer, PLL48 và số chu kỳ chờ Flash; trả về cờ lỗi khi vượt giới hạn (VCO vào 1–2 MHz, VCO ra 100–432 MHz, SYSCLK ≤ 180 MHz, PCLK1 ≤ 45 MHz, PCLK2 ≤ 90 MHz) hoặc tham số không hợp lệ (P chỉ được 2, 4, 6, 8). Giới hạn lấy từ RM0390 và DS10693 như bài 12.3.</li>
<li><code>uart_brr</code>: tính giá trị ghi vào BRR, có xử lý trường hợp làm tròn phần lẻ tràn sang phần nguyên.</li>
<li><code>tim_hz</code>: tần số tràn của timer khi biết xung vào, PSC và ARR.</li>
</ol>
<p>Mục tiêu: 12/12 XANH. Chép thành <code>02-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 2 — "Cây xung nhịp" cho STM32F446RE (bài 12.3). Số liệu giới hạn: RM0390 / DS10693.
// Biên dịch: cc -std=c11 -Wall -O2 -o 02-khoi-dau 02-khoi-dau.c -lm
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

enum { E_THAM_SO = 1, E_VCO_IN = 2, E_VCO_OUT = 4, E_SYSCLK = 8, E_PCLK1 = 16, E_PCLK2 = 32 };

typedef struct {
    double vco_in, vco_out, sysclk, hclk, pclk1, pclk2, tim1, tim2, pll48;
    int flash_ws;
    unsigned loi;        // tập cờ E_*
} Clk;

// Tính cả cây xung nhịp. Trả về số cờ lỗi (0 = hợp lệ).
static unsigned clock_calc(double hse_hz, int M, int N, int P, int Q,
                           int ahb_div, int apb1_div, int apb2_div, Clk *c) {
    c-&gt;loi = 0;
    if (M &lt; 2 || M &gt; 63 || N &lt; 50 || N &gt; 432 || Q &lt; 2 || Q &gt; 15) { c-&gt;loi = E_THAM_SO; return c-&gt;loi; }   // TODO: P?
    c-&gt;vco_in  = hse_hz / M;
    c-&gt;vco_out = c-&gt;vco_in * N;
    c-&gt;sysclk  = c-&gt;vco_out / P;
    c-&gt;pll48   = c-&gt;vco_out / Q;
    c-&gt;hclk    = c-&gt;sysclk / ahb_div;
    c-&gt;pclk1   = c-&gt;hclk / apb1_div;
    c-&gt;pclk2   = c-&gt;hclk / apb2_div;
    c-&gt;tim1    = c-&gt;pclk2;                                    // TODO
    c-&gt;tim2    = c-&gt;pclk1;
    c-&gt;flash_ws = (int)(c-&gt;hclk / 30000000.0);       // TODO
    if (c-&gt;vco_in &lt; 1e6 - 1 || c-&gt;vco_in &gt; 2e6 + 1)    c-&gt;loi |= E_VCO_IN;
    if (c-&gt;vco_out &lt; 100e6 - 1 || c-&gt;vco_out &gt; 432e6 + 1) c-&gt;loi |= E_VCO_OUT;
    if (c-&gt;sysclk &gt; 180e6 + 1) c-&gt;loi |= E_SYSCLK;
    if (c-&gt;pclk1 &gt; 45e6 + 1)   c-&gt;loi |= E_PCLK1;
    if (c-&gt;pclk2 &gt; 90e6 + 1)   c-&gt;loi |= E_PCLK2;
    return c-&gt;loi;
}

// USARTDIV = pclk / (16 * baud); BRR = (phần nguyên &lt;&lt; 4) | (phần lẻ * 16, làm tròn). OVER8 = 0.
static uint16_t uart_brr(double pclk, double baud) {
    return (uint16_t)(pclk / (16.0 * baud));      // TODO
}

// tần số tràn của timer: f = clk / ((PSC+1) * (ARR+1))
static double tim_hz(double clk, uint32_t psc, uint32_t arr) {
    return clk / ((double)psc * (double)arr);     // TODO
}

int main(void) {
    printf("== Thử thách 2: cây xung nhịp STM32F446RE ==&#92;n");
    Clk c;
    unsigned e = clock_calc(8e6, 4, 180, 2, 8, 1, 4, 2, &amp;c);
    printf("  180 MHz: VCO %.0f MHz, SYSCLK %.0f, PCLK1 %.0f, PCLK2 %.0f, TIM2 %.0f, TIM1 %.0f, WS %d&#92;n",
           c.vco_out / 1e6, c.sysclk / 1e6, c.pclk1 / 1e6, c.pclk2 / 1e6, c.tim2 / 1e6, c.tim1 / 1e6, c.flash_ws);
    KIEM("180 MHz hợp lệ (0 lỗi)", e == 0);
    KIEM("180 MHz: SYSCLK = 180 MHz", c.sysclk == 180e6);
    KIEM("180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)", c.pclk1 == 45e6 &amp;&amp; c.tim2 == 90e6);
    KIEM("180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)", c.pclk2 == 90e6 &amp;&amp; c.tim1 == 180e6);
    KIEM("180 MHz: cần 5 chu kỳ chờ Flash", c.flash_ws == 5);
    e = clock_calc(8e6, 4, 168, 2, 7, 1, 4, 2, &amp;c);
    KIEM("168 MHz + PLL48 = 48 MHz đúng cho USB", e == 0 &amp;&amp; c.pll48 == 48e6 &amp;&amp; c.sysclk == 168e6);
    e = clock_calc(25e6, 8, 192, 2, 4, 1, 4, 2, &amp;c);
    KIEM("HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN", (e &amp; E_VCO_IN) != 0);
    e = clock_calc(8e6, 4, 180, 2, 8, 1, 2, 2, &amp;c);
    KIEM("APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1", (e &amp; E_PCLK1) != 0);
    e = clock_calc(8e6, 4, 180, 3, 8, 1, 4, 2, &amp;c);
    KIEM("P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số", e == E_THAM_SO);
    KIEM("BRR: USART2 45 MHz, 57600 baud = 0x030D", uart_brr(45e6, 57600) == 0x030Du);
    KIEM("BRR: 16 MHz, 115200 baud = 0x008B", uart_brr(16e6, 115200) == 0x008Bu);
    KIEM("timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz", fabs(tim_hz(90e6, 89, 999) - 1000.0) &lt; 1e-9);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>Lần chạy đầu của bản khởi đầu (5/12 xanh):</p>
<div class="out">== Thử thách 2: cây xung nhịp STM32F446RE ==
  180 MHz: VCO 360 MHz, SYSCLK 180, PCLK1 45, PCLK2 90, TIM2 45, TIM1 90, WS 6
  [XANH] 180 MHz hợp lệ (0 lỗi)
  [XANH] 180 MHz: SYSCLK = 180 MHz
  [ĐỎ  ] 180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)
  [ĐỎ  ] 180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)
  [ĐỎ  ] 180 MHz: cần 5 chu kỳ chờ Flash
  [XANH] 168 MHz + PLL48 = 48 MHz đúng cho USB
  [XANH] HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN
  [XANH] APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1
  [ĐỎ  ] P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số
  [ĐỎ  ] BRR: USART2 45 MHz, 57600 baud = 0x030D
  [ĐỎ  ] BRR: 16 MHz, 115200 baud = 0x008B
  [ĐỎ  ] timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz
Kết quả: 5/12 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so sánh số thực bằng <code>==</code>.</strong> Trong lab này các phép chia ra đúng số tròn (360 000 000 Hz) nên <code>c.sysclk == 180e6</code> đúng. Nhưng nói chung số thực có sai số làm tròn: với HSE hoặc N lạ, phép so bằng có thể sai dù công thức đúng. Ngoài lab, so với một ngưỡng sai số nhỏ (ví dụ trị tuyệt đối hiệu &lt; 1 Hz), hoặc tính bằng số nguyên.</p></div>

<h3>3️⃣ Thử thách 3 — DMA vòng, lệnh UART và hạn chót nửa bộ đệm (bài 12.4)</h3>
<p><strong>Liên tưởng đời thường:</strong> bộ đệm vòng giống một băng chuyền tròn trong nhà ăn: người đặt khay (DMA) đi một chiều, người lấy khay (CPU) đuổi theo sau. Thanh ghi <code>NDTR</code> là bảng báo “còn bao nhiêu chỗ trống tới cuối băng chuyền” — nó <em>đếm ngược</em>, nên vị trí DMA vừa ghi tới là <code>kích thước − NDTR</code>, không phải <code>NDTR</code>.</p>
<p><strong>Nếu… thì sao?</strong> Nếu CPU xử lý chậm hơn tốc độ DMA lấp đầy, DMA quay một vòng và ghi đè dữ liệu chưa kịp xử lý; NDTR không cho bạn biết điều đó. Cách phòng ở bài 12.4: xử lý theo từng nửa bộ đệm (ngắt nửa đầy HT và đầy TC) và tính trước hạn chót.</p>
<p><strong>Bên trong chip:</strong> khi UART ngừng nhận byte trong thời gian dài hơn một ký tự, cờ IDLE bật; mã đọc <code>NDTR</code> lúc đó để biết DMA đã ghi tới đâu và cắt đúng một lệnh. Ở đây ta mô phỏng bằng hàm <code>dma_feed</code> (DMA giả) trong chương trình thử.</p>
<h4>Yêu cầu</h4>
<ol>
<li><code>ring_write_pos</code>: đổi NDTR thành vị trí ghi.</li>
<li><code>ring_extract</code>: chép các byte mới từ vị trí đọc tới vị trí ghi (có quay vòng ở cuối), cập nhật vị trí đọc, trả số byte.</li>
<li><code>half_ok</code>: một nửa bộ đệm có xử lý kịp trước khi nửa kia đầy không.</li>
</ol>
<p>Mục tiêu: 9/9 XANH. Chép thành <code>03-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 3 — DMA vòng + UART IDLE + hạn chót nửa bộ đệm (bài 12.4)
// Biên dịch: cc -std=c11 -Wall -O2 -o 03-khoi-dau 03-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

#define RING 16

// "DMA giả": mỗi byte đến thì ghi vào buf[RING - ndtr], NDTR giảm, về 0 thì nạp lại RING
static void dma_feed(uint8_t *buf, size_t *ndtr, const char *s) {
    for (; *s; s++) {
        buf[RING - *ndtr] = (uint8_t)*s;
        if (--(*ndtr) == 0) *ndtr = RING;
    }
}

// vị trí DMA đang ghi tới (ô tiếp theo sẽ được ghi)
static size_t ring_write_pos(size_t size, size_t ndtr) {
    return ndtr;                                  // TODO
}

// lấy các byte MỚI từ read_pos tới write_pos (có vòng), cập nhật read_pos; trả số byte
static size_t ring_extract(const uint8_t *buf, size_t size, size_t ndtr,
                           size_t *read_pos, char *out, size_t out_max) {
    size_t w = ring_write_pos(size, ndtr), r = *read_pos, n = 0;
    while (r != w &amp;&amp; r &lt; size &amp;&amp; n + 1 &lt; out_max) {   // TODO: chưa quay vòng
        out[n++] = (char)buf[r];
        r = r + 1;
    }
    out[n] = '&#92;0';
    *read_pos = r;
    return n;
}

// xử lý tung nửa bộ đệm: đủ thời gian không? (so sánh số nguyên micro giây)
static int half_ok(unsigned size, unsigned sample_us, unsigned cpu_us) {
    unsigned half = size / 2;
    return size * cpu_us &lt;= half * sample_us;     // TODO
}

int main(void) {
    printf("== Thử thách 3: DMA vòng và lệnh UART ==&#92;n");
    uint8_t buf[RING] = {0};
    size_t ndtr = RING, rd = 0;
    char cmd[32];

    KIEM("write_pos(16, NDTR=16) = 0", ring_write_pos(16, 16) == 0);
    KIEM("write_pos(16, NDTR=9) = 7", ring_write_pos(16, 9) == 7);
    KIEM("write_pos(16, NDTR=1) = 15", ring_write_pos(16, 1) == 15);

    dma_feed(buf, &amp;ndtr, "LED ON");
    size_t n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 1: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;"&#92;n", ndtr, n, cmd);
    KIEM("lệnh 1 = &#92;"LED ON&#92;"", n == 6 &amp;&amp; strcmp(cmd, "LED ON") == 0);

    dma_feed(buf, &amp;ndtr, "SPEED 120");
    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 2: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;"&#92;n", ndtr, n, cmd);
    KIEM("lệnh 2 = &#92;"SPEED 120&#92;"", n == 9 &amp;&amp; strcmp(cmd, "SPEED 120") == 0);

    dma_feed(buf, &amp;ndtr, "STATUS");               // lệnh này nằm vắt qua cuối vòng
    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    printf("  IDLE 3: NDTR=%zu, đọc %zu byte: &#92;"%s&#92;" (vắt qua cuối vòng)&#92;n", ndtr, n, cmd);
    KIEM("lệnh 3 = &#92;"STATUS&#92;" dù nằm vắt qua cuối vòng", n == 6 &amp;&amp; strcmp(cmd, "STATUS") == 0);

    n = ring_extract(buf, RING, ndtr, &amp;rd, cmd, sizeof cmd);
    KIEM("không có byte mới -&gt; trả 0", n == 0);

    KIEM("100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp", half_ok(100, 10, 9) == 1);
    KIEM("100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp", half_ok(100, 10, 12) == 0);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>Lần chạy đầu của bản khởi đầu (2/9 xanh; để ý lệnh “SPEED 120” bị cắt thành “D 120”):</p>
<div class="out">== Thử thách 3: DMA vòng và lệnh UART ==
  [ĐỎ  ] write_pos(16, NDTR=16) = 0
  [ĐỎ  ] write_pos(16, NDTR=9) = 7
  [ĐỎ  ] write_pos(16, NDTR=1) = 15
  IDLE 1: NDTR=10, đọc 10 byte: "LED ON"
  [ĐỎ  ] lệnh 1 = "LED ON"
  IDLE 2: NDTR=1, đọc 6 byte: "D 120"
  [ĐỎ  ] lệnh 2 = "SPEED 120"
  IDLE 3: NDTR=11, đọc 0 byte: "" (vắt qua cuối vòng)
  [ĐỎ  ] lệnh 3 = "STATUS" dù nằm vắt qua cuối vòng
  [XANH] không có byte mới -&gt; trả 0
  [ĐỎ  ] 100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp
Kết quả: 2/9 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng NDTR như một vị trí.</strong> NDTR là số phần tử còn lại, giảm dần từ kích thước về 1 rồi nạp lại. Dùng thẳng nó làm chỉ số mảng cho ra vị trí “phản chiếu” sai (đúng ở giữa vòng một cách tình cờ nhưng sai hết nơi khác). Luôn đổi sang <code>kích thước − NDTR</code>.</p></div>

<h3>4️⃣ Thử thách 4 — Đọc hiện trường HardFault (bài 12.5)</h3>
<p><strong>Liên tưởng đời thường:</strong> HardFault giống một vụ tai nạn xe để lại hai thứ: <em>biên bản</em> (thanh ghi CFSR, mỗi bit là một loại lỗi) và <em>ảnh chụp hiện trường</em> (khung ngăn xếp tám từ 32 bit mà CPU tự cất lúc vào ngắt). Biết đọc hai thứ đó là biết ngay chương trình chết ở đâu.</p>
<p><strong>Nếu… thì sao?</strong> Nếu bạn tra địa chỉ PC trong tệp <code>.elf</code> của một bản firmware khác với bản đang chạy, bạn sẽ trỏ vào hàm sai và sửa nhầm chỗ. Vì vậy công ty lưu <code>.elf</code> và <code>.map</code> của mỗi bản phát hành cùng mã commit (bài 12.5).</p>
<p><strong>Bên trong chip:</strong> khung ngăn xếp có thứ tự cố định R0, R1, R2, R3, R12, LR, PC, xPSR, nên PC nằm ở chỉ số 6. Lúc vào ngắt, thanh ghi LR chứa mã đặc biệt EXC_RETURN; bit 2 của nó cho biết khung nằm trên ngăn xếp chính (MSP, bit bằng 0) hay ngăn xếp của task (PSP, bit bằng 1). Lưu ý: F446 có FPU, nên khi code dùng <code>float</code> bạn thường gặp EXC_RETURN = <code>0xFFFFFFE9</code> / <code>0xFFFFFFED</code> thay vì <code>0xFFFFFFF9</code> / <code>0xFFFFFFFD</code>. Bit 2 vẫn quyết định MSP/PSP (<code>E9</code> → MSP, <code>ED</code> → PSP), còn bit 4 = 0 nghĩa là khung mở rộng có thêm thanh ghi FPU (tối đa 26 từ, nạp theo kiểu lazy stacking). PC vẫn ở chỉ số 6 vì 8 từ cơ bản luôn nằm đầu khung.</p>
<h4>Yêu cầu</h4>
<ol>
<li><code>cfsr_decode</code>: ghi tên các bit đang bật của CFSR (từ bit thấp đến cao, cách nhau dấu phẩy), trả số bit bật.</li>
<li><code>frame_pc</code> và <code>frame_lr</code>: lấy PC và LR từ khung.</li>
<li><code>exc_return_uses_psp</code>: khung nằm trên PSP hay MSP.</li>
<li><code>tim_ham</code> (đã viết sẵn): tra PC trong bản đồ hàm — dùng nó để biết lỗi ở hàm nào.</li>
</ol>
<p>Mục tiêu: 10/10 XANH. Chép thành <code>04-khoi-dau.c</code>:</p>
<pre><code class="language-c">// BẢN KHỞI ĐẦU (có lỗi cố ý, tìm chỗ TODO) — Thử thách 4 — đọc hiện trường HardFault (bài 12.5)
// Biên dịch: cc -std=c11 -Wall -O2 -o 04-khoi-dau 04-khoi-dau.c
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

static int pass = 0, total = 0;
#define KIEM(ten, dieu_kien) do { total++; int ok = (dieu_kien); pass += ok; &#92;
    printf("  [%s] %s&#92;n", ok ? "XANH" : "ĐỎ  ", ten); } while (0)

typedef struct { int bit; const char *ten; } BitTen;
static const BitTen CFSR[] = {
    {0, "IACCVIOL"}, {1, "DACCVIOL"}, {7, "MMARVALID"},
    {8, "IBUSERR"}, {9, "PRECISERR"}, {10, "IMPRECISERR"}, {15, "BFARVALID"},
    {16, "UNDEFINSTR"}, {17, "INVSTATE"}, {18, "INVPC"}, {19, "NOCP"},
    {24, "UNALIGNED"}, {25, "DIVBYZERO"},
};

// ghi tên các bit đang bật (từ bit thấp đến cao), cách nhau ", "; trả số bit bật
static int cfsr_decode(uint32_t cfsr, char *out, size_t max) {
    int dem = 0;
    out[0] = '&#92;0';
    for (size_t i = 0; i &lt; sizeof CFSR / sizeof CFSR[0]; i++) {
        if (cfsr &amp; (1u &lt;&lt; (CFSR[i].bit + 1))) {        // TODO
            if (dem++) strncat(out, ", ", max - strlen(out) - 1);
            strncat(out, CFSR[i].ten, max - strlen(out) - 1);
        }
    }
    return dem;
}

// khung ngăn xếp: R0 R1 R2 R3 R12 LR PC xPSR  =&gt; PC ở chỉ số 6, LR ở chỉ số 5
static uint32_t frame_pc(const uint32_t *frame) { return frame[7]; }   // TODO
static uint32_t frame_lr(const uint32_t *frame) { return frame[5]; }

// bit 2 của EXC_RETURN: 1 = khung nằm trên PSP (task), 0 = MSP
static int exc_return_uses_psp(uint32_t exc_return) { return (exc_return &amp; 8u) != 0; }   // TODO

// bản đồ hàm giả (như tệp .map): [bắt đầu, kết thúc)
typedef struct { const char *ten; uint32_t dau, cuoi; } Ham;
static const Ham MAP[] = {
    {"main",        0x08000200u, 0x08000260u},
    {"sensor_read", 0x0800019Cu, 0x080001C0u},
    {"Reset_Handler", 0x08000100u, 0x08000140u},
};
static const char *tim_ham(uint32_t pc) {
    for (size_t i = 0; i &lt; sizeof MAP / sizeof MAP[0]; i++)
        if (pc &gt;= MAP[i].dau &amp;&amp; pc &lt; MAP[i].cuoi) return MAP[i].ten;
    return "???";
}

int main(void) {
    printf("== Thử thách 4: đọc hiện trường HardFault ==&#92;n");
    char s[128];
    int n = cfsr_decode(0x00008200u, s, sizeof s);
    printf("  CFSR=0x00008200 -&gt; %s&#92;n", s);
    KIEM("0x00008200 = PRECISERR, BFARVALID", n == 2 &amp;&amp; strcmp(s, "PRECISERR, BFARVALID") == 0);
    n = cfsr_decode(0x02000000u, s, sizeof s);
    KIEM("0x02000000 = DIVBYZERO", n == 1 &amp;&amp; strcmp(s, "DIVBYZERO") == 0);
    n = cfsr_decode(0x00020000u, s, sizeof s);
    KIEM("0x00020000 = INVSTATE", n == 1 &amp;&amp; strcmp(s, "INVSTATE") == 0);
    n = cfsr_decode(0x00000082u, s, sizeof s);
    KIEM("0x00000082 = DACCVIOL, MMARVALID", n == 2 &amp;&amp; strcmp(s, "DACCVIOL, MMARVALID") == 0);
    n = cfsr_decode(0, s, sizeof s);
    KIEM("0 = không bit nào bật", n == 0 &amp;&amp; s[0] == '&#92;0');

    const uint32_t frame[8] = { 0x60000000u, 0x2Au, 0, 0, 0, 0x08000233u, 0x080001A6u, 0x21000000u };
    printf("  PC = 0x%08X -&gt; %s&#92;n", (unsigned)frame_pc(frame), tim_ham(frame_pc(frame)));
    printf("  LR = 0x%08X -&gt; %s&#92;n", (unsigned)frame_lr(frame), tim_ham(frame_lr(frame)));
    KIEM("PC lấy đúng chỉ số 6", frame_pc(frame) == 0x080001A6u);
    KIEM("PC 0x080001A6 nằm trong sensor_read", strcmp(tim_ham(0x080001A6u), "sensor_read") == 0);
    KIEM("PC 0 không thuộc hàm nào", strcmp(tim_ham(0), "???") == 0);
    KIEM("EXC_RETURN 0xFFFFFFF9 -&gt; MSP", exc_return_uses_psp(0xFFFFFFF9u) == 0);
    KIEM("EXC_RETURN 0xFFFFFFFD -&gt; PSP", exc_return_uses_psp(0xFFFFFFFDu) == 1);
    printf("Kết quả: %d/%d xanh&#92;n", pass, total);
    return pass == total ? 0 : 1;
}</code></pre>
<p>Lần chạy đầu của bản khởi đầu (4/10 xanh; để ý PC bị lấy nhầm thành xPSR nên không tra được hàm):</p>
<div class="out">== Thử thách 4: đọc hiện trường HardFault ==
  CFSR=0x00008200 -&gt; IBUSERR
  [ĐỎ  ] 0x00008200 = PRECISERR, BFARVALID
  [ĐỎ  ] 0x02000000 = DIVBYZERO
  [ĐỎ  ] 0x00020000 = INVSTATE
  [ĐỎ  ] 0x00000082 = DACCVIOL, MMARVALID
  [XANH] 0 = không bit nào bật
  PC = 0x21000000 -&gt; ???
  LR = 0x08000233 -&gt; main
  [ĐỎ  ] PC lấy đúng chỉ số 6
  [XANH] PC 0x080001A6 nằm trong sensor_read
  [XANH] PC 0 không thuộc hàm nào
  [ĐỎ  ] EXC_RETURN 0xFFFFFFF9 -&gt; MSP
  [XANH] EXC_RETURN 0xFFFFFFFD -&gt; PSP
Kết quả: 4/10 xanh</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin PC khi lỗi bus là “không chính xác”.</strong> Bit PRECISERR nghĩa là PC chỉ đúng lệnh gây lỗi; còn IMPRECISERR nghĩa là lệnh gây lỗi có thể đã chạy qua vài lệnh. Đọc PC trong trường hợp sau mà không để ý sẽ dẫn bạn đến dòng mã vô tội. Nhìn bit nào bật trước khi tin PC.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Tự làm trước. Kẹt thì đọc bậc 1, vẫn kẹt đọc bậc 2, cuối cùng mới đến bậc 3.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 (hướng nghĩ)</th><th>Bậc 2 (chỗ nghi ngờ)</th><th>Bậc 3 (gần lời giải)</th></tr></thead><tbody>
<tr><td>1 — thanh ghi và NVIC</td><td>Hàm cần làm hai việc: xoá cũ rồi đặt mới. Với ưu tiên: bỏ phần phụ rồi so.</td><td>Mặt nạ hai bit của chân <code>pin</code> là <code>3u &lt;&lt; (pin*2)</code>. Byte NVIC chỉ dùng bốn bit cao.</td><td>Xoá bằng <code>&amp; ~mặt_nạ</code>, đặt bằng <code>| (mode &lt;&lt; (pin*2))</code>. BSRR: nửa cao là tắt. Nhóm: dịch phải <code>4 - preempt_bits</code> bit.</td></tr>
<tr><td>2 — cây xung nhịp</td><td>Viết từng bước theo thứ tự tín hiệu đi qua: chia M, nhân N, chia P, chia bus.</td><td>Timer chỉ nhân đôi khi bộ chia APB lớn hơn 1. Chu kỳ chờ Flash tăng một bậc mỗi 30 MHz.</td><td>Chờ = <code>(hclk − 1) / 30 000 000</code> (số nguyên). BRR: phần lẻ = <code>lround((div − m) × 16)</code>, nếu bằng 16 thì tăng m. Timer: chia cho <code>(psc+1)(arr+1)</code>.</td></tr>
<tr><td>3 — DMA vòng</td><td>Vẽ vòng 16 ô và hai mũi tên: đọc và ghi. Lệnh nằm giữa hai mũi tên.</td><td>Khi chỉ số đọc chạm cuối bộ đệm, phải quay về 0.</td><td>Ghi = <code>size − ndtr</code>. Vòng lặp: chép <code>buf[r]</code>, đặt <code>r = (r + 1) % size</code> cho tới khi <code>r == w</code>. <code>half_ok</code> dùng cùng một <code>half</code> ở hai vế.</td></tr>
<tr><td>4 — HardFault</td><td>Mỗi bit trong bảng là một cái tên; duyệt bảng và kiểm tra từng bit.</td><td>Mặt nạ của bit <code>b</code> là <code>1u &lt;&lt; b</code>, không phải <code>b</code> hay <code>b+1</code>. PC không phải phần tử cuối của khung.</td><td>PC ở <code>frame[6]</code>. EXC_RETURN: kiểm <code>(x &amp; 4u) != 0</code> cho PSP.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm điểm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 10/10 XANH</td><td>2</td><td>Chạy <code>01-khoi-dau</code> sau khi sửa; dòng cuối “Kết quả: 10/10 xanh”</td></tr>
<tr><td>Thử thách 2: 12/12 XANH</td><td>2</td><td>Dòng cuối “Kết quả: 12/12 xanh”</td></tr>
<tr><td>Thử thách 3: 9/9 XANH</td><td>2</td><td>Dòng cuối “Kết quả: 9/9 xanh”</td></tr>
<tr><td>Thử thách 4: 10/10 XANH</td><td>1,5</td><td>Dòng cuối “Kết quả: 10/10 xanh”</td></tr>
<tr><td>Giải thích bằng lời vì sao mỗi hàm sai ở bản khởi đầu (1–2 câu cho mỗi thử thách)</td><td>1,5</td><td>Viết vào tệp ghi chú; nêu đúng cơ chế (xoá bit, NDTR đếm ngược, hệ số ×2, chỉ số PC…)</td></tr>
<tr><td>Không sửa macro KIEM và hàm main</td><td>1</td><td>So sánh với bản gốc: chỉ thân hàm TODO thay đổi</td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là các hàm đã sửa. Nếu bạn làm khác nhưng tất cả kiểm thử xanh và hiểu vì sao, vẫn đạt.</p>
<h4>Thử thách 1</h4>
<pre><code class="language-c">// (a) đặt chế độ cho một chân: mỗi chân chiếm 2 bit trong MODER (00 vào, 01 ra, 10 AF, 11 analog)
static uint32_t moder_set(uint32_t moder, int pin, uint32_t mode) {
    return (moder &amp; ~(3u &lt;&lt; (pin * 2))) | (mode &lt;&lt; (pin * 2));
}

// (b) giá trị ghi vào BSRR: nửa thấp = bật bit, nửa cao = tắt bit
static uint32_t bsrr_make(uint16_t set_mask, uint16_t reset_mask) {
    return ((uint32_t)reset_mask &lt;&lt; 16) | set_mask;
}

// (c) phần cứng BSRR làm gì với ODR (nếu cùng một bit vừa bật vừa tắt thì BẬT thắng)
static void bsrr_write(GPIO_Gia *g, uint32_t v) {
    uint32_t set = v &amp; 0xFFFFu, rst = v &gt;&gt; 16;
    g-&gt;ODR = (g-&gt;ODR &amp; ~rst) | set;
}

// (d) mức ưu tiên 4 bit nằm ở 4 bit CAO của byte NVIC_IPR
static uint8_t nvic_ip_byte(uint8_t prio4) {
    return (uint8_t)(prio4 &lt;&lt; 4);
}

// (e) ngắt mới có chen ngang được ngắt đang chạy không? (số nhỏ = quan trọng hơn)
static int nvic_preempts(uint8_t new_prio, uint8_t cur_prio, int preempt_bits) {
    int shift = 4 - preempt_bits;               // bỏ phần "ưu tiên phụ"
    return (new_prio &gt;&gt; shift) &lt; (cur_prio &gt;&gt; shift);
}</code></pre>
<p>Lỗi ở bản khởi đầu: <code>moder |= …</code> không xoá hai bit cũ nên PA8 analog (11) “OR” với AF (10) vẫn ra 11; <code>bsrr_make</code> trộn hai mặt nạ vào cùng một nửa thay vì đặt mặt nạ tắt vào nửa cao; <code>bsrr_write</code> OR nguyên giá trị 32 bit vào ODR, bỏ qua việc nửa cao phải <em>xoá</em> bit; <code>nvic_ip_byte</code> quên dịch lên bốn bit cao; <code>nvic_preempts</code> bỏ qua phần ưu tiên phụ nên coi hai ngắt cùng nhóm là chen được. Output sau khi sửa (thật):</p>
<div class="out">== Thử thách 1: bảng công tắc và ngắt ==
  [XANH] moder_set: PA5 -&gt; ra (01) trên MODER=0
  [XANH] moder_set: PA8 analog(11) -&gt; AF(10) phải XOÁ 2 bit trước
  [XANH] moder_set: PA5 ra -&gt; vào (00)
  [XANH] bsrr_make: bật PA5, tắt PA6 = 0x00400020
  [XANH] bsrr_write: ODR 0x0060, bật bit0, tắt bit5 -&gt; 0x0041
  [XANH] bsrr_write: cùng bit vừa bật vừa tắt -&gt; BẬT thắng
  [XANH] nvic_ip_byte(5) = 0x50
  [XANH] preempt_bits=4: 4 chen được 5
  [XANH] preempt_bits=2: 4 và 5 cùng nhóm -&gt; KHÔNG chen
  [XANH] preempt_bits=2: 0 chen được 5
Kết quả: 10/10 xanh</div>
<h4>Thử thách 2</h4>
<pre><code class="language-c">// Tính cả cây xung nhịp. Trả về số cờ lỗi (0 = hợp lệ).
static unsigned clock_calc(double hse_hz, int M, int N, int P, int Q,
                           int ahb_div, int apb1_div, int apb2_div, Clk *c) {
    c-&gt;loi = 0;
    if (M &lt; 2 || M &gt; 63 || N &lt; 50 || N &gt; 432 || Q &lt; 2 || Q &gt; 15 ||
        !(P == 2 || P == 4 || P == 6 || P == 8)) { c-&gt;loi = E_THAM_SO; return c-&gt;loi; }
    c-&gt;vco_in  = hse_hz / M;
    c-&gt;vco_out = c-&gt;vco_in * N;
    c-&gt;sysclk  = c-&gt;vco_out / P;
    c-&gt;pll48   = c-&gt;vco_out / Q;
    c-&gt;hclk    = c-&gt;sysclk / ahb_div;
    c-&gt;pclk1   = c-&gt;hclk / apb1_div;
    c-&gt;pclk2   = c-&gt;hclk / apb2_div;
    c-&gt;tim1    = (apb2_div &gt; 1) ? 2 * c-&gt;pclk2 : c-&gt;pclk2;   // quy tắc timer x2
    c-&gt;tim2    = (apb1_div &gt; 1) ? 2 * c-&gt;pclk1 : c-&gt;pclk1;
    c-&gt;flash_ws = (int)(((uint32_t)c-&gt;hclk - 1u) / 30000000u); // 2,7–3,6 V: mỗi 30 MHz thêm 1 WS
    if (c-&gt;vco_in &lt; 1e6 - 1 || c-&gt;vco_in &gt; 2e6 + 1)    c-&gt;loi |= E_VCO_IN;
    if (c-&gt;vco_out &lt; 100e6 - 1 || c-&gt;vco_out &gt; 432e6 + 1) c-&gt;loi |= E_VCO_OUT;
    if (c-&gt;sysclk &gt; 180e6 + 1) c-&gt;loi |= E_SYSCLK;
    if (c-&gt;pclk1 &gt; 45e6 + 1)   c-&gt;loi |= E_PCLK1;
    if (c-&gt;pclk2 &gt; 90e6 + 1)   c-&gt;loi |= E_PCLK2;
    return c-&gt;loi;
}

// USARTDIV = pclk / (16 * baud); BRR = (phần nguyên &lt;&lt; 4) | (phần lẻ * 16, làm tròn). OVER8 = 0.
static uint16_t uart_brr(double pclk, double baud) {
    double div = pclk / (16.0 * baud);
    uint32_t m = (uint32_t)div;
    uint32_t f = (uint32_t)lround((div - m) * 16.0);
    if (f == 16) { m++; f = 0; }                 // làm tròn tràn sang phần nguyên
    return (uint16_t)((m &lt;&lt; 4) | f);
}

// tần số tràn của timer: f = clk / ((PSC+1) * (ARR+1))
static double tim_hz(double clk, uint32_t psc, uint32_t arr) {
    return clk / ((double)(psc + 1) * (double)(arr + 1));
}</code></pre>
<p>Lỗi ở bản khởi đầu: quên nhân đôi xung timer khi bộ chia APB lớn hơn 1; chia Flash cho 30 MHz theo số thực nên 180 MHz ra 6 chứ không phải 5; không kiểm P; BRR cắt phần lẻ; <code>tim_hz</code> quên cộng 1 vào PSC và ARR (mức đếm thực là PSC+1 và ARR+1). Output sau khi sửa (thật):</p>
<div class="out">== Thử thách 2: cây xung nhịp STM32F446RE ==
  180 MHz: VCO 360 MHz, SYSCLK 180, PCLK1 45, PCLK2 90, TIM2 90, TIM1 180, WS 5
  [XANH] 180 MHz hợp lệ (0 lỗi)
  [XANH] 180 MHz: SYSCLK = 180 MHz
  [XANH] 180 MHz: APB1/4 -&gt; PCLK1 = 45 MHz, TIM2 = 90 MHz (x2)
  [XANH] 180 MHz: APB2/2 -&gt; PCLK2 = 90 MHz, TIM1 = 180 MHz (x2)
  [XANH] 180 MHz: cần 5 chu kỳ chờ Flash
  [XANH] 168 MHz + PLL48 = 48 MHz đúng cho USB
  [XANH] HSE 25 MHz, M=8: VCO_in 3,125 MHz &gt; 2 MHz -&gt; lỗi E_VCO_IN
  [XANH] APB1/2 ở 180 MHz: PCLK1 = 90 MHz &gt; 45 MHz -&gt; lỗi E_PCLK1
  [XANH] P = 3 không có trong {2,4,6,8} -&gt; lỗi tham số
  [XANH] BRR: USART2 45 MHz, 57600 baud = 0x030D
  [XANH] BRR: 16 MHz, 115200 baud = 0x008B
  [XANH] timer 90 MHz, PSC=89, ARR=999 -&gt; 1000 Hz
Kết quả: 12/12 xanh</div>
<h4>Thử thách 3</h4>
<pre><code class="language-c">// vị trí DMA đang ghi tới (ô tiếp theo sẽ được ghi)
static size_t ring_write_pos(size_t size, size_t ndtr) {
    return size - ndtr;
}

// lấy các byte MỚI từ read_pos tới write_pos (có vòng), cập nhật read_pos; trả số byte
static size_t ring_extract(const uint8_t *buf, size_t size, size_t ndtr,
                           size_t *read_pos, char *out, size_t out_max) {
    size_t w = ring_write_pos(size, ndtr), r = *read_pos, n = 0;
    while (r != w &amp;&amp; n + 1 &lt; out_max) {
        out[n++] = (char)buf[r];
        r = (r + 1) % size;                    // chạm cuối thì quay về 0
    }
    out[n] = '&#92;0';
    *read_pos = r;
    return n;
}

// xử lý tung nửa bộ đệm: đủ thời gian không? (so sánh số nguyên micro giây)
static int half_ok(unsigned size, unsigned sample_us, unsigned cpu_us) {
    unsigned half = size / 2;
    return half * cpu_us &lt;= half * sample_us;
}</code></pre>
<p>Lỗi ở bản khởi đầu: dùng NDTR thẳng làm vị trí; không quay vòng ở cuối nên lệnh nằm vắt qua cuối bị mất; <code>half_ok</code> so cả bộ đệm với một nửa thời gian. Output sau khi sửa (thật):</p>
<div class="out">== Thử thách 3: DMA vòng và lệnh UART ==
  [XANH] write_pos(16, NDTR=16) = 0
  [XANH] write_pos(16, NDTR=9) = 7
  [XANH] write_pos(16, NDTR=1) = 15
  IDLE 1: NDTR=10, đọc 6 byte: "LED ON"
  [XANH] lệnh 1 = "LED ON"
  IDLE 2: NDTR=1, đọc 9 byte: "SPEED 120"
  [XANH] lệnh 2 = "SPEED 120"
  IDLE 3: NDTR=11, đọc 6 byte: "STATUS" (vắt qua cuối vòng)
  [XANH] lệnh 3 = "STATUS" dù nằm vắt qua cuối vòng
  [XANH] không có byte mới -&gt; trả 0
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 9 µs/mẫu -&gt; kịp
  [XANH] 100 mẫu, 10 µs/mẫu, CPU 12 µs/mẫu -&gt; KHÔNG kịp
Kết quả: 9/9 xanh</div>
<h4>Thử thách 4</h4>
<pre><code class="language-c">// ghi tên các bit đang bật (từ bit thấp đến cao), cách nhau ", "; trả số bit bật
static int cfsr_decode(uint32_t cfsr, char *out, size_t max) {
    int dem = 0;
    out[0] = '&#92;0';
    for (size_t i = 0; i &lt; sizeof CFSR / sizeof CFSR[0]; i++) {
        if (cfsr &amp; (1u &lt;&lt; CFSR[i].bit)) {
            if (dem++) strncat(out, ", ", max - strlen(out) - 1);
            strncat(out, CFSR[i].ten, max - strlen(out) - 1);
        }
    }
    return dem;
}

// khung ngăn xếp: R0 R1 R2 R3 R12 LR PC xPSR  =&gt; PC ở chỉ số 6, LR ở chỉ số 5
static uint32_t frame_pc(const uint32_t *frame) { return frame[6]; }

// bit 2 của EXC_RETURN: 1 = khung nằm trên PSP (task), 0 = MSP
static int exc_return_uses_psp(uint32_t exc_return) { return (exc_return &amp; 4u) != 0; }</code></pre>
<p>Lỗi ở bản khởi đầu: mặt nạ lệch một bit (<code>bit + 1</code>) làm mọi tên đều sai; lấy phần tử cuối của khung (xPSR) làm PC; kiểm bit 3 thay cho bit 2 của EXC_RETURN. Output sau khi sửa (thật):</p>
<div class="out">== Thử thách 4: đọc hiện trường HardFault ==
  CFSR=0x00008200 -&gt; PRECISERR, BFARVALID
  [XANH] 0x00008200 = PRECISERR, BFARVALID
  [XANH] 0x02000000 = DIVBYZERO
  [XANH] 0x00020000 = INVSTATE
  [XANH] 0x00000082 = DACCVIOL, MMARVALID
  [XANH] 0 = không bit nào bật
  PC = 0x080001A6 -&gt; sensor_read
  LR = 0x08000233 -&gt; main
  [XANH] PC lấy đúng chỉ số 6
  [XANH] PC 0x080001A6 nằm trong sensor_read
  [XANH] PC 0 không thuộc hàm nào
  [XANH] EXC_RETURN 0xFFFFFFF9 -&gt; MSP
  [XANH] EXC_RETURN 0xFFFFFFFD -&gt; PSP
Kết quả: 10/10 xanh</div>

<h3>🚀 Thử thách thêm (dành cho người muốn đi xa hơn)</h3>
<ul>
<li>Viết thêm tham số số bit ưu tiên cho <code>nvic_ip_byte</code> để dùng được cho cả họ F0/G0 (chỉ 2 bit ưu tiên, bài 12.1) và F4 (4 bit).</li>
<li>Viết vòng lặp thử mọi M (2–63), N (50–432) và P cho HSE 8 MHz để tìm <em>mọi</em> cấu hình cho SYSCLK = 168 MHz mà PLL48 đúng 48 MHz; đếm xem có bao nhiêu cấu hình hợp lệ (đếm bằng chương trình, đừng đoán).</li>
<li>Thêm vào <code>ring_extract</code> một bộ đếm tổng số byte đã ghi để phát hiện trường hợp DMA đã quay quá một vòng so với con trỏ đọc (tràn).</li>
<li>Viết lại phần đọc khung ở Mốc dự án (06-them.mjs) để chịu được khung bị cắt đôi giữa hai lần nhận dữ liệu.</li>
</ul>

<h3>🛠 Mốc dự án 12 — Hồ sơ STM32 cho đề tài của bạn: xung nhịp, ưu tiên ngắt, DMA và hiện trường lỗi</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">bài 0.8</a>. Bảng bên dưới cho biết với từng đề tài gợi ý thì mốc này nghĩa là gì; đề tài tự chọn làm theo đúng các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế. Chưa có board thì không sao: mọi thứ dưới đây chạy được trên máy tính.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><code>docs/clock-plan.md</code>: cây xung nhịp cho board bạn dự định dùng, <em>tính bằng chương trình</em> (hàm <code>clock_calc</code> của bạn): SYSCLK, PCLK1/2, xung timer, chu kỳ chờ Flash, và tần số của timer/UART chính trong đề tài. Kèm một cấu hình cố ý sai và lỗi mà chương trình báo.</li>
<li><code>docs/ngat.md</code>: bảng ít nhất ba ngắt của đề tài (tên, mức ưu tiên, lý do) và hai phép thử <code>nvic_preempts</code> (một chen được, một không).</li>
<li><code>docs/dma.md</code> cùng chương trình: một luồng dữ liệu của đề tài đi qua bộ đệm vòng; tính hạn chót nửa bộ đệm với <em>giả định ghi rõ</em>; có ít nhất một bài kiểm thử cho khung/lệnh nằm vắt qua cuối vòng.</li>
<li><code>docs/fault.md</code>: một ca HardFault (giá trị VÍ DỤ do bạn đặt, ghi rõ không đo từ chip), giải mã bằng <code>cfsr_decode</code> và tra PC bằng bản đồ hàm.</li>
<li>Một tệp kiểm thử chạy trên máy tính in “X/X xanh”.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
<li>Phía Node.js đọc khung có CRC từ cổng nối tiếp (như 06-them.mjs bên dưới) và đẩy vào PostgreSQL của bạn.</li>
<li>Chạy bản mở rộng của sketch Wokwi ở mục 🔌 cho lệnh riêng của đề tài.</li>
</ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Nút người đi bộ vào ngắt ngoài; lập bảng ưu tiên cho nút, nhịp 1 ms và UART nhật ký; tính PSC/ARR cho nhịp 1 ms từ cây xung nhịp</td></tr>
<tr><td>Thang máy mini</td><td>Công tắc hành trình và nút dừng khẩn có ưu tiên cao nhất; tính PSC/ARR cho xung động cơ bước; một ca HardFault mẫu</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Lệnh từ đầu đọc thẻ/PC vào bộ đệm vòng, tách lệnh khi UART rảnh; kiểm thử lệnh vắt qua cuối vòng</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Đọc ADC bằng DMA vào bộ đệm vòng, tính hạn chót; gửi khung có CRC sang Node.js</td></tr>
<tr><td>Nhà thông minh</td><td>Bật/tắt relay module cách ly bằng BSRR (nguyên tử); ngắt cảm biến cửa; chỉ mô phỏng, không tự đấu điện lưới</td></tr>
<tr><td>Xe dò line / xe tránh vật cản</td><td>Tính PSC/ARR cho PWM động cơ; mảng cảm biến qua ADC + DMA; ngắt encoder ưu tiên cao</td></tr>
<tr><td>Robot hai bánh tự cân bằng</td><td>Vòng PID chạy trong ngắt timer chu kỳ cố định với ưu tiên cao nhất; tính hạn chót từ chu kỳ; kiểm thử hàm tính</td></tr>
<tr><td>Ô tô tự lái mini</td><td>Lệnh lái từ máy tính/camera qua UART + DMA; ngắt dừng khẩn ưu tiên cao nhất; ghi lại hiện trường lỗi</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Khung dữ liệu có CRC giữa thiết bị và gateway; trình xử lý HardFault lưu PC/CFSR để báo lên server</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Bộ ghi rung cho máy bơm”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Mọi con số dưới đây là <strong>ví dụ với giả định</strong>: thạch anh HSE 8 MHz (chế độ bypass từ ST-Link), lấy mẫu 4000 Hz, bộ đệm 256 mẫu, CPU xử lý 2 µs mỗi mẫu, tín hiệu rung do chương trình tự tạo (sóng 50 Hz cộng nhiễu giả). Chương trình đã chạy THẬT trên máy tính; output dán nguyên văn.</p>
<div class="callout danger"><p><strong>An toàn điện.</strong> Máy bơm thật thường chạy điện lưới 220 V có thể gây chết người. Trong bài này bạn chỉ làm việc với <em>tín hiệu</em> (số liệu giả lập), không đấu dây vào bơm. Nếu sau này gắn cảm biến rung lên vỏ bơm thật, hãy nhờ người có chuyên môn và chỉ gắn ở bên ngoài vỏ; không bao giờ nối chân vi điều khiển trực tiếp vào động cơ hay relay (luôn qua mạch đệm hoặc module cách ly).</p></div>
<p>Dữ liệu của ví dụ mẫu đi qua các tầng sau, từ cảm biến đến cơ sở dữ liệu của bạn:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PostgreSQL + Node.js</span><span class="lz-v">Lưu số đo, vẽ biểu đồ, báo động khi vượt ngưỡng (bài 13.x).</span></div>
<div class="lz-layer"><span class="lz-k">Khung UART có CRC</span><span class="lz-v">8 byte mỗi nửa bộ đệm: AA 55, độ dài, hai số 16 bit, CRC-8.</span></div>
<div class="lz-layer"><span class="lz-k">CPU xử lý từng nửa bộ đệm</span><span class="lz-v">Tính biên độ và giá trị hiệu dụng trong ngắt HT/TC; hạn chót 32 ms.</span></div>
<div class="lz-layer"><span class="lz-k">DMA chép ADC vào bộ đệm vòng</span><span class="lz-v">Không tốn CPU cho từng mẫu; NDTR đếm ngược.</span></div>
<div class="lz-layer"><span class="lz-k">TIM2 kích ADC 4000 Hz</span><span class="lz-v">Xung 90 MHz chia theo PSC và ARR từ cây xung nhịp.</span></div>
</div>
<pre><code class="language-c">// Mốc dự án 12 — VÍ DỤ MẪU: "Bộ ghi rung cho máy bơm" trên STM32F446RE (NUCLEO-F446RE).
// Toàn bộ chạy trên máy tính: tính kế hoạch xung nhịp/DMA/UART rồi phân tích hai nửa bộ đệm.
// Biên dịch: cc -std=c11 -Wall -O2 -o 05-mau-moc 05-mau-moc.c -lm
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;

#define PI 3.14159265358979323846
#define N_BUF 256                 // bộ đệm DMA vòng: 256 mẫu 16 bit
#define FS_HZ 4000u               // tần số lấy mẫu mục tiêu

static uint8_t crc8(const uint8_t *p, int n) {            // CRC-8, đa thức 0x07, khởi đầu 0
    uint8_t c = 0;
    for (int i = 0; i &lt; n; i++) {
        c ^= p[i];
        for (int b = 0; b &lt; 8; b++) c = (c &amp; 0x80) ? (uint8_t)((c &lt;&lt; 1) ^ 0x07) : (uint8_t)(c &lt;&lt; 1);
    }
    return c;
}

static uint32_t lcg = 12345u;                              // nhiễu giả, lặp lại được
static int noise(void) { lcg = lcg * 1103515245u + 12345u; return (int)((lcg &gt;&gt; 16) % 41u) - 20; }

static void fill_signal(uint16_t *buf, int n0, int n, double amp) {   // ADC 12 bit, trung tâm 2048
    for (int i = 0; i &lt; n; i++) {
        double t = (double)(n0 + i) / FS_HZ;
        double v = 2048.0 + amp * sin(2 * PI * 50.0 * t) + noise();
        buf[i] = (uint16_t)(v &lt; 0 ? 0 : v &gt; 4095 ? 4095 : v + 0.5);
    }
}

static void analyse_half(const uint16_t *h, int n, uint16_t *p2p, uint16_t *rms) {
    uint16_t lo = 65535, hi = 0; double sum = 0, sq = 0;
    for (int i = 0; i &lt; n; i++) { if (h[i] &lt; lo) lo = h[i]; if (h[i] &gt; hi) hi = h[i]; sum += h[i]; }
    double mean = sum / n;
    for (int i = 0; i &lt; n; i++) sq += (h[i] - mean) * (h[i] - mean);
    *p2p = (uint16_t)(hi - lo);
    *rms = (uint16_t)(sqrt(sq / n) + 0.5);
}

int main(void) {
    printf("== 1. Kế hoạch xung nhịp (ví dụ: HSE 8 MHz Bypass từ ST-Link) ==&#92;n");
    double hse = 8e6; int M = 4, N = 180, P = 2;
    double sysclk = hse / M * N / P, pclk1 = sysclk / 4, tim2 = 2 * pclk1;   // APB1/4 =&gt; timer x2
    printf("SYSCLK = %.0f MHz, PCLK1 = %.0f MHz, TIM2 = %.0f MHz&#92;n", sysclk / 1e6, pclk1 / 1e6, tim2 / 1e6);
    uint32_t psc = 89, arr = (uint32_t)(tim2 / (psc + 1) / FS_HZ) - 1;
    printf("TIM2: PSC=%u, ARR=%u -&gt; TRGO %.2f Hz (kích ADC)&#92;n", (unsigned)psc, (unsigned)arr, tim2 / ((psc + 1.0) * (arr + 1.0)));

    printf("== 2. Lịch DMA ==&#92;n");
    int half = N_BUF / 2;
    double half_ms = 1000.0 * half / FS_HZ;
    double cpu_us_per_sample = 2.0;                        // GIẢ ĐỊNH ví dụ: hàm phân tích tốn 2 µs/mẫu
    double need_ms = half * cpu_us_per_sample / 1000.0;
    printf("Bộ đệm %d mẫu = %d byte; nửa bộ đệm %d mẫu đầy sau %.1f ms&#92;n", N_BUF, N_BUF * 2, half, half_ms);
    printf("CPU cần %.3f ms mỗi nửa (giả định %.1f µs/mẫu) -&gt; chiếm %.2f%% hạn chót %s&#92;n",
           need_ms, cpu_us_per_sample, 100.0 * need_ms / half_ms, need_ms &lt; half_ms ? "(kịp)" : "(KHÔNG kịp)");

    printf("== 3. Băng thông UART 115200 8N1 ==&#92;n");
    double uart_bps = 115200.0 / 10.0;                     // 10 bit/byte: start + 8 + stop
    double raw_bps = FS_HZ * 2.0;
    double frames_per_s = (double)FS_HZ / half;
    int frame_len = 2 + 1 + 4 + 1;                         // AA 55 | len | p2p(2) rms(2) | crc
    printf("Dữ liệu thô: %.0f byte/s (%.0f%% đường truyền)&#92;n", raw_bps, 100.0 * raw_bps / uart_bps);
    printf("Khung tóm tắt %d byte x %.2f khung/s = %.1f byte/s (%.2f%% đường truyền)&#92;n",
           frame_len, frames_per_s, frame_len * frames_per_s, 100.0 * frame_len * frames_per_s / uart_bps);

    printf("== 4. Phân tích hai nửa bộ đệm ==&#92;n");
    const double bien_do[2] = { 300.0, 900.0 };           // bơm tốt / bơm rung mạnh (ví dụ)
    const char *ten[2] = { "bơm bình thường", "ổ bi mòn (rung mạnh)" };
    for (int k = 0; k &lt; 2; k++) {
        uint16_t buf[N_BUF], p2p, rms;
        fill_signal(buf, 0, N_BUF, bien_do[k]);
        analyse_half(buf, half, &amp;p2p, &amp;rms);
        uint8_t f[8] = { 0xAA, 0x55, 4, (uint8_t)(p2p &amp; 0xFF), (uint8_t)(p2p &gt;&gt; 8), (uint8_t)(rms &amp; 0xFF), (uint8_t)(rms &gt;&gt; 8), 0 };
        f[7] = crc8(&amp;f[2], 5);
        printf("%-22s p2p=%4u rms=%4u (%.0f mV) -&gt; %s&#92;n", ten[k], p2p, rms, rms * 3300.0 / 4095.0, rms &gt; 400 ? "BÁO ĐỘNG" : "bình thường");
        printf("  khung gửi PC:");
        for (int i = 0; i &lt; 8; i++) printf(" %02X", f[i]);
        printf("&#92;n");
    }
    return 0;
}</code></pre>
<div class="out">== 1. Kế hoạch xung nhịp (ví dụ: HSE 8 MHz Bypass từ ST-Link) ==
SYSCLK = 180 MHz, PCLK1 = 45 MHz, TIM2 = 90 MHz
TIM2: PSC=89, ARR=249 -&gt; TRGO 4000.00 Hz (kích ADC)
== 2. Lịch DMA ==
Bộ đệm 256 mẫu = 512 byte; nửa bộ đệm 128 mẫu đầy sau 32.0 ms
CPU cần 0.256 ms mỗi nửa (giả định 2.0 µs/mẫu) -&gt; chiếm 0.80% hạn chót (kịp)
== 3. Băng thông UART 115200 8N1 ==
Dữ liệu thô: 8000 byte/s (69% đường truyền)
Khung tóm tắt 8 byte x 31.25 khung/s = 250.0 byte/s (2.17% đường truyền)
== 4. Phân tích hai nửa bộ đệm ==
bơm bình thường   p2p= 627 rms= 198 (160 mV) -&gt; bình thường
  khung gửi PC: AA 55 04 73 02 C6 00 C2
ổ bi mòn (rung mạnh) p2p=1820 rms= 597 (481 mV) -&gt; BÁO ĐỘNG
  khung gửi PC: AA 55 04 1C 07 55 02 55</div>
<p>Đọc kết quả: HSE 8 MHz với M=4, N=180, P=2 ra 180 MHz; APB1 chia 4 nên PCLK1 = 45 MHz và timer APB1 = 90 MHz (×2). Với PSC=89 timer đếm 1 MHz; ARR=249 cho ra đúng 4000 Hz kích ADC. Nửa bộ đệm (128 mẫu) đầy sau 32 ms, CPU cần khoảng 0,256 ms nên còn dư rất nhiều. Gửi dữ liệu thô sẽ chiếm phần lớn đường truyền UART 115200, còn gửi khung tóm tắt (8 byte, 31,25 khung mỗi giây) chỉ chiếm một phần rất nhỏ. Hai khung hex cuối là thứ máy tính sẽ nhận; bước tiếp theo là phía Node.js đọc chúng:</p>
<pre><code class="language-javascript">// Mốc 12 — phía máy tính (Node.js): đọc dòng byte UART từ STM32, tìm khung AA 55, kiểm CRC-8, tự đồng bộ lại.
// Chạy: node 06-them.mjs
const crc8 = (bytes) =&gt; {
  let c = 0;
  for (const b of bytes) { c ^= b; for (let i = 0; i &lt; 8; i++) c = (c &amp; 0x80) ? ((c &lt;&lt; 1) ^ 0x07) &amp; 0xFF : (c &lt;&lt; 1) &amp; 0xFF; }
  return c;
};
const hex = (a) =&gt; [...a].map((b) =&gt; b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
const dungKhung = (p2p, rms) =&gt; {
  const f = [0xAA, 0x55, 4, p2p &amp; 0xFF, p2p &gt;&gt; 8, rms &amp; 0xFF, rms &gt;&gt; 8];
  f.push(crc8(f.slice(2)));
  return f;
};

// 1) kiểm chéo với chương trình C (05-mau-moc.c): cùng số liệu phải ra cùng byte
const tuC = { 'bình thường': 'AA 55 04 73 02 C6 00 C2', 'báo động': 'AA 55 04 1C 07 55 02 55' };
console.log('== Kiểm chéo C &lt;-&gt; Node.js ==');
for (const [ten, p2p, rms] of [['bình thường', 627, 198], ['báo động', 1820, 597]]) {
  const js = hex(dungKhung(p2p, rms));
  console.log(&#96;&#36;{ten}: Node.js &#36;{js} | C &#36;{tuC[ten]} | &#36;{js === tuC[ten] ? 'KHỚP' : 'LỆCH'}&#96;);
}

// 2) dòng byte "bẩn": rác đầu dòng, một khung hỏng CRC, một khung hoàn chỉnh sau đó
const luong = [0x00, 0x13, ...dungKhung(627, 198), 0x7E, ...dungKhung(1820, 597)];
luong[luong.indexOf(0x7E) - 3] ^= 0x10;           // làm hỏng một bit trong khung thứ nhất
const ketQua = [];
let i = 0, rac = 0, hong = 0;
while (i &lt; luong.length) {
  if (luong[i] === 0xAA &amp;&amp; luong[i + 1] === 0x55 &amp;&amp; i + 3 &lt;= luong.length) {
    const len = luong[i + 2], het = i + 3 + len + 1;
    if (het &lt;= luong.length) {
      const body = luong.slice(i + 2, het - 1);
      if (crc8(body) === luong[het - 1]) {
        ketQua.push({ p2p: body[1] | (body[2] &lt;&lt; 8), rms: body[3] | (body[4] &lt;&lt; 8) });
        i = het; continue;
      }
      hong++; i += 2; continue;                    // CRC sai: bỏ 2 byte đầu, tìm AA 55 kế tiếp
    }
  }
  rac++; i++;
}
console.log('== Đọc dòng byte UART có nhiễu ==');
console.log(&#96;tổng &#36;{luong.length} byte | khung đúng: &#36;{ketQua.length} | khung hỏng CRC: &#36;{hong} | byte rác bỏ qua: &#36;{rac}&#96;);
for (const k of ketQua) console.log(&#96;khung đúng: p2p=&#36;{k.p2p} rms=&#36;{k.rms} -&gt; &#36;{k.rms &gt; 400 ? 'BÁO ĐỘNG' : 'bình thường'}&#96;);</code></pre>
<div class="out">== Kiểm chéo C &lt;-&gt; Node.js ==
bình thường: Node.js AA 55 04 73 02 C6 00 C2 | C AA 55 04 73 02 C6 00 C2 | KHỚP
báo động: Node.js AA 55 04 1C 07 55 02 55 | C AA 55 04 1C 07 55 02 55 | KHỚP
== Đọc dòng byte UART có nhiễu ==
tổng 19 byte | khung đúng: 1 | khung hỏng CRC: 1 | byte rác bỏ qua: 9
khung đúng: p2p=1820 rms=597 -&gt; BÁO ĐỘNG</div>
<p>Hai số hex của chương trình C và của Node.js khớp nhau (kiểm chéo hai ngôn ngữ) cho thấy cách tính CRC-8 hai bên nhất quán. Phần đọc dòng byte “bẩn” bỏ qua rác, loại khung hỏng CRC và tự đồng bộ lại ở khung đúng kế tiếp — bài 10.1 và 12.4 đã dạy ý tưởng khung và tách lệnh.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li>Năm mục bắt buộc có mặt trong repo; số liệu trong <code>docs/clock-plan.md</code> do chương trình in ra (không gõ tay).</li>
<li>Mỗi mục có một ca “cố ý sai” và chương trình bắt được nó (một dòng đỏ hoặc cờ lỗi) rồi lại xanh sau khi sửa.</li>
<li>Bảng ngắt có lý do cho từng mức ưu tiên, không chỉ con số.</li>
<li>Mọi giả định (µs mỗi mẫu, tần số lấy mẫu…) được ghi rõ là giả định.</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này (ví dụ tag <code>moc-12</code>)</li><li>ảnh chụp output chương trình kiểm thử và bảng ngắt</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Phần STM32 cần board hoặc trình mô phỏng chuyên biệt; ở đây ta thử <em>ý tưởng</em> của Thử thách 3 trên Wokwi với Arduino UNO: thư viện Serial của Arduino giữ một bộ đệm vòng trong RAM do ngắt nhận UART lấp đầy (đóng vai DMA về ý tưởng), và mã dưới đây chờ “UART rảnh” 20 ms để biết một lệnh đã kết thúc (đóng vai cờ IDLE). Wokwi chạy dự án mới không cần đăng nhập: mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>.</p>
<table><thead><tr><th>Linh kiện · chân</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>UNO chân 8</td><td>Điện trở 220 Ω</td></tr>
<tr><td>Đầu kia của điện trở</td><td>LED · anode (chân dương)</td></tr>
<tr><td>LED · cathode (chân âm)</td><td>UNO GND</td></tr>
</tbody></table>
<p>Nếu bỏ điện trở, trên board thật LED và chân vi điều khiển có thể hỏng (datasheet ATmega328P rev. 7810D ghi 40 mA là mức tối đa tuyệt đối cho mỗi chân). Dán mã sau vào <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: nhận lệnh UART theo kiểu "đợi hết lời" (giống cờ IDLE của STM32 ở bài 12.4).
// Thư viện Serial của Arduino đã có sẵn bộ đệm vòng do ngắt UART lấp đầy (giống DMA về ý tưởng).
const uint8_t LED_PIN = 8;          // LED + điện trở 220 ohm nối chân 8
const uint8_t BUF = 24;
char cmd[BUF];
uint8_t n = 0;
unsigned long lastByteMs = 0;

void xuLy(const char *s) {
  if (strcmp(s, "LED ON") == 0) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println(F("OK: den bat"));
  } else if (strcmp(s, "LED OFF") == 0) {
    digitalWrite(LED_PIN, LOW);
    Serial.println(F("OK: den tat"));
  } else if (strcmp(s, "STATUS") == 0) {
    Serial.print(F("LED="));
    Serial.println(digitalRead(LED_PIN));
  } else {
    Serial.println(F("ERR: lenh la"));
  }
}

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("San sang. Go: LED ON | LED OFF | STATUS"));
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '&#92;r' || c == '&#92;n') continue;       // bỏ ký tự xuống dòng
    if (n &lt; BUF - 1) cmd[n++] = c;
    lastByteMs = millis();
  }
  if (n &gt; 0 &amp;&amp; millis() - lastByteMs &gt;= 20) {   // 20 ms không có byte mới = "IDLE"
    cmd[n] = '&#92;0';
    xuLy(cmd);
    n = 0;
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật — xem 🔌; logic tách lệnh theo “hết lời” giống demo 03 ở trên. Bài chưa chạy thử nó trên Wokwi.)</p>
<div class="callout ok"><p><strong>Bạn sẽ thấy (mong đợi):</strong> sau khi bấm chạy, cửa sổ Serial hiện “San sang. Go: LED ON | LED OFF | STATUS”. Gõ <code>LED ON</code> rồi gửi: LED sáng và hiện “OK: den bat”. Gõ <code>STATUS</code>: hiện “LED=1”. Gõ <code>LED OFF</code>: LED tắt, hiện “OK: den tat”. Gõ một lệnh khác: hiện “ERR: lenh la”. 20 ms bằng khoảng 19 lần thời gian của một byte (một byte gồm 10 bit, khoảng 1,04 ms ở 9600 baud), đủ để biết người gõ đã gửi xong.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Logic tính toán (cây xung nhịp, tách khung, giải mã lỗi) được viết thành hàm thuần và kiểm thử trên máy tính trong hệ thống tích hợp liên tục (CI) mỗi lần đẩy mã; phần chạm phần cứng được kiểm riêng trên board thật.</li>
<li>Buổi review sơ đồ và firmware có bảng xung nhịp và bảng ưu tiên ngắt: người duyệt hỏi “vì sao ngắt này cao hơn ngắt kia”, và câu trả lời phải nằm trong tài liệu, không nằm trong đầu một người.</li>
<li>Bộ quy tắc như MISRA C và công cụ phân tích tĩnh được dùng để bắt các lỗi kiểu dịch bit số có dấu hay ép kiểu mất dữ liệu — cùng họ lỗi với Ariane 5 ở trên.</li>
<li>Mỗi bản phát hành lưu <code>.elf</code>, <code>.map</code> và mã commit; trình xử lý HardFault ghi PC, LR, CFSR rồi báo lên server ở lần khởi động sau — với bạn làm Node.js, đây là một endpoint thu crash log (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">bài 14.4</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“Vì sao <code>GPIOA-&gt;MODER |= (1 &lt;&lt; 16)</code> chưa chắc đặt được chế độ?”</strong> Vì mỗi chân có hai bit; nếu hai bit cũ khác 00 thì OR chỉ cộng thêm bit chứ không đưa về 01. Phải xoá hai bit bằng mặt nạ rồi mới đặt; viết hằng số có hậu tố <code>u</code>.</li>
<li><strong>“Làm sao biết DMA đã ghi tới đâu trong bộ đệm vòng?”</strong> Đọc NDTR (số phần tử còn lại, đếm ngược) rồi lấy kích thước trừ NDTR; so với vị trí đọc của CPU để biết byte mới; nhớ xử lý quay vòng và hạn chót nửa bộ đệm.</li>
<li><strong>“Board bị HardFault, bạn đọc gì đầu tiên?”</strong> HFSR và CFSR để biết loại lỗi, BFAR nếu cờ hợp lệ; xác định khung nằm trên MSP hay PSP; lấy PC và LR; tra PC trong <code>.elf</code> đúng phiên bản bằng bản đồ hàm hoặc <code>arm-none-eabi-addr2line</code>.</li>
</ul>

<h3>Kiến thức liên quan và các bài học tiếp theo</h3>
<ul>
<li>Làm lại các khái niệm: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 NVIC</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3 cây xung nhịp</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 DMA</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5 gỡ lỗi SWD</a>.</li>
<li>Kiểm tra nhanh kiến thức chương: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-7-quiz">bài 12.7</a>. Chương sau đưa dữ liệu lên cloud: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">13.1 MQTT</a>.</li>
<li>Gỡ lỗi có phương pháp nói chung: <a href="/courses/debug-co-phuong-phap">khoá gỡ lỗi có phương pháp</a>; phía máy chủ Node.js của bạn: <a href="/courses/nodejs">khoá Node.js</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>01-khoi-dau.c</code> đến <code>04-khoi-dau.c</code>, chạy cả bốn và ghi lại điểm đỏ ban đầu (4/10, 5/12, 2/9, 4/10). Sửa từng hàm TODO cho tới khi cả bốn xanh.</li>
<li>Trong <code>02-khoi-dau.c</code> (sau khi sửa), thêm vào <code>main</code> một lần gọi <code>clock_calc(25e6, 25, 192, 2, 4, 1, 4, 2, &amp;c)</code> và in giá trị trả về, <code>c.sysclk</code>, <code>c.pll48</code>, <code>c.flash_ws</code>.</li>
<li>Trong <code>03-khoi-dau.c</code> (sau khi sửa), gọi <code>dma_feed</code> cho chuỗi “STATUS” rồi gọi <code>ring_extract</code> hai lần liên tiếp với <code>out_max</code> bằng 4.</li>
<li>Trong <code>04-khoi-dau.c</code> (sau khi sửa), gọi <code>cfsr_decode(0x00000100u, s, sizeof s)</code> và in <code>s</code>.</li>
</ol><p><strong>Đạt khi:</strong> cả bốn chương trình in “Kết quả: N/N xanh” với N bằng tổng số bài kiểm; bước 2 in giá trị trả về 0 (không lỗi), SYSCLK = 96 MHz, PLL48 = 48 MHz và 3 chu kỳ chờ Flash; bước 3 lần đầu trả 3 byte “STA”, lần hai trả 3 byte “TUS”; bước 4 in “IBUSERR”.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Unit test (kiểm thử đơn vị)</span><span class="v">Chương trình nhỏ gọi một hàm với đầu vào biết trước và so kết quả với đáp án đúng.</span></div>
<div class="kv"><span class="k">MODER (thanh ghi chế độ chân)</span><span class="v">Mỗi chân hai bit: 00 vào, 01 ra, 10 chức năng thay thế, 11 analog.</span></div>
<div class="kv"><span class="k">BSRR (thanh ghi đặt/xoá bit)</span><span class="v">Ghi nửa thấp để bật, nửa cao để tắt đúng các chân chọn, không cần đọc-sửa-ghi.</span></div>
<div class="kv"><span class="k">Preempt (chen ngang)</span><span class="v">Ngắt mới ngắt được ngắt đang chạy khi phần ưu tiên chen ngang của nó nhỏ hơn.</span></div>
<div class="kv"><span class="k">PLL (bộ nhân tần)</span><span class="v">Mạch nhân xung chuẩn nhỏ lên xung cao rồi chia thành các nhịp cho từng khối.</span></div>
<div class="kv"><span class="k">Ring buffer (bộ đệm vòng)</span><span class="v">Mảng có hai con trỏ ghi và đọc, hết mảng thì quay về đầu.</span></div>
<div class="kv"><span class="k">NDTR (số phần tử còn lại)</span><span class="v">Thanh ghi DMA đếm ngược số phần tử chưa chuyển; vị trí ghi bằng kích thước trừ NDTR.</span></div>
<div class="kv"><span class="k">HardFault (lỗi cứng)</span><span class="v">Ngoại lệ của Cortex-M khi CPU gặp lỗi nghiêm trọng; CFSR cho biết loại lỗi cụ thể.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Muốn đổi chế độ một chân phải xoá hai bit cũ rồi mới đặt bit mới; muốn đổi nhiều chân an toàn thì ghi BSRR thay vì đọc-sửa-ghi ODR.</li>
<li>Mức ưu tiên NVIC nằm ở các bit cao của byte, số nhỏ là quan trọng hơn, và chỉ phần “chen ngang” quyết định ai chen được ai.</li>
<li>Cây xung nhịp có giới hạn cứng ở từng nhánh; timer nhân đôi xung khi bộ chia APB lớn hơn 1, và Flash cần thêm chu kỳ chờ theo tần số.</li>
<li>NDTR đếm ngược, nên vị trí DMA ghi tới là kích thước trừ NDTR; luôn xử lý quay vòng và tính hạn chót của nửa bộ đệm.</li>
<li>Đọc HardFault bằng CFSR cho loại lỗi, khung ngăn xếp cho PC, và tệp .elf đúng phiên bản để biết dòng mã.</li>
<li>Logic firmware viết thành hàm thuần rồi kiểm thử trên máy tính: cách rẻ nhất để bắt lỗi trước khi chạm phần cứng.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (ST, GitHub)</span><span class="lc-sub">Mã nguồn chính thức của HAL, LL và các ví dụ cho STM32F4; đọc để đối chiếu tên thanh ghi và hàm đã dùng trong chương 12.</span></span>
</a>
<a class="link-card" href="https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">UM1724 — Hướng dẫn board STM32 Nucleo-64</span><span class="lc-sub">Sơ đồ, chân, nguồn xung và mạch ST-Link của board NUCLEO-F446RE.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Báo cáo hội đồng điều tra Ariane 501</span><span class="lc-sub">Nguồn chính thống về vụ tự huỷ năm 1996 do lỗi tràn khi đổi kiểu số.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — gỡ lỗi bằng GDB</span><span class="lc-sub">Cách dừng, bước và xem biến trong mô phỏng Wokwi khi bạn mở rộng mục 🔌.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.7 — Chapter 12 quiz|||12.7 — Kiểm tra Chương 12",
      slug: "emb-12-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp chương 12: ưu tiên NVIC và mức trần FreeRTOS, lỗi MODER, cấu hình PLL cho USB 48 MHz, quy tắc timer nhân đôi, NDTR đếm phần tử, bộ đệm UART vòng với IDLE, giải mã CFSR và khung ngăn xếp HardFault.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.7 · Quiz</span>
<h2>Check what stuck: STM32 interrupts, registers, clocks, DMA and the debugger in eight questions</h2>
<p class="lead">Eight troubleshooting scenarios in the order of chapter 12 (12.1 to 12.5): NVIC priorities against the FreeRTOS ceiling, a MODER bit-field bug, a PLL setting that must give exactly 48 MHz for USB, the timer x2 rule, a DMA length counted in items, a circular UART buffer read after an IDLE event, a HardFault status register and a stacked frame. Answer from memory first, then read EVERY explanation, including the ones you got right.</p>

<h3>How to take it</h3>
<ul>
  <li>You have 12 minutes and 8 questions. Do them without opening the lessons; a wrong answer teaches you more than a lucky right one.</li>
  <li>Each question gives a small log, a register value or a few lines of code. Work out the answer with a pencil; the numbers are small on purpose.</li>
  <li>After you submit, run the four small C programs of this lesson (see the last section): they recompute every number used in the answers.</li>
</ul>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Idea tested</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1</a></td><td>NVIC priority byte, 4 priority bits, FreeRTOS ceiling</td></tr>
<tr><td>2</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a></td><td>MODER has 2 bits per pin; clear before you set</td></tr>
<tr><td>3</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a></td><td>PLL limits and exact 48 MHz for USB</td></tr>
<tr><td>4</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a></td><td>Timer clock = 2 x PCLK when the APB prescaler is not 1</td></tr>
<tr><td>5</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a></td><td>NDTR counts items, not bytes</td></tr>
<tr><td>6</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a></td><td>Circular buffer, IDLE event and wrap-around</td></tr>
<tr><td>7</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a></td><td>Reading CFSR, BFAR and HFSR</td></tr>
<tr><td>8</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a></td><td>EXC_RETURN, the 8-word stacked frame and the function map</td></tr>
</tbody>
</table>

<h3>Self-check before you start</h3>
<ul>
  <li>I can explain that the NVIC keeps the priority in the 4 upper bits of a byte, that a smaller number is more urgent, and why an ISR that calls FromISR functions must stay at or below the FreeRTOS ceiling, and that the comparison with 0x50 only holds with NVIC_PRIORITYGROUP_4 (all 4 bits are preemption priority, no sub-priority), which FreeRTOS on Cortex-M requires (lesson 12.1).</li>
  <li>I can switch a pin's mode with bare registers by clearing both MODER bits first, and I know why a plain OR can land on Analog mode (lesson 12.2).</li>
  <li>I can check a PLL setting against the limits (VCO in 1 to 2 MHz, VCO out 100 to 432 MHz, SYSCLK at most 180 MHz) and compute the USB clock when USB uses the main PLL; I know 180 MHz on the F446 needs Over-drive (PWR_CR.ODEN/ODSWEN) and a matching number of Flash wait states (RM0390 table), and that PLLSAI with CK48MSEL can give an exact 48 MHz while the main PLL runs at 180 MHz (lesson 12.3).</li>
  <li>I can compute a timer frequency from PCLK, the x2 rule, PSC and ARR (lesson 12.3).</li>
  <li>I can size a DMA transfer in items, and turn NDTR into a write position that wraps around a circular buffer, knowing that pos == last_pos cannot tell 'no new bytes' from 'a full lap lost' (lesson 12.4).</li>
  <li>I can decode CFSR bits and find the crashing function from the stacked PC, including the FPU case where EXC_RETURN has bit 4 = 0 and the frame has 26 words (lesson 12.5).</li>
</ul>

<div class="callout warn"><strong>Not tested in these eight questions.</strong> The quiz samples the main failure modes only. Re-read separately: how to read a chip's part number and choose a board (12.1), HAL handles and callbacks (12.2), the CSS clock-security system and HSE_VALUE (12.3), the double-buffer deadline (12.4), and breakpoints versus watchpoints (12.5). The lab <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-6-lab">12.6</a> exercises them with code.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "the value looks right in the code, so the chip does what I wrote".</strong> Every error in this quiz is a gap between what you typed and what the hardware really does: a raw 6 becomes level 0 because only 4 bits count (Q1), an OR turns Output into Analog (Q2), a timer runs at twice the bus clock (Q4), 1024 means 2048 bytes (Q5). When something is silent or wrong, compute what the register really holds before you blame the board.</p></div>

<div class="callout ok"><strong>Interviewers will ask.</strong> These five errors are classic embedded interview questions:
<ul>
  <li>"Why must an ISR at priority level 0 never call a FromISR function?" (Because a smaller number is MORE urgent, so level 0 is above the FreeRTOS ceiling 0x50; also check that the grouping is NVIC_PRIORITYGROUP_4.)</li>
  <li>"Why does <code>MODER |= ...</code> sometimes leave the pin in Analog mode?" (An OR only adds 1-bits: 10 OR 01 = 11; clear the two bits first.)</li>
  <li>"A HardFault happened: how do you find the guilty line?" (Read EXC_RETURN bit 2 to choose MSP/PSP, take the stacked PC at offset 0x18, look it up in the map file, then read CFSR/BFAR; with an FPU frame the first 8 words are still read the same way.)</li>
</ul></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">STM32 &amp; NVIC</span><span class="lz-d">Cortex-M cores, part numbers, priority byte and the FreeRTOS ceiling.</span></div>
  <div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">HAL vs registers</span><span class="lz-d">CubeIDE, USER CODE blocks, MODER, ODR and the atomic BSRR.</span></div>
  <div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Clock tree</span><span class="lz-d">HSE, PLL, bus limits, clock gating, timer x2 and UART BRR.</span></div>
  <div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">DMA</span><span class="lz-d">NDTR in items, circular mode, half and full interrupts, UART IDLE.</span></div>
  <div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">SWD debugging</span><span class="lz-d">Breakpoints, watchpoints, HardFault, CFSR and the stacked frame.</span></div>
  <div class="lz-step"><span class="lz-k">12.6</span><span class="lz-t">Lab 12</span><span class="lz-d">Pure C functions for all of the above, plus your project milestone.</span></div>
</div>

<div class="callout danger"><strong>Electrical reminder.</strong> STM32 pins are 3.3 V logic and must not carry 5 V unless the datasheet marks them as 5 V tolerant and the chip is powered. Never drive a motor, solenoid or relay coil straight from a pin; use a driver stage with a flyback diode and a common ground. Mains 220 V is never touched without supervision and an isolated relay module: practise on a simulator only.</div>

<h3>After you submit: let the machine confirm the numbers</h3>
<p>Do this ONLY after the quiz, because the output reveals the answers. The four C programs are in this lesson's folder; they recompute the quiz numbers. Compile one and run it like this (the same two lines work for 01, 02 and 03 with their file names):</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 04-fault 04-fault.c
./04-fault</code></pre>
<p>(These four programs run on your computer, not on a board. The output below was produced by running them.)</p>
<div class="out">== Cau 1: tran uu tien FreeRTOS tren Cortex-M4 (4 bit uu tien) ==
MAX_SYSCALL = 5 &lt;&lt; 4 = 0x50
hien tai: SetPriority(irq, 2)      byte=0x20 -&gt; muc  2 -&gt; VUOT TRAN (cam goi API FreeRTOS)
A: SetPriority(irq, 0)             byte=0x00 -&gt; muc  0 -&gt; VUOT TRAN (cam goi API FreeRTOS)
B: SetPriority(irq, 6)             byte=0x60 -&gt; muc  6 -&gt; DUOC goi xQueueSendFromISR
C: NVIC-&gt;IP[irq] = 6 (ghi tho)     byte=0x06 -&gt; muc  0 -&gt; VUOT TRAN (cam goi API FreeRTOS)

== Cau 2: PA8 dang o che do AF (10), muon dat Output (01) ==
ban dau        MODER=0x00020000  PA8=2 (0=In 1=Out 2=AF 3=Analog)
|= (1UL&lt;&lt;16)   MODER=0x00030000  PA8=3
xoa roi dat    MODER=0x00010000  PA8=1</div>
<div class="out">== Cau 3: HSE = 8 MHz, can SYSCLK cao nhat + USB 48 MHz chinh xac ==
#1  M=4 N=168 P=2 Q=7 | VCO_in=2.00 ok | VCO_out=336.00 ok | SYSCLK=168.00 ok | PLL48=48.00 ok
#2  M=4 N=180 P=2 Q=7 | VCO_in=2.00 ok | VCO_out=360.00 ok | SYSCLK=180.00 ok | PLL48=51.43 LOI
#3  M=2 N=168 P=2 Q=7 | VCO_in=4.00 LOI | VCO_out=672.00 LOI | SYSCLK=336.00 LOI | PLL48=96.00 LOI
#4  M=4 N=192 P=2 Q=8 | VCO_in=2.00 ok | VCO_out=384.00 ok | SYSCLK=192.00 LOI | PLL48=48.00 ok
#1: SYSCLK 168 MHz -&gt; APB1 /4 = 42 MHz (&lt;=45), APB2 /2 = 84 MHz (&lt;=90)

== Cau 4: SYSCLK 180 MHz, APB1 /4 -&gt; PCLK1 = 45 MHz ==
hien tai   PSC=44 ARR=999 -&gt; TIM2 = 2000.00 Hz
sua PSC=89 ARR=999 -&gt; TIM2 = 1000.00 Hz
giam ARR PSC=44 ARR=499 -&gt; TIM2 = 4000.00 Hz
doi APB1 /2 -&gt; PCLK1 = 90 MHz &gt; 45 MHz (vuot gioi han APB1)</div>
<div class="out">== Cau 5: uint16_t buf[512], NDTR dat nham = sizeof(buf) ==
sizeof(buf)=1024 byte, so phan tu=512
NDTR=1024 -&gt; DMA ghi 2048 byte, tran 1024 byte sau mang
byte ngay sau mang (offset 1024) = 0x11 (truoc do la 0xAA)
NDTR dung = 512 phan tu -&gt; ghi 1024 byte, khong tran

== Cau 6: buffer RX vong 64 byte, doc theo su kien IDLE ==
pos = 64 - 50 = 14 ; last_pos = 60
quan bien: doc buf[60..64) roi buf[0..14)
so byte moi = 18
bay: chi doc buf[0..14) = 14 byte (thieu 4 byte)
bay: dung NDTR lam so byte = 50 (sai)
bay: last_pos - pos = 46 (la so du lieu CU)

== Canh bao: pos == last_pos mo ho ==
pos = 20, last_pos = 20 -&gt; cong thuc cho n = 0 (coi nhu KHONG co byte moi)
nhung neu DMA vua ghi tron mot vong 64 byte truoc khi ban doc, pos cung = 20 va 64 byte da bi mat
=&gt; doc du nhanh: ngat Half/Full-transfer + IDLE, moi lan toi da nua vong (32 byte)</div>
<div class="out">== Cau 7: giai ma CFSR ==
HFSR=0x40000000 (bit 30 FORCED=1)  CFSR=0x00008200  BFAR=0x2FFF0000
  bit  9 dang bat: PRECISERR
  bit 15 dang bat: BFARVALID
  IMPRECISERR (0x00000400) bat? khong
  UNDEFINSTR  (0x00010000) bat? khong

== Cau 8: khung ngan xep 8 tu + EXC_RETURN ==
EXC_RETURN=0xFFFFFFFD -&gt; bit 2 = 1 -&gt; khung nam tren PSP
  [PSP+0x00] R0   = 0x00000000
  [PSP+0x04] R1   = 0x20000A40
  [PSP+0x08] R2   = 0x00000010
  [PSP+0x0C] R3   = 0x00000000
  [PSP+0x10] R12  = 0x00000000
  [PSP+0x14] LR   = 0x08001045
  [PSP+0x18] PC   = 0x08001234
  [PSP+0x1C] xPSR = 0x61000000
PC o dia chi 0x20001F18 (offset 0x18) = 0x08001234 -&gt; ham Motor_Update
LR (noi goi) = 0x08001045 -&gt; ham Control_Loop
thu EXC_RETURN=0xFFFFFFF9 -&gt; bit 2 = 0 -&gt; MSP

== F446 co FPU: bit 4 cua EXC_RETURN ==
EXC_RETURN=0xFFFFFFFD -&gt; bit 2 = 1 (PSP), bit 4 = 1 -&gt; khung 8 tu
EXC_RETURN=0xFFFFFFED -&gt; bit 2 = 1 (PSP), bit 4 = 0 -&gt; khung 26 tu
EXC_RETURN=0xFFFFFFF9 -&gt; bit 2 = 0 (MSP), bit 4 = 1 -&gt; khung 8 tu
EXC_RETURN=0xFFFFFFE9 -&gt; bit 2 = 0 (MSP), bit 4 = 0 -&gt; khung 26 tu
8 tu dau (R0,R1,R2,R3,R12,LR,PC,xPSR) van o PSP+0x00..0x1C -&gt; PC van o PSP+0x18</div>
<p>Compare the lines with the explanations: for example, in question 1 the line <code>byte=0x06 -&gt; level 0</code> is exactly why a raw 6 is dangerous.</p>

<p>📌 Keep studying:</p>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 on GitHub</span><span class="lc-sub">Official ST firmware package with HAL, CMSIS headers and examples for the F4 family.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Wokwi: GDB debugging</span><span class="lc-sub">Official guide to stepping through code in the browser simulator when you have no board.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.7 · Kiểm tra</span>
<h2>Kiểm tra điều đã đọng lại: ngắt STM32, thanh ghi, xung nhịp, DMA và gỡ lỗi qua tám câu</h2>
<p class="lead">Tám tình huống xử lý lỗi theo đúng thứ tự chương 12 (từ 12.1 đến 12.5): ưu tiên ngắt NVIC so với mức trần của FreeRTOS, lỗi trường bit MODER, bộ thông số PLL phải ra đúng 48 MHz cho USB, quy tắc timer nhân đôi, độ dài DMA đếm theo phần tử, bộ đệm UART vòng được đọc sau sự kiện IDLE, thanh ghi trạng thái HardFault và khung ngăn xếp. Hãy trả lời bằng trí nhớ trước, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>

<h3>Cách làm bài</h3>
<ul>
  <li>Bạn có 12 phút cho 8 câu. Làm khi chưa mở các bài học; một câu sai dạy bạn nhiều hơn một câu đúng nhờ may.</li>
  <li>Mỗi câu cho một đoạn nhật ký nhỏ, một giá trị thanh ghi hoặc vài dòng mã. Hãy tính bằng bút chì; con số cố ý nhỏ cho dễ tính.</li>
  <li>Nộp bài xong, hãy chạy bốn chương trình C nhỏ của bài này (xem mục cuối): chúng tính lại mọi con số dùng trong đáp án.</li>
</ul>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Ý được kiểm</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1</a></td><td>Byte ưu tiên NVIC (bộ điều khiển ngắt lồng nhau), 4 bit ưu tiên, mức trần của FreeRTOS</td></tr>
<tr><td>2</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a></td><td>MODER (thanh ghi chế độ chân) có 2 bit mỗi chân; phải xoá trước khi đặt</td></tr>
<tr><td>3</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a></td><td>Giới hạn của PLL (vòng khoá pha, bộ nhân tần) và đúng 48 MHz cho USB</td></tr>
<tr><td>4</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a></td><td>Xung timer = 2 x PCLK khi bộ chia APB khác 1</td></tr>
<tr><td>5</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a></td><td>NDTR (số lượt truyền còn lại) đếm phần tử, không đếm byte</td></tr>
<tr><td>6</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4</a></td><td>Bộ đệm vòng, sự kiện IDLE (đường truyền im lặng) và quay vòng</td></tr>
<tr><td>7</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a></td><td>Đọc CFSR, BFAR và HFSR (các thanh ghi trạng thái lỗi)</td></tr>
<tr><td>8</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a></td><td>EXC_RETURN, khung 8 từ trên ngăn xếp và bản đồ hàm</td></tr>
</tbody>
</table>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi giải thích được NVIC giữ mức ưu tiên ở 4 bit cao của một byte, số nhỏ hơn thì gấp hơn, và vì sao ISR (hàm phục vụ ngắt) gọi hàm FromISR phải nằm ở hoặc dưới mức trần của FreeRTOS, và phép so với 0x50 chỉ đúng khi nhóm ưu tiên là NVIC_PRIORITYGROUP_4 (cả 4 bit là ưu tiên chính, không có ưu tiên phụ), điều FreeRTOS trên Cortex-M đòi hỏi (bài 12.1).</li>
  <li>Tôi đổi được chế độ một chân bằng thanh ghi trần bằng cách xoá cả hai bit MODER trước, và biết vì sao phép OR trơn có thể rơi vào chế độ Analog (bài 12.2).</li>
  <li>Tôi kiểm được một bộ thông số PLL theo giới hạn (VCO vào 1 đến 2 MHz, VCO ra 100 đến 432 MHz, SYSCLK tối đa 180 MHz) và tính được xung USB khi USB dùng PLL chính; tôi biết 180 MHz trên F446 cần bật Over-drive (PWR_CR.ODEN/ODSWEN) và số chu kỳ chờ Flash tương ứng (bảng RM0390), và biết PLLSAI cùng bit CK48MSEL có thể cho đúng 48 MHz trong khi PLL chính chạy 180 MHz (bài 12.3).</li>
  <li>Tôi tính được tần số timer từ PCLK, quy tắc nhân đôi, PSC và ARR (bài 12.3).</li>
  <li>Tôi đặt được kích thước một lượt DMA theo phần tử, và đổi NDTR thành vị trí ghi có quay vòng trong bộ đệm vòng, và biết pos == last_pos không phân biệt được 'không có byte mới' với 'mất cả một vòng' (bài 12.4).</li>
  <li>Tôi giải mã được các bit CFSR và tìm ra hàm bị sập từ PC đã lưu trên ngăn xếp, kể cả ca có FPU khi EXC_RETURN có bit 4 = 0 và khung dài 26 từ (bài 12.5).</li>
</ul>

<div class="callout warn"><strong>Tám câu này KHÔNG kiểm hết.</strong> Bài kiểm chỉ lấy mẫu các kiểu lỗi chính. Hãy đọc lại riêng: cách đọc mã chip và chọn board (12.1), handle và hàm callback của HAL (12.2), hệ bảo vệ xung nhịp CSS và HSE_VALUE (12.3), hạn chót của bộ đệm đôi (12.4), và breakpoint so với watchpoint (12.5). Bài lab <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-6-lab">12.6</a> luyện chúng bằng mã.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "giá trị trong mã nhìn đúng nên chip sẽ làm đúng điều tôi viết".</strong> Mọi lỗi trong bài kiểm này là khoảng cách giữa điều bạn gõ và điều phần cứng thật sự làm: số 6 ghi thô thành mức 0 vì chỉ 4 bit cao được tính (câu 1), phép OR biến Output thành Analog (câu 2), timer chạy nhanh gấp đôi xung bus (câu 4), 1024 thực ra là 2048 byte (câu 5). Khi có gì im lặng hoặc sai, hãy tính xem thanh ghi thật sự đang giữ giá trị gì trước khi đổ lỗi cho board.</p></div>

<div class="callout ok"><strong>Phỏng vấn viên sẽ hỏi.</strong> Năm lỗi này là câu phỏng vấn nhúng điển hình:
<ul>
  <li>"Vì sao ISR ở mức ưu tiên 0 không được gọi hàm FromISR?" (Vì số nhỏ hơn là GẤP hơn, nên mức 0 nằm trên mức trần 0x50 của FreeRTOS; cũng phải kiểm nhóm ưu tiên là NVIC_PRIORITYGROUP_4.)</li>
  <li>"Vì sao <code>MODER |= ...</code> đôi khi để chân ở chế độ Analog?" (Phép OR chỉ thêm bit 1: 10 OR 01 = 11; phải xoá hai bit trước.)</li>
  <li>"Xảy ra HardFault, tìm dòng lỗi thế nào?" (Đọc bit 2 của EXC_RETURN để chọn MSP/PSP, lấy PC đã lưu ở offset 0x18, tra trong tệp map, rồi đọc CFSR/BFAR; với khung FPU thì 8 từ đầu vẫn đọc như cũ.)</li>
</ul></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">STM32 &amp; NVIC</span><span class="lz-d">Lõi Cortex-M, mã chip, byte ưu tiên và mức trần của FreeRTOS.</span></div>
  <div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">HAL so với thanh ghi</span><span class="lz-d">CubeIDE, khối USER CODE, MODER, ODR và BSRR nguyên tử.</span></div>
  <div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Cây xung nhịp</span><span class="lz-d">HSE, PLL, giới hạn bus, cắt clock ngoại vi, timer nhân đôi và BRR của UART.</span></div>
  <div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">DMA</span><span class="lz-d">NDTR theo phần tử, chế độ vòng, ngắt nửa và đầy, UART IDLE.</span></div>
  <div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">Gỡ lỗi SWD</span><span class="lz-d">Breakpoint, watchpoint, HardFault, CFSR và khung ngăn xếp.</span></div>
  <div class="lz-step"><span class="lz-k">12.6</span><span class="lz-t">Lab 12</span><span class="lz-d">Các hàm C thuần cho mọi ý trên, cộng mốc dự án của bạn.</span></div>
</div>

<div class="callout danger"><strong>Nhắc an toàn điện.</strong> Chân STM32 là logic 3,3 V, không được đưa 5 V vào trừ khi datasheet ghi chân đó chịu được 5 V và chip đang có nguồn. Không bao giờ nối thẳng động cơ, cuộn solenoid hay cuộn relay vào chân; hãy dùng tầng điều khiển có diode chống dội ngược và chung mass. Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn và module relay cách ly: chỉ luyện trên mô phỏng.</div>

<h3>Sau khi nộp bài: để máy xác nhận các con số</h3>
<p>Chỉ làm bước này SAU khi đã làm bài, vì output lộ đáp án. Bốn chương trình C nằm trong thư mục của bài này; chúng tính lại các con số của đề. Biên dịch và chạy một chương trình như sau (hai dòng giống hệt cho 01, 02 và 03, chỉ đổi tên tệp):</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 04-fault 04-fault.c
./04-fault</code></pre>
<p>(Bốn chương trình này chạy trên máy tính của bạn, không phải trên board. Output bên dưới là kết quả chạy thật.)</p>
<div class="out">== Cau 1: tran uu tien FreeRTOS tren Cortex-M4 (4 bit uu tien) ==
MAX_SYSCALL = 5 &lt;&lt; 4 = 0x50
hien tai: SetPriority(irq, 2)      byte=0x20 -&gt; muc  2 -&gt; VUOT TRAN (cam goi API FreeRTOS)
A: SetPriority(irq, 0)             byte=0x00 -&gt; muc  0 -&gt; VUOT TRAN (cam goi API FreeRTOS)
B: SetPriority(irq, 6)             byte=0x60 -&gt; muc  6 -&gt; DUOC goi xQueueSendFromISR
C: NVIC-&gt;IP[irq] = 6 (ghi tho)     byte=0x06 -&gt; muc  0 -&gt; VUOT TRAN (cam goi API FreeRTOS)

== Cau 2: PA8 dang o che do AF (10), muon dat Output (01) ==
ban dau        MODER=0x00020000  PA8=2 (0=In 1=Out 2=AF 3=Analog)
|= (1UL&lt;&lt;16)   MODER=0x00030000  PA8=3
xoa roi dat    MODER=0x00010000  PA8=1</div>
<div class="out">== Cau 3: HSE = 8 MHz, can SYSCLK cao nhat + USB 48 MHz chinh xac ==
#1  M=4 N=168 P=2 Q=7 | VCO_in=2.00 ok | VCO_out=336.00 ok | SYSCLK=168.00 ok | PLL48=48.00 ok
#2  M=4 N=180 P=2 Q=7 | VCO_in=2.00 ok | VCO_out=360.00 ok | SYSCLK=180.00 ok | PLL48=51.43 LOI
#3  M=2 N=168 P=2 Q=7 | VCO_in=4.00 LOI | VCO_out=672.00 LOI | SYSCLK=336.00 LOI | PLL48=96.00 LOI
#4  M=4 N=192 P=2 Q=8 | VCO_in=2.00 ok | VCO_out=384.00 ok | SYSCLK=192.00 LOI | PLL48=48.00 ok
#1: SYSCLK 168 MHz -&gt; APB1 /4 = 42 MHz (&lt;=45), APB2 /2 = 84 MHz (&lt;=90)

== Cau 4: SYSCLK 180 MHz, APB1 /4 -&gt; PCLK1 = 45 MHz ==
hien tai   PSC=44 ARR=999 -&gt; TIM2 = 2000.00 Hz
sua PSC=89 ARR=999 -&gt; TIM2 = 1000.00 Hz
giam ARR PSC=44 ARR=499 -&gt; TIM2 = 4000.00 Hz
doi APB1 /2 -&gt; PCLK1 = 90 MHz &gt; 45 MHz (vuot gioi han APB1)</div>
<div class="out">== Cau 5: uint16_t buf[512], NDTR dat nham = sizeof(buf) ==
sizeof(buf)=1024 byte, so phan tu=512
NDTR=1024 -&gt; DMA ghi 2048 byte, tran 1024 byte sau mang
byte ngay sau mang (offset 1024) = 0x11 (truoc do la 0xAA)
NDTR dung = 512 phan tu -&gt; ghi 1024 byte, khong tran

== Cau 6: buffer RX vong 64 byte, doc theo su kien IDLE ==
pos = 64 - 50 = 14 ; last_pos = 60
quan bien: doc buf[60..64) roi buf[0..14)
so byte moi = 18
bay: chi doc buf[0..14) = 14 byte (thieu 4 byte)
bay: dung NDTR lam so byte = 50 (sai)
bay: last_pos - pos = 46 (la so du lieu CU)

== Canh bao: pos == last_pos mo ho ==
pos = 20, last_pos = 20 -&gt; cong thuc cho n = 0 (coi nhu KHONG co byte moi)
nhung neu DMA vua ghi tron mot vong 64 byte truoc khi ban doc, pos cung = 20 va 64 byte da bi mat
=&gt; doc du nhanh: ngat Half/Full-transfer + IDLE, moi lan toi da nua vong (32 byte)</div>
<div class="out">== Cau 7: giai ma CFSR ==
HFSR=0x40000000 (bit 30 FORCED=1)  CFSR=0x00008200  BFAR=0x2FFF0000
  bit  9 dang bat: PRECISERR
  bit 15 dang bat: BFARVALID
  IMPRECISERR (0x00000400) bat? khong
  UNDEFINSTR  (0x00010000) bat? khong

== Cau 8: khung ngan xep 8 tu + EXC_RETURN ==
EXC_RETURN=0xFFFFFFFD -&gt; bit 2 = 1 -&gt; khung nam tren PSP
  [PSP+0x00] R0   = 0x00000000
  [PSP+0x04] R1   = 0x20000A40
  [PSP+0x08] R2   = 0x00000010
  [PSP+0x0C] R3   = 0x00000000
  [PSP+0x10] R12  = 0x00000000
  [PSP+0x14] LR   = 0x08001045
  [PSP+0x18] PC   = 0x08001234
  [PSP+0x1C] xPSR = 0x61000000
PC o dia chi 0x20001F18 (offset 0x18) = 0x08001234 -&gt; ham Motor_Update
LR (noi goi) = 0x08001045 -&gt; ham Control_Loop
thu EXC_RETURN=0xFFFFFFF9 -&gt; bit 2 = 0 -&gt; MSP

== F446 co FPU: bit 4 cua EXC_RETURN ==
EXC_RETURN=0xFFFFFFFD -&gt; bit 2 = 1 (PSP), bit 4 = 1 -&gt; khung 8 tu
EXC_RETURN=0xFFFFFFED -&gt; bit 2 = 1 (PSP), bit 4 = 0 -&gt; khung 26 tu
EXC_RETURN=0xFFFFFFF9 -&gt; bit 2 = 0 (MSP), bit 4 = 1 -&gt; khung 8 tu
EXC_RETURN=0xFFFFFFE9 -&gt; bit 2 = 0 (MSP), bit 4 = 0 -&gt; khung 26 tu
8 tu dau (R0,R1,R2,R3,R12,LR,PC,xPSR) van o PSP+0x00..0x1C -&gt; PC van o PSP+0x18</div>
<p>Hãy đối chiếu từng dòng với lời giải thích: ví dụ ở câu 1, dòng <code>byte=0x06 -&gt; muc 0</code> chính là lý do số 6 ghi thô rất nguy hiểm.</p>

<p>📌 Học tiếp:</p>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 trên GitHub</span><span class="lc-sub">Gói firmware chính thức của ST có HAL, tệp CMSIS và ví dụ cho họ F4.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Wokwi: gỡ lỗi bằng GDB</span><span class="lc-sub">Hướng dẫn chính thức chạy từng bước trong trình mô phỏng trên trình duyệt khi bạn chưa có board.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your STM32F446 firmware runs FreeRTOS with configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY = 5. The chip implements 4 priority bits in [7:4] of each NVIC byte, so the ceiling byte is 5 << 4 = 0x50 and only levels 5 to 15 may call FreeRTOS functions. A button ISR was set with NVIC_SetPriority(EXTI15_10_IRQn, 2) and calls xQueueSendFromISR(); the kernel's priority assert fires. Which fix is correct?|||Firmware STM32F446 của bạn chạy FreeRTOS với configLIBRARY_MAX_SYSCALL_INTERRUPT_PRIORITY = 5. Chip có 4 bit ưu tiên nằm ở [7:4] của mỗi byte NVIC, nên byte trần là 5 << 4 = 0x50 và chỉ các mức 5 đến 15 mới được gọi hàm FreeRTOS. ISR của nút bấm được đặt bằng NVIC_SetPriority(EXTI15_10_IRQn, 2) rồi gọi xQueueSendFromISR(); lệnh assert kiểm ưu tiên của nhân bắt lỗi. Cách sửa nào đúng?",
            "options": [
              "NVIC_SetPriority(EXTI15_10_IRQn, 0): level 0 is the most urgent, so it may always call FreeRTOS functions|||NVIC_SetPriority(EXTI15_10_IRQn, 0): mức 0 gấp nhất, nên lúc nào cũng được phép gọi hàm FreeRTOS",
              "NVIC_SetPriority(EXTI15_10_IRQn, 6): level 6 is stored as byte 0x60, which is numerically at least 5, so FromISR calls are allowed|||NVIC_SetPriority(EXTI15_10_IRQn, 6): mức 6 được lưu thành byte 0x60, số lớn hơn hoặc bằng 5, nên được gọi hàm FromISR",
              "Write NVIC->IP[EXTI15_10_IRQn] = 6 directly: it stores the same level 6 without going through the CMSIS helper|||Ghi thẳng NVIC->IP[EXTI15_10_IRQn] = 6: cách này lưu cùng mức 6 mà không cần qua hàm hỗ trợ của CMSIS",
              "Keep level 2 and replace xQueueSendFromISR() with xQueueSend(): the normal call is safe at urgent levels|||Giữ mức 2 và thay xQueueSendFromISR() bằng xQueueSend(): lệnh thường vẫn an toàn ở mức ưu tiên gấp"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: B. On Cortex-M a SMALLER number is MORE urgent, and FreeRTOS only tolerates ISRs that are not more urgent than its ceiling, so the level must be 5 or larger. NVIC_SetPriority(irq, 6) shifts it left by 4 and stores 0x60 (the demo prints byte=0x60 -> level 6 -> allowed). The tempting option C is wrong: the hardware reads only bits [7:4], so a raw 6 is byte 0x06 = level 0, the MOST urgent of all (the demo prints byte=0x06 -> level 0 -> over the ceiling). A is wrong for the same reason (level 0 is above the ceiling), and D is wrong because xQueueSend() must never be used inside an ISR. This comparison with 0x50 is only valid with NVIC_PRIORITYGROUP_4 (all 4 bits are preemption priority, no sub-priority), which FreeRTOS on Cortex-M requires; CubeMX/HAL sets it by default, but if you pick another grouping the bits split and the check against the ceiling no longer means what you think (a common cause of this very assert).|||Đúng: B. Trên Cortex-M số NHỎ hơn là GẤP hơn, và FreeRTOS chỉ chấp nhận ISR không gấp hơn mức trần của nó, nên mức phải từ 5 trở lên. NVIC_SetPriority(irq, 6) dịch trái 4 bit và lưu 0x60 (demo in byte=0x60 -> mức 6 -> được phép). Phương án C hấp dẫn nhưng SAI: phần cứng chỉ đọc bit [7:4], nên số 6 ghi thô là byte 0x06 = mức 0, gấp NHẤT (demo in byte=0x06 -> mức 0 -> vượt trần). A sai vì cùng lý do (mức 0 nằm trên trần), còn D sai vì xQueueSend() không bao giờ được dùng trong ISR. Phép so với 0x50 chỉ đúng khi nhóm ưu tiên là NVIC_PRIORITYGROUP_4 (cả 4 bit là ưu tiên chính, không có ưu tiên phụ), điều FreeRTOS trên Cortex-M đòi hỏi; CubeMX/HAL đặt sẵn mức này, nhưng nếu bạn chọn nhóm khác thì các bit bị chia ra và phép so với mức trần không còn nghĩa như bạn tưởng (đây là nguyên nhân thường gặp khiến chính assert này kích hoạt)."
          },
          {
            "question": "On an STM32F446, pin PA8 was left in alternate-function mode (GPIOA->MODER bits [17:16] = 10, so MODER = 0x00020000). Your bare-register code runs GPIOA->MODER |= (1UL << 16); to make PA8 an output, yet the LED stays dark and the debugger shows MODER = 0x00030000. What is wrong and what is the fix?|||Trên STM32F446, chân PA8 còn nằm ở chế độ chức năng thay thế (GPIOA->MODER bit [17:16] = 10, tức MODER = 0x00020000). Mã thanh ghi trần của bạn chạy GPIOA->MODER |= (1UL << 16); để đặt PA8 làm ngõ ra, nhưng LED vẫn tối và trình gỡ lỗi cho thấy MODER = 0x00030000. Lỗi ở đâu và sửa thế nào?",
            "options": [
              "MODER uses 4 bits per pin like the old F103 CRL/CRH registers, so the output code must be written as 0x1 into a 4-bit slot|||MODER dùng 4 bit cho mỗi chân như thanh ghi CRL/CRH cũ của F103, nên mã ngõ ra phải ghi 0x1 vào một ô 4 bit",
              "ODR must be set to 1 first, because MODER only accepts the output code after an output value exists, and 0x00030000 is the waiting state|||Phải đặt ODR = 1 trước, vì MODER chỉ nhận mã ngõ ra sau khi đã có giá trị ngõ ra, và 0x00030000 là trạng thái chờ",
              "The OR is fine and 0x00030000 means output with high speed; the real fault is a missing RCC clock enable for GPIOA|||Phép OR không sai và 0x00030000 nghĩa là ngõ ra tốc độ cao; lỗi thật là chưa bật clock GPIOA trong RCC",
              "An OR can only add 1-bits: 10 OR 01 = 11 = Analog mode. Clear both bits first, then set: MODER = (MODER & ~(3UL << 16)) | (1UL << 16)|||Phép OR chỉ thêm được bit 1: 10 OR 01 = 11 = chế độ Analog. Phải xoá cả hai bit trước rồi mới đặt: MODER = (MODER & ~(3UL << 16)) | (1UL << 16)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: D. Each pin owns TWO bits in MODER: 00 input, 01 output, 10 alternate function, 11 analog. The OR keeps the old 1 in bit 17 and adds bit 16, so 10 becomes 11 = Analog, where the output driver is disconnected (demo: 0x00020000 -> 0x00030000 -> PA8=3). Clear-then-set gives 0x00010000 -> PA8=1 (Output). The tempting option A describes the older F103 (CRL/CRH, 4 bits per pin); the F4 family uses 2 bits. C is wrong because the debugger could read back 0x00030000 at all, which proves the GPIOA clock is already on (a gated peripheral would not hold the written bits).|||Đúng: D. Mỗi chân có HAI bit trong MODER: 00 ngõ vào, 01 ngõ ra, 10 chức năng thay thế, 11 analog. Phép OR giữ nguyên bit 17 đang là 1 và thêm bit 16, nên 10 thành 11 = Analog, nơi mạch đẩy ngõ ra bị ngắt (demo: 0x00020000 -> 0x00030000 -> PA8=3). Xoá rồi đặt cho ra 0x00010000 -> PA8=1 (Output). Phương án A hấp dẫn nhưng là chuyện của F103 cũ (CRL/CRH, 4 bit mỗi chân); họ F4 dùng 2 bit. C sai vì trình gỡ lỗi đọc lại được 0x00030000 chứng tỏ clock GPIOA đã bật (ngoại vi bị chặn clock sẽ không giữ các bit vừa ghi)."
          },
          {
            "question": "A custom STM32F446 board has an 8 MHz HSE quartz. You need USB taking its clock from the MAIN PLL, which wants EXACTLY 48 MHz, and you want the highest SYSCLK that still allows it. Limits: VCO input 1 to 2 MHz, VCO output 100 to 432 MHz, SYSCLK at most 180 MHz, USB clock = VCO output / PLLQ. Which setting is valid?|||Một board STM32F446 tự chế dùng thạch anh HSE 8 MHz. Bạn cần USB lấy xung từ PLL CHÍNH, thứ đòi đúng 48 MHz, và muốn SYSCLK cao nhất mà vẫn có USB. Giới hạn: VCO vào 1 đến 2 MHz, VCO ra 100 đến 432 MHz, SYSCLK tối đa 180 MHz, xung USB = VCO ra / PLLQ. Bộ thông số nào hợp lệ?",
            "options": [
              "PLLM = 4, PLLN = 168, PLLP = 2, PLLQ = 7: SYSCLK 168 MHz and the USB clock is 336 / 7 = 48 MHz exactly|||PLLM = 4, PLLN = 168, PLLP = 2, PLLQ = 7: SYSCLK 168 MHz và xung USB là 336 / 7 = đúng 48 MHz",
              "PLLM = 4, PLLN = 180, PLLP = 2, PLLQ = 7: SYSCLK 180 MHz and the USB clock is close enough to 48 MHz|||PLLM = 4, PLLN = 180, PLLP = 2, PLLQ = 7: SYSCLK 180 MHz và xung USB đủ gần 48 MHz",
              "PLLM = 2, PLLN = 168, PLLP = 2, PLLQ = 7: the same N and Q, with a faster VCO input for lower jitter|||PLLM = 2, PLLN = 168, PLLP = 2, PLLQ = 7: cùng N và Q, nhưng VCO vào nhanh hơn để giảm rung pha",
              "PLLM = 4, PLLN = 192, PLLP = 2, PLLQ = 8: the USB clock is 384 / 8 = 48 MHz and SYSCLK has headroom above 180 MHz|||PLLM = 4, PLLN = 192, PLLP = 2, PLLQ = 8: xung USB là 384 / 8 = 48 MHz và SYSCLK có dư địa trên 180 MHz"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: A. VCO in = 8 / 4 = 2 MHz (allowed), VCO out = 2 x 168 = 336 MHz, SYSCLK = 336 / 2 = 168 MHz, USB = 336 / 7 = 48.00 MHz; the APB buses then fit too (APB1 /4 = 42 MHz, APB2 /2 = 84 MHz). The tempting option B reaches 180 MHz but 360 / 7 = 51.43 MHz, and USB tolerates no such error (so when USB shares the main PLL, 180 MHz and an exact 48 MHz cannot both be had here). C gives VCO in = 4 MHz, outside 1 to 2 MHz. D has SYSCLK = 192 MHz, above the 180 MHz limit even though USB works. Reminder: raise the Flash wait states BEFORE switching to the faster clock. 180 MHz on the F446 is reachable only with Over-drive enabled (PWR_CR.ODEN/ODSWEN), and each SYSCLK level needs its own number of Flash wait states (see the RM0390 table). If you need BOTH 180 MHz and an exact 48 MHz USB, take the 48 MHz clock from PLLSAI (select it with CK48MSEL); this question only covers the case where USB uses the main PLL.|||Đúng: A. VCO vào = 8 / 4 = 2 MHz (hợp lệ), VCO ra = 2 x 168 = 336 MHz, SYSCLK = 336 / 2 = 168 MHz, USB = 336 / 7 = 48,00 MHz; các bus APB cũng vừa giới hạn (APB1 /4 = 42 MHz, APB2 /2 = 84 MHz). Phương án B hấp dẫn vì đạt 180 MHz nhưng 360 / 7 = 51,43 MHz, mà USB không chịu được sai lệch đó (nên khi USB dùng chung PLL chính thì ở đây không thể có cả 180 MHz lẫn đúng 48 MHz). C cho VCO vào = 4 MHz, ngoài khoảng 1 đến 2 MHz. D có SYSCLK = 192 MHz, vượt trần 180 MHz dù USB chạy được. Nhớ: tăng số chu kỳ chờ của Flash TRƯỚC khi chuyển sang xung nhanh hơn. 180 MHz trên F446 chỉ đạt khi bật Over-drive (PWR_CR.ODEN/ODSWEN), và mỗi mức SYSCLK cần số chu kỳ chờ Flash tương ứng (theo bảng RM0390). Nếu cần CẢ 180 MHz lẫn USB đúng 48 MHz, hãy lấy xung 48 MHz từ PLLSAI (chọn bằng CK48MSEL); câu này chỉ hỏi trường hợp USB lấy từ PLL chính."
          },
          {
            "question": "On a Nucleo-F446RE you measured SYSCLK = 180 MHz on the MCO pin, with AHB /1 and APB1 /4 (PCLK1 = 45 MHz). TIM2 sits on APB1. You planned a 1 kHz update with PSC = 44 and ARR = 999, assuming a 45 MHz timer clock, but a scope shows 2 kHz. Which fix is right?|||Trên Nucleo-F446RE bạn đo được SYSCLK = 180 MHz tại chân MCO, với AHB /1 và APB1 /4 (PCLK1 = 45 MHz). TIM2 nằm trên APB1. Bạn dự tính cập nhật 1 kHz với PSC = 44 và ARR = 999, giả định xung timer là 45 MHz, nhưng máy hiện sóng cho thấy 2 kHz. Cách sửa nào đúng?",
            "options": [
              "HSE_VALUE is wrong; define it as 4000000 so the HAL halves every frequency it computes|||HSE_VALUE bị sai; định nghĩa lại là 4000000 để HAL chia đôi mọi tần số nó tính",
              "Set the APB1 prescaler to /2 so PCLK1 becomes 90 MHz and the timer follows it|||Đặt bộ chia APB1 là /2 để PCLK1 thành 90 MHz và timer chạy theo",
              "The timer clock is 2 x PCLK1 = 90 MHz because the APB1 prescaler is not 1, so use PSC = 89 (90 MHz / (90 x 1000) = 1 kHz)|||Xung timer là 2 x PCLK1 = 90 MHz vì bộ chia APB1 khác 1, nên dùng PSC = 89 (90 MHz / (90 x 1000) = 1 kHz)",
              "Keep PSC = 44 and halve ARR to 499, so the counter reloads sooner and the rate drops|||Giữ PSC = 44 và giảm một nửa ARR còn 499, để bộ đếm nạp lại sớm hơn và tần số giảm"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: C. When an APB prescaler is not 1, the timers on that bus run at TWICE the bus clock, so TIM2 gets 2 x 45 = 90 MHz; 90 MHz / (45 x 1000) = 2000 Hz is exactly what the scope shows, and PSC = 89 gives 1000 Hz (demo 02). The tempting option D goes the wrong way: ARR = 499 makes it 4000 Hz. B would push PCLK1 to 90 MHz, above the 45 MHz APB1 limit. A is wrong because the MCO already proved SYSCLK is 180 MHz, so the quartz value is not the culprit; an error of exactly 2 x points to the x2 rule.|||Đúng: C. Khi bộ chia APB khác 1, các timer trên bus đó chạy NHANH GẤP ĐÔI xung bus, nên TIM2 nhận 2 x 45 = 90 MHz; 90 MHz / (45 x 1000) = 2000 Hz đúng như máy hiện sóng thấy, còn PSC = 89 cho 1000 Hz (demo 02). Phương án D hấp dẫn nhưng đi ngược chiều: ARR = 499 làm tần số thành 4000 Hz. B đẩy PCLK1 lên 90 MHz, vượt trần 45 MHz của APB1. A sai vì chân MCO đã chứng minh SYSCLK là 180 MHz nên giá trị thạch anh không phải thủ phạm; sai lệch đúng 2 lần chỉ về quy tắc nhân đôi."
          },
          {
            "question": "You start an ADC with DMA into uint16_t adc_buf[512] in circular mode, and pass the length as sizeof(adc_buf), which is 1024. The program builds and runs, then a nearby variable changes by itself. What is happening?|||Bạn chạy ADC với DMA vào mảng uint16_t adc_buf[512] ở chế độ vòng, và truyền độ dài là sizeof(adc_buf), tức 1024. Chương trình biên dịch và chạy được, rồi một biến nằm gần đó tự đổi giá trị. Chuyện gì đang xảy ra?",
            "options": [
              "The DMA refuses the transfer and sets its transfer-error flag at once, because 1024 is larger than the array|||DMA từ chối lượt truyền và bật cờ lỗi truyền ngay, vì 1024 lớn hơn mảng",
              "Nothing is wrong: the length register counts bytes, so 1024 bytes fill uint16_t adc_buf[512] exactly|||Không sai gì cả: thanh ghi độ dài đếm byte, nên 1024 byte vừa khít mảng uint16_t adc_buf[512]",
              "The DMA stops by itself at index 511, because memory-increment mode knows the size of the array|||DMA tự dừng ở chỉ số 511, vì chế độ tăng địa chỉ bộ nhớ biết kích thước của mảng",
              "NDTR counts ITEMS, not bytes: 1024 items x 2 bytes = 2048 bytes, so 1024 bytes after the array are overwritten silently; use 512|||NDTR đếm PHẦN TỬ chứ không đếm byte: 1024 phần tử x 2 byte = 2048 byte, nên 1024 byte nằm sau mảng bị ghi đè âm thầm; phải dùng 512"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: D. NDTR counts transfers (items), each as wide as the width configured for memory (16 bits here), so 1024 items write 2048 bytes into a 1024-byte array: the demo prints 'DMA ghi 2048 byte, tran 1024 byte sau mang' and the byte right after the array changes. Use sizeof(adc_buf) / sizeof(adc_buf[0]) = 512. The tempting option A fails because the target RAM is valid, so the bus raises no error: the damage is silent, which makes it hard to find. B confuses items with bytes, and C is wrong because the DMA knows only the number you gave it, never the array size.|||Đúng: D. NDTR đếm số lượt truyền (phần tử), mỗi lượt rộng bằng độ rộng đã cấu hình cho bộ nhớ (ở đây 16 bit), nên 1024 phần tử ghi 2048 byte vào mảng chỉ 1024 byte: demo in 'DMA ghi 2048 byte, tran 1024 byte sau mang' và byte ngay sau mảng bị đổi. Hãy dùng sizeof(adc_buf) / sizeof(adc_buf[0]) = 512. Phương án A hấp dẫn nhưng sai vì vùng RAM đích hợp lệ nên bus không báo lỗi: hỏng âm thầm, rất khó tìm. B nhầm phần tử với byte, còn C sai vì DMA chỉ biết con số bạn cho, không bao giờ biết kích thước mảng."
          },
          {
            "question": "UART RX uses circular DMA into a 64-byte buffer, and the IDLE-line interrupt handler processes new data. Your last handled position was last_pos = 60 (the next unread byte is buf[60]). At this IDLE event NDTR reads 50. How many new bytes arrived, and where are they?|||UART RX dùng DMA vòng vào bộ đệm 64 byte, và hàm xử lý ngắt IDLE (đường truyền im lặng) xử lý dữ liệu mới. Vị trí đã xử lý lần trước là last_pos = 60 (byte chưa đọc kế tiếp là buf[60]). Ở lần IDLE này NDTR đọc ra 50. Có bao nhiêu byte mới và chúng nằm ở đâu?",
            "options": [
              "50 bytes: the value in NDTR is the count of bytes received|||50 byte: giá trị trong NDTR chính là số byte đã nhận",
              "18 bytes: buf[60..63] first, then buf[0..13], because the write position 64 - 50 = 14 wrapped past the end|||18 byte: trước hết buf[60..63], rồi buf[0..13], vì vị trí ghi 64 - 50 = 14 đã quay vòng qua cuối mảng",
              "14 bytes: buf[0..13], because everything before the write position 14 is new|||14 byte: buf[0..13], vì mọi thứ nằm trước vị trí ghi 14 đều là mới",
              "46 bytes: buf[14..59], the distance between the write position and the last position|||46 byte: buf[14..59], là khoảng cách giữa vị trí ghi và vị trí lần trước"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: B. NDTR counts DOWN the items remaining, so the write position is 64 - 50 = 14. Because 14 < last_pos = 60 the DMA already wrapped, so the new bytes are (64 - 60) + 14 = 18: buf[60..63] followed by buf[0..13] (demo 03). The tempting option C only reads the part after the wrap and loses the 4 bytes at the end of the buffer. A mistakes the remaining count for the received count, and D counts the OLD bytes you already processed. Warning: the formula cannot tell pos == last_pos apart: it reads as 'no new bytes', but if the DMA has just written exactly one full 64-byte lap before you read, those 64 bytes are lost. So use the Half/Full-transfer interrupts together with IDLE, so you always read fast enough (at most half a lap behind; demo 03 prints this case).|||Đúng: B. NDTR đếm LÙI số phần tử còn lại, nên vị trí ghi là 64 - 50 = 14. Vì 14 < last_pos = 60, DMA đã quay vòng, nên số byte mới là (64 - 60) + 14 = 18: buf[60..63] rồi buf[0..13] (demo 03). Phương án C hấp dẫn nhưng chỉ đọc phần sau khi quay vòng và làm mất 4 byte ở cuối bộ đệm. A nhầm số còn lại với số đã nhận, còn D đếm các byte CŨ mà bạn đã xử lý rồi. Cảnh báo: công thức không phân biệt được pos == last_pos: nó đọc thành 'không có byte mới', nhưng nếu DMA vừa ghi đúng một vòng 64 byte mà bạn chưa kịp đọc thì 64 byte đó bị mất. Vì vậy phải dùng ngắt Half/Full-transfer cùng IDLE để luôn đọc đủ nhanh (chậm tối đa nửa vòng; demo 03 in ca này)."
          },
          {
            "question": "A HardFault on an STM32F446 leaves HFSR = 0x40000000, CFSR = 0x00008200 and BFAR = 0x2FFF0000 (the memory map shows nothing at that address). What do these values say?|||Một HardFault trên STM32F446 để lại HFSR = 0x40000000, CFSR = 0x00008200 và BFAR = 0x2FFF0000 (bản đồ bộ nhớ không có gì ở địa chỉ đó). Các giá trị này cho biết điều gì?",
            "options": [
              "UNDEFINSTR: the CPU fetched an opcode that does not exist, so BFAR is meaningless and the saved PC marks the broken instruction|||UNDEFINSTR: CPU nạp phải mã lệnh không tồn tại, nên BFAR vô nghĩa và PC đã lưu chỉ vào lệnh hỏng",
              "IMPRECISERR: a buffered write failed later, so the saved PC may be past the guilty instruction and BFAR cannot be trusted|||IMPRECISERR: một lệnh ghi đệm hỏng muộn hơn, nên PC đã lưu có thể đã vượt qua lệnh gây lỗi và không tin được BFAR",
              "PRECISERR + BFARVALID: a data access to 0x2FFF0000 failed; the saved PC points at that exact instruction and BFAR holds the address|||PRECISERR + BFARVALID: một lần truy cập dữ liệu tới 0x2FFF0000 bị lỗi; PC đã lưu chỉ đúng lệnh đó và BFAR giữ đúng địa chỉ",
              "IBUSERR: the CPU failed while fetching an instruction, so 0x2FFF0000 is the place where the code tried to run|||IBUSERR: CPU lỗi khi nạp lệnh, nên 0x2FFF0000 là nơi mã chương trình đã cố chạy tới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: C. 0x8200 = bits 15 and 9: bit 9 is PRECISERR (a data bus error whose saved PC is exact) and bit 15 is BFARVALID (BFAR holds the real address). HFSR bit 30 (FORCED) only says the BusFault escalated to a HardFault (demo 04 prints exactly these two bits and shows IMPRECISERR and UNDEFINSTR are off). The tempting option B is the other data-bus case, bit 10 = 0x0400, which is NOT set. A would need bit 16 (0x00010000) and D would need bit 8 (0x0100).|||Đúng: C. 0x8200 = bit 15 và bit 9: bit 9 là PRECISERR (lỗi bus dữ liệu mà PC đã lưu là chính xác) và bit 15 là BFARVALID (BFAR giữ địa chỉ thật). Bit 30 của HFSR (FORCED) chỉ nói BusFault bị đẩy lên thành HardFault (demo 04 in đúng hai bit này và cho thấy IMPRECISERR, UNDEFINSTR đều tắt). Phương án B hấp dẫn là ca lỗi bus dữ liệu còn lại, bit 10 = 0x0400, nhưng bit đó KHÔNG bật. A cần bit 16 (0x00010000) và D cần bit 8 (0x0100)."
          },
          {
            "question": "In a HardFault handler on a FreeRTOS firmware, LR = 0xFFFFFFFD (EXC_RETURN) and PSP = 0x20001F00. The 8 words at PSP+0x00 to PSP+0x1C are: 00000000 20000A40 00000010 00000000 00000000 08001045 08001234 61000000. Map: HardFault_Handler 0x08000100-0x0800013F, Sensor_Read 0x08000C00-0x08000C7F, Control_Loop 0x08001000-0x080011FF, Motor_Update 0x08001200-0x0800127F. Which function was running when it crashed?|||Trong hàm xử lý HardFault của firmware dùng FreeRTOS, LR = 0xFFFFFFFD (EXC_RETURN) và PSP = 0x20001F00. 8 từ ở PSP+0x00 đến PSP+0x1C là: 00000000 20000A40 00000010 00000000 00000000 08001045 08001234 61000000. Bản đồ hàm: HardFault_Handler 0x08000100-0x0800013F, Sensor_Read 0x08000C00-0x08000C7F, Control_Loop 0x08001000-0x080011FF, Motor_Update 0x08001200-0x0800127F. Hàm nào đang chạy lúc chương trình sập?",
            "options": [
              "Motor_Update: bit 2 of 0xFFFFFFFD is 1, so the frame is on PSP, and the 7th word at PSP+0x18 is the PC = 0x08001234|||Motor_Update: bit 2 của 0xFFFFFFFD bằng 1, nên khung nằm trên PSP, và từ thứ 7 tại PSP+0x18 là PC = 0x08001234",
              "Control_Loop: the saved LR word 0x08001045 is where the program was running when the fault hit|||Control_Loop: từ LR đã lưu 0x08001045 là nơi chương trình đang chạy khi lỗi xảy ra",
              "HardFault_Handler: 0xFFFFFFFD means the Main stack, whose top frame shows the handler that is running now|||HardFault_Handler: 0xFFFFFFFD nghĩa là ngăn xếp Main, khung trên cùng cho thấy chính hàm xử lý đang chạy",
              "None: the last word 0x61000000 is the faulting address, and it matches no function in the map|||Không hàm nào: từ cuối 0x61000000 là địa chỉ gây lỗi, và nó không khớp hàm nào trong bản đồ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: A. Bit 2 of EXC_RETURN tells which stack received the 8-word frame: 0xFFFFFFFD has bit 2 = 1, so PSP (a task stack); 0xFFFFFFF9 would have bit 2 = 0, so MSP. The frame order is R0, R1, R2, R3, R12, LR, PC, xPSR, so PC is the 7th word at offset 0x18: 0x08001234, inside Motor_Update (demo 04). The tempting option B reads LR, which is the caller's return address: Control_Loop CALLED the crashing function, it was not the crashing one (still useful as a clue about who called). C picks the wrong stack, and D confuses xPSR (flags, here 0x61000000) with an address. The F446 has an FPU: if the task used it, EXC_RETURN can be 0xFFFFFFED (or 0xFFFFFFE9 on MSP): bit 4 = 0 means an extended FPU frame of 26 words instead of 8, but the first 8 words are read exactly as above, so PC is still at PSP+0x18 (demo 04 prints the four cases).|||Đúng: A. Bit 2 của EXC_RETURN cho biết khung 8 từ nằm trên ngăn xếp nào: 0xFFFFFFFD có bit 2 = 1 nên là PSP (ngăn xếp của một task); 0xFFFFFFF9 có bit 2 = 0 nên là MSP. Thứ tự khung là R0, R1, R2, R3, R12, LR, PC, xPSR, nên PC là từ thứ 7 ở offset 0x18: 0x08001234, nằm trong Motor_Update (demo 04). Phương án B hấp dẫn nhưng LR là địa chỉ quay về của nơi gọi: Control_Loop GỌI hàm bị sập chứ không phải hàm sập (vẫn là manh mối về ai đã gọi). C chọn sai ngăn xếp, còn D nhầm xPSR (các cờ, ở đây 0x61000000) với một địa chỉ. F446 có FPU: nếu task dùng FPU thì EXC_RETURN có thể là 0xFFFFFFED (hoặc 0xFFFFFFE9 khi ở MSP): bit 4 = 0 nghĩa là có khung FPU mở rộng 26 từ thay vì 8 từ, nhưng 8 từ đầu vẫn đọc đúng như trên nên PC vẫn ở PSP+0x18 (demo 04 in cả bốn trường hợp)."
          }
        ]
      },
    },
  ],
};
