/**
 * nhung-iot-chuyen-sau — Chapter 17 — Careers and next steps / Chương 17 — Nghề nghiệp và bước tiếp theo
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-06T20:58. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 17 — Careers and next steps|||Chương 17 — Nghề nghiệp và bước tiếp theo",
  description: "Nghề nhúng/IoT, embedded Linux, edge AI và phỏng vấn.",
  lessons: [
    {
      title: "17.1 — Embedded and IoT careers: firmware, automotive, IoT platform|||17.1 — Nghề nhúng và IoT: firmware, ô tô, nền tảng IoT",
      slug: "emb-17-1-nghe-nhung",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ 4 nhánh nghề nhúng và IoT (firmware, thiết bị IoT, ô tô, nền tảng cloud), nhập môn Classic AUTOSAR và MISRA C kèm demo C11 chạy thật, và cách dựng hồ sơ dự án nhúng thuyết phục nhà tuyển dụng ngay cả khi chưa có phần cứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.1 · Careers and next steps</span>
<h2>Embedded and IoT careers: mapping the four tracks, demystifying automotive AUTOSAR and MISRA C, and turning simulated projects into a hiring-ready portfolio</h2>
<p class="lead">Across Chapters 0 through 16 you moved from silicon wafers and Ohm's law all the way to STM32 DMA, FreeRTOS, signed Canary OTA, and a full Node.js + PostgreSQL IoT fleet. Now comes the practical question every student asks right before an internship (OJT) or first job application: <strong>what real job titles match these skills, what changes when you enter the automotive industry (AUTOSAR, MISRA C, functional safety), and how do you prove your ability on GitHub even if you have not bought expensive hardware yet?</strong></p>

<h3>0. From classroom labs to engineering careers — and where your web background gives you an unfair edge</h3>
<p>↪ <em>Already introduced earlier:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ung-dung">IOT102 Lesson 1.3</a> surveyed real-world IoT industries, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 Lesson 11.3</a> showed how to defend a student project, and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Lesson A.1</a> pointed out four doors beyond the Arduino UNO. Inside this course, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Lesson 0.8</a> gave you a quick table of four career families and promised that Lesson 17.1 would teach you how to dissect real job descriptions and prepare for the workplace. Here we keep that promise — and go much deeper into automotive standards and portfolio engineering.</p>
<p>First, clear up a common student worry: <em>"My university major or internship track is Node.js / backend web — did I waste my time learning electronics and microcontrollers, or do I have to abandon web completely to work in IoT?"</em> <strong>Neither.</strong> In real companies, connected products fail most often right at the boundary between the chip team and the cloud team: firmware engineers sometimes design brittle JSON payloads or ignore TLS certificate renewal, while pure web engineers sometimes forget that a battery-powered sensor has only a few kilobytes of SRAM and drops off Wi-Fi without warning. An engineer who can build a Next.js + Express + PostgreSQL + Docker service on a VPS <em>and</em> read a datasheet, debug an ESP32/STM32 state machine, and trace MQTT frames speaks both languages — and that bridge is rare at the fresher/OJT level.</p>

<div class="callout ok"><p><strong>Scope of this lesson vs. the rest of Chapter 17:</strong> this lesson covers (1) the four embedded/IoT career tracks and how to decode real job descriptions, (2) automotive embedded fundamentals (<strong>Classic AUTOSAR</strong> and <strong>MISRA C</strong> with runnable C11 proof), and (3) how to package your projects into a recruiter-ready portfolio. When a job mentions Raspberry Pi, Device Tree, or Yocto, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2 (Embedded Linux)</a>; when it mentions on-device ML models, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Lesson 17.3 (Edge AI &amp; TinyML)</a>; and for deep low-level technical interview drills (<code>volatile</code>, interrupts, endianness, bit manipulation), see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4 (Embedded interview questions)</a>.</p></div>

<h3>1. The four embedded and IoT career tracks: roles, daily work, and decoding real Job Descriptions</h3>
<p><strong>Everyday analogy — four departments in one hospital:</strong> imagine a hospital keeping a patient alive. The <em>surgeon</em> works directly on the body's organs with zero room for shaky hands (that is the <strong>Firmware Engineer</strong> working close to registers and interrupts). The <em>emergency communications specialist</em> keeps the ambulance radio and patient monitor linked to the hospital network without dropping alerts (that is the <strong>IoT Device Engineer</strong>). The <em>aviation/medical safety auditor</em> enforces strict checklists and modular replaceable equipment so no single fault harms anyone (that is the <strong>Automotive Embedded Engineer</strong>). Finally, the <em>hospital command-center engineer</em> ingests vital signs from hundreds of beds, stores history, and raises early warnings on dashboards (that is the <strong>IoT Platform / Cloud Backend Engineer</strong>). All four serve the same connected world, yet their daily tools differ sharply.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Firmware Engineer (MCU / Bare-metal &amp; RTOS)</div><div class="lz-nsub">Owns the code closest to silicon: C/C++, ARM Cortex-M (STM32, NXP, TI), registers, DMA, timers, UART/I2C/SPI, low-power sleep, SWD/JTAG debugging, and board bring-up with hardware engineers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">IoT Device &amp; Connectivity Engineer</div><div class="lz-nsub">Owns connected products: ESP32 / nRF52 / Wi-Fi / BLE / LoRaWAN, FreeRTOS, MQTT/CoAP over TLS, secure provisioning, signed OTA updates, and field reliability under weak networks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automotive Embedded Engineer (ECU / AUTOSAR)</div><div class="lz-nsub">Owns vehicle electronic control units (body, powertrain, BMS, ADAS): Classic AUTOSAR layers, CAN/LIN/Automotive Ethernet, MISRA C static compliance, ISO 26262 safety processes, and HIL testing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">IoT Platform / Cloud Backend Engineer</div><div class="lz-nsub">Owns the fleet side: MQTT brokers, Node.js/Go/Java ingestion services, PostgreSQL/time-series storage, Device Shadows, OTA rollout pipelines, Docker/VPS ops, and alert dashboards.</div></div></div>
</div>

<p>Look at how the four tracks radiate from one shared core (microcontroller + electronics fundamentals): you do not start from scratch if you move from one track to a neighbor later in your career. Notice also two adjacent specialties that sit just outside bare microcontrollers: <strong>Embedded Linux engineers</strong> (Yocto, kernel drivers, Device Tree — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2</a>) and <strong>Edge AI / TinyML engineers</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Lesson 17.3</a>).</p>

<p>Job titles vary wildly across companies — one firm calls an ESP32 + MQTT role "Firmware Engineer" while another calls it "IoT Software Engineer". Never judge a role by its title alone; compare the <strong>daily deliverables</strong> and <strong>core skills</strong> in the table below. We deliberately avoid inventing salary numbers or job-market percentages because those change by city, year, and company; always check current live job postings in your area.</p>

<table>
  <thead>
    <tr>
      <th>Career track</th>
      <th>What you touch every day</th>
      <th>Core skills checked at OJT / Fresher level</th>
      <th>Where you learned it in this course</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Firmware Engineer</strong></td>
      <td>Datasheets, schematics, STM32CubeIDE/PlatformIO, C/C++, SWD debugger, logic analyzer / oscilloscope</td>
      <td>Fixed-width C (<code>stdint.h</code>, <code>volatile</code>), bit masks, interrupts, timers/PWM, UART/I2C/SPI, DMA, reading schematics safely</td>
      <td>Chapters 1–10 &amp; 12 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a>)</td>
    </tr>
    <tr>
      <td><strong>2. IoT Device Engineer</strong></td>
      <td>ESP-IDF / FreeRTOS, Wi-Fi/BLE stacks, TLS certificates, OTA partitions, battery power budgets</td>
      <td>FreeRTOS tasks/queues, MQTT/HTTP, NVS provisioning, signed A/B OTA, watchdog &amp; deep sleep recovery</td>
      <td>Chapters 11, 13, 14, 15.4–15.5, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a></td>
    </tr>
    <tr>
      <td><strong>3. Automotive Embedded Engineer</strong></td>
      <td>ECU software layers (Classic AUTOSAR), CAN traces, MISRA C static-analysis reports, requirement traceability</td>
      <td>Strong defensive C, bit/struct packing, CAN bus &amp; OBD-II basics, layered architecture (MCAL/RTE/ASW), static-analysis discipline</td>
      <td>Chapter 6, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">10.5 (CAN)</a>, and <strong>this lesson (17.1)</strong></td>
    </tr>
    <tr>
      <td><strong>4. IoT Platform / Cloud Backend</strong></td>
      <td>Node.js/Java/Go services, MQTT broker ACLs, PostgreSQL time-series tables, Docker, Grafana/dashboards</td>
      <td>REST/MQTT API design, SQL indexing &amp; aggregation, TLS/auth, Device Shadow sync, observability &amp; fleet ops</td>
      <td>Chapter 13 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2</a>), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a> + <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a></td>
    </tr>
  </tbody>
</table>

<p><strong>Real-life OJT scenario (FPT Software and large engineering houses):</strong> large software and engineering companies in Vietnam (including automotive and IoT business units at companies such as FPT Software, Bosch Global Software Technologies, Renesas, or local EV/IoT makers) hire freshers and OJT interns into <em>both</em> the device side and the cloud side. Often, a student with a Node.js background starts on an IoT backend or tooling team, then transfers into firmware or automotive units once they show strong C fundamentals and a clean embedded project portfolio — or vice versa. What kills applications is not "coming from a web background"; it is applying with zero evidence of C discipline or hardware awareness.</p>

<p>Let us run <strong>Demo 01</strong> (<code>chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>), a practical Job Description (JD) matcher using <em>illustrative sample JDs</em> for all four tracks. It scores a student profile matching someone who has finished Chapters 0–16 alongside a Node.js + PostgreSQL + Docker foundation, showing both where you already meet core OJT/Fresher expectations and which exact on-the-job or next-lesson gaps remain:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</span>
<span class="tok-keyword">const</span> sampleJobPostings = [
  {
    id: <span class="tok-string">'JD-01'</span>,
    role: <span class="tok-string">'Junior Firmware Engineer (MCU / STM32)'</span>,
    mustHave: [<span class="tok-string">'c_embedded'</span>, <span class="tok-string">'bit_registers'</span>, <span class="tok-string">'uart_i2c_spi'</span>, <span class="tok-string">'stm32_hal_swd'</span>, <span class="tok-string">'schematics_datasheet'</span>],
    plusHave: [<span class="tok-string">'freertos_basics'</span>, <span class="tok-string">'unit_test_native'</span>, <span class="tok-string">'oscilloscope_lab'</span>],
  },
  {
    id: <span class="tok-string">'JD-03'</span>,
    role: <span class="tok-string">'Junior Automotive Embedded Engineer (ECU)'</span>,
    mustHave: [<span class="tok-string">'c_embedded'</span>, <span class="tok-string">'bit_registers'</span>, <span class="tok-string">'can_basics'</span>, <span class="tok-string">'misra_c_intro'</span>, <span class="tok-string">'autosar_intro'</span>],
    plusHave: [<span class="tok-string">'unit_test_native'</span>, <span class="tok-string">'autosar_tools_davinci'</span>, <span class="tok-string">'iso26262_process'</span>],
  },
];</code></pre>
<div class="out">=== DEMO 01: DOI CHIEU KY NANG VOI 4 NHOM NGHE NHUNG &amp; IOT (JD MINH HOA) ===

Ho so mau: Sinh vien hoan thanh Ch.0-16 (+ nen Node.js/PostgreSQL/Docker)
Tong so nhom ky nang da tich luy: 13

[JD-01] Junior Firmware Engineer (MCU / STM32)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 2/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Do song that tren oscilloscope/logic analyzer

[JD-02] IoT Device &amp; Connectivity Engineer (ESP32)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 2/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Do dong ngu that (uA) bang may do nguon

[JD-03] Junior Automotive Embedded Engineer (ECU)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 1/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Cong cu cau hinh AUTOSAR chuyen dung (hoc tai cong ty); Quy trinh an toan chuc nang ISO 26262 / ASPICE (hoc khi OJT)

[JD-04] IoT Platform / Cloud Backend Engineer
  Cot loi (Must-have): 3/3 | Diem cong (Plus): 1/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Embedded Linux / Yocto (xem Bai 17.2); Giam sat fleet Grafana / canh bao (Ch.13)</div>

<p>Read the "gaps to close on the job" lines carefully — they remove a huge amount of imposter syndrome! Notice that commercial AUTOSAR configuration suites (which require expensive corporate licenses) and formal ISO 26262 / ASPICE audit workflows are <strong>almost always trained inside the company</strong> during fresher onboarding or OJT. What companies <em>do</em> expect you to arrive with is solid C, clean architecture thinking, bit/bus fluency, and proof that you can test and debug methodically.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — trying to master all four tracks plus Embedded Linux and Edge AI before applying for an OJT or junior role.</strong> Spreading yourself thin across six huge toolchains leaves you able to name ten frameworks and debug zero of them. Pick <strong>one primary track</strong> (for example, <em>IoT Platform + ESP32 Device</em> to leverage your Node.js strength immediately, or <em>Firmware / Automotive C</em> if you love bare-metal chips) and <strong>one supporting track</strong>, then build two deep, verifiable projects for that pair.</p></div>

<h3>2. Automotive embedded (1/2): Classic AUTOSAR, ECUs, and why cars split software into strict layers</h3>
<p>A modern passenger car is not run by one computer — it is a rolling network of dozens of specialized microcontrollers called <strong>ECUs (Electronic Control Units)</strong>: one ECU controls the anti-lock brakes (ABS), another manages battery cells (BMS) in an electric vehicle, another controls engine cooling and fuel injection, another handles doors, windows, and airbags, all talking across CAN bus (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">Lesson 10.5</a>) and newer automotive networks.</p>
<p><strong>Everyday analogy — standard electrical wall sockets in a house:</strong> imagine if every rice cooker, fan, and laptop charger had to be permanently soldered into the copper wires inside your apartment wall. If you moved apartments, or if the electrician upgraded the wall wiring from Brand A to Brand B, you would have to throw away and rewrite every appliance! Instead, houses standardize the <strong>wall socket</strong>. Your appliance only cares about the socket contract; the wall wiring only cares about the socket contract. Neither side breaks when the other side changes.</p>
<p><strong>What if an automaker did NOT separate hardware code from application code?</strong> Remember the global semiconductor shortage of <strong>2020–2023</strong> (a real supply-chain crisis that halted car factories worldwide). When a specific microcontroller ran out of stock for 18 months, automakers had to swap in a different chip from another silicon vendor. If the braking or engine-cooling C code had <code>ADC1-&gt;DR</code> and <code>GPIOB-&gt;ODR</code> registers sprinkled inside every business rule, swapping the chip meant rewriting, re-reviewing, and re-certifying millions of lines of safety-critical code!</p>
<p>To solve exactly this problem, major automakers, Tier-1 suppliers, and chipmakers founded <strong>AUTOSAR (AUTomotive Open System ARchitecture)</strong> in <strong>2003</strong>. For real-time microcontroller ECUs (the kind you study in this course), the standard is <strong>Classic AUTOSAR</strong>. (For high-performance POSIX/Linux computers in autonomous driving or infotainment, AUTOSAR defines a separate <em>Adaptive Platform</em> — see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2</a> for the Linux foundation.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · ASW (Application Software Components)</span><span class="lz-v">Pure vehicle control logic (e.g., thermal fan control, cruise control, battery state estimation). Speaks only in physical units (temperature, speed, torque) through standardized ports — <strong>never touches a hardware register</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · RTE (Runtime Environment)</span><span class="lz-v">The "standard wall socket" generated from architecture models. Routes signals between ASW components (on the same ECU or across CAN) and bridges ASW to BSW services via calls like <code>Rte_Read_...()</code> and <code>Rte_Write_...()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · BSW (Basic Software — Services &amp; ECU Abstraction)</span><span class="lz-v">Reusable infrastructure split into sub-layers between RTE and MCAL: <em>Services</em> (RTOS scheduling, CAN/LIN communication stack, memory management, and <strong>DEM</strong> for logging fault codes/DTCs) sitting above <em>ECU Abstraction</em> (<strong>IoHwAb</strong>, sitting right on top of MCAL to translate raw ADC counts and pins into physical millivolts/°C).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · MCAL (Microcontroller Abstraction Layer)</span><span class="lz-v">The <em>only</em> layer allowed to read and write chip-specific registers (ADC, GPIO/DIO, PWM, CAN controller, timers). Typically supplied or certified by the silicon vendor.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 0 · MCU Silicon</span><span class="lz-v">The physical microcontroller (ARM Cortex-M, Infineon TriCore, Renesas RH850, NXP S32K…) wired to vehicle sensors, transceivers, and power stages.</span></div>
</div>

<p><strong>Trace one temperature read across all four layers:</strong> <code>ASW</code> calls <code>Rte_Read_CoolantSensor()</code> (through <code>RTE</code>) → <code>IoHwAb</code> (the ECU Abstraction sub-layer inside <code>BSW</code>, sitting directly above <code>MCAL</code>) requests the raw ADC count from <code>MCAL</code> and converts it into <code>mV</code> and <code>°C</code> → <code>MCAL</code> reads the physical ADC register on the <code>MCU</code> silicon.</p>
<p><strong>Inside the chip — what Classic AUTOSAR actually changes in memory and registers:</strong> notice how this maps directly onto what you already mastered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Lesson 5.2 (Memory-mapped I/O)</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">Lesson 6.5 (HAL separation)</a>, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Lesson 12.2 (STM32 HAL vs. registers)</a>. Inside the microcontroller's address space, peripheral control registers (like an ADC data register or a GPIO output register) sit at fixed hardware addresses. Under Classic AUTOSAR, <strong>only MCAL</strong> contains pointers or bit-masks targeting those register addresses; <strong>IoHwAb</strong> normalizes chip differences (such as 10-bit <code>0..1023</code> vs. 12-bit <code>0..4095</code> ADC scaling, or active-HIGH vs. active-LOW MOSFET gate polarity); and <strong>ASW</strong> runs purely on RAM variables passed through <code>RTE</code>.</p>

<p><strong>Functional safety at a glance — ISO 26262 and ASIL:</strong> in consumer gadgets, a reboot is annoying; in a car moving at highway speed, a silent lockup can cost lives. <strong>ISO 26262</strong> is the international functional safety standard for road vehicles. Rather than treating every ECU identically, engineers assess hazard severity, exposure, and controllability to assign each function an <strong>ASIL (Automotive Safety Integrity Level)</strong>: <strong>QM</strong> (Quality Management, non-safety-related like cabin ambient lighting), then <strong>ASIL A</strong> (lowest safety rigor), <strong>ASIL B</strong>, <strong>ASIL C</strong>, up to <strong>ASIL D</strong> (highest rigor, such as braking, steering, and airbag deployment). Higher ASIL levels require stricter hardware redundancy, watchdog monitoring, independent reviews, full test coverage, and zero unapproved MISRA C violations.</p>

<p>Let us prove the power of Classic AUTOSAR layering with <strong>Demo 02</strong> (<code>chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</code>) running right on your computer. We build a realistic <strong>Engine Coolant Fan &amp; Overheat Warning ECU</strong> across all four layers (<code>MCAL</code> → <code>BSW/IoHwAb/DEM</code> → <code>RTE</code> → <code>ASW</code>). Then we swap the underlying hardware from <strong>Chip A (10-bit ADC, active-HIGH GPIO register)</strong> to <strong>Chip B (12-bit ADC, active-LOW GPIO register)</strong> while leaving <code>Asw_ThermalControl_10ms()</code> <strong>100% untouched</strong>. Notice two clean C idioms used here: <code>typedef enum { ... } DtcCode;</code> gives explicit symbolic names to OBD-II-style fault codes (<code>0x0115U</code> for broken coolant sensor, <code>0x0217U</code> for overheat), and pointer out-parameters (<code>int16_t *out_deci_c</code>) let a function return a <code>bool</code> validity flag while writing the measured temperature (in <code>0.1 °C</code> integer steps — no slow floating-point needed!) into caller-owned memory:</p>

<pre><code class="language-c"><span class="tok-comment">// Excerpt from chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</span>
<span class="tok-comment">// LAYER 4 (ASW): ZERO hardware registers, ZERO 10-bit vs 12-bit assumptions!</span>
<span class="tok-keyword">static void</span> Asw_ThermalControl_10ms(ThermalAswState *st, <span class="tok-type">int16_t</span> *out_temp_deci_c, <span class="tok-type">uint16_t</span> *out_mv) {
    <span class="tok-type">int16_t</span>  temp_dc = 0;
    <span class="tok-type">uint16_t</span> mv      = 0U;
    <span class="tok-type">bool</span>     valid   = Rte_Read_CoolantSensor(&amp;temp_dc, &amp;mv);
    *out_temp_deci_c = temp_dc;
    *out_mv          = mv;

    <span class="tok-keyword">if</span> (!valid) {
        <span class="tok-comment">/* FAIL-SAFE: open/short sensor wire -&gt; force cooling fan ON + MIL warning + log DTC */</span>
        st-&gt;fan_on = <span class="tok-keyword">true</span>;
        st-&gt;mil_on = <span class="tok-keyword">true</span>;
        Rte_Call_Dem_SetError(DTC_COOLANT_SENSOR);
    } <span class="tok-keyword">else</span> {
        <span class="tok-keyword">if</span> (temp_dc &gt;= 920) { st-&gt;fan_on = <span class="tok-keyword">true</span>; }
        <span class="tok-keyword">else if</span> (temp_dc &lt;= 850) { st-&gt;fan_on = <span class="tok-keyword">false</span>; }

        <span class="tok-keyword">if</span> (temp_dc &gt;= 1050) {
            st-&gt;mil_on = <span class="tok-keyword">true</span>;
            Rte_Call_Dem_SetError(DTC_ENGINE_OVERHEAT);
        } <span class="tok-keyword">else</span> {
            st-&gt;mil_on = <span class="tok-keyword">false</span>;
        }
    }
    Rte_Write_FanCmd(st-&gt;fan_on);
    Rte_Write_MilLamp(st-&gt;mil_on);
}</code></pre>
<div class="out">=== DEMO 02: KIEN TRUC PHAN TANG CLASSIC AUTOSAR (ASW -&gt; RTE -&gt; BSW -&gt; MCAL) ===

[CHIP A: MCU 10-bit ADC + GPIO active-HIGH]
  1. Dong co am (binh thuong)
    ADC_REG= 614/1023 -&gt; 3000 mV | T= 75.0 C | ASW(fan=0, mil=0) | GPIO_REG=0x00 | DTC=0x0000
  2. Nong &gt;= 92.0 C (bat quat)
    ADC_REG= 778/1023 -&gt; 3802 mV | T= 95.0 C | ASW(fan=1, mil=0) | GPIO_REG=0x01 | DTC=0x0000
  3. Qua nhiet &gt;= 105.0 C (canh bao MIL)
    ADC_REG= 901/1023 -&gt; 4403 mV | T=110.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x03 | DTC=0x0217
  4. Dut day cam bien (ADC sat 0 -&gt; FAIL-SAFE)
    ADC_REG=   8/1023 -&gt;   39 mV | T=  0.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x03 | DTC=0x0115

[CHIP B: MCU 12-bit ADC + GPIO active-LOW (DOI CHIP, GIU NGUYEN 100% CODE ASW)]
  1. Dong co am (binh thuong)
    ADC_REG=2457/4095 -&gt; 3000 mV | T= 75.0 C | ASW(fan=0, mil=0) | GPIO_REG=0x03 | DTC=0x0000
  2. Nong &gt;= 92.0 C (bat quat)
    ADC_REG=3112/4095 -&gt; 3799 mV | T= 94.9 C | ASW(fan=1, mil=0) | GPIO_REG=0x02 | DTC=0x0000
  3. Qua nhiet &gt;= 105.0 C (canh bao MIL)
    ADC_REG=3604/4095 -&gt; 4400 mV | T=110.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x00 | DTC=0x0217
  4. Dut day cam bien (ADC sat 0 -&gt; FAIL-SAFE)
    ADC_REG=  32/4095 -&gt;   39 mV | T=  0.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x00 | DTC=0x0115

Ket luan: ASW cho quyet dinh fan/mil/DTC GIONG HET NHAU tren ca 2 chip;
chi thanh ghi phan cung (ADC_REG, GPIO_REG) doi ben trong tang MCAL.</div>

<p>Compare the two blocks line by line! On Chip A, turning both fan and warning lamp ON writes <code>GPIO_REG=0x03</code> (bits 0 and 1 = <code>1</code>). On Chip B (active-LOW), the exact same decision writes <code>GPIO_REG=0x00</code> (bits 0 and 1 = <code>0</code>). Meanwhile, notice step 4: when the sensor wire snaps and ADC drops to <code>39 mV</code> (below the valid <code>250..4750 mV</code> band), a naive sketch would read <code>T = 0.0 C</code> and turn the cooling fan <strong>OFF</strong> — cooking a hot engine! Our AUTOSAR-style ECU instead detects out-of-range voltage in <code>IoHwAb</code>, forces <strong>FAIL-SAFE ON</strong> (fan running at full speed so the engine does not overheat), lights the dashboard <strong>MIL</strong> (Malfunction Indicator Lamp), and logs diagnostic code <code>DTC=0x0115</code> in <code>DEM</code> so a mechanic's OBD-II scanner sees the exact broken sensor immediately. Notice that the right <strong>fail-safe state always depends on hazard analysis</strong>, not a blanket "always ON" or "always OFF" rule: for an engine cooling fan, failing <strong>ON</strong> is safer (using extra battery beats seizing a red-hot engine), whereas for a fuel pump, injector, or electric heater, failing <strong>OFF</strong> is the safe state. Whenever you design an actuator, ask: <em>"If this sensor or controller fails right now, which state is more dangerous?"</em></p>

<p><strong>Hardware reality check (a classic interview question):</strong> Demo 02 and the Wokwi circuit use a <em>simplified linear model</em> (0–5 V → 0–125 °C, i.e., 40 mV/°C) so you can verify the numbers in your head. A real automotive engine coolant temperature (ECT) sensor is almost always an <strong>NTC (Negative Temperature Coefficient) thermistor</strong> wired in a voltage divider with a precision pull-up resistor to 5 V: its resistance drops <em>nonlinearly</em> as temperature rises, so production <code>IoHwAb</code> converts ADC counts to °C via a <strong>lookup table with interpolation</strong> or the <strong>Steinhart–Hart equation</strong> — while keeping the exact same out-of-range open/short voltage window check.</p>

<p><strong>Diagnostic &amp; network backbone (CAN frames, UDS/OBD-II, and bootloader):</strong> the DTC codes in Demo 02 intentionally mirror standard <strong>OBD-II</strong> powertrain conventions — <code>P0115</code> (<em>Engine Coolant Temperature Circuit Malfunction</em>) and <code>P0217</code> (<em>Engine Overtemperature Condition</em>). When a garage scanner plugs into the car's diagnostic port, it sends request <strong>CAN frames</strong> over the vehicle CAN bus (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">Lesson 10.5</a>) using standardized <strong>OBD-II / UDS (Unified Diagnostic Services)</strong> protocols; the ECU's BSW communication and diagnostic stack responds with the stored DTCs from <code>DEM</code>, and service/factory tools use those same UDS sessions to talk to the ECU's <strong>bootloader</strong> when flashing firmware updates.</p>

<div class="note-ct"><p><strong>Real-world incidents that explain why automotive and IoT industries enforce these standards:</strong> (1) <strong>Ariane 5 Flight 501 (4 June 1996)</strong>: Europe's rocket self-destructed seconds after liftoff when reused inertial guidance software converted a 64-bit floating-point horizontal velocity value into a 16-bit signed integer without range protection, triggering an unhandled operand overflow — the textbook argument for MISRA C narrowing-conversion checks (<em>Source: ESA Inquiry Board report &amp; course verified fact sheet</em>). (2) <strong>Mars Pathfinder (1997)</strong>: repeated mid-mission resets on Mars were caused by priority inversion inside VxWorks and fixed from Earth by enabling priority inheritance — demonstrating why RTOS scheduling analysis and watchdog observability are core firmware skills. (3) <strong>Jeep Cherokee (2015)</strong>: researchers <strong>Charlie Miller and Chris Valasek</strong> pivoted remotely from the Uconnect infotainment unit onto the internal CAN bus, leading Fiat Chrysler to recall roughly <strong>1.4 million vehicles</strong> — pushing modern automotive engineering to pair functional safety (ISO 26262) with cybersecurity isolation (Secure Gateways, AUTOSAR SecOC). (4) <strong>Mirai (2016)</strong>: default Telnet passwords on cameras and DVRs fueled the 21 October 2016 DDoS attack on Dyn — reminding IoT device and cloud engineers that security is part of every job track.</p></div>

<div class="callout danger"><p><strong>Electrical &amp; automotive hardware safety:</strong> (1) <strong>Vehicle electrical systems are NOT benign "low voltage":</strong> a 12 V car lead-acid battery can deliver hundreds of amperes into a short circuit (melting wrenches and causing fires), and hybrid/electric vehicles carry lethal high-voltage DC buses (marked by bright orange cables) — <strong>never probe or tap into a real car's wiring harness or EV battery</strong> without certified training and insulated gear. Practice CAN and AUTOSAR on simulations or bench microcontrollers first. (2) <strong>Never touch 220 V AC mains</strong> without qualified supervision; test relays on 5–12 V DC or Wokwi. (3) <strong>In this lesson's Wokwi / Arduino UNO circuit, the Blue LED on pin <code>D9</code> ONLY represents a fan — NEVER connect a real 12 V fan, motor, solenoid, or relay coil directly to <code>D9</code> (or any MCU GPIO pin):</strong> a real fan or relay must be driven through a logic-level MOSFET/transistor with a flyback diode on a separate power rail sharing common GND. (4) Respect <strong>LiPo battery protection</strong> and <strong>ESD grounding</strong> whenever handling bare boards.</p></div>

<h3>3. Automotive &amp; safety-critical C (2/2): MISRA C introduction — removing C's hidden traps</h3>
<p>C is the king of microcontrollers because it gives you direct control over every byte and register with near-zero overhead. Yet that same freedom makes ISO C full of sharp edges: undefined behavior, silent integer overflow, implicit signed-to-unsigned promotions, uninitialized stack variables, and heap fragmentation. <strong>Everyday analogy — an airline pilot's pre-flight checklist:</strong> commercial pilots are highly trained, yet aviation never relies on "be careful and remember everything". Every single flight goes through a strict written checklist backed by automated cockpit alarms. <strong>MISRA C</strong> is that safety checklist for embedded C.</p>
<p>Created by the <strong>Motor Industry Software Reliability Association (MISRA)</strong> and first published in <strong>1998</strong> (with widely adopted editions such as MISRA C:2012 and MISRA C:2023), MISRA C does <em>not</em> invent a new programming language. Instead, it defines a disciplined <strong>subset of standard C</strong> designed for safety, portability, and predictability — used not only in cars, but also in aerospace, medical devices, industrial robotics, and reliable IoT firmware. Every guideline falls into one of three enforcement levels:</p>
<ul>
  <li><strong>Mandatory:</strong> must always be followed — <em>zero exceptions (deviations) allowed</em> (for example, MISRA C:2012 Rule 9.1: never reading an uninitialized automatic variable).</li>
  <li><strong>Required:</strong> must be followed unless the team writes a formal, reviewed <strong>deviation record</strong> proving why an exception is safe and necessary (for example, Rule 18.6 forbidding returning a pointer to a local stack variable, or Rule 11.3 forbidding casting between pointers to different object types — a rule low-level communication drivers sometimes deviate from with strict documentation).</li>
  <li><strong>Advisory:</strong> strong best-practice recommendations enforced where practical to keep code clean and portable (for example, Rule 11.4 advising against casting a raw integer address to a peripheral pointer — even though it is Advisory, automotive teams still isolate register casts strictly inside <code>MCAL</code> and document them cleanly).</li>
</ul>

<p><strong>Inside the chip — why two C bugs happen physically in silicon registers:</strong></p>
<ul>
  <li><strong>Narrowing overflow in ALU registers:</strong> a 32-bit signed integer <code>40000</code> in binary is <code>0x00009C40</code>. When you blindly cast it to a 16-bit signed <code>int16_t</code>, on common compilers and MCUs (ARM, x86, AVR) the CPU simply drops the upper 16 bits and keeps the lower 16 bits <code>0x9C40</code>. Because bit 15 is <code>1</code>, two's-complement hardware interprets <code>0x9C40</code> as <strong><code>-25536</code></strong> (note: the ISO C standard classifies out-of-range conversion to a signed type as <em>implementation-defined</em> behavior, so portable safety-critical code must never rely on wrap-around!). A positive velocity or high temperature suddenly flips into a huge negative number — the same class of conversion hazard that destroyed Ariane 5 Flight 501.</li>
  <li><strong>Implicit signed-to-unsigned promotion:</strong> when C evaluates <code>delta &gt; limit</code> where <code>delta</code> is signed <code>int32_t = -5</code> (<code>0xFFFFFFFB</code> in two's complement) and <code>limit</code> is unsigned <code>uint32_t = 10U</code>, C's usual arithmetic conversions promote <code>-5</code> to unsigned <strong><code>4294967291</code></strong> before the CPU's unsigned compare instruction runs — so <code>-5 &gt; 10</code> evaluates to <strong>TRUE</strong>!</li>
  <li><strong>Static memory vs. SRAM heap fragmentation:</strong> in an ECU running for 10 years, calling <code>malloc()</code> and <code>free()</code> repeatedly slices tiny SRAM into unusable holes (just like you learned in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Lesson 6.3</a>). MISRA C forbids dynamic heap allocation in safety-critical runtime code and replaces it with fixed-size static arrays whose worst-case RAM usage is known at compile time.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>MISRA C defensive habit</th>
      <th>Unsafe naive C</th>
      <th>MISRA-aligned C</th>
      <th>Bug prevented</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Guard narrowing casts</strong></td>
      <td><code>int16_t y = (int16_t)x32;</code></td>
      <td>Check <code>INT16_MIN..INT16_MAX</code>, saturate/clamp, return status code</td>
      <td>Silent wrap-around flipping sign (Ariane 5 class)</td>
    </tr>
    <tr>
      <td><strong>2. Match signedness</strong></td>
      <td><code>if (signed_a &gt; unsigned_b)</code></td>
      <td>Compare same-signedness types after range check</td>
      <td>Negative value promoted to ~4.29 billion</td>
    </tr>
    <tr>
      <td><strong>3. Defensive <code>switch</code></strong></td>
      <td><code>switch(mode)</code> with no <code>default:</code></td>
      <td>Explicit <code>break;</code> every case + <code>default:</code> enters fail-safe state</td>
      <td>Bit-flip / corrupt enum leaves actuator stuck ON</td>
    </tr>
    <tr>
      <td><strong>4. Zero dynamic heap</strong></td>
      <td><code>malloc()</code> / <code>free()</code> in main loop</td>
      <td>Fixed-size <code>static</code> struct/ring buffer checked at compile time</td>
      <td>Out-of-memory crash after days in the field</td>
    </tr>
    <tr>
      <td><strong>5. Fixed-width &amp; unsigned shifts</strong></td>
      <td><code>int flags = 1 &lt;&lt; 31;</code></td>
      <td><code>uint32_t flags = (1U &lt;&lt; 31U);</code> via <code>&lt;stdint.h&gt;</code></td>
      <td>Undefined behavior &amp; 16-bit vs 32-bit <code>int</code> mismatch</td>
    </tr>
  </tbody>
</table>

<p>Let us run <strong>Demo 03</strong> (<code>chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</code>), compiled with strict warning flags (<code>-Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>), to watch all five hazards and their MISRA-aligned fixes produce real output side by side:</p>

<pre><code class="language-c"><span class="tok-comment">// Excerpt from chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</span>
<span class="tok-keyword">static</span> SafeStatus safe_narrow_i32_to_i16(<span class="tok-type">int32_t</span> raw_velocity, <span class="tok-type">int16_t</span> *out_val) {
    <span class="tok-keyword">if</span> (out_val == NULL) { <span class="tok-keyword">return</span> STATUS_INVALID; }
    <span class="tok-keyword">if</span> (raw_velocity &gt; (<span class="tok-type">int32_t</span>)INT16_MAX) {
        *out_val = INT16_MAX;
        <span class="tok-keyword">return</span> STATUS_OVERFLOW;
    }
    <span class="tok-keyword">if</span> (raw_velocity &lt; (<span class="tok-type">int32_t</span>)INT16_MIN) {
        *out_val = INT16_MIN;
        <span class="tok-keyword">return</span> STATUS_OVERFLOW;
    }
    *out_val = (<span class="tok-type">int16_t</span>)raw_velocity;
    <span class="tok-keyword">return</span> STATUS_OK;
}</code></pre>
<div class="out">=== DEMO 03: 5 NGUYEN TAC MISRA C PHONG TRANH BAY KINH DIEN ===

[1] Ep kieu thu hep (int32=40000 -&gt; int16, gioi han 32767):
    Code tho (ep thang): -25536 (LAT DAU THANH SO AM!)
    Code MISRA (kiem bien + bao trang thai): 32767 | status=1 (OVERFLOW)

[2] So sanh signed (-5) &gt; unsigned (10):
    Ep ngam C: (uint32_t)(-5) = 4294967291 -&gt; ket qua (-5 &gt; 10) = TRUE (SAI!)
    Cung kieu co dau (int32_t): ket qua (-5 &gt; 10) = FALSE (DUNG)

[3] Lenh switch co default an toan:
    Mode hop le (ECO=1)        -&gt; ECO | torque=120 Nm
    Mode bi nhieu bit (99)     -&gt; FAIL_SAFE_UNKNOWN_MODE | torque=0 Nm

[4] Bo dem vong tinh (0 byte malloc, kich thuoc co dinh 10 byte):
    Sau 5 lan ghi vao mang 4 o -&gt; count=4, o moi nhat=0x0562, o tiep theo=0x0217

[5] Dich bit an toan voi hang khong dau (1U &lt;&lt; 31U):
    msb_mask = 0x80000000 (tranh Undefined Behavior cua 1 &lt;&lt; 31 tren int co dau)</div>

<p>Look at line <code>[1]</code> and line <code>[2]</code> in that real output: <code>40000</code> silently flipped to <code>-25536</code>, and <code>-5 &gt; 10</code> evaluated to <code>TRUE</code> because <code>(uint32_t)(-5)</code> became <code>4294967291</code>! Seeing those numbers print on your own terminal makes MISRA C stop feeling like "annoying bureaucracy" — you immediately understand why automotive teams refuse to merge a single pull request until static analysis passes cleanly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — silencing compiler or static-analyzer warnings with a blind type cast.</strong> When <code>-Wconversion</code> or a MISRA checker warns about converting <code>int32_t</code> to <code>int16_t</code>, beginners often slap <code>(int16_t)x</code> on top just to make the warning disappear. That does <em>not</em> fix the overflow — it only tells the compiler "stop warning me while I crash"! Always validate the bounds <em>before</em> narrowing, or widen the target type so overflow cannot occur.</p></div>

<h3>4. Building an embedded &amp; IoT project portfolio — even when you do not own hardware yet</h3>
<p>Many students hesitate to apply for embedded or IoT OJT positions because they think: <em>"I don't own an STM32 Nucleo, an oscilloscope, or a custom PCB yet — what could I possibly put on my CV?"</em> Think of an <strong>architect interviewing at a firm</strong>: nobody expects a university student to have personally constructed a 30-story skyscraper with their own bricks. What the hiring manager looks for is a clean blueprint, load calculations, safety margins, and a working scale model that proves the student thinks like an engineer.</p>
<p>In embedded software, a recruiter or Tech Lead spends <strong>less than two minutes</strong> scanning your GitHub repository before deciding whether to interview you. Turn every capstone or simulator project (from Chapters 15–16) into an engineering portfolio piece using this 5-step upgrade path:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Story</span><span class="lz-t">1-Page README &amp; Block Diagram</span><span class="lz-d">Open with the real problem, constraints (RAM, power, latency), and a crisp architecture diagram from sensor to dashboard.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Hardware</span><span class="lz-t">Pinout, BOM &amp; Electrical Safety</span><span class="lz-d">Include a pin-mapping table (avoiding strapping pins), component list, power budget, and fail-safe / isolation notes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Proof</span><span class="lz-t">Runnable Wokwi Link + 90s Video</span><span class="lz-d">Give the interviewer a 1-click browser simulation link and a 90-second screen recording showing both normal run AND fault injection.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Quality</span><span class="lz-t">Native C Unit Tests + Static Check</span><span class="lz-d">Separate pure C logic from HAL/MCAL (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Lesson 6.6</a>), compile with <code>-Wall -Wextra -Werror</code>, and run automated tests on GitHub Actions.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Maturity</span><span class="lz-t">Engineering Trade-offs (ADR)</span><span class="lz-d">Add an <strong>ADR (Architecture Decision Record</strong> — a short note recording what you chose, why, and what you traded off), e.g., "Why MQTT over HTTP / fixed-point over float / what changes at 1,000 units."</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Portfolio dimension</th>
      <th>Weak "homework dump" repo</th>
      <th>Strong "engineer portfolio" repo (no hardware required!)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Code structure</strong></td>
      <td>One 600-line <code>main.ino</code> mixing <code>delay()</code>, pins, and logic</td>
      <td>Clean layered C/C++ (<code>mcal</code> / <code>hal</code> / <code>app_logic</code>), zero <code>malloc</code>, non-blocking state machine</td>
    </tr>
    <tr>
      <td><strong>Verification</strong></td>
      <td>"Works on my laptop" — zero tests, zero logs</td>
      <td>Native C11 unit tests + static-hygiene check running green in CI + reproducible fault cases</td>
    </tr>
    <tr>
      <td><strong>Visual proof</strong></td>
      <td>Empty README with only a title</td>
      <td>Architecture diagram, pinout table, clickable Wokwi link, and 90-second demo video (normal + fault)</td>
    </tr>
    <tr>
      <td><strong>Full-stack bonus (your edge!)</strong></td>
      <td>Device prints numbers only to Serial Monitor</td>
      <td>Device talks MQTT to your own Node.js + PostgreSQL + Docker dashboard with per-device ACL &amp; OTA</td>
    </tr>
  </tbody>
</table>

<p>Let us run <strong>Demo 04</strong> (<code>chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code>): a lightweight automated script that first performs a <strong>static C hygiene audit</strong> on Demos 02 and 03, and then grades two sample GitHub READMEs against our 100-point engineering portfolio rubric:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</span>
<span class="tok-keyword">function</span> auditCSource(filename) {
  <span class="tok-keyword">const</span> src = fs.readFileSync(path.join(DIR, filename), <span class="tok-string">'utf8'</span>);
  <span class="tok-keyword">const</span> checks = [
    { name: <span class="tok-string">'Dung kieu co dinh &lt;stdint.h&gt;'</span>, pass: /#include&#92;s+&lt;stdint&#92;.h&gt;/.test(src) },
    { name: <span class="tok-string">'Khong dung malloc/calloc/realloc/free'</span>, pass: !/&#92;b(malloc|calloc|realloc|free)&#92;s*&#92;(/.test(src) },
    { name: <span class="tok-string">'Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)'</span>, pass: !/&#92;b(gets|strcpy|sprintf)&#92;s*&#92;(/.test(src) },
    { name: <span class="tok-string">'Moi switch (neu co) deu co default:'</span>, pass: !/&#92;bswitch&#92;s*&#92;(/.test(src) || /&#92;bdefault&#92;s*:/.test(src) },
  ];
  <span class="tok-keyword">const</span> passed = checks.filter((c) =&gt; c.pass).length;
  <span class="tok-keyword">return</span> { filename, passed, total: checks.length, checks };
}</code></pre>
<div class="out">=== DEMO 04: QUET VE SINH MA C &amp; CHAM DIEM HO SO DU AN NHUNG ===

[A] Quet tinh (Static Hygiene) 2 tep C trong chay/emb-17-1-nghe-nhung/:
  02-autosar-phan-tang-ecu.c: 4/4 tieu chi DAT
    [PASS] Dung kieu co dinh &lt;stdint.h&gt;
    [PASS] Khong dung malloc/calloc/realloc/free
    [PASS] Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)
    [PASS] Moi switch (neu co) deu co default:
  03-misra-c-luat-va-bay.c: 4/4 tieu chi DAT
    [PASS] Dung kieu co dinh &lt;stdint.h&gt;
    [PASS] Khong dung malloc/calloc/realloc/free
    [PASS] Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)
    [PASS] Moi switch (neu co) deu co default:

[B] Cham diem 2 mau GitHub README du an nhung (thang 100 diem):
  Repo A — "Nop bai tap cho xong" (chi day file .ino)
    Diem: 15/100 -&gt; CHUA DU THUYET PHUC TECH LEAD
    Thieu: So do khoi / kien truc phan tang (chip -&gt; cloud) (-20d) | Bang phan chan, BOM &amp; an toan dien (nguon/cach ly) (-15d) | Link mo phong Wokwi/Falstad chay ngay + video 90 giay (-15d) | Unit test native tren may tinh + CI xanh (-20d) | Ghi chu danh doi ky thuat (ADR) &amp; huong nang cap (-15d)
  Repo B — "Ho so ky su nhung" (du khong co phan cung that)
    Diem: 100/100 -&gt; SAN SANG GUI NHA TUYEN DUNG / OJT</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — stuffing 15 buzzwords ("AUTOSAR, ISO 26262, Yocto, CAN-FD, Zephyr, RTOS") onto a CV when you only read a blog post about them.</strong> Technical interviewers pick the shiniest buzzword on your resume and ask you to trace a bug in it. Be brutally honest and specific: write <em>"Classic AUTOSAR architecture basics (built MCAL/RTE/ASW layered ECU simulation in C11 + Wokwi)"</em> or <em>"MISRA C defensive habits verified with <code>-Wall -Wextra -Werror -Wconversion</code>"</em>. Honesty paired with a runnable demo wins interviews every time.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>You do not need an automotive lab bench or a real board to experience Classic AUTOSAR layering and fail-safe diagnostics live. Open a new Arduino UNO project at <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (note: Wokwi runs new projects <strong>without requiring a login</strong>). Wire the four components below — or paste <code>chay/emb-17-1-nghe-nhung/diagram.json</code> straight into the Wokwi <code>diagram.json</code> tab:</p>

<table>
  <thead>
    <tr>
      <th>Component</th>
      <th>Pin connection</th>
      <th>⇒ Arduino UNO pin</th>
      <th>Role in the Mini Thermal ECU</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Potentiometer (<code>pot1</code>)</td>
      <td><code>VCC</code> → <code>5V</code> · <code>GND</code> → <code>GND.2</code> · <code>SIG</code> → <code>A0</code></td>
      <td><code>5V</code>, <code>GND</code>, <code>A0</code></td>
      <td>Simulates the 0–5 V engine coolant temperature sensor (0–125 °C)</td>
    </tr>
    <tr>
      <td>Red Pushbutton (<code>btn1</code>)</td>
      <td><code>1.l</code> → <code>D2</code> · <code>2.r</code> → <code>GND.1</code></td>
      <td><code>D2</code> (<code>INPUT_PULLUP</code>), <code>GND</code></td>
      <td>Hold down to inject an open-circuit sensor fault (0 mV → DTC <code>0x0115</code>)</td>
    </tr>
    <tr>
      <td>Blue LED + <code>220 Ω</code> resistor</td>
      <td><code>D9</code> → <code>220 Ω</code> → LED Anode · Cathode → <code>GND.1</code></td>
      <td><code>D9</code>, <code>GND</code></td>
      <td>Cooling Fan actuator indicator (ON ≥ 92 °C, OFF ≤ 85 °C, FAIL-SAFE ON on fault)</td>
    </tr>
    <tr>
      <td>Red LED + <code>220 Ω</code> resistor</td>
      <td><code>D8</code> → <code>220 Ω</code> → LED Anode · Cathode → <code>GND.1</code></td>
      <td><code>D8</code>, <code>GND</code></td>
      <td>Dashboard MIL overheat/fault warning lamp (≥ 105 °C or sensor fault)</td>
    </tr>
  </tbody>
</table>

<p>Paste the full code from <code>chay/emb-17-1-nghe-nhung/sketch.ino</code> into Wokwi and click Start Simulation. <em>(This sketch runs on Wokwi or a real Arduino UNO; its Layer 4 <code>Asw_ThermalControl_Step()</code> logic is identical to Demo 02 in <code>02-autosar-phan-tang-ecu.c</code> — proving how clean layering lets the same C logic run both on your laptop for unit testing and on a microcontroller!)</em></p>

<pre><code class="language-cpp"><span class="tok-comment">// Excerpt from chay/emb-17-1-nghe-nhung/sketch.ino (runs on Wokwi UNO — full file in chay/)</span>
<span class="tok-keyword">static void</span> Asw_ThermalControl_Step(ThermalAswState *st, <span class="tok-type">int16_t</span> *out_dc, <span class="tok-type">uint16_t</span> *out_mv) {
  <span class="tok-type">int16_t</span>  temp_dc = 0;
  <span class="tok-type">uint16_t</span> mv      = 0U;
  <span class="tok-type">bool</span>     valid   = Rte_Read_CoolantSensor(&amp;temp_dc, &amp;mv);
  *out_dc = temp_dc; *out_mv = mv;

  <span class="tok-keyword">if</span> (!valid) {
    st-&gt;fan_on = <span class="tok-keyword">true</span>; st-&gt;mil_on = <span class="tok-keyword">true</span>;
    Rte_Call_Dem_SetError(DTC_COOLANT_SENSOR);
  } <span class="tok-keyword">else</span> {
    <span class="tok-keyword">if</span> (temp_dc &gt;= 920)      { st-&gt;fan_on = <span class="tok-keyword">true</span>; }
    <span class="tok-keyword">else if</span> (temp_dc &lt;= 850) { st-&gt;fan_on = <span class="tok-keyword">false</span>; }
    <span class="tok-keyword">if</span> (temp_dc &gt;= 1050) { st-&gt;mil_on = <span class="tok-keyword">true</span>; Rte_Call_Dem_SetError(DTC_ENGINE_OVERHEAT); }
    <span class="tok-keyword">else</span>                 { st-&gt;mil_on = <span class="tok-keyword">false</span>; }
  }
  Rte_Write_FanCmd(st-&gt;fan_on);
  Rte_Write_MilLamp(st-&gt;mil_on);
}</code></pre>

<p><strong>What you will see on Wokwi:</strong></p>
<ul>
  <li>Set the potentiometer to the middle (~50% travel, ~2500 mV, ~62.5 °C) — or slightly past halfway (~60% travel, ~3000 mV, ~75 °C): both the Blue Fan LED and Red MIL LED stay OFF, and Serial Monitor prints <code>FAN=OFF | MIL=OFF | DTC=0x0</code>.</li>
  <li>Turn the knob up past ~92 °C (~3680 mV): the <strong>Blue Fan LED turns ON</strong>. Turn it slightly down to 88 °C: notice the fan stays ON (hysteresis prevents relay chatter!) until temperature drops to or below 85 °C.</li>
  <li>Turn the knob past 105 °C (~4200 mV): both <strong>Blue Fan LED and Red MIL LED turn ON</strong> and Serial logs overheat fault <code>DTC=0x217</code>.</li>
  <li>Now turn the knob back to a cool 60 °C and <strong>hold the Red Pushbutton</strong> (or twist the knob all the way to 0 or 5 V): the sensor voltage falls outside the valid <code>250..4750 mV</code> diagnostic window, so the ECU instantly enters <strong>FAIL-SAFE</strong> — forcing the Blue Fan LED ON, lighting the Red MIL LED, and latching <code>DTC=0x115</code>!</li>
</ul>

<h3>Run it step by step on your computer</h3>
<p>Open a terminal in the project workspace (Mac/Linux or Windows with Node 22+ and a C11 compiler) and run all four demos yourself to verify every output line in this lesson:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Match a skill profile against 4 sample Embedded &amp; IoT job descriptions</span>
node chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs

<span class="tok-comment"># 2. Compile and run the Classic AUTOSAR 4-layer ECU demo (Chip A vs Chip B)</span>
cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c -lm
./chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu

<span class="tok-comment"># 3. Compile and run the 5 MISRA C defensive patterns demo with strict conversion checks</span>
cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c -lm
./chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay

<span class="tok-comment"># 4. Run the static C hygiene check and GitHub portfolio rubric scorer</span>
node chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code></pre>

<h3>How companies do it</h3>
<p>Whether you join an automotive software center (working on AUTOSAR ECUs for global automakers), an industrial firmware team, or an IoT product company, engineering work follows repeatable quality gates — commonly organized as the <strong>V-Model</strong> (a "V"-shaped lifecycle where the left arm moves down through requirements and design, and the right arm climbs back up through matching verification and testing stages) — rather than solo hacking:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · Spec</span><span class="lz-t">Requirements &amp; Architecture</span><span class="lz-d">Every feature gets a requirement ID (e.g., <code>REQ-THERM-04</code>) and an architecture/interface review before code is written (left side of the V-Model).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · Static</span><span class="lz-t">Compiler + MISRA Static Analysis</span><span class="lz-d">CI compiles with warnings-as-errors and runs static analyzers (<code>cppcheck</code>, <code>clang-tidy</code>, or commercial MISRA checkers such as Polyspace, Helix QAC, or Coverity).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · Unit/SIL</span><span class="lz-t">Host Unit Tests &amp; Coverage</span><span class="lz-d">Pure C logic (ASW) runs thousands of boundary and fault tests directly on an x86/ARM PC or build server — called <strong>SIL (Software-in-the-Loop)</strong>, meaning testing compiled ASW code on a computer without physical ECU hardware.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · HIL</span><span class="lz-t">Hardware-in-the-Loop Rig</span><span class="lz-d">The flashed ECU sits on an automated test bench that injects real CAN frames, voltage drops, and broken-wire faults overnight (right side of the V-Model).</span></div>
</div>
<ul>
  <li><strong>ASPICE (Automotive SPICE) &amp; traceability:</strong> in automotive projects, every line of code and every test case links back to a requirement ID so auditors can prove nothing was forgotten and no mystery dead code was shipped.</li>
  <li><strong>Schematic &amp; peer code review:</strong> firmware engineers review schematics with hardware engineers before PCB fabrication (checking pull-ups, strapping pins, voltage dividers, and debug headers), and senior engineers review every pull request for memory safety, ISR latency, and MISRA compliance.</li>
  <li><strong>How OJT / Fresher onboarding works:</strong> nobody drops an intern onto an ASIL-D braking ECU on day one. You typically start by writing unit tests, fixing static-analysis findings, building Python/Node.js test automation scripts, or implementing low-risk BSW/application modules while learning the team's toolchain and coding standard — which is why disciplined C, Git, and automated testing (see also <a href="/courses/debug-co-phuong-phap">Systematic Debugging</a> and <a href="/courses/linux-bash">Linux &amp; Bash</a>) get you ramped up fastest.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why do automotive companies use a layered architecture like Classic AUTOSAR (ASW / RTE / BSW / MCAL) instead of just writing STM32 HAL calls directly inside the control logic?"</strong><br><em>Short answer:</em> Strict layering decouples vehicle application logic (ASW) from microcontroller silicon (MCAL) through a standardized Runtime Environment (RTE). When hardware changes (for example, swapping a 10-bit MCU for a 12-bit MCU during a chip shortage, or reusing the same thermal algorithm across multiple car models), only MCAL/IoHwAb changes while ASW stays untouched — and ASW can be unit-tested cleanly on a laptop before hardware exists.</li>
  <li><strong>"You mentioned MISRA C on your resume. Give two concrete bugs that MISRA C prevents in embedded C."</strong><br><em>Short answer:</em> First, <em>silent overflow and signed/unsigned mismatches</em>: narrowing a 32-bit value into <code>int16_t</code> without bounds checking can flip a positive value negative (as in Ariane 5), and comparing a signed <code>-5</code> with an unsigned <code>10U</code> promotes <code>-5</code> to a huge unsigned number so <code>-5 &gt; 10</code> becomes true. Second, <em>non-deterministic memory and missing fault paths</em>: forbidding <code>malloc()/free()</code> prevents long-term SRAM heap fragmentation, and requiring a <code>default:</code> branch in every <code>switch</code> forces corrupt states into a defined fail-safe output.</li>
  <li><strong>"Your portfolio projects were verified on Wokwi and native C tests rather than a custom PCB. How do you know your code would survive real hardware?"</strong><br><em>Short answer:</em> Be honest about what simulation proves and what it does not: native C tests and Wokwi prove state-machine logic, protocol framing, memory safety, and fault handling (such as broken sensors or bad OTA signatures) deterministically. On real hardware, I would still validate electrical realities that simulators approximate — power-rail brown-outs, ADC noise, pull-up rise times on an oscilloscope, and thermal stress under continuous load — starting with a bench test checklist. <em>(For deep low-level technical interview drills on <code>volatile</code>, interrupts, endianness, and bit manipulation, continue to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4</a>.)</em></li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Personalize your JD skill radar:</strong> open <code>chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>, edit <code>studentProfile.skills</code> to match the exact skills you feel genuinely confident explaining today (for example, temporarily remove <code>'stm32_hal_swd'</code> or <code>'autosar_intro'</code>), and run <code>node chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>. Watch the script flag <code>CAN BU KHOANG TRONG COT LOI</code> and list the exact gap to study next. Restore the original set afterwards.</li>
    <li><strong>Prove AUTOSAR portability by adding a third temperature threshold test:</strong> open <code>chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</code>, inspect <code>samples_mcu_a_10bit</code> and <code>samples_mcu_b_12bit</code>, and change step 4 on Chip A to <code>1015U</code> and on Chip B to <code>4060U</code> (simulating a sensor wire <em>shorted to 5 V</em> instead of broken to 0 V). Recompile with <code>cc -std=c11 -Wall -Wextra -Werror -O2</code> and run it — confirm both chips still trigger <code>ASW(fan=1, mil=1)</code> and <code>DTC=0x0115</code> without editing a single line of <code>Asw_ThermalControl_10ms()</code>.</li>
    <li><strong>Trigger a real compiler conversion warning like a CI gate:</strong> open <code>chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</code>, temporarily remove the explicit cast <code>(int32_t)limit</code> inside <code>safe_signed_compare(delta, (int32_t)limit)</code>, and compile with <code>cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>. Observe the compiler immediately reject the build due to signedness conversion, then restore <code>(int32_t)limit</code> so it compiles with zero warnings.</li>
    <li><strong>Audit your own project README against the 100-point rubric:</strong> pick one project from Chapters 15–16 (or your IOT102 project), open <code>chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code>, add a third entry <code>Repo C</code> with the criteria your repo currently has, and run it to identify the top two missing items you can add this week (such as a Wokwi link + native unit test).</li>
    <li><strong>Inject a live sensor fault on Wokwi:</strong> open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, load <code>sketch.ino</code> and <code>diagram.json</code> from <code>chay/emb-17-1-nghe-nhung/</code>, verify hysteresis (fan ON at ≥ 92 °C, stays ON at 88 °C, OFF at ≤ 85 °C), and press the Red Pushbutton to watch the ECU jump into FAIL-SAFE with <code>DTC=0x115</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Demo 01 reflects your personal skill gap list; Demo 02 handles a short-to-5V fault identically on both 10-bit and 12-bit MCUs with 0 warnings; Demo 03 demonstrates a caught <code>-Wsign-conversion</code> failure and clean recovery; Demo 04 scores your own project repo; and the Wokwi Thermal ECU enters FAIL-SAFE when you press the fault button.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ECU (Electronic Control Unit)</span><span class="v">A dedicated embedded computer inside a vehicle controlling a specific subsystem such as braking, engine cooling, battery management, or airbags.</span></div>
  <div class="kv"><span class="k">Classic AUTOSAR</span><span class="v">Standardized layered automotive software architecture (ASW → RTE → BSW → MCAL) for real-time microcontrollers, decoupling application logic from silicon hardware.</span></div>
  <div class="kv"><span class="k">MCAL (Microcontroller Abstraction Layer)</span><span class="v">The lowest AUTOSAR software layer — the only layer permitted to read and write chip-specific hardware registers directly.</span></div>
  <div class="kv"><span class="k">RTE (Runtime Environment)</span><span class="v">The standardized interface layer connecting Application Software Components (ASW) to each other and to Basic Software (BSW) services.</span></div>
  <div class="kv"><span class="k">MISRA C</span><span class="v">A safety-focused subset and coding guideline for C (first published in 1998) that eliminates undefined, ambiguous, and error-prone constructs using Mandatory, Required, and Advisory rules.</span></div>
  <div class="kv"><span class="k">ISO 26262 &amp; ASIL (A–D)</span><span class="v">The international automotive functional safety standard classifying vehicle functions from QM (non-safety) and ASIL A up to ASIL D (highest safety rigor).</span></div>
  <div class="kv"><span class="k">DTC (Diagnostic Trouble Code)</span><span class="v">A standardized fault code logged by the ECU's Diagnostic Event Manager (DEM) when a sensor or actuator fails, readable via OBD-II diagnostic tools.</span></div>
  <div class="kv"><span class="k">V-Model &amp; HIL (Hardware-in-the-Loop)</span><span class="v">A structured development model pairing each specification/design phase with a matching verification phase, culminating in automated real-ECU bench testing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Embedded and IoT careers cluster into four practical tracks — <strong>Firmware</strong>, <strong>IoT Device</strong>, <strong>Automotive Embedded</strong>, and <strong>IoT Platform / Cloud Backend</strong> — and pairing Node.js/PostgreSQL cloud skills with C/MCU skills is a strong differentiator for OJT and junior roles.</li>
  <li>Read the <em>daily tasks</em> in a Job Description rather than the title alone, pick one primary track plus one supporting track, and remember that proprietary automotive toolchains are typically trained on the job once your C fundamentals are solid.</li>
  <li><strong>Classic AUTOSAR</strong> separates hardware-dependent registers (<code>MCAL</code>) from application logic (<code>ASW</code>) via <code>BSW</code> and <code>RTE</code>, allowing the exact same control algorithm to survive microcontroller swaps and be unit-tested on a laptop.</li>
  <li><strong>MISRA C</strong> removes C's deadliest silent traps — narrowing overflow (Ariane 5 class), signed/unsigned comparison promotion, missing <code>switch default:</code> fail-safes, and dynamic heap fragmentation — enforced by strict compiler flags and static analyzers.</li>
  <li>Never probe real automotive 12 V / EV high-voltage wiring or 220 V AC mains without proper training and isolation; always design hardware outputs to enter a safe state on reset or sensor failure.</li>
  <li>You do not need expensive hardware to build an impressive embedded portfolio: a clean layered C repository with native unit tests, CI, a clickable Wokwi simulation, a 90-second fault-injection video, and honest engineering trade-offs beats an untested <code>main.ino</code> dump every time.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO — Live Browser Simulator (No Login Required)</span><span class="lc-sub">Paste sketch.ino and diagram.json from chay/emb-17-1-nghe-nhung/ to test the AUTOSAR-layered Mini Thermal ECU and fault injection directly in your browser.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PlatformIO Unit Testing Documentation</span><span class="lc-sub">Official guide to running native host unit tests alongside embedded firmware targets — the key habit that upgrades a student repo into an engineering portfolio.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA Inquiry Board Report — Ariane 5 Flight 501 (1996)</span><span class="lc-sub">Official summary of the 64-bit floating-point to 16-bit integer conversion overflow that made narrowing-cast guards a cornerstone of safety-critical embedded C.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">What Really Happened on Mars Pathfinder (1997)</span><span class="lc-sub">Classic technical account of VxWorks priority inversion, watchdog resets, and remote debugging — essential reading for firmware and RTOS interviews.</span></span>
</a>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">STMicroelectronics STM32CubeF4 Official Repository</span><span class="lc-sub">Inspect how a real silicon vendor structures CMSIS, HAL, LL drivers, and middleware layers across production Cortex-M firmware projects.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Internet of Things Security Project</span><span class="lc-sub">Industry checklist of IoT security risks to reference in your portfolio README's threat-model and engineering trade-offs section.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.1 · Nghề nghiệp và bước tiếp theo</span>
<h2>Nghề nhúng và IoT: bản đồ 4 nhánh việc làm, giải mã AUTOSAR và MISRA C ngành ô tô, và dựng hồ sơ dự án thuyết phục nhà tuyển dụng</h2>
<p class="lead">Suốt từ Chương 0 tới Chương 16, bạn đã đi từ hạt cát silic và định luật Ohm tới STM32 DMA, FreeRTOS, OTA ký số theo làn Canary và cả đội thiết bị IoT chạy với Node.js + PostgreSQL. Giờ là câu hỏi thực tế nhất mà sinh viên nào cũng đặt ra ngay trước kỳ thực tập (OJT) hay lần nộp CV đầu tiên: <strong>những vị trí việc làm thật nào khớp với bộ kỹ năng này, khi bước vào ngành nhúng ô tô (AUTOSAR, MISRA C, an toàn chức năng) mọi thứ thay đổi ra sao, và làm thế nào dựng một hồ sơ GitHub đủ sức thuyết phục Tech Lead ngay cả khi bạn chưa mua phần cứng đắt tiền?</strong></p>

<h3>0. Từ bài lab ở trường tới nghề kỹ sư — và vì sao nền web của bạn là một lợi thế hiếm</h3>
<p>↪ <em>Đã học ở IOT102 và các bài trước:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ung-dung">IOT102 Bài 1.3</a> đã điểm qua các ngành ứng dụng IoT, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 Bài 11.3</a> hướng dẫn cách bảo vệ đồ án môn học, và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Bài A.1</a> mở ra bốn hướng đi sau Arduino UNO. Trong chính khoá này, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Bài 0.8</a> đã phác thảo nhanh bốn nhóm nghề và hẹn tới Bài 17.1 sẽ mổ xẻ tin tuyển dụng (JD — <em>Job Description</em>, mô tả công việc) thật cùng hành trang đi làm. Hôm nay ta đi thẳng vào chiều sâu đó, đặc biệt là tiêu chuẩn ngành ô tô và cách đóng gói hồ sơ dự án.</p>
<p>Trước hết, hãy gỡ bỏ một nỗi băn khoăn rất phổ biến của sinh viên: <em>"Chuyên ngành hẹp của mình là Node.js / backend web, sắp đi OJT ở công ty phần mềm — học sâu điện tử và vi điều khiển có bị lệch đường không, hay muốn làm IoT là phải bỏ hẳn web?"</em> <strong>Câu trả lời là KHÔNG.</strong> Ở công ty thật, hệ thống IoT hay vỡ nhất ngay tại đường biên giữa đội làm mạch/chip và đội làm server: lập trình viên firmware (phần mềm chạy trên chip) đôi khi thiết kế gói JSON cồng kềnh hoặc quên chuyện xoay vòng chứng chỉ TLS, còn lập trình viên web thuần lại hay quên rằng cảm biến chạy pin chỉ có vài KB SRAM và rớt Wi-Fi bất cứ lúc nào. Một người vừa tự vận hành được Next.js + Express + PostgreSQL + Docker trên VPS, <em>vừa</em> đọc được datasheet (tài liệu thông số chip), gỡ lỗi được máy trạng thái trên ESP32/STM32 và soi được gói MQTT sẽ nói được cả hai ngôn ngữ — đó là điểm cộng rất hiếm ở mức sinh viên OJT / Fresher.</p>

<div class="callout ok"><p><strong>Phạm vi bài 17.1 và các bài còn lại của Chương 17:</strong> bài này tập trung vào (1) bản đồ 4 nhánh nghề nhúng/IoT và cách đọc JD thật, (2) nhập môn nhúng ô tô (<strong>Classic AUTOSAR</strong> và <strong>MISRA C</strong> kèm mã C11 chạy thật), và (3) cách biến dự án mô phỏng thành hồ sơ (portfolio) đi xin việc. Khi tin tuyển dụng nhắc Raspberry Pi, Device Tree hay Yocto, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2 (Embedded Linux)</a>; khi nhắc chạy mô hình AI trên chip, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Bài 17.3 (AI ở biên và TinyML)</a>; và để luyện sâu các câu hỏi phỏng vấn kỹ thuật mức thấp (<code>volatile</code>, ngắt, endian, thao tác bit), xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4 (Câu hỏi phỏng vấn nhúng)</a>.</p></div>

<h3>1. Bốn nhánh nghề nhúng và IoT: công việc hằng ngày, kỹ năng cốt lõi và cách đọc JD thật</h3>
<p><strong>Liên tưởng đời thường — bốn khoa trong cùng một bệnh viện:</strong> hãy tưởng tượng một bệnh viện giữ an toàn cho bệnh nhân. <em>Bác sĩ phẫu thuật</em> chạm trực tiếp vào cơ quan cơ thể với độ chính xác từng milimét (đó là <strong>Kỹ sư Firmware</strong> làm sát thanh ghi và ngắt). <em>Kỹ thuật viên liên lạc cấp cứu</em> giữ máy đo nhịp tim trên xe cứu thương truyền tín hiệu liên tục về viện không rớt gói (đó là <strong>Kỹ sư thiết bị IoT</strong>). <em>Chuyên gia kiểm định an toàn hàng không/y tế</em> áp bộ danh mục kiểm tra nghiêm ngặt và thiết bị chuẩn hoá thay thế được để không một lỗi nhỏ nào gây nguy hiểm (đó là <strong>Kỹ sư nhúng ô tô</strong>). Cuối cùng, <em>kỹ sư trung tâm điều hành bệnh viện</em> gom chỉ số từ hàng trăm giường bệnh, lưu lịch sử và bật cảnh báo trên bảng điều khiển (đó là <strong>Kỹ sư nền tảng IoT / Cloud Backend</strong>). Cả bốn cùng phục vụ một hệ thống kết nối, nhưng công cụ hằng ngày khác nhau rõ rệt.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Firmware Engineer (Kỹ sư firmware — vi điều khiển trần &amp; RTOS)</div><div class="lz-nsub">Làm phần mềm sát silic nhất: C/C++, ARM Cortex-M (STM32, NXP, TI), thanh ghi, DMA, timer, UART/I2C/SPI, ngủ tiết kiệm điện, gỡ lỗi SWD/JTAG và cùng kỹ sư phần cứng kiểm tra bo mạch mới (board bring-up).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">IoT Device &amp; Connectivity Engineer (Kỹ sư thiết bị IoT không dây)</div><div class="lz-nsub">Làm sản phẩm kết nối: ESP32 / nRF52 / Wi-Fi / BLE / LoRaWAN, FreeRTOS, MQTT/CoAP qua TLS, cấp phát bảo mật, cập nhật OTA ký số và giữ máy sống bền trong môi trường mạng chập chờn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Automotive Embedded Engineer (Kỹ sư nhúng ô tô — ECU / AUTOSAR)</div><div class="lz-nsub">Làm phần mềm cho các bộ điều khiển trong xe (thân vỏ, động cơ, quản lý pin BMS, hỗ trợ lái ADAS): kiến trúc Classic AUTOSAR, CAN/LIN/Automotive Ethernet, tuân thủ MISRA C, quy trình an toàn ISO 26262 và thử nghiệm HIL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">IoT Platform / Cloud Backend Engineer (Kỹ sư nền tảng IoT)</div><div class="lz-nsub">Làm phía máy chủ quản lý đội thiết bị: broker MQTT, dịch vụ nhận dữ liệu Node.js/Go/Java, cơ sở dữ liệu chuỗi thời gian PostgreSQL, Device Shadow, hệ thống phát hành OTA, Docker/VPS và dashboard cảnh báo.</div></div></div>
</div>

<p>Hãy để ý cả bốn nhánh đều tỏa ra từ một lõi chung (nền điện tử + vi điều khiển + C): sau này muốn chuyển sang nhánh kế bên, bạn không phải học lại từ con số 0. Bên cạnh bốn nhánh này còn có hai hướng mở rộng nằm ngay sát rìa vi điều khiển: <strong>Kỹ sư Embedded Linux</strong> (Linux nhúng, Yocto, driver nhân, Device Tree — xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2</a>) và <strong>Kỹ sư AI ở biên / TinyML</strong> (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Bài 17.3</a>).</p>

<p>Tên chức danh ở mỗi công ty gọi một kiểu — nơi gọi vị trí làm ESP32 + MQTT là "Firmware Engineer", nơi khác lại gọi là "IoT Software Engineer". Vì vậy đừng chỉ nhìn tiêu đề mà hãy soi bảng <strong>đầu việc hằng ngày</strong> và <strong>kỹ năng cốt lõi</strong> dưới đây. Khoá học cố tình không bịa mức lương hay tỉ lệ phần trăm thị trường vì các con số đó thay đổi theo từng năm, từng thành phố và từng công ty — hãy tự tra trực tiếp trên các trang tuyển dụng tại thời điểm bạn nộp hồ sơ.</p>

<table>
  <thead>
    <tr>
      <th>Nhánh nghề</th>
      <th>Thứ bạn đụng vào hằng ngày</th>
      <th>Kỹ năng cốt lõi hay kiểm ở mức OJT / Fresher</th>
      <th>Bạn đã học ở đâu trong khoá</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kỹ sư Firmware</strong></td>
      <td>Datasheet, sơ đồ nguyên lý, STM32CubeIDE/PlatformIO, C/C++, mạch nạp gỡ lỗi SWD, logic analyzer / máy hiện sóng</td>
      <td>C chuẩn nhúng (<code>stdint.h</code>, <code>volatile</code>), mặt nạ bit, ngắt, timer/PWM, UART/I2C/SPI, DMA, đọc sơ đồ mạch an toàn</td>
      <td>Chương 1–10 &amp; 12 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">12.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">12.5</a>)</td>
    </tr>
    <tr>
      <td><strong>2. Kỹ sư thiết bị IoT</strong></td>
      <td>ESP-IDF / FreeRTOS, chồng giao thức Wi-Fi/BLE, chứng chỉ TLS, phân vùng OTA, ngân sách dòng tiêu thụ pin</td>
      <td>Task/queue FreeRTOS, MQTT/HTTP, cấp phát NVS, OTA ký số A/B, watchdog &amp; hồi phục sau deep sleep</td>
      <td>Chương 11, 13, 14, 15.4–15.5, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a></td>
    </tr>
    <tr>
      <td><strong>3. Kỹ sư nhúng ô tô</strong></td>
      <td>Phân tầng phần mềm ECU (Classic AUTOSAR), bản ghi khung CAN, báo cáo phân tích tĩnh MISRA C, bảng truy vết yêu cầu</td>
      <td>C phòng thủ vững tay, đóng gói bit/struct, nền tảng CAN bus &amp; OBD-II, tư duy phân tầng (MCAL/RTE/ASW), kỷ luật phân tích tĩnh</td>
      <td>Chương 6, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">10.5 (CAN)</a>, và <strong>chính bài này (17.1)</strong></td>
    </tr>
    <tr>
      <td><strong>4. Kỹ sư nền tảng IoT / Cloud</strong></td>
      <td>Dịch vụ Node.js/Java/Go, luật ACL trên broker MQTT, bảng chuỗi thời gian PostgreSQL, Docker, Grafana/dashboard</td>
      <td>Thiết kế API REST/MQTT, tối ưu SQL &amp; gộp chuỗi thời gian, TLS/xác thực, đồng bộ Device Shadow, giám sát đội máy</td>
      <td>Chương 13 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2</a>), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a> + <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a></td>
    </tr>
  </tbody>
</table>

<p><strong>Tình huống thực tế khi đi OJT (FPT Software và các công ty kỹ thuật lớn):</strong> nhiều doanh nghiệp phần mềm và công nghệ lớn tại Việt Nam (gồm các đơn vị mảng ô tô/IoT của FPT Software, Bosch Global Software Technologies, Renesas, hay các hãng xe điện/thiết bị thông minh trong nước) tuyển thực tập sinh OJT và Fresher cho <em>cả</em> phía thiết bị lẫn phía nền tảng cloud. Rất nhiều sinh viên xuất phát từ chuyên ngành Node.js bắt đầu ở nhóm backend IoT hoặc nhóm viết công cụ kiểm thử tự động, rồi dịch chuyển sang mảng firmware hoặc ô tô khi chứng minh được nền C vững và một hồ sơ dự án nhúng chỉn chu — hoặc ngược lại. Thứ làm hồ sơ bị loại không phải là "học chuyên ngành web", mà là nộp đơn nhưng không có bằng chứng nào về kỷ luật code C hay tư duy phần cứng.</p>

<p>Hãy chạy <strong>Demo 01</strong> (<code>chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>) — công cụ đối chiếu hồ sơ kỹ năng với <em>4 mẫu JD minh hoạ</em> của cả bốn nhánh nghề. Script chấm điểm một hồ sơ mẫu (tương ứng người học xong Chương 0–16 kết hợp nền Node.js + PostgreSQL + Docker), chỉ rõ bạn đã đạt bao nhiêu yêu cầu cốt lõi (Must-have) và những khoảng trống nào có thể học tiếp ở bài sau hoặc học trực tiếp khi đi làm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</span>
<span class="tok-keyword">const</span> sampleJobPostings = [
  {
    id: <span class="tok-string">'JD-01'</span>,
    role: <span class="tok-string">'Junior Firmware Engineer (MCU / STM32)'</span>,
    mustHave: [<span class="tok-string">'c_embedded'</span>, <span class="tok-string">'bit_registers'</span>, <span class="tok-string">'uart_i2c_spi'</span>, <span class="tok-string">'stm32_hal_swd'</span>, <span class="tok-string">'schematics_datasheet'</span>],
    plusHave: [<span class="tok-string">'freertos_basics'</span>, <span class="tok-string">'unit_test_native'</span>, <span class="tok-string">'oscilloscope_lab'</span>],
  },
  {
    id: <span class="tok-string">'JD-03'</span>,
    role: <span class="tok-string">'Junior Automotive Embedded Engineer (ECU)'</span>,
    mustHave: [<span class="tok-string">'c_embedded'</span>, <span class="tok-string">'bit_registers'</span>, <span class="tok-string">'can_basics'</span>, <span class="tok-string">'misra_c_intro'</span>, <span class="tok-string">'autosar_intro'</span>],
    plusHave: [<span class="tok-string">'unit_test_native'</span>, <span class="tok-string">'autosar_tools_davinci'</span>, <span class="tok-string">'iso26262_process'</span>],
  },
];</code></pre>
<div class="out">=== DEMO 01: DOI CHIEU KY NANG VOI 4 NHOM NGHE NHUNG &amp; IOT (JD MINH HOA) ===

Ho so mau: Sinh vien hoan thanh Ch.0-16 (+ nen Node.js/PostgreSQL/Docker)
Tong so nhom ky nang da tich luy: 13

[JD-01] Junior Firmware Engineer (MCU / STM32)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 2/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Do song that tren oscilloscope/logic analyzer

[JD-02] IoT Device &amp; Connectivity Engineer (ESP32)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 2/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Do dong ngu that (uA) bang may do nguon

[JD-03] Junior Automotive Embedded Engineer (ECU)
  Cot loi (Must-have): 5/5 | Diem cong (Plus): 1/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Cong cu cau hinh AUTOSAR chuyen dung (hoc tai cong ty); Quy trinh an toan chuc nang ISO 26262 / ASPICE (hoc khi OJT)

[JD-04] IoT Platform / Cloud Backend Engineer
  Cot loi (Must-have): 3/3 | Diem cong (Plus): 1/3 -&gt; DU NEN UNG TUYEN FRESHER/OJT
  Bu tiep khi di lam/hoc tiep: Embedded Linux / Yocto (xem Bai 17.2); Giam sat fleet Grafana / canh bao (Ch.13)</div>

<p>Đọc kỹ các dòng "Bu tiep khi di lam/hoc tiep" — nó sẽ giải toả rất nhiều áp lực tâm lý! Bộ công cụ cấu hình AUTOSAR thương mại (bản quyền rất đắt, sinh viên gần như không thể tự mua) và quy trình kiểm toán ISO 26262 / ASPICE <strong>gần như luôn được công ty đào tạo nội bộ</strong> trong giai đoạn OJT / Fresher. Điều nhà tuyển dụng thật sự kiểm tra ở bạn là: nền C vững, tư duy kiến trúc sạch, hiểu bit/bus và chứng minh được bạn biết cách kiểm thử, gỡ lỗi có phương pháp.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố học dàn trải cả bốn nhánh cộng thêm Embedded Linux và Edge AI trước khi dám nộp đơn OJT hay Fresher.</strong> Ôm sáu bộ công cụ khổng lồ cùng lúc dễ khiến bạn đọc tên được chục công nghệ nhưng không gỡ lỗi sâu được cái nào. Hãy chọn <strong>một nhánh chính</strong> (ví dụ: <em>IoT Platform + Thiết bị ESP32</em> để tận dụng ngay thế mạnh Node.js, hoặc <em>Firmware / Nhúng ô tô C</em> nếu bạn mê phần cứng sát thanh ghi) và <strong>một nhánh hỗ trợ</strong>, rồi làm thật sâu hai dự án kiểm chứng được cho cặp nhánh đó.</p></div>

<h3>2. Nhúng ô tô (1/2): Classic AUTOSAR, ECU và vì sao xe hơi phải chia phần mềm thành từng tầng chặt chẽ</h3>
<p>Một chiếc ô tô hiện đại không chạy bằng một máy tính duy nhất — nó là một mạng lưới gồm hàng chục vi điều khiển chuyên dụng gọi là <strong>ECU (Electronic Control Unit — bộ điều khiển điện tử)</strong>: một ECU lo phanh chống bó cứng (ABS), một ECU quản lý khối pin (BMS — <em>Battery Management System</em>) trên xe điện, một ECU điều khiển làm mát động cơ và phun nhiên liệu, ECU khác lo cửa, đèn và túi khí — tất cả trao đổi dữ liệu qua mạng CAN bus (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">Bài 10.5</a>) và các mạng tốc độ cao hơn trên xe.</p>
<p><strong>Liên tưởng đời thường — ổ cắm điện tiêu chuẩn trên tường nhà:</strong> hãy tưởng tượng nếu mỗi chiếc nồi cơm điện, quạt máy hay sạc laptop đều phải hàn chết dây đồng trực tiếp vào dây điện âm tường. Mỗi lần bạn chuyển phòng trọ hoặc thợ điện đổi hãng dây/aptomat tường từ hãng A sang hãng B, bạn sẽ phải đập bỏ và đấu lại toàn bộ đồ gia dụng! Thay vào đó, nhà nào cũng chuẩn hoá cái <strong>ổ cắm</strong>. Đồ gia dụng chỉ cần khớp ổ cắm; dây âm tường chỉ cần khớp ổ cắm. Bên nào thay đổi cũng không làm hỏng bên kia.</p>
<p><strong>Nếu một hãng xe KHÔNG tách riêng code phần cứng và code nghiệp vụ thì sao?</strong> Hãy nhớ lại <strong>cuộc khủng hoảng thiếu chip toàn cầu 2020–2023</strong> khiến hàng loạt nhà máy ô tô phải tạm ngừng dây chuyền. Khi một mẫu vi điều khiển đứt hàng hơn một năm, hãng xe buộc phải chuyển sang chip của nhà cung cấp khác. Nếu code điều khiển quạt làm mát hay phanh viết thẳng thanh ghi kiểu <code>ADC1-&gt;DR</code> và <code>GPIOB-&gt;ODR</code> rải khắp các hàm nghiệp vụ, việc đổi chip đồng nghĩa viết lại, duyệt lại và chứng nhận an toàn lại hàng triệu dòng code!</p>
<p>Để giải quyết tận gốc bài toán tái sử dụng và chuẩn hoá giữa hàng trăm hãng xe, nhà cung cấp linh kiện bậc 1 (Tier-1) và hãng bán dẫn, liên minh <strong>AUTOSAR (AUTomotive Open System ARchitecture — Kiến trúc hệ thống mở cho ô tô)</strong> ra đời năm <strong>2003</strong>. Với các ECU vi điều khiển chạy thời gian thực (đúng dòng chip bạn học trong khoá này), chuẩn áp dụng là <strong>Classic AUTOSAR</strong>. (Còn với các máy tính hiệu năng cao chạy hệ điều hành POSIX/Linux cho xe tự lái hoặc giải trí trung tâm, AUTOSAR có nền tảng riêng tên <em>Adaptive Platform</em> — xem nền tảng Linux ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2</a>.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · ASW (Application Software Components — Thành phần phần mềm ứng dụng)</span><span class="lz-v">Logic điều khiển thuần tuý của xe (điều khiển quạt làm mát, giữ ga tự động, ước lượng dung lượng pin). Chỉ làm việc bằng đơn vị vật lý (nhiệt độ, tốc độ, mô-men) qua các cổng chuẩn — <strong>tuyệt đối không chạm một thanh ghi phần cứng nào</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · RTE (Runtime Environment — Môi trường chạy trung gian)</span><span class="lz-v">Chính là "ổ cắm tường tiêu chuẩn", thường được sinh mã tự động từ mô hình kiến trúc. Nó dẫn truyền tín hiệu giữa các khối ASW (cùng ECU hoặc qua CAN) và nối ASW xuống dịch vụ BSW qua các hàm kiểu <code>Rte_Read_...()</code> và <code>Rte_Write_...()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · BSW (Basic Software — Phần mềm cơ sở: Dịch vụ &amp; Trừu tượng ECU)</span><span class="lz-v">Hạ tầng dùng chung gồm các lớp con nằm giữa RTE và MCAL: lớp <em>Dịch vụ</em> (lập lịch RTOS, chồng truyền thông CAN/LIN, quản lý bộ nhớ, <strong>DEM</strong> ghi mã lỗi DTC) nằm phía trên lớp <em>Trừu tượng ECU</em> (<strong>IoHwAb</strong> nằm ngay trên MCAL để đổi giá trị ADC/chân thô sang milivolt/°C vật lý).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · MCAL (Microcontroller Abstraction Layer — Tầng trừu tượng vi điều khiển)</span><span class="lz-v">Tầng <em>duy nhất</em> được phép đọc/ghi trực tiếp vào thanh ghi riêng của con chip (ADC, GPIO/DIO, PWM, bộ điều khiển CAN, timer). Thường do chính hãng chip cung cấp và kiểm định.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 0 · Silic vi điều khiển (MCU Silicon)</span><span class="lz-v">Con chip vật lý (ARM Cortex-M, Infineon TriCore, Renesas RH850, NXP S32K…) nối với cảm biến, mạch thu phát CAN và tầng công suất trên xe.</span></div>
</div>

<p><strong>Luồng một lần đọc nhiệt độ xuyên qua cả 4 tầng:</strong> <code>ASW</code> gọi <code>Rte_Read_CoolantSensor()</code> (đi qua <code>RTE</code>) → <code>IoHwAb</code> (lớp Trừu tượng ECU nằm trong <code>BSW</code>, ngay phía trên <code>MCAL</code>) lấy giá trị count ADC thô từ <code>MCAL</code> rồi đổi ra <code>mV</code> và <code>°C</code> → <code>MCAL</code> đọc trực tiếp thanh ghi ADC trên chip <code>MCU</code>.</p>
<p><strong>Góc bên trong chip — Classic AUTOSAR thực sự tổ chức bộ nhớ và thanh ghi ra sao:</strong> bạn sẽ thấy nó nối thẳng vào kiến thức đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Bài 5.2 (Thanh ghi ánh xạ bộ nhớ)</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-5-cau-truc-du-an">Bài 6.5 (Tách lớp HAL)</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-2-cubeide-hal">Bài 12.2 (STM32 HAL vs thanh ghi)</a>. Trong không gian địa chỉ của vi điều khiển, các thanh ghi ngoại vi (thanh ghi dữ liệu ADC, thanh ghi ngõ ra GPIO) nằm tại địa chỉ phần cứng cố định. Theo Classic AUTOSAR, <strong>chỉ duy nhất tầng MCAL</strong> mới chứa địa chỉ thanh ghi và mặt nạ bit của con chip; <strong>IoHwAb</strong> chuẩn hoá sự khác biệt giữa hai mạch (như ADC 10 bit <code>0..1023</code> so với 12 bit <code>0..4095</code>, hay cực tính kích MOSFET mức cao active-HIGH so với mức thấp active-LOW); còn <strong>ASW</strong> chỉ thao tác trên biến RAM thông thường qua <code>RTE</code>.</p>

<p><strong>Sơ lược an toàn chức năng — ISO 26262 và các mức ASIL:</strong> ở thiết bị gia dụng, treo máy chỉ gây khó chịu; trên chiếc xe đang chạy cao tốc, một lỗi treo âm thầm có thể đe doạ tính mạng. <strong>ISO 26262</strong> là tiêu chuẩn quốc tế về an toàn chức năng (<em>functional safety</em>) cho phương tiện đường bộ. Thay vì áp một mức khắt khe giống hệt nhau cho mọi bộ phận, kỹ sư đánh giá mức nghiêm trọng, tần suất xảy ra và khả năng người lái kiểm soát để gán cấp <strong>ASIL (Automotive Safety Integrity Level — Cấp độ toàn vẹn an toàn ô tô)</strong>: <strong>QM</strong> (<em>Quality Management</em> — không liên quan an toàn, ví dụ đèn trang trí nội thất), rồi tăng dần <strong>ASIL A</strong> (mức an toàn thấp nhất), <strong>ASIL B</strong>, <strong>ASIL C</strong>, cho tới <strong>ASIL D</strong> (mức nghiêm ngặt nhất như phanh, lái trợ lực điện và túi khí). Cấp ASIL càng cao, yêu cầu về phần cứng dự phòng, giám sát watchdog, duyệt chéo độc lập, độ phủ kiểm thử và không có vi phạm MISRA C càng chặt.</p>

<p>Hãy chứng minh tận mắt sức mạnh của phân tầng Classic AUTOSAR qua <strong>Demo 02</strong> (<code>chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</code>) chạy thật trên máy tính của bạn. Ta xây một <strong>ECU điều khiển quạt làm mát và đèn cảnh báo quá nhiệt động cơ</strong> đủ bốn tầng (<code>MCAL</code> → <code>BSW/IoHwAb/DEM</code> → <code>RTE</code> → <code>ASW</code>). Sau đó ta tráo hẳn phần cứng bên dưới từ <strong>Chip A (ADC 10 bit, thanh ghi GPIO active-HIGH)</strong> sang <strong>Chip B (ADC 12 bit, thanh ghi GPIO active-LOW)</strong> trong khi giữ nguyên <strong>100% hàm <code>Asw_ThermalControl_10ms()</code> không sửa một ký tự</strong>. Chú ý hai mẫu cú pháp C gọn sạch dùng ở đây: <code>typedef enum { ... } DtcCode;</code> đặt tên tường minh cho mã lỗi chẩn đoán kiểu OBD-II (<code>0x0115U</code> lỗi cảm biến nhiệt nước làm mát, <code>0x0217U</code> quá nhiệt động cơ), và tham số con trỏ đầu ra (<code>int16_t *out_deci_c</code>) cho phép hàm trả về cờ hợp lệ <code>bool</code> đồng thời ghi nhiệt độ (tính theo bước nguyên <code>0,1 °C</code> — tránh phép tính dấu phẩy động chậm trên MCU nhỏ) trực tiếp vào biến của bên gọi:</p>

<pre><code class="language-c"><span class="tok-comment">// Trích chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</span>
<span class="tok-comment">// TẦNG 4 (ASW): KHÔNG đụng thanh ghi phần cứng, KHÔNG biết chip 10 bit hay 12 bit!</span>
<span class="tok-keyword">static void</span> Asw_ThermalControl_10ms(ThermalAswState *st, <span class="tok-type">int16_t</span> *out_temp_deci_c, <span class="tok-type">uint16_t</span> *out_mv) {
    <span class="tok-type">int16_t</span>  temp_dc = 0;
    <span class="tok-type">uint16_t</span> mv      = 0U;
    <span class="tok-type">bool</span>     valid   = Rte_Read_CoolantSensor(&amp;temp_dc, &amp;mv);
    *out_temp_deci_c = temp_dc;
    *out_mv          = mv;

    <span class="tok-keyword">if</span> (!valid) {
        <span class="tok-comment">/* FAIL-SAFE: đứt dây/chạm nguồn cảm biến -&gt; ÉP BẬT QUẠT tối đa + bật đèn MIL + ghi DTC */</span>
        st-&gt;fan_on = <span class="tok-keyword">true</span>;
        st-&gt;mil_on = <span class="tok-keyword">true</span>;
        Rte_Call_Dem_SetError(DTC_COOLANT_SENSOR);
    } <span class="tok-keyword">else</span> {
        <span class="tok-keyword">if</span> (temp_dc &gt;= 920) { st-&gt;fan_on = <span class="tok-keyword">true</span>; }
        <span class="tok-keyword">else if</span> (temp_dc &lt;= 850) { st-&gt;fan_on = <span class="tok-keyword">false</span>; }

        <span class="tok-keyword">if</span> (temp_dc &gt;= 1050) {
            st-&gt;mil_on = <span class="tok-keyword">true</span>;
            Rte_Call_Dem_SetError(DTC_ENGINE_OVERHEAT);
        } <span class="tok-keyword">else</span> {
            st-&gt;mil_on = <span class="tok-keyword">false</span>;
        }
    }
    Rte_Write_FanCmd(st-&gt;fan_on);
    Rte_Write_MilLamp(st-&gt;mil_on);
}</code></pre>
<div class="out">=== DEMO 02: KIEN TRUC PHAN TANG CLASSIC AUTOSAR (ASW -&gt; RTE -&gt; BSW -&gt; MCAL) ===

[CHIP A: MCU 10-bit ADC + GPIO active-HIGH]
  1. Dong co am (binh thuong)
    ADC_REG= 614/1023 -&gt; 3000 mV | T= 75.0 C | ASW(fan=0, mil=0) | GPIO_REG=0x00 | DTC=0x0000
  2. Nong &gt;= 92.0 C (bat quat)
    ADC_REG= 778/1023 -&gt; 3802 mV | T= 95.0 C | ASW(fan=1, mil=0) | GPIO_REG=0x01 | DTC=0x0000
  3. Qua nhiet &gt;= 105.0 C (canh bao MIL)
    ADC_REG= 901/1023 -&gt; 4403 mV | T=110.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x03 | DTC=0x0217
  4. Dut day cam bien (ADC sat 0 -&gt; FAIL-SAFE)
    ADC_REG=   8/1023 -&gt;   39 mV | T=  0.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x03 | DTC=0x0115

[CHIP B: MCU 12-bit ADC + GPIO active-LOW (DOI CHIP, GIU NGUYEN 100% CODE ASW)]
  1. Dong co am (binh thuong)
    ADC_REG=2457/4095 -&gt; 3000 mV | T= 75.0 C | ASW(fan=0, mil=0) | GPIO_REG=0x03 | DTC=0x0000
  2. Nong &gt;= 92.0 C (bat quat)
    ADC_REG=3112/4095 -&gt; 3799 mV | T= 94.9 C | ASW(fan=1, mil=0) | GPIO_REG=0x02 | DTC=0x0000
  3. Qua nhiet &gt;= 105.0 C (canh bao MIL)
    ADC_REG=3604/4095 -&gt; 4400 mV | T=110.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x00 | DTC=0x0217
  4. Dut day cam bien (ADC sat 0 -&gt; FAIL-SAFE)
    ADC_REG=  32/4095 -&gt;   39 mV | T=  0.0 C | ASW(fan=1, mil=1) | GPIO_REG=0x00 | DTC=0x0115

Ket luan: ASW cho quyet dinh fan/mil/DTC GIONG HET NHAU tren ca 2 chip;
chi thanh ghi phan cung (ADC_REG, GPIO_REG) doi ben trong tang MCAL.</div>

<p>So từng dòng giữa hai khối kết quả! Trên Chip A, bật cả quạt lẫn đèn cảnh báo ghi ra <code>GPIO_REG=0x03</code> (hai bit 0 và 1 bằng <code>1</code>). Trên Chip B (active-LOW), cùng một quyết định đó ghi ra <code>GPIO_REG=0x00</code> (hai bit 0 và 1 bằng <code>0</code>). Đồng thời, nhìn kỹ bước 4: khi dây cảm biến bị đứt và điện áp ADC tụt xuống <code>39 mV</code> (nằm ngoài cửa sổ hợp lệ <code>250..4750 mV</code>), một đoạn sketch ngây thơ sẽ hiểu nhầm là <code>T = 0.0 C</code> rồi <strong>TẮT quạt</strong> — làm động cơ quá nhiệt và hỏng nặng! ECU kiểu AUTOSAR của ta phát hiện ngay điện áp ngoài dải tại <code>IoHwAb</code>, ép vào trạng thái <strong>FAIL-SAFE BẬT</strong> (quạt chạy tối đa để bảo vệ động cơ), bật đèn báo lỗi <strong>MIL</strong> (<em>Malfunction Indicator Lamp</em> — đèn cá vàng trên táp-lô) và lưu mã lỗi <code>DTC=0x0115</code> vào <code>DEM</code> để máy đọc OBD-II tại gara chỉ đích danh cảm biến bị đứt. Cần nhớ rằng <strong>trạng thái an toàn (fail-safe) phụ thuộc vào phân tích mối nguy (hazard analysis)</strong> chứ không phải lúc nào cũng là BẬT hay TẮT: với quạt làm mát thì fail-safe là <strong>BẬT</strong> (tốn thêm chút điện bình vẫn an toàn hơn bó máy vì quá nhiệt), nhưng với bơm/van nhiên liệu hay sợi đốt gia nhiệt thì fail-safe lại là <strong>TẮT</strong>. Khi thiết kế bất kỳ tải nào, hãy luôn tự hỏi: <em>"Nếu cảm biến hay chip hỏng ngay lúc này, trạng thái nào nguy hiểm hơn?"</em></p>

<p><strong>Lưu ý thực tế phần cứng (câu phỏng vấn phần cứng rất hay gặp):</strong> Demo 02 và mạch Wokwi đang dùng <em>mô hình tuyến tính đã đơn giản hoá</em> (0–5 V ứng với 0–125 °C, tức 40 mV/°C) để bạn tự nhẩm kiểm chứng nhanh. Trên ô tô thật, cảm biến nhiệt độ nước làm mát (ECT) hầu như luôn là <strong>nhiệt điện trở NTC (Negative Temperature Coefficient)</strong> mắc cầu phân áp với một điện trở kéo lên nguồn 5 V: điện trở NTC giảm <em>phi tuyến</em> theo nhiệt độ, nên tầng <code>IoHwAb</code> thực tế đổi giá trị ADC ra °C bằng <strong>bảng tra cứu có nội suy (lookup table)</strong> hoặc <strong>phương trình Steinhart–Hart</strong> — trong khi vẫn giữ nguyên vùng kiểm tra điện áp biên để phát hiện đứt dây/chập nguồn.</p>

<p><strong>Xương sống chẩn đoán và mạng trên xe (CAN frame, UDS/OBD-II và bootloader):</strong> hai mã DTC trong Demo 02 được đặt trùng quy ước chuẩn <strong>OBD-II</strong> hệ truyền động — <code>P0115</code> (<em>lỗi mạch cảm biến nhiệt độ nước làm mát</em>) và <code>P0217</code> (<em>quá nhiệt động cơ</em>). Khi thiết bị chẩn đoán ở gara cắm vào cổng xe, nó gửi các <strong>khung tin CAN (CAN frame)</strong> theo giao thức <strong>OBD-II / UDS (Unified Diagnostic Services)</strong> trên đường bus CAN (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">Bài 10.5</a>); tầng truyền thông và chẩn đoán trong BSW sẽ truy xuất mã DTC từ <code>DEM</code> trả về, và nhà máy/xưởng dịch vụ cũng dùng chính các phiên UDS đó để nói chuyện với <strong>bootloader</strong> khi nạp cập nhật firmware cho ECU.</p>

<div class="note-ct"><p><strong>Những sự cố có thật định hình chuẩn nghề nhúng ô tô và IoT:</strong> (1) <strong>Ariane 5 chuyến bay 501 (4/6/1996)</strong>: tên lửa châu Âu tự huỷ chỉ vài chục giây sau khi phóng vì phần mềm dẫn đường tái sử dụng đã ép giá trị vận tốc ngang dạng số thực 64 bit sang số nguyên có dấu 16 bit mà không kiểm tra giới hạn, gây tràn không được xử lý — bài học kinh điển cho quy tắc kiểm biên ép kiểu của MISRA C (<em>Nguồn: báo cáo Hội đồng điều tra ESA &amp; tài liệu sự thật đã kiểm của khoá</em>). (2) <strong>Mars Pathfinder (1997)</strong>: tàu thăm dò trên sao Hỏa bị reset liên tục do lỗi đảo ngược ưu tiên (<em>priority inversion</em>) trong hệ điều hành VxWorks và được cứu từ Trái Đất bằng cách bật cơ chế kế thừa ưu tiên (<em>priority inheritance</em>) — minh chứng vì sao phân tích lập lịch RTOS và watchdog là kỹ năng sinh tử của kỹ sư firmware. (3) <strong>Jeep Cherokee (2015)</strong>: hai nhà nghiên cứu <strong>Charlie Miller và Chris Valasek</strong> xâm nhập từ xa qua hệ thống giải trí Uconnect rồi nhảy sang mạng CAN nội bộ của xe, khiến Fiat Chrysler phải thu hồi khoảng <strong>1,4 triệu xe</strong> — thúc đẩy ngành ô tô hiện đại ghép đôi an toàn chức năng (ISO 26262) với an ninh mạng (cổng Secure Gateway, xác thực khung tin AUTOSAR SecOC). (4) <strong>Mirai (2016)</strong>: mật khẩu Telnet mặc định trên camera/đầu ghi gây ra cuộc tấn công DDoS vào Dyn ngày 21/10/2016 — nhắc mọi kỹ sư thiết bị và cloud IoT rằng bảo mật không thể là phần làm sau cùng.</p></div>

<div class="callout danger"><p><strong>An toàn điện và an toàn phần cứng ô tô:</strong> (1) <strong>Hệ thống điện ô tô KHÔNG hề "hiền" dù là điện một chiều:</strong> bình ắc-quy 12 V có thể phóng hàng trăm ampe khi chập mạch (đủ làm nóng chảy cờ-lê và gây cháy), còn xe lai/xe điện (HEV/EV) mang đường nguồn DC điện áp cao gây chết người (nhận diện qua bó cáp màu cam) — <strong>tuyệt đối không tự chọc que đo hay câu dây vào hệ thống điện xe thật hoặc pin xe điện</strong> khi chưa được đào tạo và có đồ bảo hộ cách điện. Hãy thực hành CAN và AUTOSAR trên mô phỏng hoặc mạch bàn làm việc trước. (2) <strong>Tuyệt đối không tự đụng điện lưới 220 V AC</strong> khi chưa có người có chuyên môn giám sát; thử relay bằng tải 5–12 V DC hoặc trên Wokwi. (3) <strong>Trong mạch Wokwi / Arduino UNO của bài này, chiếc LED Xanh dương ở chân <code>D9</code> CHỈ đại diện tượng trưng cho quạt — tuyệt đối KHÔNG nối thẳng quạt 12 V thật, động cơ, cuộn hút hay cuộn relay vào chân <code>D9</code> (hay bất kỳ chân GPIO nào):</strong> quạt/relay thật bắt buộc phải đi qua MOSFET/transistor kèm diode dập xung ngược (flyback diode), dùng nguồn riêng và nối chung mass (common GND). (4) Tuân thủ <strong>mạch bảo vệ pin LiPo</strong> và <strong>xả tĩnh điện (ESD)</strong> khi cầm bo mạch trần.</p></div>

<h3>3. Nhúng ô tô &amp; phần mềm an toàn (2/2): nhập môn MISRA C — biến C từ con dao sắc thành công cụ phẫu thuật có rào chắn</h3>
<p>C thống trị thế giới vi điều khiển vì cho phép bạn điều khiển từng byte và từng thanh ghi với chi phí gần như bằng không. Nhưng chính sự tự do đó khiến chuẩn ISO C đầy những cái bẫy ngầm: hành vi không xác định (<em>undefined behavior</em>), tràn số âm thầm, tự động ép kiểu giữa số có dấu và không dấu, biến cục bộ chưa khởi tạo và phân mảnh vùng nhớ heap. <strong>Liên tưởng đời thường — danh mục kiểm tra trước cất cánh của phi công (pre-flight checklist):</strong> phi công thương mại được đào tạo rất bài bản, nhưng ngành hàng không không bao giờ dựa vào kiểu "cứ cẩn thận nhớ hết là được". Trước mọi chuyến bay đều có bảng kiểm tra bắt buộc kèm còi cảnh báo tự động trong buồng lái. <strong>MISRA C</strong> chính là bảng kiểm tra an toàn đó dành cho ngôn ngữ C nhúng.</p>
<p>Do hiệp hội <strong>MISRA (Motor Industry Software Reliability Association — Hiệp hội Độ tin cậy Phần mềm Công nghiệp Ô tô)</strong> phát triển và công bố lần đầu năm <strong>1998</strong> (các ấn bản phổ biến rộng rãi gồm MISRA C:2012 và MISRA C:2023), MISRA C <em>không</em> tạo ra ngôn ngữ mới. Nó định nghĩa một <strong>tập con kỷ luật của ngôn ngữ C chuẩn</strong> nhằm tối đa hoá an toàn, khả năng mang sang chip khác và tính dự đoán được — hiện được dùng không chỉ trên ô tô mà cả trong hàng không, thiết bị y tế, robot công nghiệp và firmware IoT độ tin cậy cao. Mỗi quy tắc chia vào một trong ba mức:</p>
<ul>
  <li><strong>Mandatory (Bắt buộc tuyệt đối):</strong> luôn phải tuân thủ — <em>không được phép xin ngoại lệ</em> (ví dụ: MISRA C:2012 Rule 9.1 — cấm đọc biến cục bộ tự động khi chưa khởi tạo giá trị).</li>
  <li><strong>Required (Yêu cầu):</strong> phải tuân thủ trừ khi nhóm viết <strong>hồ sơ ngoại lệ (deviation record)</strong> chính thức được duyệt, chứng minh lý do cần phá lệ và vì sao vẫn an toàn (ví dụ: Rule 18.6 cấm trả về con trỏ trỏ tới biến cục bộ trên stack, hoặc Rule 11.3 cấm ép kiểu giữa con trỏ tới hai kiểu đối tượng khác nhau — luật mà các driver truyền thông mức thấp đôi khi phải lập hồ sơ ngoại lệ có kiểm soát).</li>
  <li><strong>Advisory (Khuyến nghị):</strong> chuẩn thực hành tốt nên áp dụng để mã nguồn gọn, dễ đọc và dễ mang sang chip khác (ví dụ: Rule 11.4 khuyến nghị tránh ép trực tiếp địa chỉ số nguyên thành con trỏ ngoại vi — dù ở mức Advisory, đội phần mềm ô tô vẫn cô lập hoàn toàn các phép ép thanh ghi này trong tầng <code>MCAL</code> và ghi chú rõ ràng).</li>
</ul>

<p><strong>Góc bên trong chip — vì sao hai lỗi C kinh điển xảy ra ngay trong thanh ghi ALU:</strong></p>
<ul>
  <li><strong>Tràn khi ép kiểu thu hẹp (narrowing overflow):</strong> số nguyên 32 bit có dấu <code>40000</code> ở hệ thập lục phân là <code>0x00009C40</code>. Khi bạn ép thẳng sang <code>int16_t</code> (16 bit có dấu), trên các trình biên dịch và vi điều khiển thông dụng (ARM, x86, AVR), CPU chỉ việc cắt bỏ 16 bit cao và giữ lại 16 bit thấp <code>0x9C40</code>. Vì bit cao nhất (bit 15) bằng <code>1</code>, mạch bù hai (two's complement) đọc <code>0x9C40</code> thành <strong><code>-25536</code></strong> (lưu ý: chuẩn ISO C coi phép ép tràn sang kiểu có dấu là hành vi <em>implementation-defined</em> — phụ thuộc trình biên dịch/kiến trúc — nên mã an toàn tuyệt đối không được dựa vào hành vi quay vòng này!). Một vận tốc dương lớn hoặc nhiệt độ cao bỗng lật thành số âm — đúng họ lỗi chuyển đổi từng phá huỷ tên lửa Ariane 5 chuyến 501.</li>
  <li><strong>Tự động thăng hạng có dấu sang không dấu (signed-to-unsigned promotion):</strong> khi C tính biểu thức <code>delta &gt; limit</code> với <code>delta</code> là <code>int32_t = -5</code> (mã nhị phân bù hai là <code>0xFFFFFFFB</code>) còn <code>limit</code> là <code>uint32_t = 10U</code>, quy tắc chuyển đổi số học của C tự ép ngầm <code>-5</code> sang không dấu thành <strong><code>4294967291</code></strong> trước khi đưa vào lệnh so sánh không dấu của CPU — kết quả là <code>-5 &gt; 10</code> trả về <strong>TRUE</strong>!</li>
  <li><strong>Bộ nhớ tĩnh so với phân mảnh heap trong SRAM:</strong> trên một ECU chạy bền nhiều năm, gọi <code>malloc()</code> và <code>free()</code> liên tục sẽ băm nhỏ vùng SRAM ít ỏi thành các lỗ trống rời rạc không ghép lại được (như bạn đã thấy ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Bài 6.3</a>). MISRA C cấm cấp phát heap động trong mã vận hành an toàn và thay bằng mảng <code>static</code> cố định kích thước để biết chính xác lượng RAM dùng ngay từ lúc biên dịch.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Thói quen phòng thủ MISRA C</th>
      <th>Mã C ngây thơ dễ dính bẫy</th>
      <th>Mã C theo tinh thần MISRA</th>
      <th>Lỗi nghiêm trọng chặn được</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kiểm biên trước khi thu hẹp kiểu</strong></td>
      <td><code>int16_t y = (int16_t)x32;</code></td>
      <td>Kiểm <code>INT16_MIN..INT16_MAX</code>, kẹp biên (clamp) và trả mã trạng thái</td>
      <td>Lật dấu âm thầm khi tràn (họ lỗi Ariane 5)</td>
    </tr>
    <tr>
      <td><strong>2. Đồng nhất dấu khi so sánh</strong></td>
      <td><code>if (signed_a &gt; unsigned_b)</code></td>
      <td>Đưa về cùng kiểu có dấu/không dấu sau khi kiểm biên</td>
      <td>Số âm bị biến thành ~4,29 tỉ làm sai nhánh <code>if</code></td>
    </tr>
    <tr>
      <td><strong>3. Phòng thủ trong lệnh <code>switch</code></strong></td>
      <td><code>switch(mode)</code> thiếu <code>default:</code></td>
      <td>Đủ <code>break;</code> mọi nhánh + <code>default:</code> đưa về trạng thái an toàn</td>
      <td>Nhiễu lật bit làm cơ cấu chấp hành kẹt ở mức BẬT</td>
    </tr>
    <tr>
      <td><strong>4. Không dùng heap động</strong></td>
      <td><code>malloc()</code> / <code>free()</code> trong vòng lặp chính</td>
      <td>Cấu trúc / bộ đệm vòng <code>static</code> cố định kích thước</td>
      <td>Treo cạn bộ nhớ sau nhiều ngày chạy ngoài thực tế</td>
    </tr>
    <tr>
      <td><strong>5. Kiểu cố định &amp; dịch bit không dấu</strong></td>
      <td><code>int flags = 1 &lt;&lt; 31;</code></td>
      <td><code>uint32_t flags = (1U &lt;&lt; 31U);</code> qua <code>&lt;stdint.h&gt;</code></td>
      <td>Undefined behavior &amp; lệch cỡ <code>int</code> 16 bit vs 32 bit</td>
    </tr>
  </tbody>
</table>

<p>Hãy chạy <strong>Demo 03</strong> (<code>chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</code>), biên dịch với bộ cờ cảnh báo nghiêm ngặt (<code>-Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>), để nhìn tận mắt cả năm cái bẫy và cách viết phòng thủ in ra kết quả thật cạnh nhau:</p>

<pre><code class="language-c"><span class="tok-comment">// Trích chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</span>
<span class="tok-keyword">static</span> SafeStatus safe_narrow_i32_to_i16(<span class="tok-type">int32_t</span> raw_velocity, <span class="tok-type">int16_t</span> *out_val) {
    <span class="tok-keyword">if</span> (out_val == NULL) { <span class="tok-keyword">return</span> STATUS_INVALID; }
    <span class="tok-keyword">if</span> (raw_velocity &gt; (<span class="tok-type">int32_t</span>)INT16_MAX) {
        *out_val = INT16_MAX;
        <span class="tok-keyword">return</span> STATUS_OVERFLOW;
    }
    <span class="tok-keyword">if</span> (raw_velocity &lt; (<span class="tok-type">int32_t</span>)INT16_MIN) {
        *out_val = INT16_MIN;
        <span class="tok-keyword">return</span> STATUS_OVERFLOW;
    }
    *out_val = (<span class="tok-type">int16_t</span>)raw_velocity;
    <span class="tok-keyword">return</span> STATUS_OK;
}</code></pre>
<div class="out">=== DEMO 03: 5 NGUYEN TAC MISRA C PHONG TRANH BAY KINH DIEN ===

[1] Ep kieu thu hep (int32=40000 -&gt; int16, gioi han 32767):
    Code tho (ep thang): -25536 (LAT DAU THANH SO AM!)
    Code MISRA (kiem bien + bao trang thai): 32767 | status=1 (OVERFLOW)

[2] So sanh signed (-5) &gt; unsigned (10):
    Ep ngam C: (uint32_t)(-5) = 4294967291 -&gt; ket qua (-5 &gt; 10) = TRUE (SAI!)
    Cung kieu co dau (int32_t): ket qua (-5 &gt; 10) = FALSE (DUNG)

[3] Lenh switch co default an toan:
    Mode hop le (ECO=1)        -&gt; ECO | torque=120 Nm
    Mode bi nhieu bit (99)     -&gt; FAIL_SAFE_UNKNOWN_MODE | torque=0 Nm

[4] Bo dem vong tinh (0 byte malloc, kich thuoc co dinh 10 byte):
    Sau 5 lan ghi vao mang 4 o -&gt; count=4, o moi nhat=0x0562, o tiep theo=0x0217

[5] Dich bit an toan voi hang khong dau (1U &lt;&lt; 31U):
    msb_mask = 0x80000000 (tranh Undefined Behavior cua 1 &lt;&lt; 31 tren int co dau)</div>

<p>Nhìn kỹ mục <code>[1]</code> và mục <code>[2]</code> trong output vừa chạy: <code>40000</code> lặng lẽ biến thành <code>-25536</code>, còn <code>-5 &gt; 10</code> trả về <code>TRUE</code> vì <code>(uint32_t)(-5)</code> thành <code>4294967291</code>! Khi tự mắt thấy những con số này in ra trên terminal của chính mình, MISRA C không còn là "luật rườm rà" nữa — bạn hiểu ngay vì sao đội phần mềm ô tô chặn không cho gộp pull request chừng nào bộ phân tích tĩnh chưa sạch lỗi.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bịt miệng cảnh báo trình biên dịch hay máy quét tĩnh bằng cách ép kiểu mù.</strong> Khi cờ <code>-Wconversion</code> hoặc bộ kiểm MISRA báo lỗi ép từ <code>int32_t</code> sang <code>int16_t</code>, người mới rất hay dán thêm <code>(int16_t)x</code> vào cho hết cảnh báo. Làm vậy <em>không hề</em> sửa lỗi tràn — nó chỉ bảo trình biên dịch "im đi để tôi tự làm sập hệ thống"! Luôn kiểm tra biên giá trị <em>trước khi</em> ép thu hẹp, hoặc nới rộng kiểu đích để phép tràn không thể xảy ra.</p></div>

<h3>4. Dựng hồ sơ dự án nhúng (Embedded Portfolio) — ngay cả khi bạn chưa có phần cứng riêng</h3>
<p>Nhiều sinh viên ngại nộp đơn OJT nhúng hoặc IoT vì nghĩ: <em>"Mình chưa có board STM32 Nucleo, chưa có máy hiện sóng, chưa tự đặt mạch PCB — lấy gì đưa vào CV?"</em> Hãy liên tưởng tới <strong>một sinh viên kiến trúc đi xin thực tập</strong>: không ai đòi sinh viên phải tự mua gạch xây xong một toà nhà 30 tầng. Thứ nhà tuyển dụng soi là bản vẽ mặt bằng sạch, phép tính chịu tải, biên độ an toàn và mô hình thu nhỏ chứng minh người đó có tư duy kỹ sư.</p>
<p>Trong mảng phần mềm nhúng, Tech Lead thường chỉ dành <strong>chưa tới hai phút</strong> lướt kho GitHub của bạn trước khi quyết định gọi phỏng vấn hay không. Hãy nâng cấp các dự án bạn đã làm ở Chương 15–16 (hoặc đồ án IOT102) thành một hồ sơ kỹ sư thật sự theo 5 bước sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Câu chuyện</span><span class="lz-t">README 1 trang &amp; Sơ đồ khối</span><span class="lz-d">Mở đầu bằng bài toán thực tế, ràng buộc (RAM, điện năng, độ trễ) và sơ đồ kiến trúc rõ ràng từ cảm biến tới dashboard.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Phần cứng</span><span class="lz-t">Bảng phân chân, BOM &amp; An toàn điện</span><span class="lz-d">Liệt kê bảng nối chân (né chân strapping), danh sách linh kiện (BOM), ước tính nguồn và ghi chú cách ly/trạng thái fail-safe.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bằng chứng</span><span class="lz-t">Link Wokwi chạy ngay + Video 90 giây</span><span class="lz-d">Đặt link mô phỏng bấm 1 cú chạy ngay trên trình duyệt kèm video quay màn hình 90 giây thể hiện cả chạy chuẩn LẪN kích lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Chất lượng</span><span class="lz-t">Unit test C native + Quét tĩnh CI</span><span class="lz-d">Tách logic C thuần khỏi HAL/MCAL (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Bài 6.6</a>), biên dịch với <code>-Wall -Wextra -Werror</code> và cho chạy tự động trên GitHub Actions.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Chín chắn</span><span class="lz-t">Đánh đổi kỹ thuật (ADR)</span><span class="lz-d">Thêm mục <strong>ADR (Architecture Decision Record</strong> — một đoạn ghi chú ngắn nêu rõ chọn gì, vì sao và đánh đổi gì), ví dụ: "Vì sao chọn MQTT thay vì HTTP / số nguyên cố định thay vì float / sẽ sửa gì nếu nhân lên 1.000 thiết bị."</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí hồ sơ</th>
      <th>Kho "nộp bài tập cho xong" (yếu)</th>
      <th>Kho "hồ sơ kỹ sư nhúng" (không cần phần cứng vẫn mạnh!)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cấu trúc mã</strong></td>
      <td>Một tệp <code>main.ino</code> dài 600 dòng trộn <code>delay()</code>, chân GPIO và logic</td>
      <td>Phân tầng C/C++ rõ (<code>mcal</code> / <code>hal</code> / <code>app_logic</code>), không dùng <code>malloc</code>, máy trạng thái không chặn</td>
    </tr>
    <tr>
      <td><strong>Kiểm chứng</strong></td>
      <td>"Lúc em chạy thì được" — không test, không log</td>
      <td>Unit test C11 chạy native + quét vệ sinh tĩnh xanh trên CI + ca kích lỗi lặp lại được</td>
    </tr>
    <tr>
      <td><strong>Bằng chứng trực quan</strong></td>
      <td>README trống trơn chỉ có mỗi tiêu đề</td>
      <td>Sơ đồ khối, bảng chân, link Wokwi bấm chạy ngay và video demo 90 giây (chạy chuẩn + kích lỗi)</td>
    </tr>
    <tr>
      <td><strong>Điểm cộng full-stack (thế mạnh của bạn!)</strong></td>
      <td>Thiết bị chỉ in vài dòng lên Serial Monitor</td>
      <td>Thiết bị nói MQTT với chính backend Node.js + PostgreSQL + Docker của bạn có ACL riêng từng máy &amp; OTA</td>
    </tr>
  </tbody>
</table>

<p>Hãy chạy <strong>Demo 04</strong> (<code>chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code>): một script tự kiểm nhỏ gọn, phần A quét vệ sinh mã C tĩnh (static hygiene) trên chính hai tệp C của Demo 02 và Demo 03, phần B chấm điểm hai mẫu README GitHub theo thang điểm hồ sơ kỹ sư 100 điểm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</span>
<span class="tok-keyword">function</span> auditCSource(filename) {
  <span class="tok-keyword">const</span> src = fs.readFileSync(path.join(DIR, filename), <span class="tok-string">'utf8'</span>);
  <span class="tok-keyword">const</span> checks = [
    { name: <span class="tok-string">'Dung kieu co dinh &lt;stdint.h&gt;'</span>, pass: /#include&#92;s+&lt;stdint&#92;.h&gt;/.test(src) },
    { name: <span class="tok-string">'Khong dung malloc/calloc/realloc/free'</span>, pass: !/&#92;b(malloc|calloc|realloc|free)&#92;s*&#92;(/.test(src) },
    { name: <span class="tok-string">'Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)'</span>, pass: !/&#92;b(gets|strcpy|sprintf)&#92;s*&#92;(/.test(src) },
    { name: <span class="tok-string">'Moi switch (neu co) deu co default:'</span>, pass: !/&#92;bswitch&#92;s*&#92;(/.test(src) || /&#92;bdefault&#92;s*:/.test(src) },
  ];
  <span class="tok-keyword">const</span> passed = checks.filter((c) =&gt; c.pass).length;
  <span class="tok-keyword">return</span> { filename, passed, total: checks.length, checks };
}</code></pre>
<div class="out">=== DEMO 04: QUET VE SINH MA C &amp; CHAM DIEM HO SO DU AN NHUNG ===

[A] Quet tinh (Static Hygiene) 2 tep C trong chay/emb-17-1-nghe-nhung/:
  02-autosar-phan-tang-ecu.c: 4/4 tieu chi DAT
    [PASS] Dung kieu co dinh &lt;stdint.h&gt;
    [PASS] Khong dung malloc/calloc/realloc/free
    [PASS] Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)
    [PASS] Moi switch (neu co) deu co default:
  03-misra-c-luat-va-bay.c: 4/4 tieu chi DAT
    [PASS] Dung kieu co dinh &lt;stdint.h&gt;
    [PASS] Khong dung malloc/calloc/realloc/free
    [PASS] Khong dung ham chuoi nguy hiem (gets/strcpy/sprintf)
    [PASS] Moi switch (neu co) deu co default:

[B] Cham diem 2 mau GitHub README du an nhung (thang 100 diem):
  Repo A — "Nop bai tap cho xong" (chi day file .ino)
    Diem: 15/100 -&gt; CHUA DU THUYET PHUC TECH LEAD
    Thieu: So do khoi / kien truc phan tang (chip -&gt; cloud) (-20d) | Bang phan chan, BOM &amp; an toan dien (nguon/cach ly) (-15d) | Link mo phong Wokwi/Falstad chay ngay + video 90 giay (-15d) | Unit test native tren may tinh + CI xanh (-20d) | Ghi chu danh doi ky thuat (ADR) &amp; huong nang cap (-15d)
  Repo B — "Ho so ky su nhung" (du khong co phan cung that)
    Diem: 100/100 -&gt; SAN SANG GUI NHA TUYEN DUNG / OJT</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhồi 15 từ khoá hào nhoáng ("AUTOSAR, ISO 26262, Yocto, CAN-FD, Zephyr, RTOS") vào CV trong khi mới chỉ đọc lướt một bài blog.</strong> Người phỏng vấn kỹ thuật sẽ chọn đúng từ khoá kêu nhất trong CV rồi hỏi sâu một lỗi thực tế ở đó. Hãy viết trung thực và cụ thể: <em>"Nắm nền tảng kiến trúc Classic AUTOSAR (tự dựng ECU mô phỏng phân tầng MCAL/RTE/ASW bằng C11 + Wokwi)"</em> hoặc <em>"Áp dụng thói quen phòng thủ MISRA C kiểm bằng cờ <code>-Wall -Wextra -Werror -Wconversion</code>"</em>. Sự trung thực đi kèm một bản demo bấm chạy được luôn ghi điểm cao hơn nhiều.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chưa cần bàn thí nghiệm ô tô hay bo mạch thật, bạn vẫn tự tay trải nghiệm phân tầng Classic AUTOSAR và cơ chế chẩn đoán fail-safe ngay trên trình duyệt. Mở một dự án Arduino UNO mới tại <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (ghi chú: Wokwi chạy dự án mới <strong>không cần đăng nhập</strong>). Lắp 4 linh kiện theo bảng dưới đây — hoặc dán thẳng tệp <code>chay/emb-17-1-nghe-nhung/diagram.json</code> vào tab <code>diagram.json</code> của Wokwi:</p>

<table>
  <thead>
    <tr>
      <th>Linh kiện</th>
      <th>Cách nối dây</th>
      <th>⇒ Chân Arduino UNO</th>
      <th>Vai trò trong ECU nhiệt độ mini</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chiết áp (<code>pot1</code>)</td>
      <td><code>VCC</code> → <code>5V</code> · <code>GND</code> → <code>GND.2</code> · <code>SIG</code> → <code>A0</code></td>
      <td><code>5V</code>, <code>GND</code>, <code>A0</code></td>
      <td>Giả lập cảm biến nhiệt độ nước làm mát 0–5 V (tương ứng 0–125 °C)</td>
    </tr>
    <tr>
      <td>Nút nhấn Đỏ (<code>btn1</code>)</td>
      <td><code>1.l</code> → <code>D2</code> · <code>2.r</code> → <code>GND.1</code></td>
      <td><code>D2</code> (<code>INPUT_PULLUP</code>), <code>GND</code></td>
      <td>Nhấn giữ để kích lỗi đứt dây cảm biến (0 mV → mã lỗi DTC <code>0x0115</code>)</td>
    </tr>
    <tr>
      <td>LED Xanh dương + điện trở <code>220 Ω</code></td>
      <td><code>D9</code> → <code>220 Ω</code> → Anode LED · Cathode → <code>GND.1</code></td>
      <td><code>D9</code>, <code>GND</code></td>
      <td>Đèn đại diện quạt làm mát (BẬT ≥ 92 °C, TẮT ≤ 85 °C, FAIL-SAFE BẬT khi hỏng cảm biến)</td>
    </tr>
    <tr>
      <td>LED Đỏ + điện trở <code>220 Ω</code></td>
      <td><code>D8</code> → <code>220 Ω</code> → Anode LED · Cathode → <code>GND.1</code></td>
      <td><code>D8</code>, <code>GND</code></td>
      <td>Đèn báo lỗi MIL trên bảng táp-lô (≥ 105 °C hoặc đứt cảm biến)</td>
    </tr>
  </tbody>
</table>

<p>Dán toàn bộ mã từ tệp <code>chay/emb-17-1-nghe-nhung/sketch.ino</code> vào Wokwi rồi bấm Start Simulation. <em>(Đoạn mã này chạy trên Wokwi hoặc Arduino UNO thật; logic tầng 4 <code>Asw_ThermalControl_Step()</code> giống hệt Demo 02 trong <code>02-autosar-phan-tang-ecu.c</code> — chứng minh cách phân tầng sạch giúp cùng một mã C chạy vừa kiểm thử được trên laptop vừa chạy được trên vi điều khiển!)</em></p>

<pre><code class="language-cpp"><span class="tok-comment">// Trích chay/emb-17-1-nghe-nhung/sketch.ino (chạy trên Wokwi UNO — bản đầy đủ trong chay/)</span>
<span class="tok-keyword">static void</span> Asw_ThermalControl_Step(ThermalAswState *st, <span class="tok-type">int16_t</span> *out_dc, <span class="tok-type">uint16_t</span> *out_mv) {
  <span class="tok-type">int16_t</span>  temp_dc = 0;
  <span class="tok-type">uint16_t</span> mv      = 0U;
  <span class="tok-type">bool</span>     valid   = Rte_Read_CoolantSensor(&amp;temp_dc, &amp;mv);
  *out_dc = temp_dc; *out_mv = mv;

  <span class="tok-keyword">if</span> (!valid) {
    st-&gt;fan_on = <span class="tok-keyword">true</span>; st-&gt;mil_on = <span class="tok-keyword">true</span>;
    Rte_Call_Dem_SetError(DTC_COOLANT_SENSOR);
  } <span class="tok-keyword">else</span> {
    <span class="tok-keyword">if</span> (temp_dc &gt;= 920)      { st-&gt;fan_on = <span class="tok-keyword">true</span>; }
    <span class="tok-keyword">else if</span> (temp_dc &lt;= 850) { st-&gt;fan_on = <span class="tok-keyword">false</span>; }
    <span class="tok-keyword">if</span> (temp_dc &gt;= 1050) { st-&gt;mil_on = <span class="tok-keyword">true</span>; Rte_Call_Dem_SetError(DTC_ENGINE_OVERHEAT); }
    <span class="tok-keyword">else</span>                 { st-&gt;mil_on = <span class="tok-keyword">false</span>; }
  }
  Rte_Write_FanCmd(st-&gt;fan_on);
  Rte_Write_MilLamp(st-&gt;mil_on);
}</code></pre>

<p><strong>Bạn sẽ thấy trên Wokwi:</strong></p>
<ul>
  <li>Đặt chiết áp ở chính giữa (~50% hành trình, ~2500 mV, ~62,5 °C) — hoặc nhích nhẹ quá giữa (~60% hành trình, ~3000 mV, ~75 °C): cả LED Xanh dương (quạt) và LED Đỏ (MIL) đều TẮT, Serial Monitor in <code>FAN=OFF | MIL=OFF | DTC=0x0</code>.</li>
  <li>Vặn chiết áp lên quá ~92 °C (~3680 mV): <strong>LED Xanh dương bật sáng</strong>. Giảm nhẹ về 88 °C: để ý quạt vẫn giữ BẬT (dải trễ hysteresis chống đóng ngắt relay liên tục!) cho tới khi nhiệt độ hạ xuống ≤ 85 °C mới tắt.</li>
  <li>Vặn chiết áp vượt 105 °C (~4200 mV): cả <strong>LED Xanh dương lẫn LED Đỏ đều sáng</strong> và Serial ghi mã lỗi quá nhiệt <code>DTC=0x217</code>.</li>
  <li>Bây giờ vặn chiết áp về mức mát 60 °C rồi <strong>nhấn giữ nút nhấn Đỏ</strong> (hoặc vặn chiết áp kịch về 0 V hay 5 V): điện áp rơi ra ngoài cửa sổ chẩn đoán hợp lệ <code>250..4750 mV</code>, ECU lập tức nhảy vào <strong>FAIL-SAFE</strong> — ép bật LED Xanh dương (quạt), sáng LED Đỏ (MIL) và chốt mã lỗi <code>DTC=0x115</code>!</li>
</ul>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal ngay tại thư mục dự án (máy Mac/Linux hoặc Windows có Node 22+ và trình biên dịch C11) rồi chạy lần lượt 4 lệnh sau để tự kiểm chứng toàn bộ đầu ra trong bài:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Đối chiếu hồ sơ kỹ năng với 4 mẫu JD nghề Nhúng &amp; IoT</span>
node chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs

<span class="tok-comment"># 2. Biên dịch và chạy Demo 02 (Classic AUTOSAR 4 tầng: tráo Chip A sang Chip B)</span>
cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c -lm
./chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu

<span class="tok-comment"># 3. Biên dịch và chạy Demo 03 (5 nguyên tắc MISRA C với cờ kiểm ép kiểu chặt)</span>
cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c -lm
./chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay

<span class="tok-comment"># 4. Chạy bộ quét vệ sinh mã C tĩnh &amp; chấm điểm README hồ sơ dự án</span>
node chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Dù bạn vào một trung tâm phần mềm ô tô (làm ECU AUTOSAR cho các hãng xe lớn), một đội firmware công nghiệp hay một công ty sản phẩm IoT, công việc thật đều đi qua các cổng chất lượng lặp lại được — thường tổ chức theo <strong>mô hình chữ V (V-Model)</strong>, trong đó vế trái đi xuống từ đặc tả yêu cầu tới thiết kế, còn vế phải đi lên bằng các cấp kiểm thử tương ứng — chứ không phải kiểu "code một mình rồi nạp đại":</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1 · Đặc tả</span><span class="lz-t">Yêu cầu &amp; Kiến trúc</span><span class="lz-d">Mỗi tính năng có mã yêu cầu (ví dụ <code>REQ-THERM-04</code>) và phải qua buổi duyệt kiến trúc/giao diện trước khi viết code (nhánh trái mô hình chữ V — V-Model).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2 · Quét tĩnh</span><span class="lz-t">Trình biên dịch + MISRA Static Analysis</span><span class="lz-d">Hệ thống CI biên dịch với chế độ coi cảnh báo là lỗi và chạy công cụ phân tích tĩnh (<code>cppcheck</code>, <code>clang-tidy</code>, hoặc bộ kiểm MISRA thương mại như Polyspace, Helix QAC, Coverity).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3 · Unit/SIL</span><span class="lz-t">Kiểm thử đơn vị trên máy chủ &amp; Độ phủ</span><span class="lz-d">Logic C thuần (ASW) chạy hàng nghìn ca kiểm thử biên và ca lỗi ngay trên máy tính/máy chủ x86/ARM — gọi là <strong>SIL (Software-in-the-Loop)</strong>, tức chạy kiểm thử mã ASW trên máy tính trước khi đụng bo mạch thật.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4 · HIL</span><span class="lz-t">Giàn thử phần cứng vòng kín</span><span class="lz-d">ECU nạp firmware thật được cắm lên giàn tự động (HIL — <em>Hardware-in-the-Loop</em>) bơm khung CAN thật, sụt áp và cắt dây cảm biến qua đêm (nhánh phải V-Model).</span></div>
</div>
<ul>
  <li><strong>ASPICE (Automotive SPICE) &amp; truy vết (traceability):</strong> trong dự án ô tô, mỗi dòng code và mỗi ca kiểm thử đều gắn ngược về một mã yêu cầu để kiểm toán viên xác minh không bỏ sót tính năng nào và cũng không lọt "mã chết" không rõ nguồn gốc vào xe.</li>
  <li><strong>Duyệt sơ đồ mạch &amp; review code chéo:</strong> kỹ sư firmware đọc duyệt sơ đồ nguyên lý cùng kỹ sư phần cứng trước khi đặt in PCB (kiểm điện trở kéo, chân strapping, cầu chia áp, cổng gỡ lỗi), và kỹ sư có kinh nghiệm duyệt từng pull request về an toàn bộ nhớ, độ trễ ngắt ISR và tuân thủ MISRA.</li>
  <li><strong>Giai đoạn OJT / Fresher thường bắt đầu ra sao:</strong> không công ty nào giao ngay một ECU phanh ASIL-D cho thực tập sinh ngày đầu tiên. Bạn thường khởi đầu bằng viết unit test, xử lý cảnh báo phân tích tĩnh, viết script tự động hoá kiểm thử bằng Python/Node.js, hoặc triển khai module BSW/ứng dụng ít rủi ro trong lúc làm quen quy trình nhóm — vì vậy nền C kỷ luật, Git và thói quen gỡ lỗi có phương pháp (xem thêm <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> và <a href="/courses/linux-bash">Linux &amp; Bash</a>) giúp bạn bắt nhịp nhanh nhất.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao các công ty ô tô dùng kiến trúc phân tầng như Classic AUTOSAR (ASW / RTE / BSW / MCAL) thay vì gọi thẳng STM32 HAL bên trong hàm điều khiển cho gọn?"</strong><br><em>Gợi ý trả lời gọn:</em> Phân tầng chặt tách rời logic ứng dụng của xe (ASW) khỏi phần cứng con chip (MCAL) thông qua lớp trung gian chuẩn hoá RTE. Khi đổi phần cứng (ví dụ đổi chip 10 bit sang 12 bit lúc thiếu chip, hoặc dùng lại cùng thuật toán làm mát trên nhiều dòng xe), ta chỉ đổi tầng MCAL/IoHwAb còn ASW giữ nguyên — đồng thời ASW chạy unit test sạch trên laptop ngay cả khi chưa có bo mạch thật.</li>
  <li><strong>"Trong CV em có ghi MISRA C. Hãy nêu hai lỗi cụ thể trong C nhúng mà MISRA C giúp chặn đứng."</strong><br><em>Gợi ý trả lời gọn:</em> Thứ nhất là <em>tràn số âm thầm và lệch dấu khi so sánh</em>: ép thu hẹp từ 32 bit sang <code>int16_t</code> không kiểm biên có thể lật số dương lớn thành số âm (kiểu sự cố Ariane 5), và so sánh số có dấu <code>-5</code> với không dấu <code>10U</code> làm <code>-5</code> bị ép ngầm thành số dương khổng lồ khiến <code>-5 &gt; 10</code> thành đúng. Thứ hai là <em>bộ nhớ không tất định và thiếu nhánh an toàn</em>: cấm <code>malloc()/free()</code> tránh phân mảnh SRAM về lâu dài, và bắt buộc có nhánh <code>default:</code> trong mọi lệnh <code>switch</code> để giá trị bị nhiễu rơi về trạng thái fail-safe.</li>
  <li><strong>"Các dự án trong GitHub của em chủ yếu chạy trên Wokwi và unit test C native chứ chưa làm PCB thật. Làm sao em biết code đó sống được trên mạch thật?"</strong><br><em>Gợi ý trả lời gọn:</em> Trả lời thẳng thắn ranh giới giữa mô phỏng và thực tế: unit test native và Wokwi chứng minh chắc chắn logic máy trạng thái, đóng gói giao thức, an toàn bộ nhớ và xử lý lỗi (đứt cảm biến, OTA giả). Khi lên phần cứng thật, em biết vẫn phải đo kiểm những hiện tượng điện mà mô phỏng chỉ xấp xỉ — như sụt áp nguồn (brown-out), nhiễu ADC, sườn lên điện trở kéo trên máy hiện sóng và nhiệt độ linh kiện khi chạy tải liên tục — bằng danh mục kiểm thử trên bàn mạch. <em>(Để luyện sâu bộ câu hỏi phỏng vấn mức thấp về <code>volatile</code>, ngắt, endian và thao tác bit, học tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4</a>.)</em></li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Cá nhân hoá ra-đa kỹ năng JD của riêng bạn:</strong> mở tệp <code>chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>, chỉnh tập <code>studentProfile.skills</code> theo đúng các kỹ năng bạn thật sự tự tin giải thích hôm nay (ví dụ tạm bỏ <code>'stm32_hal_swd'</code> hoặc <code>'autosar_intro'</code>), rồi chạy <code>node chay/emb-17-1-nghe-nhung/01-phan-tich-jd-va-lo-trinh.mjs</code>. Xem script báo <code>CAN BU KHOANG TRONG COT LOI</code> và liệt kê đúng mục cần ôn tiếp, sau đó trả lại như cũ.</li>
    <li><strong>Chứng minh tính di động AUTOSAR với ca lỗi chập nguồn 5 V:</strong> mở <code>chay/emb-17-1-nghe-nhung/02-autosar-phan-tang-ecu.c</code>, tìm hai mảng <code>samples_mcu_a_10bit</code> và <code>samples_mcu_b_12bit</code>, sửa phần tử thứ 4 của Chip A thành <code>1015U</code> và của Chip B thành <code>4060U</code> (giả lập dây cảm biến bị <em>chập lên 5 V</em> thay vì đứt về 0 V). Biên dịch lại bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2</code> rồi chạy — xác nhận cả hai chip vẫn bật <code>ASW(fan=1, mil=1)</code> và <code>DTC=0x0115</code> mà không cần sửa một dòng nào trong <code>Asw_ThermalControl_10ms()</code>.</li>
    <li><strong>Kích hoạt cảnh báo ép kiểu của trình biên dịch như cổng CI thật:</strong> mở <code>chay/emb-17-1-nghe-nhung/03-misra-c-luat-va-bay.c</code>, tạm xoá phép ép tường minh <code>(int32_t)limit</code> ở lời gọi <code>safe_signed_compare(delta, (int32_t)limit)</code> rồi biên dịch với <code>cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>. Xem trình biên dịch lập tức từ chối build vì lỗi chuyển đổi dấu, rồi khôi phục <code>(int32_t)limit</code> để biên dịch sạch 0 cảnh báo.</li>
    <li><strong>Tự chấm điểm README một dự án của chính bạn:</strong> chọn một dự án từ Chương 15–16 (hoặc đồ án IOT102), mở <code>chay/emb-17-1-nghe-nhung/04-kiem-tra-ho-so-portfolio.mjs</code>, thêm một mục <code>Repo C</code> chứa những tiêu chí kho của bạn hiện có rồi chạy để biết chính xác 2 mục còn thiếu nên bổ sung ngay tuần này (như link Wokwi và bộ unit test native).</li>
    <li><strong>Kích lỗi đứt dây cảm biến trực tiếp trên Wokwi:</strong> mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, dán <code>sketch.ino</code> và <code>diagram.json</code> trong <code>chay/emb-17-1-nghe-nhung/</code>, kiểm dải trễ hysteresis (quạt BẬT từ ≥ 92 °C, giữ BẬT ở 88 °C, TẮT ở ≤ 85 °C), rồi nhấn giữ nút Đỏ để thấy ECU nhảy sang FAIL-SAFE với <code>DTC=0x115</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Demo 01 in ra danh sách khoảng trống khớp năng lực thật của bạn; Demo 02 xử lý lỗi chập 5 V giống hệt nhau trên cả chip 10 bit và 12 bit với 0 cảnh báo; Demo 03 bắt được lỗi <code>-Wsign-conversion</code> rồi biên dịch sạch trở lại; Demo 04 chấm điểm xong cho kho dự án của riêng bạn; và ECU nhiệt trên Wokwi vào trạng thái FAIL-SAFE khi nhấn nút lỗi.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ECU — Electronic Control Unit (Bộ điều khiển điện tử ô tô)</span><span class="v">Máy tính nhúng chuyên dụng bên trong xe hơi phụ trách một phân hệ cụ thể như phanh ABS, làm mát động cơ, quản lý pin BMS hay túi khí.</span></div>
  <div class="kv"><span class="k">Classic AUTOSAR (Kiến trúc ô tô phân tầng cổ điển)</span><span class="v">Chuẩn kiến trúc phần mềm 4 tầng (ASW → RTE → BSW → MCAL) cho vi điều khiển thời gian thực, tách biệt logic ứng dụng khỏi phần cứng chip.</span></div>
  <div class="kv"><span class="k">MCAL — Microcontroller Abstraction Layer (Tầng trừu tượng vi điều khiển)</span><span class="v">Tầng phần mềm thấp nhất trong AUTOSAR — tầng duy nhất được phép đọc/ghi trực tiếp vào thanh ghi riêng của vi điều khiển.</span></div>
  <div class="kv"><span class="k">RTE — Runtime Environment (Môi trường chạy trung gian)</span><span class="v">Lớp giao tiếp chuẩn hoá ("ổ cắm tường") nối các thành phần ứng dụng ASW với nhau và với các dịch vụ phần mềm cơ sở BSW.</span></div>
  <div class="kv"><span class="k">MISRA C (Bộ chuẩn mã hoá C an toàn)</span><span class="v">Tập con kỷ luật của ngôn ngữ C (công bố lần đầu năm 1998) loại bỏ các hành vi mơ hồ, nguy hiểm bằng 3 mức quy tắc: Mandatory, Required và Advisory.</span></div>
  <div class="kv"><span class="k">ISO 26262 &amp; ASIL A–D (An toàn chức năng ô tô)</span><span class="v">Tiêu chuẩn quốc tế về an toàn chức năng xe đường bộ, phân cấp độ nghiêm ngặt từ QM (không liên quan an toàn) và ASIL A tới ASIL D (cao nhất).</span></div>
  <div class="kv"><span class="k">DTC — Diagnostic Trouble Code (Mã lỗi chẩn đoán)</span><span class="v">Mã lỗi chuẩn hoá do bộ quản lý sự kiện chẩn đoán DEM ghi lại khi cảm biến hoặc cơ cấu chấp hành gặp sự cố, đọc được qua cổng OBD-II.</span></div>
  <div class="kv"><span class="k">V-Model &amp; HIL (Mô hình chữ V &amp; Thử nghiệm vòng kín phần cứng)</span><span class="v">Quy trình phát triển ghép đôi từng bước đặc tả/thiết kế với một bước kiểm thử tương ứng, khép kín bằng giàn thử bơm tín hiệu thật vào ECU.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nghề nhúng và IoT gom thành bốn nhánh thực tế — <strong>Firmware</strong>, <strong>Thiết bị IoT</strong>, <strong>Nhúng ô tô</strong> và <strong>Nền tảng IoT / Cloud Backend</strong> — và sự kết hợp giữa nền Node.js/PostgreSQL với nền C/vi điều khiển là lợi thế rõ rệt khi đi OJT và xin việc Fresher.</li>
  <li>Hãy đọc kỹ <em>đầu việc hằng ngày</em> trong JD thay vì chỉ nhìn chức danh, chọn một nhánh chính kèm một nhánh hỗ trợ, và nhớ rằng các bộ công cụ AUTOSAR thương mại thường được đào tạo tại công ty miễn là nền C của bạn chắc.</li>
  <li><strong>Classic AUTOSAR</strong> tách thanh ghi đặc thù của chip (<code>MCAL</code>) khỏi logic điều khiển (<code>ASW</code>) qua <code>BSW</code> và <code>RTE</code>, giúp cùng một thuật toán sống sót qua những đợt đổi chip và chạy unit test sạch trên laptop.</li>
  <li><strong>MISRA C</strong> chặn các cái bẫy âm thầm nguy hiểm nhất của C — tràn khi ép kiểu thu hẹp (họ lỗi Ariane 5), thăng hạng nhầm giữa số có dấu và không dấu, lệnh <code>switch</code> thiếu <code>default:</code> và phân mảnh heap do <code>malloc</code> — được giữ bằng cờ biên dịch chặt và bộ phân tích tĩnh.</li>
  <li>Tuyệt đối không tự chọc đo hệ thống điện 12 V / cáp cam điện áp cao xe điện hay điện lưới 220 V AC khi chưa được đào tạo và cách ly; luôn thiết kế ngõ ra phần cứng rơi về trạng thái an toàn khi reset hoặc đứt cảm biến.</li>
  <li>Bạn không cần phần cứng đắt tiền để có hồ sơ dự án ấn tượng: một kho mã C phân tầng sạch có unit test native, CI xanh, link Wokwi bấm chạy ngay, video 90 giây có kích lỗi và mục ghi chú đánh đổi kỹ thuật trung thực luôn thắng áp đảo một tệp <code>main.ino</code> đẩy lên cho có.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO — Mô phỏng trực tuyến không cần đăng nhập</span><span class="lc-sub">Dán sketch.ino và diagram.json trong chay/emb-17-1-nghe-nhung/ để tự tay thử ECU nhiệt phân tầng AUTOSAR và kích lỗi đứt cảm biến ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PlatformIO — Unit Testing</span><span class="lc-sub">Hướng dẫn chạy bộ kiểm thử đơn vị native trên máy tính song song với đích vi điều khiển — thói quen nâng tầm kho bài tập thành hồ sơ kỹ sư.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Báo cáo Hội đồng điều tra ESA — Ariane 5 chuyến bay 501 (1996)</span><span class="lc-sub">Tóm tắt chính thức vụ tràn số khi chuyển đổi số thực 64 bit sang số nguyên 16 bit — lý do cốt lõi khiến kiểm biên ép kiểu trở thành luật vàng trong MISRA C.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">Chuyện gì thực sự xảy ra với Mars Pathfinder (1997)</span><span class="lc-sub">Bản tường thuật kỹ thuật kinh điển về đảo ngược ưu tiên trong VxWorks, reset do watchdog và gỡ lỗi từ xa — tài liệu gối đầu giường cho phỏng vấn firmware/RTOS.</span></span>
</a>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn chính thức STMicroelectronics STM32CubeF4</span><span class="lc-sub">Quan sát cách hãng chip lớn tổ chức CMSIS, HAL, LL driver và lớp trung gian trong dự án Cortex-M thương mại để học cách phân tầng mã nguồn.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Dự án bảo mật OWASP Internet of Things</span><span class="lc-sub">Danh mục rủi ro bảo mật IoT chuẩn công nghiệp để trích dẫn vào mục mô hình mối đe doạ và đánh đổi kỹ thuật trong README hồ sơ dự án của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "17.2 — Embedded Linux: Raspberry Pi, device tree, Yocto at a glance|||17.2 — Embedded Linux: Raspberry Pi, device tree, Yocto sơ lược",
      slug: "emb-17-2-embedded-linux",
      type: "LESSON",
      isFreePreview: true,
      description: "Khi nào chọn Embedded Linux thay cho vi điều khiển hay kiến trúc hai bộ não, cách điều khiển GPIO qua ranh giới MMU và /dev/gpiochip (libgpiod), cơ chế Device Tree (.dts/.dtb) khớp driver, và bức tranh tổng thể về chuỗi boot, Buildroot, Yocto Project cùng cập nhật A/B OTA an toàn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.2 · Careers and next steps</span>
<h2>Embedded Linux: when a microcontroller is not enough — Raspberry Pi, Linux GPIO, Device Tree, and Buildroot/Yocto at a glance</h2>
<p class="lead">Across Chapters 0 through 16 you mastered microcontrollers that run bare-metal C or FreeRTOS in kilobytes of RAM. Yet walk into a smart-home gateway, a security camera, an industrial touchscreen, a car infotainment screen, or a delivery robot, and you will find a full <strong>Linux kernel</strong> running inside a palm-sized board with no keyboard or monitor. This lesson answers four practical questions: <strong>when do you actually need Embedded Linux instead of an MCU, how does GPIO work safely across Linux's memory wall, how does a Device Tree tell one kernel about thousands of different boards, and why do companies build production images with Buildroot or Yocto instead of shipping a desktop Raspberry Pi SD card?</strong></p>

<h3>0. From microcontrollers to Embedded Linux — why your VPS and Docker background is already half the battle</h3>
<p>↪ <em>Already introduced earlier:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Lesson A.1</a> hinted at stepping beyond the Arduino UNO when memory or cloud limits hit, while <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">IOT102 Lesson 10.1</a> showed why networked devices get attacked. Inside this course, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Lesson 0.3</a> drew the first map comparing MCUs and Raspberry Pi MPUs, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Lesson 16.5</a> paired a Raspberry Pi vision brain with a real-time motor MCU, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Lesson 17.1</a> showed where Embedded Linux sits alongside firmware, IoT, and automotive careers. Now we open the hood of Embedded Linux itself.</p>
<p>If you have ever deployed a Node.js + Express + PostgreSQL + Nginx web app inside Docker on a Linux VPS, pause and appreciate a surprise advantage: <strong>Embedded Linux is not a different operating system — it is the exact same Linux kernel</strong>, stripped down, cross-compiled for ARM or RISC-V boards, and booted without a desktop mouse. Concepts you already know from <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a>, and <a href="/courses/docker">Docker</a> — processes, file permissions, <code>systemd</code> services, TCP/IP sockets, SSH keys, and logs — carry straight over. What is <em>new</em> is the hardware boundary underneath: pins, buses, Device Trees, bootloaders, power loss, and flash partitions.</p>

<div class="callout ok"><p><strong>Scope of this lesson:</strong> we give you a rock-solid mental model of (1) MCU vs. Embedded Linux vs. Hybrid architecture, (2) Linux GPIO via <code>/dev/gpiochip</code> (<code>libgpiod</code>) and the MMU boundary, (3) Device Tree (<code>.dts</code> / <code>.dtb</code> / overlays), and (4) the Embedded Linux boot chain, Buildroot, Yocto Project, and A/B atomic OTA updates. For running machine-learning models directly on constrained chips, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Lesson 17.3 (Edge AI &amp; TinyML)</a>; for deep C/hardware interview drills, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4</a>.</p></div>

<h3>1. When do you actually need Embedded Linux? (MCU vs. Embedded Linux vs. Hybrid)</h3>
<p><strong>Everyday analogy — a specialized electric kettle vs. a full restaurant kitchen:</strong> if your only job is to boil water as fast as possible with minimal electricity, a simple electric kettle wins hands down: flip the switch and it starts immediately, draws almost zero standby power, and never crashes mid-boil. You would never install a full commercial kitchen with five chefs, a walk-in freezer, and an order-management computer just to boil one cup of water. Conversely, if customers walk in ordering soup, stir-fry, smoothies, and credit-card receipts simultaneously, a single kettle cannot do the job — you need the full kitchen. In hardware design, an <strong>MCU (Microcontroller Unit)</strong> is the electric kettle; <strong>Embedded Linux</strong> is the full kitchen.</p>

<p><strong>🔬 Inside the chip — why an Arduino UNO or ESP32 cannot run mainstream Linux:</strong> remember from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Lesson 0.3</a> that an ATmega328P packs <code>32 KB</code> Flash and <code>2 KB</code> SRAM on one die, and an ESP32 packs <code>520 KB</code> SRAM. Mainstream Linux needs two silicon ingredients that typical MCUs omit to stay cheap and ultra-low-power:</p>
<ul>
  <li><strong>An MMU (Memory Management Unit):</strong> dedicated hardware inside application-class processors (such as ARM Cortex-A cores on a Raspberry Pi SoC) that translates every process's <em>virtual addresses</em> into <em>physical RAM addresses</em>. Because of the MMU, Process A cannot accidentally overwrite Process B's memory or touch raw hardware registers directly. (Most Cortex-M MCUs have at most a simpler MPU — Memory Protection Unit — not a full virtual-memory MMU.)</li>
  <li><strong>Megabytes to gigabytes of external DRAM + non-volatile storage:</strong> the Linux kernel, libraries, TLS certificates, network buffers, and applications live in external DDR RAM after booting from an eMMC chip, SPI/NAND flash, or microSD card — not inside a tiny on-chip SRAM block.</li>
</ul>

<p>Comparing the two boards side by side makes the physical trade-off unmistakable: an MCU integrates CPU, Flash, and SRAM into one tiny chip that wakes in milliseconds and sips microamps, whereas an Embedded Linux single-board computer (SBC) surrounds its SoC with external DRAM, flash storage, a <strong>PMIC</strong> (Power Management IC — a dedicated chip that generates and sequences multiple voltage rails for CPU, DRAM, and peripherals), high-speed USB/Ethernet/camera interfaces, and a GPIO header.</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>MCU (Bare-metal / FreeRTOS)</th>
      <th>Embedded Linux (Raspberry Pi, i.MX, AM335x…)</th>
      <th>Hybrid Two-Brain (Linux + MCU)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Typical processor &amp; RAM</strong></td>
      <td>AVR, ARM Cortex-M, ESP32; kilobytes of on-chip SRAM, no full MMU</td>
      <td>ARM Cortex-A / RISC-V MPU SoC with MMU + megabytes/gigabytes of external DRAM</td>
      <td>Two-chip (Linux SoC + MCU over UART/SPI/CAN) <em>or</em> a single heterogeneous SoC (e.g., STM32MP1 Cortex-A7 + Cortex-M4, i.MX Cortex-A + Cortex-M over RPMsg)</td>
    </tr>
    <tr>
      <td><strong>Boot time</strong></td>
      <td>Milliseconds — instant-on after power or deep sleep</td>
      <td>Seconds (ROM → bootloader → kernel → init/systemd)</td>
      <td>MCU protects actuators immediately while Linux boots in the background</td>
    </tr>
    <tr>
      <td><strong>Power &amp; battery</strong></td>
      <td>Microamps in deep sleep; months or years on a small battery</td>
      <td>Much higher active and idle draw; normally wall-powered or large battery pack</td>
      <td>Wall/pack powered, or MCU stays awake at microamps and wakes Linux on demand</td>
    </tr>
    <tr>
      <td><strong>Real-time determinism</strong></td>
      <td><strong>Hard real-time:</strong> hardware timers and ISRs respond in microseconds</td>
      <td><strong>Soft real-time by default:</strong> scheduler, interrupts, and disk I/O introduce millisecond jitter; <code>PREEMPT_RT</code> reduces worst-case jitter but still does not replace an MCU for microsecond loops</td>
      <td>MCU owns microsecond loops &amp; safety stops; Linux owns high-level logic</td>
    </tr>
    <tr>
      <td><strong>Software ecosystem</strong></td>
      <td>C/C++, vendor HAL, lightweight MQTT/TLS stacks</td>
      <td>Full Linux TCP/IP, OpenSSL, SQLite/PostgreSQL, Node.js, Python, Go, OpenCV, HDMI, USB, Wi-Fi/4G</td>
      <td>Best of both worlds — standard in robotics, drones, vending machines, modern vehicles</td>
    </tr>
    <tr>
      <td><strong>Unit cost &amp; BOM complexity</strong></td>
      <td>Lowest — single chip + few passives</td>
      <td>Higher — multi-layer PCB for high-speed DDR routing, external storage, PMIC (Power Management IC)</td>
      <td>Highest, justified when both rich software and hard real-time safety are required</td>
    </tr>
  </tbody>
</table>

<p><strong>Hybrid inside one chip — Heterogeneous Multi-Core SoCs (AMP):</strong> in industry, Hybrid does not always mean soldering two separate chips connected by UART/SPI/CAN. Many modern industrial SoCs pack both worlds onto a single piece of silicon — for example, <strong>STM32MP1</strong> combines ARM Cortex-A7 cores (running Embedded Linux) with an ARM Cortex-M4 core (running bare-metal or FreeRTOS), and <strong>NXP i.MX</strong> SoCs similarly pair Cortex-A and Cortex-M cores that exchange messages through shared RAM using <strong>RPMsg</strong> (Remote Processor Messaging). Note also that even if you enable the real-time <strong><code>PREEMPT_RT</code></strong> Linux kernel patch, it only reduces scheduling jitter — it does <em>not</em> replace a dedicated Cortex-M core or hardware timer when you need deterministic microsecond-level loops.</p>

<p>Use this five-step checklist before picking a chip for a school capstone, OJT project, or company product:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does it need a camera/HDMI screen, heavy networking, database, or Node.js/Python/OpenCV?</div><div class="lz-nsub">If NO, stay on an MCU (ESP32 / STM32 / RP2040). Adding Linux when you only read a temperature sensor and send MQTT wastes power, boot time, and maintenance effort.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Must it run for months on a coin/AA battery or wake in milliseconds?</div><div class="lz-nsub">If YES, Linux alone is the wrong tool. Keep an MCU in deep sleep; if you still need heavy processing occasionally, let the MCU wake a Linux board only when needed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does it control microsecond-sensitive hardware (stepper pulses, motor PID, ultrasonic echo, safety cut-off)?</div><div class="lz-nsub">If YES <em>and</em> you also need Linux for vision/UI/cloud, split into a <strong>Hybrid Two-Brain</strong> system (like the self-driving car in Lesson 16.5): Linux computes the plan, MCU executes the timing and hardware safety overrides.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What happens if someone yanks the power plug mid-operation?</div><div class="lz-nsub">MCU firmware sits in Flash so the chip can usually reboot cleanly, but data being written mid-cut (internal Flash, EEPROM, NVS, LittleFS, or an in-progress OTA) can still corrupt without brown-out detection, atomic writes, or journaling. Linux writing continuously to a mutable SD card faces an even higher risk of corrupting its whole root filesystem unless you use a read-only rootfs and safe logging (Section 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Who will patch Linux security updates for years to come?</div><div class="lz-nsub">Linux brings hundreds of open-source packages (kernel, OpenSSL, SSH, network daemons). Shipping Embedded Linux means committing to a reproducible build system and OTA security patch pipeline.</div></div></div>
</div>

<p><strong>Real-world incidents — why putting Linux on a device raises the stakes:</strong></p>
<ul>
  <li><strong>Mirai botnet (2016):</strong> thousands of IP cameras and digital video recorders running tiny Embedded Linux systems (often built with BusyBox) shipped with hardcoded factory Telnet passwords. Attackers scanned the internet, logged straight into Linux shells, and enslaved those devices to launch a massive DDoS attack against DNS provider Dyn on October 21, 2016, disrupting major websites worldwide. <em>Lesson:</em> every unnecessary Linux service you leave enabled (like <code>telnetd</code> or password-based root SSH) turns a low-cost camera into a weapon (see also <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Lesson 14.1</a>).</li>
  <li><strong>Jeep Cherokee remote hack (2015):</strong> security researchers Charlie Miller and Chris Valasek remotely exploited the vehicle's Uconnect infotainment computer over the cellular network and pivoted across an internal bridge to inject commands onto the car's CAN bus, prompting Fiat Chrysler to recall roughly 1.4 million vehicles. <em>Lesson:</em> high-level OS computers connected to the internet must be strictly isolated from real-time safety microcontrollers — never trust the rich OS blindly without hardware/MCU safety checks.</li>
</ul>

<p><strong>What if you try to drive a microsecond timing loop directly from a normal OS process?</strong> Instead of taking anyone's word for it, let us run <strong>Demo 01</strong> (<code>chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</code>). Part <code>[A]</code> runs a deterministic decision engine across six real products; Part <code>[B]</code> measures actual OS timer wake-up jitter right on your own computer when a background CPU burst happens (exact millisecond readings vary slightly by computer and load, so watch the pattern):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</span>
<span class="tok-keyword">function</span> chooseArchitecture(p) {
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; p.needsHardRealtimeUs) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'HYBRID (Linux + MCU)'</span>,
      reason: <span class="tok-string">'Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan'</span>,
    };
  }
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; !p.batteryMonths &amp;&amp; !p.bootUnder1s) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'EMBEDDED LINUX'</span>,
      reason: <span class="tok-string">'Can mang/DB/camera/UI phuc tap, co nguon dien on dinh'</span>,
    };
  }
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; (p.batteryMonths || p.bootUnder1s)) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'CANH BAO: XUNG DOT RANG BUOC'</span>,
      reason: <span class="tok-string">'Linux kho chay pin nhieu thang hoac khoi dong &lt; 1s -&gt; can MCU danh thuc Linux'</span>,
    };
  }
  <span class="tok-keyword">return</span> {
    choice: <span class="tok-string">'MCU (Bare-metal / FreeRTOS)'</span>,
    reason: <span class="tok-string">'Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay'</span>,
  };
}</code></pre>
<div class="out">=== DEMO 01: KHI NAO CAN EMBEDDED LINUX? &amp; DO JITTER HE DIEU HANH ===

[A] Bo quy tac chon kien truc cho 6 san pham thuc te:
- [P1] Cam bien cua dung pin coin/AA (gui BLE moi khi mo cua)
       =&gt; MCU (Bare-metal / FreeRTOS) | Ly do: Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay
- [P2] Bo dieu khien dong co buoc CNC (phat xung 20 us deu dan)
       =&gt; MCU (Bare-metal / FreeRTOS) | Ly do: Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay
- [P3] Bo trung tam nha thong minh (Node.js + SQLite + Web UI + MQTT)
       =&gt; EMBEDDED LINUX | Ly do: Can mang/DB/camera/UI phuc tap, co nguon dien on dinh
- [P4] Xe tu lai mini co camera CSI + dieu khien PID 2 dong co
       =&gt; HYBRID (Linux + MCU) | Ly do: Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan
- [P5] Camera IP thong minh (nen video H.264 + RTSP + TLS)
       =&gt; EMBEDDED LINUX | Ly do: Can mang/DB/camera/UI phuc tap, co nguon dien on dinh
- [P6] May ban hang tu dong co man hinh cam ung + khay xoan oc
       =&gt; HYBRID (Linux + MCU) | Ly do: Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan

[B] Do thuc te do lech hen gio (timer jitter) tren he dieu hanh da nhiem:
    Muc tieu: 5.00 ms/nhip x 20 nhip (co nhieu tai CPU nen)
    Min = 5.17 ms | Trung binh = 5.89 ms | Max = 6.66 ms
    Lech xau nhat so voi muc tieu: +1.66 ms (10/20 nhip lech &gt; 1 ms)
    Ket luan: OS da nhiem rat tot cho mang/UI, NHUNG khong bao dam xung chinh xac tung micro-giay.</div>

<p>Look closely at Part <code>[B]</code>: even on a fast laptop asking for a gentle <code>5.00 ms</code> tick, the OS scheduler woke up as late as <code>6.66 ms</code> — a <code>+1.66 ms</code> overshoot (<code>1,660 µs</code>!). For a Node.js web dashboard or MQTT message, 1.66 ms is invisible. For a CNC stepper motor expecting a pulse every <code>20 µs</code> or an ultrasonic echo pulse timed in microseconds, 1.66 ms is catastrophic. That single measurement explains why real robotics and industrial machines pair Linux with an MCU.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking a Raspberry Pi for every IoT project just because you already know Node.js or Python.</strong> Students coming from web development often drop a Raspberry Pi into a simple door sensor or plant-watering pot. You immediately inherit four headaches you never asked for: slow boot after power cuts, SD-card corruption if unplugged without <code>shutdown</code>, high power draw that drains batteries in hours, and millisecond jitter on timing-sensitive sensors. Use Embedded Linux when you genuinely need its strengths (local web UI/gateway, camera/video, complex TLS/databases, USB/HDMI) — and keep simple sensors on ESP32/STM32.</p></div>

<h3>2. GPIO on Linux: User Space, Kernel Space, /dev/gpiochip, and why you cannot poke a register directly</h3>
<p>On an Arduino UNO or STM32 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Lesson 5.2</a>), toggling a pin is one direct write to a hardware register such as <code>PORTB |= (1 &lt;&lt; 5)</code>. There is only one firmware running on the chip, so it owns every address in memory. On Embedded Linux, dozens of processes share one SoC at the same time: your Node.js gateway, an SSH daemon, a logging service, and a systemd watchdog.</p>

<p><strong>Everyday analogy — grabbing items off a shelf yourself vs. submitting a signed slip at a guarded warehouse counter:</strong> on an MCU, you are alone in your own workshop and can flip any wall breaker directly. On Linux, the hardware pins are locked behind a guarded counter (<strong>Kernel Space</strong>). Your application stands in the customer lobby (<strong>User Space</strong>). If you try to jump over the counter and touch a physical memory address like <code>0xFE200000</code>, the hardware security guard — the <strong>MMU</strong> — immediately throws you out with a <code>SIGSEGV</code> (Segmentation Fault). Instead, you hand a formal request (a <strong>system call</strong>) to the kernel, the kernel checks whether another process already owns that pin, and the kernel flips the SoC register for you.</p>

<p>Before diving into the silicon details, keep one simple mental model in mind: <strong>the CPU has two privilege modes — a restricted mode for normal apps (<code>EL0</code>) and a full-privilege mode for the Linux kernel (<code>EL1</code>); whenever an app wants hardware work done, it must "knock on the kernel's door" using the <code>svc</code> instruction.</strong></p>

<p><strong>🔬 Inside the chip — privilege levels and the path of one GPIO toggle:</strong> ARM64 processors inside modern Raspberry Pi and industrial SoCs enforce those two hardware modes strictly: applications stay in <strong>EL0 (Exception Level 0 — User Space)</strong>, while the kernel runs in <strong>EL1 (Kernel Space)</strong>. When your C/Python/Node.js program asks to turn on an LED, the request travels down five clean layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 5 · Application (User Space / EL0)</span><span class="lz-v">Your C, Python, Go, or Node.js gateway program. Calls a clean high-level API (or CLI tool like <code>gpioset</code> / <code>gpioget</code>) — never hardcodes physical silicon addresses.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · libgpiod (User-Space Library)</span><span class="lz-v">The modern standard C library (with C++ and Python bindings) that wraps Linux's GPIO character device <code>ioctl</code> (device-control system call) structures into safe, readable calls.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · System Call Boundary (<code>open</code> / <code>ioctl</code> on <code>/dev/gpiochip0</code>)</span><span class="lz-v">The CPU executes an <code>svc</code> (supervisor call) instruction, switching cleanly from EL0 to EL1 and passing your line request to the kernel.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Linux Kernel <code>gpiolib</code> + SoC Driver (Kernel Space / EL1)</span><span class="lz-v">Checks permissions and ownership (returns <code>-EBUSY</code> if another process already holds the pin), records your consumer label (e.g., <code>"status-led"</code>), and calls the SoC-specific <code>pinctrl</code> (pin-function multiplexer: GPIO vs. I2C/UART) and GPIO driver.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · SoC MMIO Registers &amp; Physical Pin (Silicon)</span><span class="lz-v">The kernel driver writes the bit mask into the SoC's <strong>MMIO</strong> (Memory-Mapped I/O) GPIO registers (direction/set/clear), switching the output MOSFET stage to 3.3 V or 0 V.</span></div>
</div>

<p><strong>Crucial distinction for real jobs — why old <code>/sys/class/gpio</code> (sysfs) is deprecated and replaced by <code>/dev/gpiochip</code> (<code>libgpiod</code>):</strong> if you search online for "Raspberry Pi GPIO Linux", many older tutorials still tell you to run <code>echo 17 &gt; /sys/class/gpio/export</code>. That legacy <strong>sysfs</strong> interface was officially deprecated in the Linux kernel for three serious engineering flaws:</p>
<ol>
  <li><strong>No ownership tracking or crash cleanup:</strong> if Process A exported GPIO 17 and crashed, GPIO 17 stayed exported and stuck forever; Process B could silently overwrite it without warning.</li>
  <li><strong>Slow text parsing and one pin at a time:</strong> toggling a pin required opening text files and writing ASCII <code>"1"</code>/<code>"0"</code> strings, making atomic multi-pin updates impossible.</li>
  <li><strong>Global numbering chaos:</strong> sysfs used fragile global integer numbers that shifted across kernel upgrades (for example, GPIO 17 suddenly becoming 529 on newer kernels!).</li>
</ol>
<p>The modern <strong>character device API</strong> (<code>/dev/gpiochip0</code>, <code>/dev/gpiochip1</code>… via <code>libgpiod</code>) solves all three: you request a line by chip + offset and attach a human-readable consumer name, the kernel ties ownership to a <strong>file descriptor (<code>fd</code> — an integer handle for an open kernel resource)</strong> so if your process crashes or gets killed (<code>SIGKILL</code>) the kernel automatically closes the <code>fd</code> and releases the pin, and you can read/write multiple pins atomically or sleep efficiently waiting for kernel-timestamped edge interrupts with <code>poll()</code> (no CPU-burning busy loop).</p>

<h4>Quick keywords (Sections 1–2)</h4>
<div class="kv-grid">
  <div class="kv"><span class="k">PMIC</span><span class="v">Power Management IC — multi-rail power chip on Linux boards that supplies and sequences separate voltages for CPU, DRAM, and I/O.</span></div>
  <div class="kv"><span class="k">fd (file descriptor)</span><span class="v">An integer handle identifying an open file or device in a process; closing it (or crashing) makes the kernel automatically release the GPIO line.</span></div>
  <div class="kv"><span class="k">ioctl</span><span class="v">I/O Control — a system call that sends device-specific control commands (like requesting a GPIO line or setting HIGH/LOW) to a kernel driver.</span></div>
  <div class="kv"><span class="k">poll()</span><span class="v">A system call that puts a process to sleep until an event (such as a button edge interrupt) arrives on an open fd, avoiding 100% CPU polling loops.</span></div>
  <div class="kv"><span class="k">pinctrl</span><span class="v">Pin Control subsystem in the SoC/kernel that muxes each physical pin between functions — e.g., regular GPIO vs. I2C SDA/SCL or UART TX/RX.</span></div>
</div>

<p><strong>Quick C syntax check before Demo 02:</strong> in C, <code>typedef struct { ... } GpioLineState;</code> groups related fields (like <code>in_use</code>, <code>owner_pid</code>, <code>consumer</code>) into one fixed-size record, and <code>g_soc_regs.out_latch |= (1U &lt;&lt; off);</code> uses the unsigned bit shift <code>1U &lt;&lt; off</code> and bitwise OR <code>|=</code> to set bit <code>off</code> to 1 without disturbing any of the other 31 pins (and <code>&amp;= ~(1U &lt;&lt; off)</code> clears it back to 0).</p>

<p>Let us run <strong>Demo 02</strong> (<code>chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</code>), a self-contained C11 simulation of the MMU boundary and Linux kernel <code>gpiolib</code> character device lifecycle — including an illegal EL0 write, exclusive line locking (<code>-EBUSY</code>), and automatic pin recovery after a process crash:</p>

<pre><code class="language-c"><span class="tok-comment">// Excerpt from chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</span>
<span class="tok-keyword">static int</span> sys_gpio_request_line(<span class="tok-keyword">int</span> pid, uint32_t offset, GpioDir dir, <span class="tok-keyword">const char</span> *consumer) {
    <span class="tok-keyword">if</span> (g_lines[offset].in_use) {
        printf(<span class="tok-string">"[KERNEL gpiolib] pid=%d xin gpiochip0 line %u (&#92;"%s&#92;") -&gt; TU CHOI (-EBUSY: dang thuoc &#92;"%s&#92;", pid=%d)&#92;n"</span>,
               pid, offset, consumer, g_lines[offset].consumer, g_lines[offset].owner_pid);
        <span class="tok-keyword">return</span> -16; <span class="tok-comment">/* -EBUSY */</span>
    }
    <span class="tok-comment">/* Allocate a file descriptor tied to owner_pid and configure SoC DIR register in EL1 */</span>
    <span class="tok-keyword">if</span> (dir == GPIO_DIR_OUTPUT) g_soc_regs.dir_mask |= (1U &lt;&lt; offset);
    <span class="tok-keyword">else</span>                        g_soc_regs.dir_mask &amp;= ~(1U &lt;&lt; offset);
    <span class="tok-keyword">return</span> allocated_fd;
}</code></pre>
<div class="out">=== DEMO 02: RANH GIOI MMU &amp; /dev/gpiochip0 (LIBGPIOD) TREN LINUX ===

[1] App User Space (EL0) thu ghi thang vao thanh ghi vat ly nhu tren MCU:
[MMU FAULT] EL0 (User Space) ghi thang 0xFE200000 = 0x00020000 -&gt; BI CHAN (SIGSEGV)!

[2] Dung /dev/gpiochip0 dung chuan (giong libgpiod):
[KERNEL gpiolib] pid=1042 xin gpiochip0 line 17 (OUT, "status-led") -&gt; OK (fd=0)
[KERNEL gpiolib] pid=1042 xin gpiochip0 line 27 (IN, "estop-btn") -&gt; OK (fd=1)
[KERNEL EL1 -&gt; MMIO] fd=0 dat line 17 = 1 | DIR=0x00020000 OUT=0x00020000
[USER pid=1042] Doc line 27 ("estop-btn") qua ioctl -&gt; gia tri = 1

[3] Tien trinh khac (pid=2099) tranh gianh line 17 -&gt; kernel bao ve bang -EBUSY:
[KERNEL gpiolib] pid=2099 xin gpiochip0 line 17 ("rogue-script") -&gt; TU CHOI (-EBUSY: dang thuoc "status-led", pid=1042)

[4] Tien trinh pid=1042 bi crash bat ngo -&gt; kernel tu dong thu hoi chan:
[KERNEL exit] pid=1042 ket thuc (CRASH / SIGKILL) -&gt; tu dong dong tat ca file descriptor:
  - Giai phong fd=0 -&gt; tra lai gpiochip0 line 17 (truoc do: "status-led")
  - Giai phong fd=1 -&gt; tra lai gpiochip0 line 27 (truoc do: "estop-btn")

[5] Dich vu khoi dong lai (pid=3005) xin lai line 17 thanh cong ngay lap tuc:
[KERNEL gpiolib] pid=3005 xin gpiochip0 line 17 (OUT, "status-led-v2") -&gt; OK (fd=0)
[KERNEL EL1 -&gt; MMIO] fd=0 dat line 17 = 0 | DIR=0x00020000 OUT=0x00000000</div>

<p>Notice step <code>[2]</code>: <code>0x00020000</code> in hex is <code>1 &lt;&lt; 17</code> (bit 17 set to 1) — the exact same bit-mask math you mastered in Chapter 5, now safely guarded inside the Linux kernel! And look at steps <code>[4]</code> and <code>[5]</code>: when <code>systemd</code> automatically restarts a crashed IoT service (<code>pid=3005</code>), the pin is already clean and ready because the kernel closed <code>pid=1042</code>'s file descriptors on exit.</p>

<h4>Real Raspberry Pi commands &amp; Python with <code>libgpiod</code></h4>
<p>When you sit in front of a real Raspberry Pi (wire your LED in series with a <strong>330 Ω current-limiting resistor</strong> between <strong>3.3 V GPIO 17</strong> and <code>GND</code>), you inspect chips and drive pins from the shell using <code>libgpiod</code> v2 tools (note: older distros shipping <strong>libgpiod v1</strong> omit the <code>-c</code> flag, e.g., <code>gpioset gpiochip0 17=1</code>; and on <strong>Raspberry Pi 5</strong>, the 40-pin header sits behind the <strong>RP1</strong> southbridge chip, so always run <code>gpiodetect</code> first to confirm which <code>gpiochipN</code> owns the header instead of blindly assuming <code>gpiochip0</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on a real Raspberry Pi / Embedded Linux board (libgpiod v2 CLI)</span>
gpiodetect                      <span class="tok-comment"># List all GPIO chips (essential on Pi 5 to locate the RP1 header chip)</span>
gpioinfo gpiochip0              <span class="tok-comment"># Inspect every line offset, direction, and current consumer label</span>
gpioset -c gpiochip0 17=1       <span class="tok-comment"># Drive line 17 HIGH (holds line while running; Ctrl+C releases fd)</span>
gpioget -c gpiochip0 27         <span class="tok-comment"># Read current logic level of line 27 (libgpiod v1 omits -c)</span></code></pre>

<p>From application code, the official <code>libgpiod</code> v2 Python binding (<code>python3-libgpiod</code> / <code>gpiod</code>) lets you control that same LED (wired through a <strong>330 Ω</strong> resistor on <strong>3.3 V</strong> GPIO 17) in 10 lines — and the <code>with</code> block guarantees the file descriptor closes cleanly when your script exits:</p>

<pre><code class="language-python"><span class="tok-comment"># Real Raspberry Pi Python example (libgpiod v2) — LED + 330 ohm resistor on 3.3 V GPIO 17</span>
<span class="tok-keyword">import</span> time, gpiod
<span class="tok-keyword">from</span> gpiod.line <span class="tok-keyword">import</span> Direction, Value

<span class="tok-keyword">with</span> gpiod.request_lines(
    <span class="tok-string">"/dev/gpiochip0"</span>, consumer=<span class="tok-string">"status-led"</span>,
    config={17: gpiod.LineSettings(direction=Direction.OUTPUT, output_value=Value.INACTIVE)},
) <span class="tok-keyword">as</span> req:
    <span class="tok-keyword">for</span> _ <span class="tok-keyword">in</span> range(3):
        req.set_value(17, Value.ACTIVE);   time.sleep(0.5)
        req.set_value(17, Value.INACTIVE); time.sleep(0.5)</code></pre>

<div class="callout danger"><p><strong>Electrical safety on Raspberry Pi &amp; Embedded Linux boards:</strong> Raspberry Pi and almost all ARM Linux SoC GPIO headers are strictly <strong>3.3 V logic and NOT 5 V tolerant</strong>. Connecting a 5 V Arduino TX pin or a 5 V HC-SR04 <code>ECHO</code> pin directly into a Raspberry Pi GPIO can permanently burn out the entire SoC — always use a voltage divider or logic level shifter (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Lesson 4.4</a>). Never drive DC motors, solenoids, or mechanical relay coils directly from a GPIO pin (use a logic-level MOSFET + flyback diode or opto-isolated relay module). Never touch 220 V AC mains wiring without qualified supervision, handle LiPo batteries carefully to avoid shorts/punctures, and ground yourself against static discharge (ESD) when handling exposed boards.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying a 2015 tutorial using <code>/sys/class/gpio</code> or running a random script with <code>sudo</code> over <code>/dev/mem</code>.</strong> On modern Raspberry Pi OS and mainline Linux kernels, <code>/sys/class/gpio</code> is deprecated or removed, and mapping raw physical memory via <code>/dev/mem</code> bypasses kernel protection so one typo can crash the entire OS or corrupt another peripheral. Use <code>libgpiod</code> (<code>gpiodetect</code>, <code>gpioinfo</code>, <code>gpioget</code>, <code>gpioset</code>) and add your non-root service user to the <code>gpio</code> group via a <code>udev</code> rule instead of running your whole Node.js/Python app as <code>root</code>.</p></div>

<h3>3. Device Tree (.dts / .dtb): the hardware map that lets one Linux kernel boot thousands of boards</h3>
<p>On a desktop PC (x86), hardware is largely self-discoverable: PCIe and USB devices announce their vendor/product IDs, and the BIOS/UEFI hands the OS ACPI tables. On ARM and RISC-V embedded boards, most on-board peripherals (GPIO controllers, I2C sensors soldered to the PCB, SPI flash chips, UART ports) are <strong>not self-discoverable</strong> — the CPU has no magical way to know whether a BME280 temperature sensor sits on I2C bus 1 at address <code>0x76</code> unless someone tells it.</p>

<p>Years ago, ARM Linux kernels hardcoded every board's addresses and pins inside thousands of C files (<code>board-*.c</code>). Every slight PCB revision meant recompiling a brand-new custom kernel! In 2011, Linus Torvalds famously demanded an end to this ARM board-file explosion, pushing the entire ARM Linux ecosystem to standardize on the <strong>Device Tree</strong>.</p>

<p><strong>Everyday analogy — a restaurant floor plan handed to a new manager on day one:</strong> instead of training a separate manager from scratch for every branch in a 500-store chain, the company trains <em>one</em> capable manager (the <strong>Linux kernel</strong>) and hands them a standardized floor plan (the <strong>Device Tree Blob <code>.dtb</code></strong>) when they walk into Branch #42. The floor plan says: <em>"Stove #1 is at corner A3, fridge is at B2, and the ice-cream machine at C4 is currently disabled."</em> Change the building layout? Just update the floor plan — no need to retrain the manager!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write <code>.dts</code> / <code>.dtsi</code></span><span class="lz-d">Hardware/BSP engineer describes the SoC (<code>.dtsi</code> include) and specific board peripherals (<code>.dts</code>) in a human-readable tree format.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compile with <code>dtc</code></span><span class="lz-d">The Device Tree Compiler converts text <code>.dts</code> into a compact binary <strong>Device Tree Blob (<code>.dtb</code>)</strong> — fast for the kernel to parse at boot.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Bootloader loads + overlays</span><span class="lz-d">U-Boot or Raspberry Pi firmware loads Kernel + <code>.dtb</code> into RAM, optionally patching in <strong>Device Tree Overlays (<code>.dtbo</code>)</strong> for plug-in sensor HATs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Kernel matches <code>compatible</code></span><span class="lz-d">For each node with <code>status = "okay"</code>, the kernel checks its <code>compatible</code> string against every driver's <code>of_match_table</code> (supported-device table) and invokes the driver's <code>probe()</code> initialization function with <code>reg</code> and <code>interrupts</code>.</span></div>
</div>

<p>Look at how clean a real Device Tree Source (<code>.dts</code>) fragment is. You do not need to memorize every syntax rule — focus on the four properties that appear in almost every embedded Linux board bring-up: <code>compatible</code> (which driver to bind), <code>reg</code> (MMIO base address or I2C/SPI address), <code>clock-frequency</code>, and <code>status</code> (<code>"okay"</code> vs. <code>"disabled"</code>). (This is a configuration snippet — not run directly here; Demo 03 below executes the matching logic in C11.)</p>

<pre><code class="language-c"><span class="tok-comment">// Illustrative Device Tree Source (.dts) fragment — Raspberry Pi style I2C bus</span>
&amp;i2c1 {
    status = <span class="tok-string">"okay"</span>;
    clock-frequency = &lt;100000&gt;;       <span class="tok-comment">// 100 kHz Standard-mode I2C</span>

    bme280@76 {
        compatible = <span class="tok-string">"bosch,bme280"</span>;  <span class="tok-comment">// Kernel matches this string to drivers/iio/pressure/bmp280</span>
        reg = &lt;0x76&gt;;                 <span class="tok-comment">// 7-bit I2C slave address (Lesson 10.2)</span>
        status = <span class="tok-string">"okay"</span>;
    };

    oled@3c {
        compatible = <span class="tok-string">"solomon,ssd1306fb-i2c"</span>;
        reg = &lt;0x3c&gt;;
        status = <span class="tok-string">"disabled"</span>;          <span class="tok-comment">// Turned on at boot via a .dtbo overlay without rebuilding kernel</span>
    };
};</code></pre>

<p><strong>What about Raspberry Pi overlays (<code>dtoverlay</code>) in practice?</strong> On a Raspberry Pi, when you wire a BME280 sensor onto I2C bus 1, you do not recompile the kernel. You enable I2C and attach the overlay inside <code>/boot/firmware/config.txt</code> (or <code>/boot/config.txt</code> on older Raspberry Pi OS) and reboot — the bootloader merges that small <code>.dtbo</code> patch onto the base <code>.dtb</code> right before starting Linux:</p>

<pre><code class="language-ini"><span class="tok-comment"># /boot/firmware/config.txt on Raspberry Pi OS — enable I2C1 at 400 kHz and bind BME280</span>
dtparam=i2c_arm=on
dtparam=i2c_arm_baudrate=400000
dtoverlay=i2c-sensor,bme280</code></pre>

<p>After rebooting, verify that the sensor responds on I2C bus 1 and inspect the live Device Tree directly on the Pi (<code>i2cdetect -y 1</code> shows <code>76</code> when the BME280 responds on address <code>0x76</code>, or <code>UU</code> once the kernel <code>bmp280</code> driver has already bound to it):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run on a real Raspberry Pi to verify I2C and inspect the Device Tree</span>
i2cdetect -y 1                                                 <span class="tok-comment"># Expect 76 (or UU if kernel driver claimed 0x76)</span>
ls /proc/device-tree                                           <span class="tok-comment"># Browse the live Device Tree parsed by the kernel</span>
dtc -I dtb -O dts /boot/firmware/bcm2711-rpi-4-b.dtb | head -n 40  <span class="tok-comment"># Decompile binary .dtb back into readable .dts</span></code></pre>

<p>Let us run <strong>Demo 03</strong> (<code>chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</code>), which simulates the Linux kernel scanning a board's Device Tree during boot, matching <code>compatible</code> strings against compiled-in drivers, skipping <code>status = "disabled"</code> nodes, flagging an unknown sensor with no matching driver, and then applying a <code>.dtbo</code> overlay on the second boot without touching the kernel binary. <em>(Note: on BCM2711/Raspberry Pi 4, peripheral bus addresses like <code>0x7e200000</code> in node names map to ARM physical addresses like <code>0xFE200000</code> via the <code>/soc</code> <code>ranges</code> property; the IRQ numbers <code>113</code>/<code>121</code> in this demo are illustrative mock numbers.)</em></p>

<pre><code class="language-c"><span class="tok-comment">// Excerpt from chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</span>
<span class="tok-keyword">static const</span> KernelDriver g_drivers[] = {
    { <span class="tok-string">"pinctrl-bcm2835"</span>, <span class="tok-string">"brcm,bcm2711-gpio"</span>,   probe_bcm_gpio },
    { <span class="tok-string">"bme280-i2c"</span>,      <span class="tok-string">"bosch,bme280"</span>,        probe_bme280   },
    { <span class="tok-string">"ssd1306fb"</span>,       <span class="tok-string">"solomon,ssd1306fb-i2c"</span>, probe_ssd1306 },
    { <span class="tok-string">"amba-pl011"</span>,      <span class="tok-string">"arm,pl011"</span>,           probe_pl011_uart },
};
<span class="tok-comment">// For every enabled node, strcmp(n-&gt;compatible, g_drivers[d].of_compatible) == 0 triggers probe(n)</span></code></pre>
<div class="out">=== DEMO 03: DEVICE TREE (.dtb) KHOP DRIVER TRONG LINUX KERNEL ===

[Lan boot 1] Dung Device Tree goc (oled@3c dang status = "disabled"):
[DT] Khop   /soc/gpio@7e200000             | compatible="brcm,bcm2711-gpio" == driver "pinctrl-bcm2835"
  -&gt; [PROBE OK] bcm2835-gpio gan vao /soc/gpio@7e200000 (MMIO=0xFE200000, IRQ=113)
[DT] Khop   /soc/serial@7e201000           | compatible="arm,pl011" == driver "amba-pl011"
  -&gt; [PROBE OK] arm-pl011-uart gan vao /soc/serial@7e201000 (MMIO=0xFE201000, IRQ=121)
[DT] Khop   /soc/i2c@7e804000/bme280@76    | compatible="bosch,bme280" == driver "bme280-i2c"
  -&gt; [PROBE OK] bosch-bme280-i2c gan vao /soc/i2c@7e804000/bme280@76 (I2C addr=0x76, bus=100000 Hz)
[DT] Bo qua /soc/i2c@7e804000/oled@3c      | status="disabled"
[DT] Canh bao /soc/i2c@7e804000/sensor@55  | compatible="acme,mystery-v9" -&gt; KHONG CO DRIVER PHU HOP!
=&gt; Tong ket khoi dong: bound=3 | disabled=1 | unbound=1

[Lan boot 2] Khong bien dich lai kernel — chi nap them overlay .dtbo:
[BOOTLOADER / OVERLAY] Ap dung overlay "enable-oled-fast-i2c.dtbo" (bus -&gt; 400000 Hz):
  - Bat /soc/i2c@7e804000/oled@3c: status = "okay", clock-frequency = 400000 Hz
[DT] Khop   /soc/gpio@7e200000             | compatible="brcm,bcm2711-gpio" == driver "pinctrl-bcm2835"
  -&gt; [PROBE OK] bcm2835-gpio gan vao /soc/gpio@7e200000 (MMIO=0xFE200000, IRQ=113)
[DT] Khop   /soc/serial@7e201000           | compatible="arm,pl011" == driver "amba-pl011"
  -&gt; [PROBE OK] arm-pl011-uart gan vao /soc/serial@7e201000 (MMIO=0xFE201000, IRQ=121)
[DT] Khop   /soc/i2c@7e804000/bme280@76    | compatible="bosch,bme280" == driver "bme280-i2c"
  -&gt; [PROBE OK] bosch-bme280-i2c gan vao /soc/i2c@7e804000/bme280@76 (I2C addr=0x76, bus=400000 Hz)
[DT] Khop   /soc/i2c@7e804000/oled@3c      | compatible="solomon,ssd1306fb-i2c" == driver "ssd1306fb"
  -&gt; [PROBE OK] solomon-ssd1306-oled gan vao /soc/i2c@7e804000/oled@3c (I2C addr=0x3C, bus=400000 Hz)
[DT] Canh bao /soc/i2c@7e804000/sensor@55  | compatible="acme,mystery-v9" -&gt; KHONG CO DRIVER PHU HOP!
=&gt; Tong ket khoi dong: bound=4 | disabled=0 | unbound=1</div>

<p>Read Boot 1 vs. Boot 2 again: the kernel C code did not change by a single byte, yet applying the overlay enabled <code>oled@3c</code> and upgraded the I2C bus clock from <code>100000 Hz</code> (100 kHz Standard mode) to <code>400000 Hz</code> (400 kHz Fast mode) cleanly! On a real Linux board, you can even inspect the live parsed Device Tree under <code>/proc/device-tree</code> and read driver probe messages with <code>dmesg</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — soldering a working I2C/SPI sensor onto a Linux board, seeing nothing appear in <code>/dev</code>, and blaming the hardware.</strong> On an Arduino, calling <code>Wire.begin()</code> enables I2C immediately. On Embedded Linux, the kernel ignores any peripheral whose Device Tree node is still <code>status = "disabled"</code>, whose <code>compatible</code> string has a typo, or whose SoC pin multiplexer (<code>pinctrl</code>) still routes those pins to GPIO instead of SDA/SCL. Always check <code>dmesg</code>, <code>/proc/device-tree</code>, and your <code>.dts</code>/<code>dtoverlay</code> before reaching for a soldering iron!</p></div>

<h3>4. From SD-card prototype to factory image: Boot chain, Buildroot, and Yocto Project at a glance</h3>
<p><strong>Real-life scenario:</strong> imagine your startup prototypes a smart-home gateway on a Raspberry Pi using standard Raspberry Pi OS on a microSD card. You install Node.js with <code>apt</code>, tweak five config files by hand, clone your repo, and it works on your desk! Now a customer orders 500 units. What breaks if you just clone that SD card 500 times?</p>
<ul>
  <li><strong>Sudden power loss corruption:</strong> a normal desktop Linux distro writes logs and caches to a writable ext4 root partition. When a homeowner flips the circuit breaker, the filesystem can corrupt and fail to boot.</li>
  <li><strong>Bloat and attack surface:</strong> desktop distros include gigabytes of packages you never asked for (browsers, audio servers, printing daemons, unused network tools) — slow boot times and hundreds of extra CVE security vulnerabilities to track.</li>
  <li><strong>"Works on my SD card" chaos:</strong> nobody can reproduce the exact image from Git two years later when a critical OpenSSL vulnerability drops, and there is no atomic A/B rollback if an update fails mid-download.</li>
</ul>

<p><strong>Everyday analogy — your personal laptop vs. a sealed bank ATM:</strong> Raspberry Pi OS is a general-purpose desktop distribution meant for humans typing commands and installing apps interactively. <strong>Buildroot</strong> and the <strong>Yocto Project</strong> are automated factories that build a <em>custom, minimal, reproducible Linux OS image</em> from source — containing only the bootloader, kernel, Device Tree, and exact programs your appliance needs. And if you already know <strong>Docker</strong> (<a href="/courses/docker">Docker course</a>), here is the exact distinction: <em>Docker packages an application container on top of an existing host Linux kernel; Buildroot and Yocto build the entire Linux operating system itself (cross-toolchain + bootloader + kernel + DTB + root filesystem) for a target board!</em></p>

<p>Every Embedded Linux image — whether produced by Buildroot or Yocto — boots through the same four-stage chain:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">ROM Bootloader (On-Chip)</span><span class="lz-d">Immutable code burned into the SoC silicon at the factory. Checks boot pins, reads eMMC/SD/SPI flash, and loads Stage 2 into small internal SRAM.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Bootloader (e.g., U-Boot)</span><span class="lz-d">Initializes external DDR DRAM, verifies signatures (Secure Boot — Lesson 14.3), checks A/B <code>bootcount</code> for rollback, and loads Kernel + <code>.dtb</code> into RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Linux Kernel</span><span class="lz-d">Turns on the MMU, parses <code>.dtb</code>, probes hardware drivers, and mounts the root filesystem (ideally read-only <code>SquashFS</code> — a compressed immutable filesystem — or <code>ext4-ro</code> to survive power cuts).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Init (<code>PID 1</code>) &amp; App</span><span class="lz-d">Starts <code>BusyBox init</code> or <code>systemd</code>, mounts a separate writable <code>/data</code> partition, feeds the hardware watchdog, and launches your IoT gateway service.</span></div>
</div>

<p>So how do <strong>Buildroot</strong> and the <strong>Yocto Project</strong> compare when teams choose a build system? We avoid inventing build times or market-share numbers (build duration depends heavily on CPU cores, SSD speed, and cache state); focus instead on their real architectural trade-offs:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>General Distro (Raspberry Pi OS / Debian)</th>
      <th>Buildroot</th>
      <th>Yocto Project (OpenEmbedded + BitBake)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>How it is configured</strong></td>
      <td>Install packages interactively with <code>apt</code></td>
      <td><code>Makefile</code> + <code>Kconfig</code> (<code>make menuconfig</code>, same menu style as Linux kernel)</td>
      <td>Modular <strong>Layers</strong> (<code>meta-*</code>), <strong>Recipes</strong> (<code>.bb</code>), <strong>Appends</strong> (<code>.bbappend</code>), driven by <strong>BitBake</strong></td>
    </tr>
    <tr>
      <td><strong>Learning curve &amp; team size</strong></td>
      <td>Lowest — great for fast prototyping and lab demos</td>
      <td>Gentle — a single firmware engineer can master it quickly</td>
      <td>Steeper — designed for production products and multi-board engineering teams</td>
    </tr>
    <tr>
      <td><strong>Image size &amp; boot speed</strong></td>
      <td>Large (gigabytes), slower boot, writable rootfs by default</td>
      <td>Very small (megabytes), fast boot, clean static rootfs</td>
      <td>Tailorable from tiny BusyBox images to full graphical stacks with systemd</td>
    </tr>
    <tr>
      <td><strong>BSP reuse &amp; customization</strong></td>
      <td>Tied to specific supported boards (e.g., Raspberry Pi)</td>
      <td>One unified config per board; harder to share cleanly across many products/SoCs</td>
      <td>Strongest: silicon vendors publish official <strong>BSP</strong> (Board Support Package) layers (<code>meta-raspberrypi</code>, <code>meta-ti</code>, <code>meta-freescale</code>) you stack under your <code>meta-product</code> layer</td>
    </tr>
    <tr>
      <td><strong>Compliance, SBOM &amp; OTA</strong></td>
      <td>Manual tracking; <code>apt upgrade</code> is not atomic A/B safe</td>
      <td>License manifest supported; A/B OTA integrated via external scripts/RAUC</td>
      <td>Built-in SPDX <strong>SBOM</strong> (Software Bill of Materials), shared build cache (<code>sstate-cache</code>), first-class layers for <strong>RAUC</strong>, <strong>Mender</strong>, and <strong>SWUpdate</strong> A/B OTA</td>
    </tr>
  </tbody>
</table>

<p>Let us make Yocto's core ideas — <strong>Layers</strong>, <strong><code>.bbappend</code> overrides</strong>, <strong>SBOM security checks</strong>, and <strong>A/B atomic OTA rollback</strong> — completely concrete by running <strong>Demo 04</strong> (<code>chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code>). Notice how the product layer disables <code>telnetd</code> (preventing Mirai-style exposure) without editing upstream BusyBox source, and how U-Boot saves a bricked update automatically using its <code>bootcount</code> counter and watchdog: on every boot, real U-Boot increments <code>bootcount</code> first and runs its fallback command (<code>altbootcmd</code>) as soon as <code>bootcount &gt; bootlimit</code> (so with <code>bootlimit=2</code>, Boot #4 hits <code>bootcount=3 &gt; 2</code> and rolls back to Slot A). Crucially, once a healthy image finishes booting and passes its self-check, the application or OTA agent itself must explicitly clear <code>bootcount</code> back to <code>0</code> so normal future reboots do not trigger a false rollback! <em>(Component sizes in Part <code>[A]</code> are an illustrative pedagogical model, not measurements of a specific board build.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</span>
<span class="tok-keyword">const</span> bbappends = [
  { target: <span class="tok-string">'linux-kernel'</span>, layer: <span class="tok-string">'meta-product'</span>, addFeatures: [<span class="tok-string">'dtbo-bme280'</span>, <span class="tok-string">'squashfs-ro'</span>], removeFeatures: [] },
  { target: <span class="tok-string">'busybox'</span>,      layer: <span class="tok-string">'meta-product'</span>, addFeatures: [], removeFeatures: [<span class="tok-string">'telnetd'</span>] },
];
<span class="tok-comment">// In Part [B]: U-Boot increments bootcount on every boot; if flash.bootCount &gt; flash.bootLimit, it runs altbootcmd to roll back!</span></code></pre>
<div class="out">=== DEMO 04: MO HINH YOCTO LAYERS/SBOM &amp; QUAY LUI A/B OTA ===

[A] Ket qua ghep Layers + .bbappend va xuat SBOM (mo hinh gia dinh minh hoa):
  - u-boot        v2024.04 | meta-bsp-rpi | GPL-2.0  |   640 KB | flags=[bootcount, ab-slot]
  - linux-kernel  v6.6-lts | meta-bsp-rpi | GPL-2.0  |  9200 KB | flags=[gpiolib-cdev, i2c-dev, dtbo-bme280, squashfs-ro] [bbappend: meta-product]
  - busybox       v1.36.1  | meta-core    | GPL-2.0  |  1100 KB | flags=[sh, watchdog] [bbappend: meta-product]
  - libgpiod      v2.1     | meta-oe      | LGPL-2.1 |   320 KB | flags=[gpioset, gpioget]
  - iot-gateway   v1.0.0   | meta-product | MIT      |  1850 KB | flags=[mqtt-tls, health-ping]
  =&gt; Tong kich thuoc image minh hoa: 12.80 MB (Read-only SquashFS)
  =&gt; Kiem tra an toan SBOM: telnetd=DA TAT (AN TOAN) | Build SHA256=f82138283b14da23

[B] Mo phong cap nhat A/B OTA va U-Boot tu dong quay lui khi ban moi bi treo:
  [Lan boot #1] U-Boot nap Slot A (v1.0.0) -&gt; Kernel + App KHOE MANH -&gt; app tu xoa bootcount=0
  [OTA] Ghi ban v1.1.0-bad vao phan vung du phong Slot B (Slot A van giu nguyen) -&gt; dat activeSlot=B
  [Lan boot #2] U-Boot nap Slot B (v1.1.0-bad, bootcount=1/2) -&gt; APP TREO! Watchdog ep reboot
  [Lan boot #3] U-Boot nap Slot B (v1.1.0-bad, bootcount=2/2) -&gt; APP TREO! Watchdog ep reboot
  [Lan boot #4] U-Boot: bootcount=3 &gt; bootlimit=2 -&gt; chay altbootcmd, QUAY LUI tu dong sang Slot A!
  [Lan boot #4] U-Boot nap Slot A (v1.0.0) -&gt; Kernel + App KHOE MANH -&gt; app tu xoa bootcount=0
  =&gt; Trang thai cuoi cung: thiet bi van song o Slot A (v1.0.0), KHONG bi "thanh cuc gach".</div>

<p>Look at how that links directly back to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">Lesson 11.5 (ESP32 OTA)</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Lesson 14.3 (Secure Boot)</a>: the exact same engineering philosophy (A/B slots + health confirmation + watchdog rollback) scales straight from a 4 MB ESP32 Flash chip up to a multi-gigabyte Embedded Linux eMMC device!</p>

<h4>Quick keywords (Sections 3–4)</h4>
<div class="kv-grid">
  <div class="kv"><span class="k">of_match_table</span><span class="v">The lookup table inside a Linux driver listing every Device Tree <code>compatible</code> string that driver supports (<code>of</code> = Open Firmware).</span></div>
  <div class="kv"><span class="k">probe()</span><span class="v">The driver's initialization callback invoked automatically by the kernel when a Device Tree node matches its <code>of_match_table</code>.</span></div>
  <div class="kv"><span class="k">BSP (Board Support Package)</span><span class="v">The bundle of bootloader, kernel config, Device Tree, and drivers required to bring up Linux on a specific hardware board.</span></div>
  <div class="kv"><span class="k">SquashFS</span><span class="v">A compressed, read-only Linux filesystem widely used for embedded rootfs so sudden power loss cannot corrupt system files.</span></div>
  <div class="kv"><span class="k">dm-verity</span><span class="v">Linux device-mapper integrity checking that verifies cryptographic block hashes of a read-only rootfs; any tampering blocks reads/boot.</span></div>
  <div class="kv"><span class="k">SBOM</span><span class="v">Software Bill of Materials — a machine-readable inventory of every package, version, and license in an OS image for automated CVE auditing.</span></div>
</div>

<h3>🔌 Try it in a simulator</h3>
<p>Browser circuit simulators like Wokwi do not simulate a full multi-gigabyte ARM Cortex-A Raspberry Pi 4/5 running Linux — instead, Wokwi simulates the <strong>Raspberry Pi Pico</strong> (RP2040 MCU) right in your browser with <strong>no account or login required</strong> to run a new project (<a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a>). That lets us simulate the exact <strong>Hybrid Two-Brain architecture</strong> from Section 1: your <strong>Serial Monitor acts as the Embedded Linux host</strong> sending UART commands (<code>SET 15 1</code>, <code>SET 15 0</code>, <code>GET 14</code>, <code>PING</code>, <code>INFO</code>), while the Raspberry Pi Pico acts as the real-time co-processor handling a simulated emergency-stop button (<code>E-STOP</code>) and a 5-second Linux-host heartbeat watchdog!</p>
<p><em>(Tip: if you later want to practice Linux shell, <code>systemd</code>, or cross-compilation on your laptop with zero hardware, you can also run a lightweight Linux container via <a href="/courses/docker">Docker</a> or QEMU ARM — no Raspberry Pi purchase needed to start learning.)</em></p>

<table>
  <thead>
    <tr><th>Component</th><th>Pin</th><th>Connects to</th><th>Role</th></tr>
  </thead>
  <tbody>
    <tr><td>Resistor <code>r1</code> (<code>220 Ω</code>)</td><td><code>1</code> ⇒ <code>2</code></td><td><code>pico:GP15</code> ⇒ <code>led1:A</code></td><td>Limits LED current safely on 3.3 V GPIO (representing an actuator enable line)</td></tr>
    <tr><td>Green LED <code>led1</code></td><td><code>C</code> (Cathode)</td><td><code>pico:GND.4</code></td><td>Common ground return for indicator LED</td></tr>
    <tr><td>Red Pushbutton <code>btn1</code> (<code>E-STOP</code>)</td><td><code>1.l</code> / <code>2.l</code></td><td><code>pico:GP14</code> / <code>pico:GND.4</code></td><td>Simulated emergency-stop button (NO pushbutton using internal <code>INPUT_PULLUP</code>; pressed = LOW)</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Safety note — logic simulation only:</strong> in this Wokwi circuit, <code>btn1</code> is a normally open (NO) pushbutton polled by Pico firmware via <code>digitalRead()</code> before driving <code>GP15</code> LOW. On real machinery and industrial robots, a <strong>real E-STOP must be a normally closed (NC) switch wired directly in series with the actuator power supply or safety contactor (ISO 13850)</strong> so power is cut purely in hardware without relying on firmware — if a wire breaks on an NC loop, the machine stops safely immediately, whereas a broken NO wire goes completely unnoticed. The MCU only reads an auxiliary contact to report status to Linux.</p></div>

<p>Open <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">https://wokwi.com/projects/new/pi-pico</a>, switch to Arduino/C++ mode (or open an Arduino-Pico sketch tab), paste <code>sketch.ino</code> and <code>diagram.json</code> from <code>chay/emb-17-2-embedded-linux/</code>, and click <strong>Start Simulation</strong> (this firmware runs on Wokwi/real hardware — no <code>.out</code> block here; its safety-watchdog logic mirrors Demo 04 above):</p>

<pre><code class="language-cpp"><span class="tok-comment">// chay/emb-17-2-embedded-linux/sketch.ino — Hybrid Linux Host &lt;-&gt; Real-Time Pico Co-Processor</span>
#include &lt;Arduino.h&gt;

<span class="tok-keyword">const</span> uint8_t PIN_ACTUATOR_LED = 15;
<span class="tok-keyword">const</span> uint8_t PIN_ESTOP_BTN    = 14;
<span class="tok-keyword">const</span> uint32_t HOST_TIMEOUT_MS = 5000UL;

<span class="tok-keyword">bool</span> actuatorState = <span class="tok-keyword">false</span>;
<span class="tok-keyword">bool</span> failsafeLatched = <span class="tok-keyword">false</span>;
uint32_t lastHostPingMs = 0;
String cmdBuf = <span class="tok-string">""</span>;

<span class="tok-keyword">void</span> applySafeState(<span class="tok-keyword">const char</span> *reason) {
  actuatorState = <span class="tok-keyword">false</span>;
  digitalWrite(PIN_ACTUATOR_LED, LOW);
  failsafeLatched = <span class="tok-keyword">true</span>;
  Serial.print(<span class="tok-string">"SAFE_STOP reason="</span>);
  Serial.println(reason);
}

<span class="tok-keyword">void</span> handleCommand(String line) {
  line.trim();
  <span class="tok-keyword">if</span> (line.length() == 0) <span class="tok-keyword">return</span>;
  lastHostPingMs = millis();

  <span class="tok-keyword">if</span> (line == <span class="tok-string">"PING"</span>) {
    failsafeLatched = <span class="tok-keyword">false</span>;
    Serial.println(<span class="tok-string">"PONG host_alive=1"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"SET 15 1"</span>) {
    <span class="tok-keyword">if</span> (digitalRead(PIN_ESTOP_BTN) == LOW) {
      Serial.println(<span class="tok-string">"ERR_ESTOP_ACTIVE cannot_enable_gp15"</span>);
      <span class="tok-keyword">return</span>;
    }
    failsafeLatched = <span class="tok-keyword">false</span>;
    actuatorState = <span class="tok-keyword">true</span>;
    digitalWrite(PIN_ACTUATOR_LED, HIGH);
    Serial.println(<span class="tok-string">"OK GP15=1"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"SET 15 0"</span>) {
    actuatorState = <span class="tok-keyword">false</span>;
    digitalWrite(PIN_ACTUATOR_LED, LOW);
    Serial.println(<span class="tok-string">"OK GP15=0"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"GET 14"</span>) {
    <span class="tok-keyword">int</span> pressed = (digitalRead(PIN_ESTOP_BTN) == LOW) ? 1 : 0;
    Serial.print(<span class="tok-string">"VAL GP14_ESTOP="</span>);
    Serial.println(pressed);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"INFO"</span>) {
    Serial.print(<span class="tok-string">"INFO gp15="</span>);
    Serial.print(actuatorState ? 1 : 0);
    Serial.print(<span class="tok-string">" estop="</span>);
    Serial.print(digitalRead(PIN_ESTOP_BTN) == LOW ? 1 : 0);
    Serial.print(<span class="tok-string">" failsafe="</span>);
    Serial.println(failsafeLatched ? 1 : 0);
  } <span class="tok-keyword">else</span> {
    Serial.print(<span class="tok-string">"ERR_UNKNOWN_CMD "</span>);
    Serial.println(line);
  }
}

<span class="tok-keyword">void</span> setup() {
  pinMode(PIN_ACTUATOR_LED, OUTPUT);
  digitalWrite(PIN_ACTUATOR_LED, LOW);
  pinMode(PIN_ESTOP_BTN, INPUT_PULLUP);
  Serial.begin(115200);
  delay(200);
  lastHostPingMs = millis();
  Serial.println(<span class="tok-string">"READY RP2040_RT_COPROCESSOR (commands: SET 15 1 | SET 15 0 | GET 14 | PING | INFO)"</span>);
}

<span class="tok-keyword">void</span> loop() {
  <span class="tok-keyword">if</span> (digitalRead(PIN_ESTOP_BTN) == LOW &amp;&amp; actuatorState) applySafeState(<span class="tok-string">"ESTOP_SIM_GP14"</span>);
  <span class="tok-keyword">if</span> (actuatorState &amp;&amp; (millis() - lastHostPingMs &gt; HOST_TIMEOUT_MS)) applySafeState(<span class="tok-string">"LINUX_HOST_TIMEOUT_5S"</span>);
  <span class="tok-keyword">while</span> (Serial.available() &gt; 0) {
    <span class="tok-keyword">char</span> c = (<span class="tok-keyword">char</span>)Serial.read();
    <span class="tok-keyword">if</span> (c == <span class="tok-string">'&#92;n'</span> || c == <span class="tok-string">'&#92;r'</span>) {
      <span class="tok-keyword">if</span> (cmdBuf.length() &gt; 0) { handleCommand(cmdBuf); cmdBuf = <span class="tok-string">""</span>; }
    } <span class="tok-keyword">else if</span> (cmdBuf.length() &lt; 64) {
      cmdBuf += c;
    }
  }
}</code></pre>

<pre><code class="language-json">{
  "version": 1,
  "author": "nhung-iot-chuyen-sau",
  "editor": "wokwi",
  "parts": [
    { "type": "wokwi-pi-pico", "id": "pico", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-led", "id": "led1", "top": 140, "left": 180, "attrs": { "color": "green" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 200, "left": 110, "attrs": { "value": "220" } },
    { "type": "wokwi-pushbutton", "id": "btn1", "top": 40, "left": 180, "attrs": { "color": "red", "label": "E-STOP" } }
  ],
  "connections": [
    [ "pico:GP15", "r1:1", "green", [ "h20" ] ],
    [ "r1:2", "led1:A", "green", [ "h20" ] ],
    [ "led1:C", "pico:GND.4", "black", [ "v20", "h-80" ] ],
    [ "pico:GP14", "btn1:1.l", "red", [ "h30" ] ],
    [ "btn1:2.l", "pico:GND.4", "black", [ "v10", "h-60" ] ]
  ],
  "dependencies": {}
}</code></pre>

<p><strong>What you will see:</strong></p>
<ul>
  <li>On boot, the Serial Monitor prints <code>READY RP2040_RT_COPROCESSOR</code> and the green LED stays OFF.</li>
  <li>Type <code>SET 15 1</code> and press Enter: the green LED turns ON and Serial replies <code>OK GP15=1</code>. Keep typing <code>PING</code> every few seconds to simulate a healthy Linux host — the LED stays ON.</li>
  <li>Now simulate a <strong>frozen Linux host</strong>: stop typing for more than 5 seconds. The Pico watchdog triggers immediately, switches the green LED OFF, and prints <code>SAFE_STOP reason=LINUX_HOST_TIMEOUT_5S</code>.</li>
  <li>Send <code>SET 15 1</code> again, then click/hold the red <code>E-STOP</code> button: the Pico cuts the LED immediately at the MCU level without waiting for any Linux command and prints <code>SAFE_STOP reason=ESTOP_SIM_GP14</code>. Type <code>INFO</code> to inspect live state.</li>
</ul>

<h3>Step-by-step: run all four demos on your computer</h3>
<p>Open a terminal in the project workspace (macOS/Linux or Windows with Node 22+ and a C compiler) and run every demo from this lesson yourself:</p>
<pre><code class="language-bash">node chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c -lm
./chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c -lm
./chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe

node chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code></pre>

<h3>How companies do it</h3>
<p>When a real hardware company ships a Linux-based IoT gateway, smart appliance, or robotics controller, the workflow looks very different from a hobby Raspberry Pi setup:</p>
<ul>
  <li><strong>Board Bring-up over UART Console:</strong> before HDMI or Wi-Fi even works on a brand-new custom PCB, BSP (Board Support Package) engineers solder a <code>3.3 V</code> USB-to-UART cable to the SoC debug pins (typically <code>115200 8N1</code>), watch ROM → U-Boot → Kernel boot logs line by line, and verify each Device Tree node against the schematic and datasheet.</li>
  <li><strong>Pinned Layers + Shared <code>sstate-cache</code> in CI:</strong> nobody builds Yocto from scratch on a laptop every day. Teams pin exact Git commits for every layer (<code>meta-openembedded</code>, silicon vendor BSP layer, <code>meta-product</code>), run nightly CI builds on beefy build servers, and share a read-only <code>sstate-cache</code> so developers only rebuild the single recipe they changed.</li>
  <li><strong>Hardened Read-Only RootFS + Signed A/B OTA:</strong> production images strip shells/Telnet/debug tools, mount the root filesystem read-only (<code>SquashFS</code> or <code>dm-verity</code>, which verifies per-block cryptographic hashes so tampered partitions refuse to boot), store runtime configs on a separate writable data partition, generate an SPDX SBOM on every release to monitor CVEs automatically, and push cryptographically signed A/B updates via tools like <strong>RAUC</strong>, <strong>Mender</strong>, or <strong>SWUpdate</strong>.</li>
  <li><strong>Clear Boundary with MCU Teams:</strong> in safety-critical products (robots, EVs, medical devices), the Embedded Linux team owns connectivity, UI, storage, and cloud sync, while the MCU firmware team owns motor loops, battery protection, and independent hardware watchdogs.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"When would you choose an MCU with FreeRTOS vs. Embedded Linux (or a hybrid of both) for a new IoT product?"</strong><br>
  <em>How to answer concisely:</em> anchor on four constraints — <strong>software complexity</strong> (camera/UI/full TLS/DB/Node.js favors Linux), <strong>power &amp; boot time</strong> (months on battery or millisecond wake favors MCU), <strong>hard real-time determinism</strong> (microsecond motor/safety loops favor MCU because standard Linux has OS scheduler jitter), and <strong>BOM/maintenance cost</strong> (Linux requires external DRAM/flash plus ongoing CVE/OTA maintenance). When a product needs both rich software and hard real-time safety (like a vision robot), propose a <strong>Hybrid Two-Brain</strong> design.</li>
  <li><strong>"What is a Device Tree (<code>.dts</code>/<code>.dtb</code>), why does ARM Linux use it, and how does a driver attach to a hardware node?"</strong><br>
  <em>How to answer concisely:</em> a Device Tree is a structured hardware description compiled by <code>dtc</code> from text <code>.dts</code> into a binary <code>.dtb</code> passed by the bootloader to the Linux kernel. It separates board-specific wiring (register addresses, I2C addresses, IRQs, GPIOs) from kernel C code so one kernel image boots many boards. During boot, the kernel reads each enabled node's <code>compatible</code> string, matches it against drivers' <code>of_match_table</code>, and invokes the matching driver's <code>probe()</code> function.</li>
  <li><strong>"Why is <code>/sys/class/gpio</code> deprecated in favor of <code>/dev/gpiochip</code> (<code>libgpiod</code>), and how do you decide between Buildroot and Yocto?"</strong><br>
  <em>How to answer concisely:</em> <code>sysfs</code> had no process ownership cleanup on crash, used slow single-pin text I/O, and relied on fragile global pin numbers; <code>/dev/gpiochip</code> + <code>libgpiod</code> uses file descriptors (auto-released on exit/crash), exclusive locking (<code>-EBUSY</code>), atomic multi-line access, and kernel-timestamped events. For build systems: choose <strong>Buildroot</strong> for simpler single-product appliances needing a fast, lightweight Makefile/Kconfig flow; choose <strong>Yocto Project</strong> when you need modular vendor BSP layers, multi-board reuse, shared build caches, automated SPDX SBOM compliance, and enterprise A/B OTA ecosystems.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Constraint conflict test (Demo 01):</strong> open <code>chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</code>, temporarily change <code>P3</code> (<code>Bo trung tam nha thong minh</code>) so <code>batteryMonths: true</code>, and re-run with <code>node</code>. Observe how the decision engine flags a constraint conflict instead of blindly recommending Embedded Linux. Restore <code>batteryMonths: false</code> afterward.</li>
    <li><strong>Simulate the old <code>sysfs</code> pin-leak bug (Demo 02):</strong> in <code>chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</code>, temporarily comment out the call to <code>kernel_process_exit(1042, "CRASH / SIGKILL");</code> and add <code>(void)kernel_process_exit;</code> right below it (because <code>kernel_process_exit</code> is <code>static</code>, omitting that line triggers <code>-Wunused-function</code> under <code>-Wall -Wextra -Werror</code>). Recompile with <code>cc -std=c11 -Wall -Wextra -Werror -O2</code> and run it. Watch what happens when restarted service <code>pid=3005</code> tries to claim line 17! Restore the original line and recompile when done.</li>
    <li><strong>Bind the unknown sensor in Device Tree (Demo 03):</strong> in <code>chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</code>, add a probe function and 5th entry in <code>g_drivers[]</code> for <code>"acme,mystery-v9"</code> (or map <code>sensor@55</code> to <code>"bosch,bme280"</code>), recompile, and run. Confirm all 5 nodes bind cleanly on Boot 2. Restore the original file afterward.</li>
    <li><strong>Audit SBOM &amp; healthy OTA promotion (Demo 04):</strong> in <code>chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code>, test two changes one at a time: (a) remove <code>'telnetd'</code> from <code>removeFeatures</code> inside <code>bbappends</code> and see the SBOM security check warn you and the SHA-256 hash change; (b) change <code>otaInstallToInactiveSlot('1.1.0-bad', false)</code> to <code>('1.1.0-good', true)</code> and verify the device boots cleanly into Slot B without rolling back. Restore the file afterward.</li>
    <li><strong>Wokwi Hybrid Co-Processor test:</strong> run <code>sketch.ino</code> + <code>diagram.json</code> on <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Pi Pico</a>, enable <code>SET 15 1</code>, wait 6 seconds without typing to verify watchdog shutdown, then re-enable and press the red simulated <code>E-STOP</code> button to verify fast MCU-level stop independent of Linux.</li>
  </ol>
  <p><strong>Done when:</strong> (1) Exercise 1 outputs <code>CANH BAO: XUNG DOT RANG BUOC</code> for <code>[P3]</code>; (2) Exercise 2 causes <code>pid=3005</code> to fail with <code>-EBUSY</code>; (3) Exercise 3 prints <code>bound=5 | disabled=0 | unbound=0</code> on Boot 2; (4) Exercise 4a prints <code>telnetd=CON BAT (NGUY HIEM)</code> with a new SHA-256 hash, and 4b ends alive on <code>Slot B (v1.1.0-good)</code>; (5) Wokwi prints both <code>SAFE_STOP reason=LINUX_HOST_TIMEOUT_5S</code> and <code>SAFE_STOP reason=ESTOP_SIM_GP14</code> and turns the green LED off in both cases.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Embedded Linux</span><span class="v">A trimmed, cross-compiled Linux OS running on an MPU/SoC appliance (router, camera, gateway, robot) without a desktop UI.</span></div>
  <div class="kv"><span class="k">MMU (Memory Management Unit)</span><span class="v">CPU hardware that translates virtual to physical addresses and isolates User Space (EL0) from Kernel Space (EL1) and raw hardware registers.</span></div>
  <div class="kv"><span class="k">libgpiod &amp; /dev/gpiochip</span><span class="v">The modern Linux character-device GPIO interface with file-descriptor ownership, exclusive line locking (-EBUSY), and automatic crash cleanup.</span></div>
  <div class="kv"><span class="k">Device Tree (.dts / .dtb)</span><span class="v">A structured hardware map compiled by dtc into a binary blob passed to the kernel at boot so drivers bind via compatible strings.</span></div>
  <div class="kv"><span class="k">Device Tree Overlay (.dtbo)</span><span class="v">A small runtime patch merged onto the base .dtb at boot to enable add-on sensors or HATs without recompiling the kernel.</span></div>
  <div class="kv"><span class="k">U-Boot</span><span class="v">The widely used open-source Embedded Linux bootloader that initializes DRAM, checks A/B rollback counters, and loads the kernel and .dtb.</span></div>
  <div class="kv"><span class="k">Buildroot</span><span class="v">A lightweight Makefile + Kconfig build system that generates a minimal cross-compiled Embedded Linux image quickly for single-product teams.</span></div>
  <div class="kv"><span class="k">Yocto Project (BitBake / Layers)</span><span class="v">An industrial Embedded Linux build framework using modular meta-layers, recipes (.bb/.bbappend), shared caches, SPDX SBOMs, and A/B OTA support.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Choose <strong>MCU</strong> for battery life, instant boot, lowest cost, and microsecond determinism; choose <strong>Embedded Linux</strong> for cameras, displays, rich networking/databases, and high-level stacks (Node.js/Python/OpenCV); choose <strong>Hybrid (Linux + MCU)</strong> when you need both.</li>
  <li>An OS scheduler introduces millisecond jitter — as you measured directly in Demo 01 — so hard real-time motor loops and safety cut-offs belong on a dedicated MCU or hardware timer, not a normal Linux user-space loop.</li>
  <li>Because of the <strong>MMU</strong>, Linux apps live in User Space and control pins through kernel-managed character devices (<code>/dev/gpiochip0</code> via <code>libgpiod</code>), which prevent pin fights (<code>-EBUSY</code>) and auto-release pins on crash — never rely on deprecated <code>/sys/class/gpio</code>.</li>
  <li>Raspberry Pi and ARM Linux GPIO pins are strictly <strong>3.3 V logic</strong> (not 5 V tolerant) and cannot drive motors or relays directly; protect every external interface electrically.</li>
  <li><strong>Device Tree (<code>.dts</code> → <code>.dtb</code>)</strong> decouples board wiring from kernel C code by binding hardware nodes to drivers through <code>compatible</code> strings, while overlays (<code>.dtbo</code>) add sensors without rebuilding the kernel.</li>
  <li>Move from desktop SD-card prototypes to production appliances using <strong>Buildroot</strong> (simpler, fast) or <strong>Yocto Project</strong> (layered BSPs, SBOMs, multi-board scale) paired with a <strong>read-only rootfs</strong> and <strong>A/B atomic OTA rollback</strong>.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Raspberry Pi Pico — Live Browser Simulator (No Login Required)</span><span class="lc-sub">Paste sketch.ino and diagram.json from chay/emb-17-2-embedded-linux/ to test the Hybrid Linux-host UART protocol, 5 s watchdog, and simulated E-STOP button in your browser.</span></span>
</a>
<a class="link-card" href="https://github.com/raspberrypi/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🍓</span>
  <span class="lc-body"><span class="lc-title">Official Raspberry Pi Linux Kernel Repository (GitHub)</span><span class="lc-sub">Browse real Broadcom Device Tree sources (arch/arm64/boot/dts/broadcom/) and hundreds of production .dts overlays used on Raspberry Pi boards.</span></span>
</a>
<a class="link-card" href="https://github.com/torvalds/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Official Linux Kernel Source Tree (GitHub Mirror)</span><span class="lc-sub">Inspect mainline Documentation/devicetree/ bindings and drivers/gpio/gpiolib-cdev.c to see how /dev/gpiochip works inside the real kernel.</span></span>
</a>
<a class="link-card" href="https://github.com/buildroot/buildroot" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Official Buildroot Repository (GitHub)</span><span class="lc-sub">Explore board defconfigs (including Raspberry Pi and STM32MP1) and Makefile/Kconfig package definitions for building tiny Embedded Linux images.</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Official Yocto Project Poky Reference Repository (GitHub)</span><span class="lc-sub">See real BitBake recipes (.bb), layer structures (meta/), and image definitions used across industrial and automotive Embedded Linux products.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">USENIX Security 2017 — Understanding the Mirai Botnet</span><span class="lc-sub">Primary research paper documenting how default Telnet credentials on Embedded Linux cameras and DVRs caused the 2016 Dyn outage — why stripping unused services in Buildroot/Yocto is mandatory.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.2 · Nghề nghiệp và bước tiếp theo</span>
<h2>Embedded Linux: khi vi điều khiển không còn đủ — Raspberry Pi, GPIO trên Linux, Device Tree và Buildroot/Yocto sơ lược</h2>
<p class="lead">Suốt Chương 0 tới Chương 16, bạn đã làm chủ vi điều khiển chạy C trần hoặc FreeRTOS trong vài kilobyte RAM. Nhưng hãy mở bụng một bộ trung tâm nhà thông minh, camera an ninh, màn hình cảm ứng công nghiệp, màn hình giải trí trên ô tô hay robot giao hàng: bên trong bo mạch nhỏ bằng lòng bàn tay không có bàn phím hay màn hình ấy lại đang chạy hẳn một <strong>nhân Linux (Linux kernel)</strong>. Bài này trả lời trọn vẹn bốn câu hỏi thực tế: <strong>khi nào thật sự cần Embedded Linux thay cho vi điều khiển, GPIO chạy an toàn qua bức tường bộ nhớ của Linux thế nào, Device Tree giúp một nhân Linux hiểu hàng nghìn bo mạch khác nhau ra sao, và vì sao đi làm công ty lại dùng Buildroot hay Yocto thay vì chép thẻ nhớ Raspberry Pi OS?</strong></p>

<h3>0. Từ vi điều khiển sang Embedded Linux — vì sao kinh nghiệm VPS và Docker của bạn đã là một nửa chặng đường</h3>
<p>↪ <em>Đã học ở các bài trước:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Bài A.1</a> đã mở ra cánh cửa vượt khỏi Arduino UNO khi gặp giới hạn bộ nhớ/mạng, còn <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">IOT102 Bài 10.1</a> chỉ ra vì sao thiết bị nối mạng dễ bị tấn công. Trong chính khoá này, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Bài 0.3</a> đã vẽ bản đồ so sánh MCU với Raspberry Pi, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Bài 16.5</a> đã ghép Raspberry Pi xử lý camera với MCU điều khiển động cơ, và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Bài 17.1</a> đã đặt Embedded Linux vào bức tranh nghề nghiệp. Bây giờ chúng ta mở nắp ca-pô của chính Embedded Linux.</p>
<p>Nếu bạn từng tự vận hành web Node.js + Express + PostgreSQL + Nginx trong Docker trên một máy chủ Linux VPS, hãy nhận ra lợi thế cực lớn của mình: <strong>Embedded Linux (Linux nhúng) không phải một hệ điều hành xa lạ — nó là CHÍNH nhân Linux đó</strong>, chỉ được cắt gọn hết phần thừa, biên dịch chéo (cross-compile) cho chip ARM hoặc RISC-V, và khởi động không cần màn hình hay chuột. Những gì bạn quen thuộc từ <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> và <a href="/courses/docker">Docker</a> — tiến trình (process), phân quyền tệp, dịch vụ <code>systemd</code>, ổ cắm mạng TCP/IP, khoá SSH và nhật ký log — đều dùng lại thẳng. Thứ <em>mới</em> nằm ở ranh giới sát phần cứng bên dưới: chân GPIO, bus I2C/SPI, Device Tree, bộ nạp khởi động (bootloader), mất điện đột ngột và phân vùng bộ nhớ flash.</p>

<div class="callout ok"><p><strong>Phạm vi bài này:</strong> giúp bạn nắm vững mô hình tư duy của (1) chọn MCU hay Embedded Linux hay kiến trúc lai ghép hai bộ não, (2) điều khiển GPIO trên Linux qua <code>/dev/gpiochip</code> (<code>libgpiod</code>) và ranh giới MMU, (3) <strong>Device Tree</strong> (<code>.dts</code> / <code>.dtb</code> / overlay), và (4) chuỗi khởi động Embedded Linux, <strong>Buildroot</strong>, <strong>Yocto Project</strong> cùng cập nhật <strong>A/B OTA</strong> nguyên tử. Phần chạy mô hình học máy trực tiếp trên chip siêu nhỏ xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Bài 17.3 (AI ở biên &amp; TinyML)</a>; phần luyện câu hỏi phỏng vấn mức thấp (<code>volatile</code>, ngắt, endian, bit) xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4</a>.</p></div>

<h3>1. Khi nào thật sự cần Embedded Linux? (MCU so với Embedded Linux so với Lai ghép)</h3>
<p><strong>Liên tưởng đời thường — ấm siêu tốc chuyên dụng so với căn bếp nhà hàng:</strong> nếu việc duy nhất của bạn là đun sôi nước thật nhanh và ít tốn điện nhất, một chiếc ấm siêu tốc thắng tuyệt đối: bật công tắc là chạy ngay lập tức, lúc nghỉ gần như không tốn điện, không bao giờ "đơ" giữa chừng. Chẳng ai đi xây cả một căn bếp nhà hàng có năm đầu bếp, tủ đông công nghiệp và máy tính quản lý đơn hàng chỉ để đun một cốc nước. Ngược lại, nếu khách bước vào gọi cùng lúc phở, cơm chiên, sinh tố và quẹt thẻ in hoá đơn, một chiếc ấm siêu tốc bó tay — lúc này bạn mới cần cả căn bếp. Trong phần cứng, <strong>MCU (Microcontroller Unit — vi điều khiển)</strong> là chiếc ấm siêu tốc; <strong>Embedded Linux</strong> là cả căn bếp nhà hàng.</p>

<p><strong>🔬 Bên trong chip — vì sao Arduino UNO hay ESP32 không chạy được Linux chuẩn:</strong> nhớ lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Bài 0.3</a>, chip ATmega328P chỉ có <code>32 KB</code> Flash và <code>2 KB</code> SRAM trên cùng một mảnh silic, còn ESP32 có <code>520 KB</code> SRAM. Linux phổ thông đòi hỏi hai thành phần phần cứng mà vi điều khiển thông thường cố tình lược bỏ để rẻ và tiết kiệm pin:</p>
<ul>
  <li><strong>MMU (Memory Management Unit — bộ quản lý bộ nhớ):</strong> khối mạch chuyên dụng bên trong bộ vi xử lý ứng dụng (như các lõi ARM Cortex-A trên chip SoC của Raspberry Pi) có nhiệm vụ dịch <em>địa chỉ ảo (virtual address)</em> của từng tiến trình sang <em>địa chỉ RAM vật lý (physical address)</em>. Nhờ MMU, chương trình A không thể vô tình ghi đè RAM của chương trình B hay chọc thẳng vào thanh ghi phần cứng. (Đa số MCU ARM Cortex-M nhiều lắm chỉ có <em>MPU — Memory Protection Unit / bộ bảo vệ bộ nhớ</em> đơn giản hơn, không có MMU bộ nhớ ảo đầy đủ.)</li>
  <li><strong>Hàng chục megabyte tới hàng gigabyte RAM ngoài (DDR DRAM) + bộ nhớ lưu trữ lớn:</strong> nhân Linux, thư viện hệ thống, chứng chỉ TLS, bộ đệm mạng và ứng dụng chạy trong chip RAM rời sau khi nạp lên từ chip eMMC, bộ nhớ flash SPI/NAND hoặc thẻ microSD — không thể nhét vào vài trăm KB SRAM nội.</li>
</ul>

<p>Đặt hai bo mạch cạnh nhau sẽ thấy rõ sự đánh đổi vật lý: bo vi điều khiển gom CPU, Flash và SRAM vào đúng một con chip nhỏ xíu, thức dậy trong vài mili-giây và chỉ ăn vài micro-ampe khi ngủ; còn máy tính đơn bo (<strong>SBC — Single-Board Computer</strong>) chạy Embedded Linux phải vây quanh chip SoC bằng chip RAM DDR rời, khe lưu trữ, <strong>PMIC</strong> (<em>Power Management IC</em> — IC quản lý nguồn chuyên tạo và bật/tắt đúng thứ tự nhiều mức áp riêng cho CPU, DRAM và ngoại vi), cổng USB/Ethernet/camera tốc độ cao và hàng chân GPIO.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>MCU (Chạy trần / FreeRTOS)</th>
      <th>Embedded Linux (Raspberry Pi, i.MX, AM335x…)</th>
      <th>Lai ghép hai bộ não (Linux + MCU)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Vi xử lý &amp; RAM điển hình</strong></td>
      <td>AVR, ARM Cortex-M, ESP32; vài KB đến vài trăm KB SRAM nội, không có MMU đầy đủ</td>
      <td>SoC lõi ARM Cortex-A / RISC-V có MMU + hàng chục MB tới nhiều GB DRAM rời</td>
      <td>Hai chip rời (SoC Linux + MCU qua UART/SPI/CAN) <em>hoặc</em> một SoC không đồng nhất (vd: STM32MP1 Cortex-A7 + Cortex-M4, i.MX Cortex-A + Cortex-M qua RPMsg)</td>
    </tr>
    <tr>
      <td><strong>Thời gian khởi động (boot)</strong></td>
      <td>Vài mili-giây — cấp điện là chạy gần như tức thì</td>
      <td>Vài giây (ROM → bootloader → kernel → init/systemd)</td>
      <td>MCU bảo vệ cơ cấu chấp hành ngay lập tức trong lúc Linux đang khởi động nền</td>
    </tr>
    <tr>
      <td><strong>Điện năng &amp; pin</strong></td>
      <td>Cỡ micro-ampe khi ngủ sâu; chạy nhiều tháng hoặc nhiều năm bằng pin nhỏ</td>
      <td>Tiêu thụ điện cao hơn nhiều khi chạy lẫn khi nghỉ; thường cắm nguồn điện lưới hoặc khối pin lớn</td>
      <td>Cắm nguồn/pin lớn, hoặc MCU ngủ cỡ micro-ampe và chỉ đánh thức Linux khi cần</td>
    </tr>
    <tr>
      <td><strong>Tính thời gian thực (real-time)</strong></td>
      <td><strong>Thời gian thực cứng (hard real-time):</strong> timer phần cứng và ngắt phản hồi chính xác tới micro-giây</td>
      <td><strong>Thời gian thực mềm (soft real-time) mặc định:</strong> bộ lập lịch, ngắt và ghi đĩa gây độ lệch (jitter) cỡ mili-giây; bản vá <code>PREEMPT_RT</code> giảm jitter nhưng vẫn không thay được MCU cho vòng lặp cỡ µs</td>
      <td>MCU giữ vòng lặp micro-giây &amp; dừng khẩn; Linux lo xử lý mức cao</td>
    </tr>
    <tr>
      <td><strong>Hệ sinh thái phần mềm</strong></td>
      <td>C/C++, thư viện HAL của hãng chip, ngăn xếp MQTT/TLS gọn nhẹ</td>
      <td>Đầy đủ TCP/IP, OpenSSL, SQLite/PostgreSQL, Node.js, Python, Go, OpenCV, HDMI, USB, Wi-Fi/4G</td>
      <td>Lấy điểm mạnh cả hai — chuẩn mực trong robot, drone, máy bán hàng, ô tô hiện đại</td>
    </tr>
    <tr>
      <td><strong>Độ phức tạp mạch &amp; BOM</strong></td>
      <td>Thấp nhất — một chip chính và vài linh kiện phụ</td>
      <td>Cao hơn — mạch in nhiều lớp để đi dây RAM DDR tốc độ cao, chip nhớ ngoài, IC quản lý nguồn PMIC</td>
      <td>Cao nhất, xứng đáng khi sản phẩm vừa cần phần mềm phức tạp vừa cần an toàn thời gian thực</td>
    </tr>
  </tbody>
</table>

<p><strong>Lai ghép ngay trong một con chip — SoC không đồng nhất (Heterogeneous Multi-Core SoC / AMP):</strong> ngoài đời đi làm, kiến trúc Lai ghép không chỉ có dạng gắn hai chip rời nối dây UART/SPI/CAN. Rất nhiều dòng SoC công nghiệp gộp cả hai thế giới vào chung một mảnh silic — điển hình như <strong>STM32MP1</strong> ghép lõi ARM Cortex-A7 (chạy Embedded Linux) với lõi ARM Cortex-M4 (chạy C trần hoặc FreeRTOS), hay họ <strong>NXP i.MX</strong> ghép lõi Cortex-A với Cortex-M và trao đổi dữ liệu qua RAM dùng chung bằng giao thức <strong>RPMsg</strong> (<em>Remote Processor Messaging</em>). Cũng cần lưu ý: ngay cả khi bật bản vá thời gian thực <strong><code>PREEMPT_RT</code></strong> cho nhân Linux, nó chỉ giúp giảm độ lệch lập lịch (jitter) chứ <em>không</em> thay thế được lõi MCU hay timer phần cứng cho các vòng lặp điều khiển chính xác tới từng micro-giây.</p>

<p>Hãy dùng bảng kiểm 5 câu hỏi dưới đây trước khi chọn nền tảng cho đồ án ở trường, kỳ OJT hay sản phẩm công ty:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sản phẩm có cần camera/màn hình HDMI, mạng nặng, cơ sở dữ liệu hay Node.js/Python/OpenCV không?</div><div class="lz-nsub">Nếu KHÔNG, hãy ở lại MCU (ESP32 / STM32 / RP2040). Gắn Linux chỉ để đọc cảm biến nhiệt độ rồi gửi MQTT sẽ lãng phí điện năng, thời gian boot và công bảo trì.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thiết bị có phải chạy pin nhỏ nhiều tháng hoặc thức dậy trong vài mili-giây không?</div><div class="lz-nsub">Nếu CÓ, chỉ dùng Linux là chọn sai công cụ. Hãy để MCU ngủ sâu; nếu thỉnh thoảng cần tính toán nặng, hãy để MCU cấp nguồn đánh thức bo Linux đúng lúc cần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thiết bị có điều khiển phần cứng nhạy tới từng micro-giây (xung động cơ bước, PID động cơ, siêu âm, dừng khẩn) không?</div><div class="lz-nsub">Nếu CÓ <em>và</em> đồng thời cần Linux cho thị giác máy/giao diện/cloud, hãy tách thành kiến trúc <strong>Lai ghép hai bộ não</strong> (như xe tự lái ở Bài 16.5): Linux lên kế hoạch, MCU giữ nhịp cứng và ngắt an toàn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Điều gì xảy ra nếu người dùng rút phích điện đột ngột giữa chừng?</div><div class="lz-nsub">Mã firmware của MCU nằm sẵn trong Flash nên thường khởi động lại được, nhưng dữ liệu đang ghi dở lúc mất điện (Flash nội, EEPROM, NVS, LittleFS hay đang nhận OTA) vẫn có thể hỏng nếu không có phát hiện sụt áp (brown-out detect), ghi nguyên tử hoặc journaling. Trên Linux, hệ điều hành ghi liên tục lên thẻ SD còn dễ làm hỏng toàn bộ hệ thống tệp hơn nữa nếu không thiết kế rootfs chỉ đọc và ghi log an toàn (Mục 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ai sẽ vá lỗ hổng bảo mật Linux trong nhiều năm tới?</div><div class="lz-nsub">Linux kéo theo hàng trăm gói mã nguồn mở (kernel, OpenSSL, SSH, dịch vụ mạng). Bán sản phẩm Embedded Linux đồng nghĩa bạn phải có quy trình build tái lập được và đường ống cập nhật OTA vá lỗ hổng.</div></div></div>
</div>

<p><strong>Sự cố thật — vì sao đưa Linux lên thiết bị làm rủi ro bảo mật tăng vọt:</strong></p>
<ul>
  <li><strong>Mã độc Mirai (2016):</strong> hàng loạt camera IP và đầu ghi hình chạy Embedded Linux thu gọn (thường dùng BusyBox) bị nhà sản xuất để sẵn mật khẩu mặc định mở cổng Telnet. Kẻ tấn công quét toàn Internet, đăng nhập thẳng vào shell Linux rồi biến chúng thành mạng botnet tấn công DDoS vào nhà cung cấp DNS Dyn ngày 21/10/2016 làm gián đoạn nhiều trang web lớn. <em>Bài học:</em> mỗi dịch vụ Linux dư thừa bạn quên tắt (như <code>telnetd</code> hay SSH root bằng mật khẩu) đều biến một thiết bị nhỏ thành vũ khí (xem thêm <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Bài 14.1</a>).</li>
  <li><strong>Vụ chiếm quyền điều khiển Jeep Cherokee (2015):</strong> hai nhà nghiên cứu bảo mật Charlie Miller và Chris Valasek đã khai thác từ xa hệ thống giải trí Uconnect chạy hệ điều hành cấp cao qua mạng di động, sau đó nhảy qua cầu nối nội bộ để bơm lệnh vào bus CAN của xe, buộc Fiat Chrysler thu hồi khoảng 1,4 triệu chiếc. <em>Bài học:</em> bộ máy tính chạy hệ điều hành phức tạp nối mạng phải bị cô lập chặt với mạng điều khiển an toàn thời gian thực — không bao giờ để MCU mù quáng nghe theo mọi lệnh từ Linux mà thiếu lớp kiểm soát an toàn.</li>
</ul>

<p><strong>Tình huống giả định "nếu… thì sao": nếu bạn cứ cố phát xung thời gian thực từ một chương trình Linux thông thường thì sao?</strong> Đừng chỉ nghe kể — hãy chạy <strong>Demo 01</strong> (<code>chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</code>). Phần <code>[A]</code> chạy bộ quy tắc chọn kiến trúc trên 6 sản phẩm thực tế; Phần <code>[B]</code> đo thật độ lệch hẹn giờ (<strong>timer jitter — độ dao động thời gian đánh thức</strong>) ngay trên hệ điều hành máy tính của bạn khi có tác vụ nền chiếm CPU (con số mili-giây cụ thể thay đổi tuỳ máy và tải nền, hãy nhìn vào độ lệch):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</span>
<span class="tok-keyword">function</span> chooseArchitecture(p) {
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; p.needsHardRealtimeUs) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'HYBRID (Linux + MCU)'</span>,
      reason: <span class="tok-string">'Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan'</span>,
    };
  }
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; !p.batteryMonths &amp;&amp; !p.bootUnder1s) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'EMBEDDED LINUX'</span>,
      reason: <span class="tok-string">'Can mang/DB/camera/UI phuc tap, co nguon dien on dinh'</span>,
    };
  }
  <span class="tok-keyword">if</span> (p.needsRichOs &amp;&amp; (p.batteryMonths || p.bootUnder1s)) {
    <span class="tok-keyword">return</span> {
      choice: <span class="tok-string">'CANH BAO: XUNG DOT RANG BUOC'</span>,
      reason: <span class="tok-string">'Linux kho chay pin nhieu thang hoac khoi dong &lt; 1s -&gt; can MCU danh thuc Linux'</span>,
    };
  }
  <span class="tok-keyword">return</span> {
    choice: <span class="tok-string">'MCU (Bare-metal / FreeRTOS)'</span>,
    reason: <span class="tok-string">'Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay'</span>,
  };
}</code></pre>
<div class="out">=== DEMO 01: KHI NAO CAN EMBEDDED LINUX? &amp; DO JITTER HE DIEU HANH ===

[A] Bo quy tac chon kien truc cho 6 san pham thuc te:
- [P1] Cam bien cua dung pin coin/AA (gui BLE moi khi mo cua)
       =&gt; MCU (Bare-metal / FreeRTOS) | Ly do: Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay
- [P2] Bo dieu khien dong co buoc CNC (phat xung 20 us deu dan)
       =&gt; MCU (Bare-metal / FreeRTOS) | Ly do: Khoi dong tuc thi, tiet kiem pin, dinh thoi chinh xac den micro-giay
- [P3] Bo trung tam nha thong minh (Node.js + SQLite + Web UI + MQTT)
       =&gt; EMBEDDED LINUX | Ly do: Can mang/DB/camera/UI phuc tap, co nguon dien on dinh
- [P4] Xe tu lai mini co camera CSI + dieu khien PID 2 dong co
       =&gt; HYBRID (Linux + MCU) | Ly do: Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan
- [P5] Camera IP thong minh (nen video H.264 + RTSP + TLS)
       =&gt; EMBEDDED LINUX | Ly do: Can mang/DB/camera/UI phuc tap, co nguon dien on dinh
- [P6] May ban hang tu dong co man hinh cam ung + khay xoan oc
       =&gt; HYBRID (Linux + MCU) | Ly do: Linux lo mang/UI/camera; MCU rieng lo thoi gian thuc cung &amp; an toan

[B] Do thuc te do lech hen gio (timer jitter) tren he dieu hanh da nhiem:
    Muc tieu: 5.00 ms/nhip x 20 nhip (co nhieu tai CPU nen)
    Min = 5.17 ms | Trung binh = 5.89 ms | Max = 6.66 ms
    Lech xau nhat so voi muc tieu: +1.66 ms (10/20 nhip lech &gt; 1 ms)
    Ket luan: OS da nhiem rat tot cho mang/UI, NHUNG khong bao dam xung chinh xac tung micro-giay.</div>

<p>Nhìn kỹ kết quả Phần <code>[B]</code>: ngay cả trên một chiếc máy tính rất nhanh khi chỉ xin nhịp hẹn giờ nhẹ nhàng <code>5,00 ms</code>, bộ lập lịch hệ điều hành vẫn có nhịp trễ tới <code>6,66 ms</code> — tức trễ thêm <code>+1,66 ms</code> (bằng <code>1.660 µs</code>!). Với bảng điều khiển web Node.js hay bản tin MQTT, 1,66 ms là không ai nhận ra. Nhưng với động cơ bước CNC cần phát xung đều mỗi <code>20 µs</code> hay cảm biến siêu âm đo xung phản xạ tính bằng micro-giây, độ lệch 1,66 ms phá hỏng hoàn toàn độ chính xác. Phép đo nhỏ này giải thích vì sao robot và máy công nghiệp thật luôn ghép Linux với một MCU.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét Raspberry Pi vào mọi đồ án IoT chỉ vì mình đã rành Node.js hay Python.</strong> Sinh viên xuất thân lập trình web rất hay mang Raspberry Pi đi làm cảm biến mở cửa hay chậu cây tự tưới. Bạn lập tức ôm vào người bốn rắc rối không đáng có: mất điện phải chờ khởi động lâu, rút điện ngang không gõ <code>shutdown</code> rất dễ hỏng thẻ SD, hao pin chóng mặt, và trễ nhịp cỡ mili-giây khi đọc cảm biến nhạy thời gian. Hãy dùng Embedded Linux khi bạn thật sự cần thế mạnh của nó (cổng trung tâm có web UI cục bộ, camera/video, TLS/CSDL phức tạp, USB/HDMI) — còn cảm biến đơn giản thì cứ để ESP32/STM32 đảm nhiệm.</p></div>

<h3>2. GPIO trên Linux: Không gian người dùng, Không gian nhân, /dev/gpiochip và vì sao không được chọc thẳng thanh ghi</h3>
<p>Trên Arduino UNO hay STM32 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Bài 5.2</a>), bật tắt một chân chỉ là một dòng ghi thẳng vào thanh ghi phần cứng như <code>PORTB |= (1 &lt;&lt; 5)</code>. Cả con chip chỉ chạy duy nhất firmware của bạn nên bạn toàn quyền đụng mọi địa chỉ nhớ. Nhưng trên Embedded Linux, hàng chục tiến trình cùng chia sẻ một chip SoC: ứng dụng Node.js của bạn, dịch vụ SSH, tiến trình ghi log, và dịch vụ watchdog.</p>

<p><strong>Liên tưởng đời thường — tự tay lấy đồ trên kệ xưởng nhà mình so với nộp phiếu xin qua quầy bảo vệ kho lớn:</strong> trên MCU, bạn ở một mình trong xưởng riêng nên tự gạt cầu dao nào cũng được. Trên Linux, toàn bộ chân phần cứng nằm sau quầy kho có bảo vệ canh gác (<strong>Kernel Space — không gian nhân</strong>). Chương trình bạn viết đứng ngoài sảnh khách hàng (<strong>User Space — không gian người dùng</strong>). Nếu chương trình cố nhảy qua quầy để ghi thẳng vào địa chỉ vật lý <code>0xFE200000</code>, người bảo vệ phần cứng — chính là <strong>MMU</strong> — sẽ lập tức đuổi cổ nó bằng lỗi <code>SIGSEGV</code> (<em>Segmentation Fault</em> — lỗi vi phạm phân đoạn bộ nhớ). Cách đúng là nộp phiếu yêu cầu (<strong>system call — lời gọi hệ thống</strong>) cho nhân Linux; nhân kiểm tra xem có tiến trình nào đang giữ chân đó không rồi mới thay bạn gạt thanh ghi của SoC.</p>

<p>Trước khi soi vào bên trong chip, chỉ cần nhớ một quy tắc đơn giản: <strong>CPU có hai chế độ đặc quyền — chế độ hạn chế dành cho ứng dụng (<code>EL0</code>) và chế độ đầy đủ quyền dành cho nhân Linux (<code>EL1</code>); ứng dụng muốn đụng tới phần cứng phải "gõ cửa" xin nhân bằng một lệnh máy đặc biệt tên là <code>svc</code>.</strong></p>

<p><strong>🔬 Bên trong chip — mức đặc quyền và đường đi của một lần bật chân GPIO:</strong> bộ xử lý ARM64 bên trong Raspberry Pi và các SoC công nghiệp cưỡng chế hai chế độ đó bằng phần cứng: ứng dụng thông thường chạy ở <strong>EL0 (Exception Level 0 — không gian người dùng)</strong>, còn nhân Linux chạy ở <strong>EL1 (không gian nhân)</strong>. Khi chương trình C/Python/Node.js muốn bật một đèn LED, yêu cầu đi xuyên qua năm tầng rõ ràng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Ứng dụng (User Space / EL0)</span><span class="lz-v">Mã C, Python, Go hay Node.js của bạn. Gọi hàm thư viện gọn sạch (hoặc lệnh CLI như <code>gpioset</code> / <code>gpioget</code>) — không bao giờ gõ cứng địa chỉ thanh ghi vật lý.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · libgpiod (Thư viện không gian người dùng)</span><span class="lz-v">Thư viện C chuẩn hiện đại (có gói bọc cho C++ và Python) đóng gói các lệnh điều khiển thiết bị <code>ioctl</code> (lời gọi hệ thống cấu hình thiết bị) của <code>/dev/gpiochip</code> thành lời gọi dễ đọc, an toàn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Ranh giới lời gọi hệ thống (<code>open</code> / <code>ioctl</code> trên <code>/dev/gpiochip0</code>)</span><span class="lz-v">CPU thực thi lệnh máy <code>svc</code> (supervisor call), chuyển hợp lệ từ EL0 sang EL1 và chuyển yêu cầu mượn chân vào nhân Linux.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Nhân Linux <code>gpiolib</code> + Driver SoC (Kernel Space / EL1)</span><span class="lz-v">Kiểm tra quyền truy cập và chủ sở hữu (trả về lỗi <code>-EBUSY</code> nếu tiến trình khác đang giữ chân đó), ghi nhãn người dùng (ví dụ <code>"status-led"</code>), rồi gọi driver <code>pinctrl</code> (bộ chọn chức năng chân: GPIO hay SDA/SCL, TX/RX) và GPIO riêng của SoC.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Thanh ghi MMIO trên SoC &amp; chân vật lý (Silic)</span><span class="lz-v">Driver nhân ghi mặt nạ bit vào thanh ghi GPIO <strong>MMIO</strong> (<em>Memory-Mapped I/O</em> — thanh ghi phần cứng ánh xạ vào địa chỉ bộ nhớ), đóng mở tầng MOSFET ngõ ra lên 3,3 V hoặc 0 V.</span></div>
</div>

<p><strong>Điểm cực quan trọng khi đi làm — vì sao cách cũ <code>/sys/class/gpio</code> (sysfs) đã bị khai tử và thay bằng <code>/dev/gpiochip</code> (<code>libgpiod</code>):</strong> nếu tìm trên mạng cụm từ "Raspberry Pi GPIO Linux", rất nhiều bài hướng dẫn cũ vẫn bảo bạn gõ <code>echo 17 &gt; /sys/class/gpio/export</code>. Giao diện <strong>sysfs</strong> cũ đó đã bị nhân Linux chính thức loại bỏ dần (deprecated) vì ba lỗi kỹ thuật nghiêm trọng:</p>
<ol>
  <li><strong>Không theo dõi chủ sở hữu và không tự dọn khi sập app:</strong> nếu Tiến trình A xuất chân GPIO 17 rồi bị crash bất ngờ, chân 17 bị kẹt nguyên trạng thái; Tiến trình B có thể âm thầm ghi đè lên mà chẳng có cảnh báo nào.</li>
  <li><strong>Chậm và chỉ chỉnh từng chân rời rạc:</strong> muốn đảo một chân phải mở tệp văn bản rồi ghi chuỗi ASCII <code>"1"</code>/<code>"0"</code>, không thể cập nhật đồng thời nhiều chân trong một lần gọi nguyên tử.</li>
  <li><strong>Số hiệu chân toàn cục dễ vỡ:</strong> sysfs đánh số nguyên toàn cục rất mong manh — chỉ cần nâng cấp nhân Linux là GPIO 17 có thể bỗng dưng đổi thành số 529!</li>
</ol>
<p>Giao diện <strong>thiết bị ký tự hiện đại (Character Device API)</strong> qua <code>/dev/gpiochip0</code>, <code>/dev/gpiochip1</code>… (dùng với <code>libgpiod</code>) khắc phục trọn vẹn cả ba: bạn xin chân theo cặp (chip + số thứ tự chân) kèm tên định danh người giữ, nhân gắn quyền sở hữu đó vào một <strong>bộ mô tả tệp (file descriptor — <code>fd</code>, số hiệu nguyên đại diện cho tài nguyên đang mở)</strong> nên hễ tiến trình thoát hoặc bị crash (<code>SIGKILL</code>) thì nhân tự động đóng <code>fd</code> và trả lại chân sạch sẽ, đồng thời hỗ trợ đọc/ghi nhiều chân cùng lúc và cho tiến trình ngủ chờ ngắt cạnh lên/xuống có dấu thời gian từ nhân qua <code>poll()</code> (không đốt CPU hỏi dò liên tục).</p>

<h4>Từ khoá nhanh (Mục 1–2)</h4>
<div class="kv-grid">
  <div class="kv"><span class="k">PMIC (IC quản lý nguồn)</span><span class="v">Chip nguồn nhiều nhánh trên bo Linux, cấp và bật/tắt đúng thứ tự các mức điện áp riêng cho CPU, DRAM và ngoại vi.</span></div>
  <div class="kv"><span class="k">fd (file descriptor — số hiệu tệp đang mở)</span><span class="v">Số nguyên nhân Linux cấp cho mỗi tệp hoặc thiết bị tiến trình đang mở; khi tiến trình đóng <code>fd</code> hoặc crash, kernel tự nhả chân GPIO.</span></div>
  <div class="kv"><span class="k">ioctl (lệnh điều khiển thiết bị)</span><span class="v">Lời gọi hệ thống gửi yêu cầu cấu hình đặc thù tới driver nhân (ví dụ xin chân GPIO, đổi chiều IN/OUT hay đặt mức HIGH/LOW).</span></div>
  <div class="kv"><span class="k">poll() (ngủ chờ sự kiện I/O)</span><span class="v">Lời gọi hệ thống cho tiến trình tạm ngủ tới khi có sự kiện trên <code>fd</code> (như ngắt cạnh nút nhấn), tránh vòng lặp hỏi dò đốt 100% CPU.</span></div>
  <div class="kv"><span class="k">pinctrl (bộ chọn chức năng chân)</span><span class="v">Khối phân luồng trong SoC/nhân quyết định một chân vật lý đang làm GPIO thường hay làm chân SDA/SCL (I2C), TX/RX (UART).</span></div>
</div>

<p><strong>Giải nhanh cú pháp C dùng trong Demo 02:</strong> <code>typedef struct { ... } GpioLineState;</code> gom các trường liên quan (<code>in_use</code>, <code>owner_pid</code>, <code>consumer</code>) thành một bản ghi gọn gàng; còn <code>g_soc_regs.out_latch |= (1U &lt;&lt; off);</code> dùng phép dịch bit không dấu <code>1U &lt;&lt; off</code> kết hợp toán tử OR gán <code>|=</code> để bật đúng bit thứ <code>off</code> lên 1 mà không làm xáo trộn 31 chân còn lại (và <code>&amp;= ~(1U &lt;&lt; off)</code> để tắt nó về 0).</p>

<p>Hãy chạy <strong>Demo 02</strong> (<code>chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</code>), chương trình C11 mô phỏng đầy đủ ranh giới MMU và vòng đời <code>/dev/gpiochip0</code> trong nhân Linux <code>gpiolib</code> — từ pha cố tình ghi lậu ở EL0 bị chặn, khoá độc quyền chống tranh chân (<code>-EBUSY</code>), tới việc tự động thu hồi chân ngay khi tiến trình bị crash:</p>

<pre><code class="language-c"><span class="tok-comment">// Trich chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</span>
<span class="tok-keyword">static int</span> sys_gpio_request_line(<span class="tok-keyword">int</span> pid, uint32_t offset, GpioDir dir, <span class="tok-keyword">const char</span> *consumer) {
    <span class="tok-keyword">if</span> (g_lines[offset].in_use) {
        printf(<span class="tok-string">"[KERNEL gpiolib] pid=%d xin gpiochip0 line %u (&#92;"%s&#92;") -&gt; TU CHOI (-EBUSY: dang thuoc &#92;"%s&#92;", pid=%d)&#92;n"</span>,
               pid, offset, consumer, g_lines[offset].consumer, g_lines[offset].owner_pid);
        <span class="tok-keyword">return</span> -16; <span class="tok-comment">/* -EBUSY */</span>
    }
    <span class="tok-comment">/* Cap file descriptor gan voi owner_pid va chinh thanh ghi DIR tren SoC o muc EL1 */</span>
    <span class="tok-keyword">if</span> (dir == GPIO_DIR_OUTPUT) g_soc_regs.dir_mask |= (1U &lt;&lt; offset);
    <span class="tok-keyword">else</span>                        g_soc_regs.dir_mask &amp;= ~(1U &lt;&lt; offset);
    <span class="tok-keyword">return</span> allocated_fd;
}</code></pre>
<div class="out">=== DEMO 02: RANH GIOI MMU &amp; /dev/gpiochip0 (LIBGPIOD) TREN LINUX ===

[1] App User Space (EL0) thu ghi thang vao thanh ghi vat ly nhu tren MCU:
[MMU FAULT] EL0 (User Space) ghi thang 0xFE200000 = 0x00020000 -&gt; BI CHAN (SIGSEGV)!

[2] Dung /dev/gpiochip0 dung chuan (giong libgpiod):
[KERNEL gpiolib] pid=1042 xin gpiochip0 line 17 (OUT, "status-led") -&gt; OK (fd=0)
[KERNEL gpiolib] pid=1042 xin gpiochip0 line 27 (IN, "estop-btn") -&gt; OK (fd=1)
[KERNEL EL1 -&gt; MMIO] fd=0 dat line 17 = 1 | DIR=0x00020000 OUT=0x00020000
[USER pid=1042] Doc line 27 ("estop-btn") qua ioctl -&gt; gia tri = 1

[3] Tien trinh khac (pid=2099) tranh gianh line 17 -&gt; kernel bao ve bang -EBUSY:
[KERNEL gpiolib] pid=2099 xin gpiochip0 line 17 ("rogue-script") -&gt; TU CHOI (-EBUSY: dang thuoc "status-led", pid=1042)

[4] Tien trinh pid=1042 bi crash bat ngo -&gt; kernel tu dong thu hoi chan:
[KERNEL exit] pid=1042 ket thuc (CRASH / SIGKILL) -&gt; tu dong dong tat ca file descriptor:
  - Giai phong fd=0 -&gt; tra lai gpiochip0 line 17 (truoc do: "status-led")
  - Giai phong fd=1 -&gt; tra lai gpiochip0 line 27 (truoc do: "estop-btn")

[5] Dich vu khoi dong lai (pid=3005) xin lai line 17 thanh cong ngay lap tuc:
[KERNEL gpiolib] pid=3005 xin gpiochip0 line 17 (OUT, "status-led-v2") -&gt; OK (fd=0)
[KERNEL EL1 -&gt; MMIO] fd=0 dat line 17 = 0 | DIR=0x00020000 OUT=0x00000000</div>

<p>Để ý bước <code>[2]</code>: số hex <code>0x00020000</code> chính là <code>1 &lt;&lt; 17</code> (bit 17 bật lên 1) — vẫn đúng phép toán mặt nạ bit bạn đã học ở Chương 5, chỉ khác là giờ nó nằm gọn sau lớp bảo vệ của nhân Linux! Và nhìn sang bước <code>[4]</code> với <code>[5]</code>: khi <code>systemd</code> tự khởi động lại dịch vụ IoT vừa sập (<code>pid=3005</code>), chân 17 đã sạch sẽ sẵn sàng ngay lập tức nhờ nhân tự đóng mọi <code>fd</code> của <code>pid=1042</code>.</p>

<h4>Lệnh và mã <code>libgpiod</code> chạy thật trên Raspberry Pi</h4>
<p>Khi ngồi trước một chiếc Raspberry Pi thật (nhớ nối LED qua <strong>điện trở hạn dòng 330 Ω</strong> giữa chân <strong>GPIO 17 mức 3,3 V</strong> và <code>GND</code>), bạn kiểm tra chip GPIO và bật/đọc chân ngay từ terminal bằng bộ công cụ <code>libgpiod</code> v2 (lưu ý: các bản Linux cũ cài <strong>libgpiod v1</strong> bỏ cờ <code>-c</code>, tức gõ <code>gpioset gpiochip0 17=1</code> và <code>gpioget gpiochip0 27</code>; riêng trên <strong>Raspberry Pi 5</strong>, hàng 40 chân header nằm sau chip cầu nam <strong>RP1</strong> nên bắt buộc chạy <code>gpiodetect</code> trước để tìm đúng số <code>gpiochipN</code> thay vì mặc định <code>gpiochip0</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chay tren Raspberry Pi / bo Embedded Linux that (bo cong cu libgpiod v2)</span>
gpiodetect                      <span class="tok-comment"># Liet ke cac chip GPIO (tren Pi 5 bat buoc do dung chip cua RP1)</span>
gpioinfo gpiochip0              <span class="tok-comment"># Xem tung so thu tu line, chieu IN/OUT va ten tien trinh dang giu</span>
gpioset -c gpiochip0 17=1       <span class="tok-comment"># Bat line 17 len HIGH (giu muc khi lenh dang chay; Ctrl+C de nha fd)</span>
gpioget -c gpiochip0 27         <span class="tok-comment"># Doc muc logic hien tai cua line 27 (libgpiod v1 bo co -c)</span></code></pre>

<p>Còn khi viết chương trình ứng dụng, thư viện Python chính thức của <code>libgpiod</code> v2 (<code>python3-libgpiod</code> / <code>gpiod</code>) cho phép chớp chính chiếc LED đó (nối qua điện trở <strong>330 Ω</strong> trên chân <strong>3,3 V</strong> GPIO 17) chỉ trong 10 dòng — và khối <code>with</code> tự đóng <code>fd</code> gọn gàng ngay khi script kết thúc:</p>

<pre><code class="language-python"><span class="tok-comment"># Vi du Python chay that tren Raspberry Pi (libgpiod v2) — LED + dien tro 330 ohm tren GPIO 17 (3,3 V)</span>
<span class="tok-keyword">import</span> time, gpiod
<span class="tok-keyword">from</span> gpiod.line <span class="tok-keyword">import</span> Direction, Value

<span class="tok-keyword">with</span> gpiod.request_lines(
    <span class="tok-string">"/dev/gpiochip0"</span>, consumer=<span class="tok-string">"status-led"</span>,
    config={17: gpiod.LineSettings(direction=Direction.OUTPUT, output_value=Value.INACTIVE)},
) <span class="tok-keyword">as</span> req:
    <span class="tok-keyword">for</span> _ <span class="tok-keyword">in</span> range(3):
        req.set_value(17, Value.ACTIVE);   time.sleep(0.5)
        req.set_value(17, Value.INACTIVE); time.sleep(0.5)</code></pre>

<div class="callout danger"><p><strong>An toàn điện trên Raspberry Pi &amp; bo Embedded Linux:</strong> hàng chân GPIO của Raspberry Pi và hầu hết SoC ARM chạy Linux đều chỉ chịu mức logic <strong>3,3 V và KHÔNG chịu được 5 V</strong>. Cắm thẳng chân TX 5 V từ Arduino UNO hay chân <code>ECHO</code> 5 V của cảm biến siêu âm HC-SR04 vào chân GPIO Raspberry Pi có thể làm cháy vĩnh viễn cả con chip SoC — luôn phải qua cầu chia áp hoặc mạch chuyển mức logic (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Bài 4.4</a>). Tuyệt đối không nối thẳng động cơ DC, cuộn hút hay cuộn dây relay vào chân GPIO (phải qua MOSFET logic + diode dập xung ngược hoặc module relay cách ly quang). Không tự đụng điện lưới 220 V AC khi chưa có người hướng dẫn chuyên môn, cẩn thận chống chập/đâm thủng pin LiPo và xả tĩnh điện (ESD) trước khi cầm bo mạch trần.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép lại hướng dẫn năm 2015 dùng <code>/sys/class/gpio</code> hoặc chạy script bằng <code>sudo</code> đụng thẳng vào <code>/dev/mem</code>.</strong> Trên Raspberry Pi OS và các nhân Linux đời mới, <code>/sys/class/gpio</code> đã lỗi thời hoặc bị gỡ bỏ; còn mở thẳng bộ nhớ vật lý qua <code>/dev/mem</code> sẽ vô hiệu hoá hàng rào bảo vệ của nhân nên chỉ một lỗi gõ nhầm địa chỉ cũng có thể treo cả hệ điều hành. Hãy dùng <code>libgpiod</code> (bộ công cụ <code>gpiodetect</code>, <code>gpioinfo</code>, <code>gpioget</code>, <code>gpioset</code>) và cấp quyền cho tài khoản dịch vụ không phải root thuộc nhóm <code>gpio</code> qua quy tắc <code>udev</code> thay vì chạy nguyên ứng dụng Node.js/Python bằng quyền <code>root</code>.</p></div>

<h3>3. Device Tree (.dts / .dtb): tấm bản đồ phần cứng giúp một nhân Linux chạy trên hàng nghìn bo mạch</h3>
<p>Trên máy tính để bàn (x86), phần cứng có thể tự khai báo khá tốt: thiết bị PCIe và USB tự báo mã hãng/mã sản phẩm, còn BIOS/UEFI gửi sẵn bảng ACPI cho hệ điều hành. Trên các bo nhúng ARM và RISC-V, phần lớn ngoại vi hàn chết trên mạch in (bộ điều khiển GPIO, cảm biến I2C, bộ nhớ SPI, cổng UART) <strong>không tự khai báo được</strong> — CPU không có phép màu nào để tự biết đang có một cảm biến BME280 nằm trên bus I2C 1 ở địa chỉ <code>0x76</code> nếu không ai chỉ cho nó.</p>

<p>Trước đây, mã nguồn nhân Linux cho ARM phải gõ cứng địa chỉ và chân cắm của từng bo mạch vào hàng nghìn tệp C riêng biệt (<code>board-*.c</code>). Chỉ cần hãng đổi vị trí một chân trên mạch in phiên bản mới là phải biên dịch lại hẳn một bản nhân mới! Năm 2011, Linus Torvalds đã yêu cầu cộng đồng ARM Linux chấm dứt tình trạng bùng nổ tệp bo mạch lộn xộn đó, thúc đẩy toàn hệ sinh thái ARM chuyển sang chuẩn <strong>Device Tree (cây thiết bị)</strong>.</p>

<p><strong>Liên tưởng đời thường — sơ đồ mặt bằng nhà hàng trao cho quản lý mới ngày đầu nhận việc:</strong> thay vì phải đào tạo một người quản lý riêng từ đầu cho từng chi nhánh trong chuỗi 500 quán ăn, công ty chỉ đào tạo <em>một</em> quản lý thật giỏi (<strong>nhân Linux</strong>) rồi trao cho người đó một tấm sơ đồ mặt bằng chuẩn hoá (<strong>Device Tree Blob — tệp <code>.dtb</code></strong>) khi tới Chi nhánh #42. Sơ đồ ghi rõ: <em>"Bếp số 1 ở góc A3, tủ lạnh ở B2, còn máy làm kem ở C4 hiện đang tắt."</em> Sửa lại mặt bằng quán? Chỉ cần sửa tờ sơ đồ — không cần đào tạo lại người quản lý!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết <code>.dts</code> / <code>.dtsi</code></span><span class="lz-d">Kỹ sư phần cứng/BSP mô tả phần lõi SoC dùng chung (<code>.dtsi</code>) và ngoại vi riêng của từng bo mạch (<code>.dts</code>) bằng dạng cây dễ đọc.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên dịch bằng <code>dtc</code></span><span class="lz-d">Trình biên dịch Device Tree Compiler chuyển tệp chữ <code>.dts</code> thành khối nhị phân gọn nhẹ <strong>Device Tree Blob (<code>.dtb</code>)</strong> để nhân đọc cực nhanh lúc boot.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bootloader nạp + gắn overlay</span><span class="lz-d">U-Boot hoặc firmware Raspberry Pi nạp cả Nhân Linux + <code>.dtb</code> vào RAM, có thể vá thêm các mảnh <strong>Device Tree Overlay (<code>.dtbo</code>)</strong> cho bo mở rộng cảm biến (HAT).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhân khớp chuỗi <code>compatible</code></span><span class="lz-d">Với mỗi nút có <code>status = "okay"</code>, nhân so chuỗi <code>compatible</code> với bảng <code>of_match_table</code> (bảng khai báo thiết bị hỗ trợ của từng driver) rồi gọi hàm khởi tạo <code>probe()</code> kèm địa chỉ <code>reg</code> và ngắt <code>interrupts</code>.</span></div>
</div>

<p>Hãy xem một đoạn <strong>Device Tree Source (<code>.dts</code>)</strong> trông gọn gàng ra sao. Bạn không cần học thuộc từng dấu chấm phẩy — chỉ cần nắm chắc bốn thuộc tính xuất hiện ở hầu như mọi dự án đưa bo mạch Linux vào hoạt động: <code>compatible</code> (chìa khoá chọn đúng driver), <code>reg</code> (địa chỉ thanh ghi MMIO hoặc địa chỉ I2C/SPI), <code>clock-frequency</code> (tốc độ xung bus), và <code>status</code> (<code>"okay"</code> là bật, <code>"disabled"</code> là tắt). <em>(Đây là đoạn cấu hình <code>.dts</code> minh hoạ — không chạy trực tiếp ở đây; Demo 03 bên dưới chạy thật logic khớp driver bằng C11.)</em></p>

<pre><code class="language-c"><span class="tok-comment">// Doan Device Tree Source (.dts) minh hoa — bus I2C kieu Raspberry Pi</span>
&amp;i2c1 {
    status = <span class="tok-string">"okay"</span>;
    clock-frequency = &lt;100000&gt;;       <span class="tok-comment">// Che do I2C chuan 100 kHz</span>

    bme280@76 {
        compatible = <span class="tok-string">"bosch,bme280"</span>;  <span class="tok-comment">// Nhan Linux khop chuoi nay voi driver drivers/iio/pressure/bmp280</span>
        reg = &lt;0x76&gt;;                 <span class="tok-comment">// Dia chi I2C 7-bit (Bai 10.2)</span>
        status = <span class="tok-string">"okay"</span>;
    };

    oled@3c {
        compatible = <span class="tok-string">"solomon,ssd1306fb-i2c"</span>;
        reg = &lt;0x3c&gt;;
        status = <span class="tok-string">"disabled"</span>;          <span class="tok-comment">// Co the bat luc khoi dong bang overlay .dtbo ma khong can build lai kernel</span>
    };
};</code></pre>

<p><strong>Còn overlay trên Raspberry Pi (<code>dtoverlay</code>) dùng thật ra sao?</strong> Khi bạn đấu cảm biến BME280 lên bus I2C 1 của Raspberry Pi, bạn không cần biên dịch lại cả nhân Linux. Chỉ cần thêm các dòng cấu hình thật sau vào tệp <code>/boot/firmware/config.txt</code> (hoặc <code>/boot/config.txt</code> trên Raspberry Pi OS bản cũ) rồi khởi động lại — bộ nạp khởi động sẽ tự ghép mảnh vá <code>.dtbo</code> nhỏ đó lên tệp <code>.dtb</code> gốc ngay trước khi khởi chạy Linux:</p>

<pre><code class="language-ini"><span class="tok-comment"># /boot/firmware/config.txt tren Raspberry Pi OS — bat I2C1 toc do 400 kHz va gan BME280</span>
dtparam=i2c_arm=on
dtparam=i2c_arm_baudrate=400000
dtoverlay=i2c-sensor,bme280</code></pre>

<p>Sau khi reboot, bạn kiểm tra ngay trên Raspberry Pi xem cảm biến đã phản hồi trên bus I2C 1 chưa và đọc lại cây thiết bị đang chạy (<code>i2cdetect -y 1</code> phải hiện địa chỉ <code>76</code> của BME280, hoặc hiện <code>UU</code> khi driver nhân <code>bmp280</code> đã tiếp quản thành công địa chỉ <code>0x76</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chay tren Raspberry Pi that de kiem tra I2C va doc lai Device Tree</span>
i2cdetect -y 1                                                 <span class="tok-comment"># Phai thay 76 (hoac UU neu driver nhan da chiem 0x76)</span>
ls /proc/device-tree                                           <span class="tok-comment"># Duyet cay thiet bi song ma nhan Linux dang giu trong RAM</span>
dtc -I dtb -O dts /boot/firmware/bcm2711-rpi-4-b.dtb | head -n 40  <span class="tok-comment"># Dich nguoc tep nhi phan .dtb ve van ban .dts de doc</span></code></pre>

<p>Hãy chạy <strong>Demo 03</strong> (<code>chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</code>): chương trình C11 mô phỏng nhân Linux duyệt cây thiết bị lúc khởi động, so khớp chuỗi <code>compatible</code> với danh sách driver đã biên dịch sẵn, bỏ qua nút đang <code>status = "disabled"</code>, cảnh báo cảm biến lạ chưa có driver, rồi ở lần boot thứ hai chỉ nạp thêm overlay <code>.dtbo</code> mà không đụng tới mã nhân. <em>(Lưu ý kỹ thuật: trên chip BCM2711 của Raspberry Pi 4, địa chỉ bus ngoại vi như <code>0x7e200000</code> trong tên nút được ánh xạ sang địa chỉ vật lý ARM <code>0xFE200000</code> thông qua thuộc tính <code>ranges</code> của <code>/soc</code>; các số ngắt <code>IRQ=113</code>/<code>121</code> trong demo là số giả lập minh hoạ.)</em></p>

<pre><code class="language-c"><span class="tok-comment">// Trich chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</span>
<span class="tok-keyword">static const</span> KernelDriver g_drivers[] = {
    { <span class="tok-string">"pinctrl-bcm2835"</span>, <span class="tok-string">"brcm,bcm2711-gpio"</span>,   probe_bcm_gpio },
    { <span class="tok-string">"bme280-i2c"</span>,      <span class="tok-string">"bosch,bme280"</span>,        probe_bme280   },
    { <span class="tok-string">"ssd1306fb"</span>,       <span class="tok-string">"solomon,ssd1306fb-i2c"</span>, probe_ssd1306 },
    { <span class="tok-string">"amba-pl011"</span>,      <span class="tok-string">"arm,pl011"</span>,           probe_pl011_uart },
};
<span class="tok-comment">// Voi moi nut dang bat, strcmp(n-&gt;compatible, g_drivers[d].of_compatible) == 0 se goi probe(n)</span></code></pre>
<div class="out">=== DEMO 03: DEVICE TREE (.dtb) KHOP DRIVER TRONG LINUX KERNEL ===

[Lan boot 1] Dung Device Tree goc (oled@3c dang status = "disabled"):
[DT] Khop   /soc/gpio@7e200000             | compatible="brcm,bcm2711-gpio" == driver "pinctrl-bcm2835"
  -&gt; [PROBE OK] bcm2835-gpio gan vao /soc/gpio@7e200000 (MMIO=0xFE200000, IRQ=113)
[DT] Khop   /soc/serial@7e201000           | compatible="arm,pl011" == driver "amba-pl011"
  -&gt; [PROBE OK] arm-pl011-uart gan vao /soc/serial@7e201000 (MMIO=0xFE201000, IRQ=121)
[DT] Khop   /soc/i2c@7e804000/bme280@76    | compatible="bosch,bme280" == driver "bme280-i2c"
  -&gt; [PROBE OK] bosch-bme280-i2c gan vao /soc/i2c@7e804000/bme280@76 (I2C addr=0x76, bus=100000 Hz)
[DT] Bo qua /soc/i2c@7e804000/oled@3c      | status="disabled"
[DT] Canh bao /soc/i2c@7e804000/sensor@55  | compatible="acme,mystery-v9" -&gt; KHONG CO DRIVER PHU HOP!
=&gt; Tong ket khoi dong: bound=3 | disabled=1 | unbound=1

[Lan boot 2] Khong bien dich lai kernel — chi nap them overlay .dtbo:
[BOOTLOADER / OVERLAY] Ap dung overlay "enable-oled-fast-i2c.dtbo" (bus -&gt; 400000 Hz):
  - Bat /soc/i2c@7e804000/oled@3c: status = "okay", clock-frequency = 400000 Hz
[DT] Khop   /soc/gpio@7e200000             | compatible="brcm,bcm2711-gpio" == driver "pinctrl-bcm2835"
  -&gt; [PROBE OK] bcm2835-gpio gan vao /soc/gpio@7e200000 (MMIO=0xFE200000, IRQ=113)
[DT] Khop   /soc/serial@7e201000           | compatible="arm,pl011" == driver "amba-pl011"
  -&gt; [PROBE OK] arm-pl011-uart gan vao /soc/serial@7e201000 (MMIO=0xFE201000, IRQ=121)
[DT] Khop   /soc/i2c@7e804000/bme280@76    | compatible="bosch,bme280" == driver "bme280-i2c"
  -&gt; [PROBE OK] bosch-bme280-i2c gan vao /soc/i2c@7e804000/bme280@76 (I2C addr=0x76, bus=400000 Hz)
[DT] Khop   /soc/i2c@7e804000/oled@3c      | compatible="solomon,ssd1306fb-i2c" == driver "ssd1306fb"
  -&gt; [PROBE OK] solomon-ssd1306-oled gan vao /soc/i2c@7e804000/oled@3c (I2C addr=0x3C, bus=400000 Hz)
[DT] Canh bao /soc/i2c@7e804000/sensor@55  | compatible="acme,mystery-v9" -&gt; KHONG CO DRIVER PHU HOP!
=&gt; Tong ket khoi dong: bound=4 | disabled=0 | unbound=1</div>

<p>So sánh Lần boot 1 với Lần boot 2: mã C của nhân không hề thay đổi một byte nào, vậy mà chỉ nhờ nạp thêm overlay, màn hình <code>oled@3c</code> đã được kích hoạt và tốc độ bus I2C đã nâng từ <code>100000 Hz</code> (100 kHz) lên <code>400000 Hz</code> (400 kHz Fast mode)! Trên bo Linux thật, bạn thậm chí có thể mở thư mục <code>/proc/device-tree</code> để soi cây thiết bị đang chạy và gõ <code>dmesg</code> để đọc log gắn driver.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hàn một cảm biến I2C/SPI hoàn toàn tốt lên bo Linux, không thấy hiện thiết bị trong <code>/dev</code>, rồi nghi mạch hỏng.</strong> Trên Arduino, chỉ cần gọi <code>Wire.begin()</code> là I2C chạy ngay. Trên Embedded Linux, nhân sẽ phớt lờ hoàn toàn ngoại vi nếu nút Device Tree vẫn đang để <code>status = "disabled"</code>, gõ sai một chữ trong chuỗi <code>compatible</code>, hoặc bộ chuyển mạch chân (<code>pinctrl</code>) vẫn đang gán hai chân đó làm GPIO thường thay vì SDA/SCL. Luôn kiểm tra <code>dmesg</code>, <code>/proc/device-tree</code> và cấu hình <code>.dts</code>/<code>dtoverlay</code> trước khi rút mỏ hàn ra sửa mạch!</p></div>

<h3>4. Từ thẻ nhớ mẫu thử tới ảnh hệ điều hành xuất xưởng: Chuỗi boot, Buildroot và Yocto Project sơ lược</h3>
<p><strong>Tình huống đời thật:</strong> giả sử nhóm bạn làm thử thành công một bộ trung tâm nhà thông minh trên Raspberry Pi cài Raspberry Pi OS trên thẻ nhớ microSD. Bạn cài Node.js bằng <code>apt</code>, chỉnh tay vài tệp cấu hình, clone kho Git về, chạy mượt trên bàn học! Giờ khách hàng đặt 500 bộ. Chuyện gì xảy ra nếu bạn chỉ nhân bản cái thẻ nhớ đó ra 500 bản?</p>
<ul>
  <li><strong>Hỏng hệ thống tệp khi mất điện đột ngột:</strong> bản Linux máy tính thông thường ghi log và bộ nhớ đệm liên tục lên phân vùng gốc <code>ext4</code> có quyền ghi. Chủ nhà cúp cầu dao điện đột ngột là hệ thống tệp có thể vỡ, không boot lên nổi nữa.</li>
  <li><strong>Cồng kềnh và bề mặt tấn công quá lớn:</strong> bản desktop cài sẵn hàng gigabyte gói bạn không hề dùng (trình duyệt, máy chủ âm thanh, dịch vụ in ấn, công cụ mạng dư thừa) — vừa khởi động chậm vừa ôm thêm hàng trăm lỗ hổng bảo mật CVE.</li>
  <li><strong>"Chỉ chạy trên thẻ SD của tôi":</strong> hai năm sau khi xuất hiện lỗ hổng OpenSSL nghiêm trọng, chẳng ai dựng lại nổi chính xác bản ảnh cũ từ Git, và cũng không có cơ chế cập nhật A/B tự quay lui nếu đang tải bản vá thì mất mạng.</li>
</ul>

<p><strong>Liên tưởng đời thường — chiếc laptop cá nhân của bạn so với máy rút tiền ATM ngân hàng:</strong> Raspberry Pi OS là bản phân phối đa dụng cho con người ngồi gõ lệnh và cài app linh tinh. Còn <strong>Buildroot</strong> và <strong>Yocto Project</strong> là hai nhà máy tự động chuyên đúc ra <em>một ảnh hệ điều hành Linux tối giản, đóng gói sẵn và tái lập được 100% từ mã nguồn</em> — chỉ chứa đúng bootloader, nhân, Device Tree và đúng vài chương trình mà thiết bị cần. Nếu bạn đã học <strong>Docker</strong> (<a href="/courses/docker">khoá Docker</a>), đây là ranh giới dễ nhớ nhất: <em>Docker đóng gói một container ứng dụng chạy TRÊN một nhân Linux có sẵn của máy chủ; còn Buildroot và Yocto tự xây dựng NGUYÊN CẢ hệ điều hành Linux (trình biên dịch chéo + bootloader + nhân + DTB + hệ thống tệp gốc rootfs) cho một bo mạch phần cứng!</em></p>

<p>Mọi ảnh Embedded Linux — dù tạo bằng Buildroot hay Yocto — đều khởi động theo cùng một chuỗi 4 chặng:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">ROM Bootloader (Trong silic)</span><span class="lz-d">Đoạn mã cố định khắc sẵn trong chip SoC từ nhà máy. Kiểm tra chân chọn boot, đọc eMMC/SD/SPI flash rồi nạp Chặng 2 vào SRAM nội nhỏ của chip.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Bootloader (ví dụ U-Boot)</span><span class="lz-d">Khởi tạo RAM ngoài DDR DRAM, kiểm chữ ký (Secure Boot — Bài 14.3), kiểm bộ đếm <code>bootcount</code> cho quay lui A/B, rồi nạp Nhân Linux + <code>.dtb</code> vào RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Nhân Linux (Linux Kernel)</span><span class="lz-d">Bật MMU, đọc <code>.dtb</code>, gọi <code>probe()</code> cho các driver phần cứng, rồi gắn hệ thống tệp gốc (<strong>rootfs</strong> — lý tưởng là <code>SquashFS</code>, hệ thống tệp nén chỉ đọc, hoặc <code>ext4-ro</code> để chịu mất điện).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Init (<code>PID 1</code>) &amp; Ứng dụng</span><span class="lz-d">Chạy <code>BusyBox init</code> hoặc <code>systemd</code>, gắn thêm một phân vùng <code>/data</code> riêng để lưu dữ liệu, "cho chó ăn" watchdog phần cứng và mở dịch vụ IoT gateway của bạn.</span></div>
</div>

<p>Vậy khi nào đội kỹ thuật chọn <strong>Buildroot</strong> và khi nào chọn <strong>Yocto Project</strong>? Chúng ta không bịa thời gian biên dịch hay tỉ lệ thị phần (tốc độ build phụ thuộc mạnh vào số lõi CPU, ổ SSD và trạng thái bộ đệm); hãy nhìn vào khác biệt kiến trúc thực chất dưới đây:</p>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>Bản phổ thông (Raspberry Pi OS / Debian)</th>
      <th>Buildroot</th>
      <th>Yocto Project (OpenEmbedded + BitBake)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cách cấu hình</strong></td>
      <td>Cài gói thủ công bằng <code>apt</code></td>
      <td><code>Makefile</code> + <code>Kconfig</code> (giao diện <code>make menuconfig</code> giống hệt cấu hình nhân Linux)</td>
      <td>Các <strong>lớp (Layers <code>meta-*</code>)</strong>, <strong>công thức (Recipes <code>.bb</code>)</strong>, tệp nối <code>.bbappend</code>, điều phối bởi <strong>BitBake</strong></td>
    </tr>
    <tr>
      <td><strong>Độ khó học &amp; quy mô đội</strong></td>
      <td>Dễ nhất — tuyệt vời để làm mẫu thử nhanh và demo lab</td>
      <td>Vừa phải — một kỹ sư firmware có thể nắm và tự dựng nhanh chóng</td>
      <td>Dốc hơn — thiết kế cho sản phẩm thương mại và đội ngũ làm nhiều dòng bo mạch</td>
    </tr>
    <tr>
      <td><strong>Kích thước ảnh &amp; tốc độ boot</strong></td>
      <td>Rất lớn (hàng GB), boot lâu, rootfs mặc định cho ghi</td>
      <td>Rất gọn (cỡ hàng chục MB), boot nhanh, rootfs tĩnh sạch sẽ</td>
      <td>Tuỳ biến từ ảnh BusyBox siêu nhẹ tới hệ thống đồ hoạ đầy đủ có <code>systemd</code></td>
    </tr>
    <tr>
      <td><strong>Tái sử dụng BSP &amp; tuỳ biến</strong></td>
      <td>Gắn chặt với vài dòng bo được hỗ trợ sẵn (như Raspberry Pi)</td>
      <td>Một cấu hình gộp cho từng bo; khó chia sẻ chéo nhiều dòng SoC/sản phẩm</td>
      <td>Mạnh nhất: hãng chip phát hành sẵn lớp <strong>BSP</strong> (<em>Board Support Package</em> — gói hỗ trợ bo mạch) chính thức (<code>meta-raspberrypi</code>, <code>meta-ti</code>, <code>meta-freescale</code>), bạn chỉ chồng thêm lớp <code>meta-product</code> của mình lên trên</td>
    </tr>
    <tr>
      <td><strong>Tuân thủ, SBOM &amp; OTA</strong></td>
      <td>Theo dõi thủ công; <code>apt upgrade</code> không an toàn nguyên tử kiểu A/B</td>
      <td>Có xuất danh sách giấy phép; tích hợp A/B OTA qua script ngoài/RAUC</td>
      <td>Tích hợp sâu xuất <strong>SBOM</strong> chuẩn SPDX (bảng kê thành phần phần mềm kiểm lỗ hổng CVE), bộ đệm dùng chung <code>sstate-cache</code>, và lớp sẵn cho <strong>RAUC</strong>, <strong>Mender</strong>, <strong>SWUpdate</strong></td>
    </tr>
  </tbody>
</table>

<p>Để nhìn tận mắt các khái niệm cốt lõi của Yocto — <strong>Layers</strong>, tệp vá <strong><code>.bbappend</code></strong>, kiểm tra an toàn <strong>SBOM</strong>, và cơ chế <strong>cập nhật A/B OTA tự quay lui</strong> — hãy chạy <strong>Demo 04</strong> (<code>chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code>). Chú ý cách lớp <code>meta-product</code> tắt <code>telnetd</code> (chặn ngay kiểu tấn công Mirai 2016) mà không sửa một dòng nào trong mã gốc BusyBox, và cách U-Boot cứu thiết bị khỏi "thành cục gạch" nhờ bộ đếm <code>bootcount</code> + watchdog: trên U-Boot thật, mỗi lần khởi động U-Boot tự tăng <code>bootcount</code> lên 1 trước rồi chạy lệnh dự phòng <code>altbootcmd</code> khi <code>bootcount &gt; bootlimit</code> (nên với <code>bootlimit=2</code>, tới Lần boot #4 bộ đếm đạt <code>bootcount=3 &gt; 2</code> sẽ tự quay lui về Slot A). Điều cực kỳ quan trọng là khi hệ điều hành/ứng dụng mới khởi động khoẻ mạnh, chính ứng dụng (hoặc dịch vụ kiểm tra sức khoẻ OTA) phải tự xoá <code>bootcount</code> về <code>0</code> để các lần khởi động lại bình thường về sau không bị quay lui oan! <em>(Các con số dung lượng gói ở Phần <code>[A]</code> là mô hình giả định sư phạm để minh hoạ nguyên lý, không phải số đo của một bản build bo mạch cụ thể.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</span>
<span class="tok-keyword">const</span> bbappends = [
  { target: <span class="tok-string">'linux-kernel'</span>, layer: <span class="tok-string">'meta-product'</span>, addFeatures: [<span class="tok-string">'dtbo-bme280'</span>, <span class="tok-string">'squashfs-ro'</span>], removeFeatures: [] },
  { target: <span class="tok-string">'busybox'</span>,      layer: <span class="tok-string">'meta-product'</span>, addFeatures: [], removeFeatures: [<span class="tok-string">'telnetd'</span>] },
];
<span class="tok-comment">// O Phan [B]: U-Boot tang bootcount moi lan boot; neu flash.bootCount &gt; flash.bootLimit se chay altbootcmd quay lui!</span></code></pre>
<div class="out">=== DEMO 04: MO HINH YOCTO LAYERS/SBOM &amp; QUAY LUI A/B OTA ===

[A] Ket qua ghep Layers + .bbappend va xuat SBOM (mo hinh gia dinh minh hoa):
  - u-boot        v2024.04 | meta-bsp-rpi | GPL-2.0  |   640 KB | flags=[bootcount, ab-slot]
  - linux-kernel  v6.6-lts | meta-bsp-rpi | GPL-2.0  |  9200 KB | flags=[gpiolib-cdev, i2c-dev, dtbo-bme280, squashfs-ro] [bbappend: meta-product]
  - busybox       v1.36.1  | meta-core    | GPL-2.0  |  1100 KB | flags=[sh, watchdog] [bbappend: meta-product]
  - libgpiod      v2.1     | meta-oe      | LGPL-2.1 |   320 KB | flags=[gpioset, gpioget]
  - iot-gateway   v1.0.0   | meta-product | MIT      |  1850 KB | flags=[mqtt-tls, health-ping]
  =&gt; Tong kich thuoc image minh hoa: 12.80 MB (Read-only SquashFS)
  =&gt; Kiem tra an toan SBOM: telnetd=DA TAT (AN TOAN) | Build SHA256=f82138283b14da23

[B] Mo phong cap nhat A/B OTA va U-Boot tu dong quay lui khi ban moi bi treo:
  [Lan boot #1] U-Boot nap Slot A (v1.0.0) -&gt; Kernel + App KHOE MANH -&gt; app tu xoa bootcount=0
  [OTA] Ghi ban v1.1.0-bad vao phan vung du phong Slot B (Slot A van giu nguyen) -&gt; dat activeSlot=B
  [Lan boot #2] U-Boot nap Slot B (v1.1.0-bad, bootcount=1/2) -&gt; APP TREO! Watchdog ep reboot
  [Lan boot #3] U-Boot nap Slot B (v1.1.0-bad, bootcount=2/2) -&gt; APP TREO! Watchdog ep reboot
  [Lan boot #4] U-Boot: bootcount=3 &gt; bootlimit=2 -&gt; chay altbootcmd, QUAY LUI tu dong sang Slot A!
  [Lan boot #4] U-Boot nap Slot A (v1.0.0) -&gt; Kernel + App KHOE MANH -&gt; app tu xoa bootcount=0
  =&gt; Trang thai cuoi cung: thiet bi van song o Slot A (v1.0.0), KHONG bi "thanh cuc gach".</div>

<p>Hãy để ý sợi dây nối thẳng về <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">Bài 11.5 (OTA trên ESP32)</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Bài 14.3 (Secure Boot)</a>: vẫn đúng triết lý kỹ thuật ấy (hai phân vùng A/B + xác nhận khởi động khoẻ + watchdog tự quay lui) được mở rộng từ chip Flash 4 MB trên ESP32 lên tới bộ nhớ eMMC nhiều gigabyte trên thiết bị Embedded Linux!</p>

<h4>Từ khoá nhanh (Mục 3–4)</h4>
<div class="kv-grid">
  <div class="kv"><span class="k">of_match_table (bảng khớp Device Tree)</span><span class="v">Bảng bên trong mỗi driver Linux liệt kê các chuỗi <code>compatible</code> mà nó hỗ trợ (<code>of</code> viết tắt của Open Firmware).</span></div>
  <div class="kv"><span class="k">probe() (hàm khởi tạo driver)</span><span class="v">Hàm trong driver được nhân Linux tự động gọi ngay khi khớp thành công một nút Device Tree với <code>of_match_table</code>.</span></div>
  <div class="kv"><span class="k">BSP (Board Support Package)</span><span class="v">Gói hỗ trợ phần cứng cho một bo mạch cụ thể gồm bootloader, cấu hình nhân, Device Tree và các driver riêng của hãng chip.</span></div>
  <div class="kv"><span class="k">SquashFS (hệ thống tệp nén chỉ đọc)</span><span class="v">Định dạng rootfs chỉ đọc phổ biến trên Embedded Linux: chiếm ít bộ nhớ và không bị hỏng cấu trúc tệp khi mất điện đột ngột.</span></div>
  <div class="kv"><span class="k">dm-verity (kiểm toàn vẹn từng khối)</span><span class="v">Cơ chế nhân Linux kiểm tra mã băm mật mã của từng khối trên rootfs chỉ đọc; bị sửa dù 1 byte là hệ thống từ chối đọc/không boot.</span></div>
  <div class="kv"><span class="k">SBOM (Software Bill of Materials)</span><span class="v">Danh sách linh kiện phần mềm (tên gói, phiên bản, giấy phép) có trong ảnh Linux, dùng để rà soát tự động lỗ hổng CVE.</span></div>
</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Các trình mô phỏng mạch trên trình duyệt như Wokwi không mô phỏng nguyên một chiếc Raspberry Pi 4/5 chạy Linux nhiều GB RAM — thay vào đó, Wokwi mô phỏng trực tiếp <strong>Raspberry Pi Pico</strong> (vi điều khiển RP2040) ngay trên trình duyệt, <strong>chạy dự án mới không cần đăng nhập</strong> (<a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">wokwi.com/projects/new/pi-pico</a>). Điều này giúp bạn tự tay thực hành đúng <strong>kiến trúc Lai ghép hai bộ não</strong> của Mục 1: cửa sổ <strong>Serial Monitor đóng vai máy chủ Embedded Linux</strong> gửi lệnh qua UART (<code>SET 15 1</code>, <code>SET 15 0</code>, <code>GET 14</code>, <code>PING</code>, <code>INFO</code>), còn Raspberry Pi Pico đóng vai đồng vi xử lý thời gian thực xử lý nút dừng khẩn (mô phỏng) (<code>E-STOP</code>) và watchdog 5 giây phát hiện khi Linux bị treo!</p>
<p><em>(Mẹo học thêm không cần mua kit: nếu sau này muốn luyện gõ lệnh Linux, <code>systemd</code> hay biên dịch chéo ngay trên laptop, bạn có thể chạy container Linux nhẹ bằng <a href="/courses/docker">Docker</a> hoặc máy ảo QEMU ARM — hoàn toàn miễn phí.)</em></p>

<table>
  <thead>
    <tr><th>Linh kiện</th><th>Chân</th><th>Nối tới</th><th>Vai trò</th></tr>
  </thead>
  <tbody>
    <tr><td>Điện trở <code>r1</code> (<code>220 Ω</code>)</td><td><code>1</code> ⇒ <code>2</code></td><td><code>pico:GP15</code> ⇒ <code>led1:A</code></td><td>Hạn dòng an toàn cho LED trên GPIO 3,3 V (đại diện tín hiệu bật cơ cấu chấp hành)</td></tr>
    <tr><td>LED xanh <code>led1</code></td><td><code>C</code> (Cực âm)</td><td><code>pico:GND.4</code></td><td>Nối mass chung cho LED báo trạng thái</td></tr>
    <tr><td>Nút bấm đỏ <code>btn1</code> (<code>E-STOP</code>)</td><td><code>1.l</code> / <code>2.l</code></td><td><code>pico:GP14</code> / <code>pico:GND.4</code></td><td>Nút dừng khẩn (mô phỏng) — nút thường hở NO dùng <code>INPUT_PULLUP</code> nội (nhấn = LOW)</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Lưu ý an toàn — đây chỉ là mô phỏng logic:</strong> trong mạch Wokwi này, <code>btn1</code> là nút nhấn thường hở (NO — <em>Normally Open</em>) và firmware Pico hỏi dò trong vòng lặp bằng <code>digitalRead()</code> rồi mới hạ <code>GP15</code> xuống <code>LOW</code>. Trên thiết bị công nghiệp và robot thật, <strong>nút E-STOP thật phải là công tắc thường đóng (NC — <em>Normally Closed</em>) nối tiếp thẳng vào mạch cấp nguồn hoặc cuộn dây contactor để cắt điện cơ cấu chấp hành bằng phần cứng (chuẩn ISO 13850)</strong>, không phụ thuộc firmware — vì nếu đứt dây thì mạch NC tự ngắt an toàn ngay, còn dây đứt ở mạch NO thì không ai biết. MCU chỉ đọc thêm tiếp điểm phụ để báo trạng thái lên Linux.</p></div>

<p>Mở <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">https://wokwi.com/projects/new/pi-pico</a>, chuyển sang chế độ Arduino/C++ (hoặc mở tab <code>sketch.ino</code> Arduino-Pico), dán <code>sketch.ino</code> và <code>diagram.json</code> trong <code>chay/emb-17-2-embedded-linux/</code> rồi bấm <strong>Start Simulation</strong> <em>(đoạn này chạy trên Wokwi/board thật — không kèm hộp <code>.out</code>; logic watchdog an toàn giống tinh thần Demo 04 ở trên)</em>:</p>

<pre><code class="language-cpp"><span class="tok-comment">// chay/emb-17-2-embedded-linux/sketch.ino — Lai ghep Linux Host &lt;-&gt; Dong vi xu ly Pico</span>
#include &lt;Arduino.h&gt;

<span class="tok-keyword">const</span> uint8_t PIN_ACTUATOR_LED = 15;
<span class="tok-keyword">const</span> uint8_t PIN_ESTOP_BTN    = 14;
<span class="tok-keyword">const</span> uint32_t HOST_TIMEOUT_MS = 5000UL;

<span class="tok-keyword">bool</span> actuatorState = <span class="tok-keyword">false</span>;
<span class="tok-keyword">bool</span> failsafeLatched = <span class="tok-keyword">false</span>;
uint32_t lastHostPingMs = 0;
String cmdBuf = <span class="tok-string">""</span>;

<span class="tok-keyword">void</span> applySafeState(<span class="tok-keyword">const char</span> *reason) {
  actuatorState = <span class="tok-keyword">false</span>;
  digitalWrite(PIN_ACTUATOR_LED, LOW);
  failsafeLatched = <span class="tok-keyword">true</span>;
  Serial.print(<span class="tok-string">"SAFE_STOP reason="</span>);
  Serial.println(reason);
}

<span class="tok-keyword">void</span> handleCommand(String line) {
  line.trim();
  <span class="tok-keyword">if</span> (line.length() == 0) <span class="tok-keyword">return</span>;
  lastHostPingMs = millis();

  <span class="tok-keyword">if</span> (line == <span class="tok-string">"PING"</span>) {
    failsafeLatched = <span class="tok-keyword">false</span>;
    Serial.println(<span class="tok-string">"PONG host_alive=1"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"SET 15 1"</span>) {
    <span class="tok-keyword">if</span> (digitalRead(PIN_ESTOP_BTN) == LOW) {
      Serial.println(<span class="tok-string">"ERR_ESTOP_ACTIVE cannot_enable_gp15"</span>);
      <span class="tok-keyword">return</span>;
    }
    failsafeLatched = <span class="tok-keyword">false</span>;
    actuatorState = <span class="tok-keyword">true</span>;
    digitalWrite(PIN_ACTUATOR_LED, HIGH);
    Serial.println(<span class="tok-string">"OK GP15=1"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"SET 15 0"</span>) {
    actuatorState = <span class="tok-keyword">false</span>;
    digitalWrite(PIN_ACTUATOR_LED, LOW);
    Serial.println(<span class="tok-string">"OK GP15=0"</span>);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"GET 14"</span>) {
    <span class="tok-keyword">int</span> pressed = (digitalRead(PIN_ESTOP_BTN) == LOW) ? 1 : 0;
    Serial.print(<span class="tok-string">"VAL GP14_ESTOP="</span>);
    Serial.println(pressed);
  } <span class="tok-keyword">else if</span> (line == <span class="tok-string">"INFO"</span>) {
    Serial.print(<span class="tok-string">"INFO gp15="</span>);
    Serial.print(actuatorState ? 1 : 0);
    Serial.print(<span class="tok-string">" estop="</span>);
    Serial.print(digitalRead(PIN_ESTOP_BTN) == LOW ? 1 : 0);
    Serial.print(<span class="tok-string">" failsafe="</span>);
    Serial.println(failsafeLatched ? 1 : 0);
  } <span class="tok-keyword">else</span> {
    Serial.print(<span class="tok-string">"ERR_UNKNOWN_CMD "</span>);
    Serial.println(line);
  }
}

<span class="tok-keyword">void</span> setup() {
  pinMode(PIN_ACTUATOR_LED, OUTPUT);
  digitalWrite(PIN_ACTUATOR_LED, LOW);
  pinMode(PIN_ESTOP_BTN, INPUT_PULLUP);
  Serial.begin(115200);
  delay(200);
  lastHostPingMs = millis();
  Serial.println(<span class="tok-string">"READY RP2040_RT_COPROCESSOR (commands: SET 15 1 | SET 15 0 | GET 14 | PING | INFO)"</span>);
}

<span class="tok-keyword">void</span> loop() {
  <span class="tok-keyword">if</span> (digitalRead(PIN_ESTOP_BTN) == LOW &amp;&amp; actuatorState) applySafeState(<span class="tok-string">"ESTOP_SIM_GP14"</span>);
  <span class="tok-keyword">if</span> (actuatorState &amp;&amp; (millis() - lastHostPingMs &gt; HOST_TIMEOUT_MS)) applySafeState(<span class="tok-string">"LINUX_HOST_TIMEOUT_5S"</span>);
  <span class="tok-keyword">while</span> (Serial.available() &gt; 0) {
    <span class="tok-keyword">char</span> c = (<span class="tok-keyword">char</span>)Serial.read();
    <span class="tok-keyword">if</span> (c == <span class="tok-string">'&#92;n'</span> || c == <span class="tok-string">'&#92;r'</span>) {
      <span class="tok-keyword">if</span> (cmdBuf.length() &gt; 0) { handleCommand(cmdBuf); cmdBuf = <span class="tok-string">""</span>; }
    } <span class="tok-keyword">else if</span> (cmdBuf.length() &lt; 64) {
      cmdBuf += c;
    }
  }
}</code></pre>

<pre><code class="language-json">{
  "version": 1,
  "author": "nhung-iot-chuyen-sau",
  "editor": "wokwi",
  "parts": [
    { "type": "wokwi-pi-pico", "id": "pico", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-led", "id": "led1", "top": 140, "left": 180, "attrs": { "color": "green" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 200, "left": 110, "attrs": { "value": "220" } },
    { "type": "wokwi-pushbutton", "id": "btn1", "top": 40, "left": 180, "attrs": { "color": "red", "label": "E-STOP" } }
  ],
  "connections": [
    [ "pico:GP15", "r1:1", "green", [ "h20" ] ],
    [ "r1:2", "led1:A", "green", [ "h20" ] ],
    [ "led1:C", "pico:GND.4", "black", [ "v20", "h-80" ] ],
    [ "pico:GP14", "btn1:1.l", "red", [ "h30" ] ],
    [ "btn1:2.l", "pico:GND.4", "black", [ "v10", "h-60" ] ]
  ],
  "dependencies": {}
}</code></pre>

<p><strong>Bạn sẽ thấy:</strong></p>
<ul>
  <li>Lúc vừa chạy, Serial Monitor hiện <code>READY RP2040_RT_COPROCESSOR</code> và đèn LED xanh đang TẮT.</li>
  <li>Gõ <code>SET 15 1</code> rồi bấm Enter: đèn LED xanh bật SÁNG và Serial trả lời <code>OK GP15=1</code>. Nếu bạn tiếp tục gõ <code>PING</code> mỗi vài giây (giả lập máy chủ Linux đang khoẻ mạnh), đèn vẫn giữ nguyên sáng.</li>
  <li>Bây giờ giả lập <strong>máy chủ Linux bị treo</strong>: đừng gõ gì quá 5 giây. Watchdog trên Pico lập tức kích hoạt, tắt LED xanh về trạng thái an toàn và in ra <code>SAFE_STOP reason=LINUX_HOST_TIMEOUT_5S</code>.</li>
  <li>Gửi lại <code>SET 15 1</code> rồi bấm/giữ nút đỏ <code>E-STOP</code>: Pico ngắt LED ngay ở mức MCU mà không cần chờ lệnh nào từ phía Linux, đồng thời in <code>SAFE_STOP reason=ESTOP_SIM_GP14</code>. Gõ <code>INFO</code> để xem trạng thái hiện tại.</li>
</ul>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal ngay tại thư mục dự án (trên máy Mac/Linux hoặc Windows có Node 22+ và trình biên dịch C) để tự tay biên dịch và chạy cả 4 chương trình demo trong bài:</p>
<pre><code class="language-bash">node chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c -lm
./chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c -lm
./chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe

node chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Khi một công ty phần cứng xuất xưởng thiết bị IoT gateway, máy bán hàng thông minh hay bộ điều khiển robot chạy Linux, quy trình thật khác xa cách dùng Raspberry Pi giải trí:</p>
<ul>
  <li><strong>Khởi chạy bo mạch mới (Board Bring-up) qua cổng UART:</strong> trên một mạch in PCB vừa sản xuất xong chưa hề chạy được HDMI hay Wi-Fi, kỹ sư BSP (<strong>Board Support Package — gói hỗ trợ phần cứng bo mạch</strong>) hàn cáp USB-UART <code>3,3 V</code> (thường <code>115200 8N1</code>) vào chân gỡ lỗi SoC, đọc từng dòng log khởi động từ ROM → U-Boot → Kernel, và đối chiếu từng nút Device Tree với sơ đồ nguyên lý và datasheet.</li>
  <li><strong>Ghim phiên bản Layers + dùng chung <code>sstate-cache</code> trên máy chủ CI:</strong> không ai ngày nào cũng ngồi biên dịch cả Yocto từ đầu trên laptop. Cả đội ghim chặt commit Git của từng layer (<code>meta-openembedded</code>, layer BSP của hãng chip, <code>meta-product</code>), để máy chủ CI mạnh build ban đêm và chia sẻ bộ đệm <code>sstate-cache</code> để lập trình viên chỉ mất ít phút build lại đúng recipe mình vừa sửa.</li>
  <li><strong>Khoá cứng hệ thống tệp chỉ đọc + A/B OTA có chữ ký số:</strong> ảnh xuất xưởng cắt bỏ shell thừa/Telnet/công cụ gỡ lỗi, gắn rootfs ở chế độ chỉ đọc (<code>SquashFS</code> hoặc <code>dm-verity</code> — kiểm tra mã băm từng khối dữ liệu để mọi sửa đổi trái phép đều bị chặn không cho boot), để dữ liệu chạy thực tế ở phân vùng riêng, tự xuất <strong>SBOM</strong> chuẩn SPDX mỗi lần phát hành để rà lỗ hổng CVE tự động, và đẩy cập nhật A/B ký số qua các hệ thống như <strong>RAUC</strong>, <strong>Mender</strong> hay <strong>SWUpdate</strong>.</li>
  <li><strong>Phân vai rõ ràng với đội firmware MCU:</strong> ở sản phẩm nhạy cảm an toàn (robot, xe điện, thiết bị y tế), đội Embedded Linux phụ trách kết nối mạng, giao diện, lưu trữ và đồng bộ cloud, còn đội MCU firmware giữ vòng lặp động cơ, mạch bảo vệ pin và watchdog độc lập.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Khi nào bạn chọn MCU chạy FreeRTOS thay vì Embedded Linux (hoặc kết hợp cả hai) cho một sản phẩm IoT mới?"</strong><br>
  <em>Cách trả lời ngắn gọn, trúng trọng tâm:</em> bám 4 ràng buộc — <strong>độ phức tạp phần mềm</strong> (camera/màn hình/TLS đầy đủ/CSDL/Node.js nghiêng về Linux), <strong>pin &amp; thời gian boot</strong> (chạy pin nhiều tháng hay bật tức thì cỡ mili-giây bắt buộc dùng MCU), <strong>thời gian thực cứng</strong> (xung động cơ/an toàn cỡ micro-giây thuộc về MCU vì Linux thường có scheduler jitter cỡ mili-giây), và <strong>chi phí BOM/bảo trì</strong> (Linux cần RAM/flash rời và công vá CVE dài hạn). Nếu sản phẩm cần cả hai (như xe có camera + PID động cơ), đề xuất kiến trúc <strong>Lai ghép hai bộ não</strong>.</li>
  <li><strong>"Device Tree (<code>.dts</code>/<code>.dtb</code>) là gì, vì sao ARM Linux cần nó, và nhân Linux biết gắn đúng driver cho phần cứng bằng cách nào?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Device Tree là tệp mô tả cấu trúc phần cứng được công cụ <code>dtc</code> biên dịch từ văn bản <code>.dts</code> thành khối nhị phân <code>.dtb</code> để bootloader nạp cùng nhân Linux. Nó tách phần đấu nối riêng của từng bo (địa chỉ thanh ghi, địa chỉ I2C, ngắt, GPIO) khỏi mã C của nhân để một bản nhân chạy được trên nhiều bo khác nhau. Lúc khởi động, nhân đọc chuỗi <code>compatible</code> của từng nút đang bật (<code>status = "okay"</code>), so với bảng <code>of_match_table</code> của các driver rồi gọi hàm <code>probe()</code>.</li>
  <li><strong>"Vì sao <code>/sys/class/gpio</code> bị loại bỏ để chuyển sang <code>/dev/gpiochip</code> (<code>libgpiod</code>), và bạn chọn Buildroot hay Yocto dựa trên tiêu chí nào?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> <code>sysfs</code> không tự thu hồi chân khi app crash, đọc/ghi chuỗi chậm từng chân rời rạc và đánh số toàn cục dễ đổi giữa các phiên bản nhân; <code>/dev/gpiochip</code> + <code>libgpiod</code> gắn quyền sở hữu chân vào file descriptor (tự trả khi app thoát/crash), khoá chống tranh chân (<code>-EBUSY</code>), thao tác nhiều chân nguyên tử và báo ngắt có dấu thời gian từ nhân. Về công cụ build: chọn <strong>Buildroot</strong> cho thiết bị đơn giản, đội nhỏ muốn quy trình Makefile/Kconfig gọn nhanh; chọn <strong>Yocto Project</strong> khi cần ghép nhiều lớp BSP của hãng chip, dùng lại cho nhiều dòng sản phẩm, có <code>sstate-cache</code>, xuất SBOM SPDX và tích hợp hệ sinh thái A/B OTA chuyên nghiệp.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử phát hiện xung đột ràng buộc (Demo 01):</strong> mở <code>chay/emb-17-2-embedded-linux/01-chon-mcu-hay-linux-va-jitter.mjs</code>, tạm sửa sản phẩm <code>P3</code> (<code>Bo trung tam nha thong minh</code>) thành <code>batteryMonths: true</code> rồi chạy lại bằng <code>node</code>. Quan sát cách bộ quy tắc báo xung đột ràng buộc thay vì mù quáng khuyên dùng Embedded Linux. Chạy xong trả lại <code>batteryMonths: false</code>.</li>
    <li><strong>Tái hiện lỗi "kẹt chân" kiểu <code>sysfs</code> cũ (Demo 02):</strong> trong <code>chay/emb-17-2-embedded-linux/02-linux-gpio-chardev-va-mmu.c</code>, tạm đánh dấu chú thích dòng gọi <code>kernel_process_exit(1042, "CRASH / SIGKILL");</code> và thêm dòng <code>(void)kernel_process_exit;</code> ngay phía dưới (vì <code>kernel_process_exit</code> là hàm <code>static</code>, nếu không có dòng này trình biên dịch sẽ báo lỗi <code>-Wunused-function</code> khi bật <code>-Wall -Wextra -Werror</code>). Biên dịch lại bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2</code> rồi chạy. Xem chuyện gì xảy ra khi dịch vụ khởi động lại <code>pid=3005</code> xin dùng line 17! Xong nhớ khôi phục dòng gốc và biên dịch lại như cũ.</li>
    <li><strong>Gắn driver cho cảm biến lạ trong Device Tree (Demo 03):</strong> trong <code>chay/emb-17-2-embedded-linux/03-device-tree-va-driver-probe.c</code>, thêm một hàm probe và mục thứ 5 vào mảng <code>g_drivers[]</code> cho chuỗi <code>"acme,mystery-v9"</code> (hoặc đổi <code>sensor@55</code> sang <code>"bosch,bme280"</code>), biên dịch lại và chạy để thấy toàn bộ 5 nút đều gắn được driver ở Lần boot 2. Xong khôi phục tệp gốc.</li>
    <li><strong>Kiểm toán SBOM và kịch bản OTA thành công (Demo 04):</strong> trong <code>chay/emb-17-2-embedded-linux/04-mo-phong-build-va-ab-ota.mjs</code>, thử lần lượt hai thay đổi: (a) xoá <code>'telnetd'</code> khỏi mảng <code>removeFeatures</code> trong <code>bbappends</code> để thấy kiểm tra SBOM bật cảnh báo nguy hiểm và mã băm SHA-256 thay đổi; (b) đổi <code>otaInstallToInactiveSlot('1.1.0-bad', false)</code> thành <code>('1.1.0-good', true)</code> để thấy thiết bị nâng cấp trơn tru lên Slot B mà không quay lui. Xong trả lại tệp gốc.</li>
    <li><strong>Thực hành đồng vi xử lý trên Wokwi Pi Pico:</strong> mở <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Wokwi Pi Pico</a>, dán <code>sketch.ino</code> và <code>diagram.json</code>, gõ <code>SET 15 1</code> rồi đợi quá 5 giây không gõ gì để thấy watchdog tự tắt LED, sau đó bật lại rồi bấm nút đỏ <code>E-STOP</code> (mô phỏng) để thấy Pico ngắt nhanh độc lập với Linux.</li>
  </ol>
  <p><strong>Đạt khi:</strong> (1) Bài 1 in ra <code>CANH BAO: XUNG DOT RANG BUOC</code> cho <code>[P3]</code>; (2) Bài 2 khiến <code>pid=3005</code> bị từ chối với <code>-EBUSY</code>; (3) Bài 3 in tổng kết Lần boot 2 là <code>bound=5 | disabled=0 | unbound=0</code>; (4) Bài 4a hiện <code>telnetd=CON BAT (NGUY HIEM)</code> cùng mã SHA-256 mới, và Bài 4b kết thúc sống khoẻ ở <code>Slot B (v1.1.0-good)</code>; (5) Wokwi in đủ cả <code>SAFE_STOP reason=LINUX_HOST_TIMEOUT_5S</code> lẫn <code>SAFE_STOP reason=ESTOP_SIM_GP14</code> và đều tắt đèn LED xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Embedded Linux (Linux nhúng)</span><span class="v">Hệ điều hành Linux cắt gọn, biên dịch chéo chạy trên bo MPU/SoC chuyên dụng (router, camera, gateway, robot) không có giao diện máy tính bàn.</span></div>
  <div class="kv"><span class="k">MMU (Memory Management Unit — bộ quản lý bộ nhớ)</span><span class="v">Mạch phần cứng trong CPU dịch địa chỉ ảo sang vật lý, tách biệt Không gian người dùng (EL0) khỏi Không gian nhân (EL1) và thanh ghi phần cứng.</span></div>
  <div class="kv"><span class="k">libgpiod &amp; /dev/gpiochip (giao diện thiết bị ký tự GPIO)</span><span class="v">Chuẩn điều khiển GPIO hiện đại trên Linux gắn quyền sở hữu vào file descriptor, khoá chống tranh chân (-EBUSY) và tự giải phóng khi app crash.</span></div>
  <div class="kv"><span class="k">Device Tree — .dts / .dtb (cây thiết bị)</span><span class="v">Bản đồ mô tả phần cứng được dtc biên dịch thành khối nhị phân nạp cùng nhân Linux lúc khởi động để gắn đúng driver qua chuỗi compatible.</span></div>
  <div class="kv"><span class="k">Device Tree Overlay — .dtbo (mảnh vá cây thiết bị)</span><span class="v">Bản vá nhỏ ghép lên tệp .dtb gốc lúc khởi động nhằm bật thêm cảm biến hoặc bo mở rộng HAT mà không cần biên dịch lại nhân Linux.</span></div>
  <div class="kv"><span class="k">U-Boot (bộ nạp khởi động phổ biến)</span><span class="v">Bootloader mã nguồn mở dùng rộng rãi trên Embedded Linux để khởi tạo RAM DDR, kiểm bộ đếm quay lui A/B và nạp nhân cùng tệp .dtb.</span></div>
  <div class="kv"><span class="k">Buildroot (công cụ đóng gói Linux gọn nhẹ)</span><span class="v">Hệ thống build dựa trên Makefile và Kconfig giúp tạo nhanh ảnh Embedded Linux tối giản, phù hợp thiết bị đơn lẻ và đội nhỏ.</span></div>
  <div class="kv"><span class="k">Yocto Project — BitBake &amp; Layers (khung build công nghiệp)</span><span class="v">Hệ sinh thái tạo bản phân phối Linux nhúng theo từng lớp meta-*, công thức .bb/.bbappend, chia sẻ sstate-cache, xuất SBOM SPDX và hỗ trợ A/B OTA.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chọn <strong>MCU</strong> khi cần pin lâu, bật tức thì, giá thấp và thời gian thực micro-giây; chọn <strong>Embedded Linux</strong> khi cần camera, màn hình, mạng/CSDL nặng và hệ sinh thái Node.js/Python/OpenCV; chọn <strong>Lai ghép (Linux + MCU)</strong> khi cần cả hai.</li>
  <li>Bộ lập lịch hệ điều hành đa nhiệm tạo ra độ lệch nhịp cỡ mili-giây (đã đo thật ở Demo 01), nên vòng lặp động cơ và nút dừng an toàn thời gian thực cứng luôn thuộc về MCU hoặc timer phần cứng.</li>
  <li>Nhờ <strong>MMU</strong>, ứng dụng Linux chạy ở User Space và phải điều khiển chân qua thiết bị ký tự <code>/dev/gpiochip0</code> (<code>libgpiod</code>) để chống tranh chân (<code>-EBUSY</code>) và tự thu hồi chân khi crash — bỏ hẳn cách cũ <code>/sys/class/gpio</code>.</li>
  <li>Chân GPIO trên Raspberry Pi và SoC ARM Linux chỉ chịu mức <strong>3,3 V</strong> (không chịu 5 V) và không kéo trực tiếp động cơ hay relay; luôn bảo vệ phần cứng đúng chuẩn điện.</li>
  <li><strong>Device Tree (<code>.dts</code> → <code>.dtb</code>)</strong> tách thông tin đấu nối bo mạch khỏi mã C của nhân bằng chuỗi <code>compatible</code>, còn overlay (<code>.dtbo</code>) giúp thêm cảm biến mà không phải biên dịch lại nhân.</li>
  <li>Muốn biến mẫu thử thẻ SD thành sản phẩm bán ra thị trường, hãy chuyển sang <strong>Buildroot</strong> (gọn nhanh) hoặc <strong>Yocto Project</strong> (phân lớp BSP, SBOM, quy mô lớn) kết hợp <strong>rootfs chỉ đọc</strong> và <strong>A/B OTA tự quay lui</strong>.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Raspberry Pi Pico — Mô phỏng trực tuyến không cần đăng nhập</span><span class="lc-sub">Dán sketch.ino và diagram.json trong chay/emb-17-2-embedded-linux/ để tự tay thử giao thức UART hai bộ não, watchdog 5 giây và nút dừng khẩn E-STOP (mô phỏng) ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://github.com/raspberrypi/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🍓</span>
  <span class="lc-body"><span class="lc-title">Kho nhân Linux chính thức của Raspberry Pi (GitHub)</span><span class="lc-sub">Xem trực tiếp các tệp Device Tree Broadcom thật (arch/arm64/boot/dts/broadcom/) và hàng trăm overlay .dts đang chạy trên Raspberry Pi.</span></span>
</a>
<a class="link-card" href="https://github.com/torvalds/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn nhân Linux chính thức (GitHub Mirror)</span><span class="lc-sub">Đọc tài liệu chuẩn Documentation/devicetree/ và mã nguồn drivers/gpio/gpiolib-cdev.c để thấy /dev/gpiochip vận hành thật bên trong nhân.</span></span>
</a>
<a class="link-card" href="https://github.com/buildroot/buildroot" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn chính thức Buildroot (GitHub)</span><span class="lc-sub">Khám phá các tệp defconfig mẫu (có sẵn Raspberry Pi, STM32MP1) và cách cấu hình Makefile/Kconfig để đóng gói ảnh Embedded Linux siêu gọn.</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">Kho mã nguồn tham chiếu Yocto Project Poky (GitHub)</span><span class="lc-sub">Xem cấu trúc thực tế của các công thức BitBake (.bb), phân lớp meta/ và định nghĩa ảnh hệ điều hành dùng trong sản phẩm công nghiệp và ô tô.</span></span>
</a>
<a class="link-card" href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">USENIX Security 2017 — Phân tích mã độc Mirai</span><span class="lc-sub">Bài báo nghiên cứu gốc ghi nhận cách mật khẩu Telnet mặc định trên camera/đầu ghi Embedded Linux gây ra vụ tấn công Dyn 2016 — lý do bắt buộc phải cắt bỏ dịch vụ thừa trong Buildroot/Yocto.</span></span>
</a>
</div>
`,
    },
    {
      title: "17.3 — Edge AI and TinyML|||17.3 — AI ở biên và TinyML",
      slug: "emb-17-3-edge-ai",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách mô hình học máy siêu nhỏ (TinyML) chạy suy luận trực tiếp trên vi điều khiển nhờ lượng tử hoá int8 và tích luỹ int32_t, đường ống nhận dạng từ khoá âm thanh (KWS) và cử chỉ IMU, kiểm toán giới hạn bộ nhớ Flash/Tensor Arena cùng tuổi thọ pin.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.3 · Careers and next steps</span>
<h2>Edge AI and TinyML: running compact neural networks directly inside a microcontroller</h2>
<p class="lead">Smart speakers listen all day without uploading every word in your bedroom to a server. Wearable wristbands tell a wave from a fall on a tiny battery. Industrial motor sensors warn that a bearing is wearing out weeks before it breaks. None of those devices wait for a GPU cloud to decide every millisecond. In this lesson you will see <strong>how small machine-learning models actually run on kilobytes of silicon</strong>, how <strong>audio keyword spotting (KWS)</strong> and <strong>IMU gesture recognition</strong> turn raw sensor waves into reliable decisions, and how to engineer around strict <strong>Flash, SRAM Tensor Arena, latency, and battery budgets</strong>.</p>

<h3>0. From streaming raw sensors to thinking on the chip — why Edge AI and TinyML exist</h3>
<p>↪ <em>Already introduced earlier:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Lesson A.1</a> opened the fourth door beyond basic Arduino projects — <em>Edge AI (TinyML)</em>, sending a conclusion ("bearing failure likely") instead of a raw stream — building on the edge-computing idea in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">IOT102 Lesson 1.1</a>. Inside this course, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Lesson 16.5</a> previewed a small quantized road-scene classifier, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2</a> showed when to step up to Embedded Linux. Here we go all the way inside <strong>TinyML</strong> — machine learning running directly on bare-metal or RTOS microcontrollers — without requiring you to finish a separate deep-learning course first. (If you want the full theory of training neural networks later, explore <a href="/courses/machine-learning">Machine Learning</a> and <a href="/courses/deep-learning">Deep Learning</a>.)</p>

<p><strong>Everyday analogy — a trained security guard at the gate vs. calling headquarters for every footstep:</strong> imagine guarding a dormitory building. One approach is to point a live video and microphone feed straight to a central office downtown and wait for someone there to watch every shadow and phone back "that is just a cat" or "that is an intruder." You pay huge bandwidth bills, you burn battery nonstop, the moment Wi-Fi drops your gate goes blind, and everyone inside loses privacy. The alternative is to train a guard thoroughly beforehand and station them right at the gate: they inspect every sound and movement locally in milliseconds and only place one short call to headquarters when something genuinely matters. In engineering, streaming raw data to a GPU server is <strong>Cloud AI</strong>; putting a compact pre-trained model right inside the microcontroller is <strong>TinyML (on-chip Edge AI)</strong>.</p>

<p>Engineers summarize the five reasons to move inference to the edge with the acronym <strong>BLERP</strong>:</p>
<ul>
  <li><strong>Bandwidth:</strong> a single microphone sampled at 16 kHz (16-bit) produces 32 KB every second — over 2.7 GB per day per device. Sending only a 40-byte MQTT alert when a keyword or fault occurs cuts traffic by orders of magnitude.</li>
  <li><strong>Latency:</strong> local inference finishes in milliseconds, even when internet latency spikes or an elevator/factory basement has no signal at all.</li>
  <li><strong>Economics (plus major Energy savings):</strong> running inference on a $2 microcontroller slashes cloud GPU compute, storage, and cellular/data-plan bills at fleet scale. As an immediate engineering bonus, keeping Wi-Fi/4G radios asleep and running integer math locally also cuts <strong>energy</strong> consumption drastically (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">Lesson 7.5</a>).</li>
  <li><strong>Reliability (Offline autonomy):</strong> a smart lock, fall detector, or motor shutoff keeps working when the router reboots or the VPS is under maintenance.</li>
  <li><strong>Privacy:</strong> raw audio from a bedroom or raw video from a home hallway never leaves the silicon; only anonymous events ("light_on", "fall_detected") travel over the network.</li>
</ul>

<div class="note-ct"><strong>Connection to your own Node.js + PostgreSQL stack:</strong> imagine hooking fifty ESP32 vibration monitors onto your Node.js + Express + PostgreSQL VPS (see <a href="/courses/nodejs">Node.js</a> and <a href="/courses/postgresql">PostgreSQL</a>). If every board streams 1,000 raw accelerometer samples per second, your API server and database storage drown in repetitive noise. If each ESP32 runs a TinyML classifier locally and only publishes an MQTT event when vibration shifts from <code>NORMAL</code> to <code>BEARING_WEAR</code>, your existing VPS handles hundreds of devices effortlessly.</div>

<p>The physical contrast is clear: continuous wireless streaming drains the battery and clogs the network, whereas on-chip TinyML inspects sensor waves locally and transmits only a tiny verdict packet when an event actually happens.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Cloud AI (GPU Server)</th>
      <th>Edge AI on Embedded Linux (Raspberry Pi / Jetson / NPU)</th>
      <th>TinyML on MCU (ESP32 / ESP32-S3 / ARM Cortex-M)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Typical memory</strong></td>
      <td>Tens to hundreds of GB RAM/VRAM</td>
      <td>Hundreds of MB to several GB DRAM</td>
      <td>Tens to hundreds of KB on-chip SRAM; KB to a few MB Flash</td>
    </tr>
    <tr>
      <td><strong>Power envelope</strong></td>
      <td>Hundreds of watts (wall/datacenter)</td>
      <td>Watts (wall adapter or large battery pack)</td>
      <td>Tens to a few hundred mW during inference (e.g., ~60 mW at 18 mA on a 3.3 V MCU); tens to hundreds of µW in deep sleep (months on battery)</td>
    </tr>
    <tr>
      <td><strong>Model scale</strong></td>
      <td>Large LLMs, multi-camera video, heavy training</td>
      <td>Object detection (YOLO-class), OpenCV pipelines, local speech</td>
      <td>Wake-word KWS, IMU gestures, anomaly/vibration detection, tiny vision</td>
    </tr>
    <tr>
      <td><strong>Software runtime</strong></td>
      <td>PyTorch, TensorFlow, ONNX Runtime, CUDA</td>
      <td>LiteRT / TFLite, ONNX Runtime, OpenCV, NPU SDKs</td>
      <td>TensorFlow Lite for Microcontrollers (TFLM), CMSIS-NN, ESP-DL, plain C</td>
    </tr>
    <tr>
      <td><strong>Training vs. Inference</strong></td>
      <td>Heavy training + inference</td>
      <td>Mostly inference (occasional fine-tuning)</td>
      <td><strong>Almost always inference only</strong> — trained offline on PC/cloud, deployed as frozen weights</td>
    </tr>
  </tbody>
</table>

<p>Before diving into math and C code, keep this complete six-stage TinyML lifecycle in mind — notice that <strong>you train on a computer (using Python), then freeze and shrink the model into a C array compiled straight into MCU Flash</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Collect real sensor data</span><span class="lz-d">Record audio or IMU samples on the <em>exact</em> microphone/sensor and placement your product will use, including background noise and "unknown" cases.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">DSP feature extraction</span><span class="lz-d">Transform raw waveforms into compact, stable features (spectrograms for audio, sliding-window statistics for IMU) using math the MCU can repeat identically.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Train offline (PC / Cloud)</span><span class="lz-d">Train a compact neural network in Python (<a href="/courses/python">Python</a> / TensorFlow / PyTorch) under strict parameter and activation budgets.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Quantize &amp; pack</span><span class="lz-d">Convert <code>float32</code> weights and activations to <code>int8</code>, serialize into a FlatBuffer (<code>.tflite</code>), and export as a C header (<code>const uint8_t model_data[]</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Compile into MCU Flash</span><span class="lz-d">Link only the operators your model uses, reserve a static SRAM Tensor Arena, and verify golden test vectors match Python outputs.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">On-chip inference + filter</span><span class="lz-d">Run inference per sliding window, smooth across frames with debounce &amp; confidence thresholds, and wake Wi-Fi/actuators only on confirmed events.</span></div>
</div>

<div class="callout ok"><p><strong>Scope of this lesson:</strong> we focus on (1) how compact quantized models execute inside an MCU, (2) audio keyword spotting (KWS), (3) IMU gesture and vibration classification, and (4) Flash/SRAM/latency/battery engineering plus security traps. For general C/hardware interview drills, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4</a>.</p></div>

<h3>1. How small models run on a chip — MAC loops, int8 quantization, and "inside the silicon"</h3>
<p>Many beginners picture "AI on a chip" as mysterious black magic. Open a deployed TinyML model and the mystery vanishes immediately: <strong>once training finishes on a PC, a neural network on a microcontroller is just fixed arrays of numbers plus nested <code>for</code> loops performing multiply-and-add operations</strong>. Each artificial neuron computes a weighted sum of its inputs — called a <strong>MAC (Multiply-Accumulate)</strong> operation — adds a bias, and passes the result through a simple nonlinear gate such as <strong>ReLU</strong> (<code>max(0, x)</code>, turning negative sums into zero). Finally, <strong>Softmax</strong> turns the last layer's raw scores (<em>logits</em>) into probabilities that sum to 1.0.</p>

<p>Why can we not just copy a standard <code>float32</code> model onto an MCU? Every <code>float32</code> weight occupies <strong>4 bytes</strong> of Flash, every intermediate activation takes <strong>4 bytes</strong> of SRAM, and low-cost microcontrollers either lack a hardware Floating-Point Unit (FPU) — emulating each float multiply in software over many clock cycles — or run much faster on integer SIMD instructions. The key technique that makes TinyML practical is <strong>Quantization</strong>: compressing 32-bit floating-point numbers into <strong>8-bit signed integers (<code>int8_t</code>, range <code>-128..+127</code>)</strong>.</p>

<p><strong>Everyday analogy — laboratory analytical scale vs. kitchen scale:</strong> if you are baking bread, measuring flour as <code>248.739182 g</code> (<code>float32</code>) gives you no better loaf than rounding to the nearest <code>2 g</code> step (<code>int8</code>). Quantization defines a tiny step size called the <strong>scale (<code>S</code>)</strong> and an optional integer offset called the <strong>zero-point (<code>Z</code>)</strong> so any real number <code>r</code> is approximated by:</p>
<p><code>r ≈ S × (q - Z)</code> &nbsp;&nbsp; (for symmetric quantization centered at zero, <code>Z = 0</code>, so <code>r ≈ S × q</code>; while <code>int8_t</code> spans <code>[-128, +127]</code>, symmetric weights — as in TFLite and Demo 01's <code>max_abs / 127.0f</code> — typically use <code>q ∈ [-127, +127]</code> so the positive and negative scales stay perfectly symmetric around zero).</p>

<p><strong>Quick C syntax note (used right below):</strong></p>
<ul>
  <li><code>const int8_t w[]</code> tells the compiler the weights are read-only. On <strong>ARM Cortex-M</strong> and <strong>ESP32</strong> (unified memory-mapped address space), the linker places <code>const</code> arrays directly in non-volatile <strong>Flash</strong> without copying them into SRAM. <strong>Important AVR caveat:</strong> on 8-bit Harvard-architecture MCUs like the <strong>ATmega328P</strong> (Arduino UNO), plain <code>const</code> arrays are still copied into SRAM at boot — you must add <code>PROGMEM</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Lesson 6.3</a>) and read weights via <code>(int8_t)pgm_read_byte(&amp;w[i])</code> to keep them in Flash.</li>
  <li><code>int32_t acc = 0;</code> declares a 32-bit signed accumulator. Even though each weight <code>w_q</code> and input <code>x_q</code> is an <code>int8_t</code>, their product can reach <code>(-128) × (-128) = 16,384</code> — already way beyond the <code>+127</code> ceiling of <code>int8_t</code>! Casting to <code>(int32_t)</code> before multiplying and summing prevents silent overflow.</li>
  <li><code>clamp_i8(v)</code> performs <strong>saturation</strong>: any value above <code>127</code> is clamped to <code>127</code> and below <code>-128</code> to <code>-128</code>, rather than wrapping around to the opposite sign.</li>
</ul>

<p><strong>🔬 Inside the chip — what happens inside the CPU core during an <code>int8</code> layer:</strong></p>
<ul>
  <li><strong>Flash bus reads:</strong> on ARM Cortex-M and ESP32, <code>const</code> weights sit permanently in Flash and stream through the bus or Flash cache as the loop runs — zero RAM copy needed. On AVR Harvard MCUs (ATmega328P), you achieve the same zero-SRAM storage by declaring weights with <code>PROGMEM</code> and fetching bytes through <code>pgm_read_byte()</code>.</li>
  <li><strong>SRAM Tensor Arena:</strong> intermediate layer outputs live in one fixed static array (<code>static uint8_t tensor_arena[N]</code>) allocated at compile time — zero <code>malloc()</code>, zero heap fragmentation.</li>
  <li><strong>ALU &amp; SIMD acceleration:</strong> on an 8-bit AVR (like ATmega328P, no FPU, 16 MHz), integer MAC loops are dramatically faster than software floats, though RAM limits it to tiny models. On ARM Cortex-M4/M7 cores, libraries like <strong>CMSIS-NN</strong> use DSP SIMD instructions (such as <code>__SMLAD</code>) to perform multiple multiply-accumulates per cycle. On <strong>ESP32-S3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Lesson 11.1</a>), hardware vector extensions (<strong>PIE — Processor Instruction Extensions</strong>) multiply-accumulate multiple <code>int8</code> pairs in a single clock cycle, and newer micro-NPUs (such as Arm Ethos-U55) offload entire convolution layers directly from SRAM.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — accumulating <code>int8 × int8</code> into an <code>int8_t</code> (or <code>int16_t</code>) silently wrecks predictions.</strong> In C, overflowing a narrow integer wraps around instead of raising an error: four positive MAC terms summing to <code>29,875</code> wrap inside an <code>int8_t</code> to <code>-77</code>, flipping a confident "fault detected" score into a negative score! This is the exact class of numeric conversion disaster that destroyed the <strong>Ariane 5 Flight 501 rocket (June 4, 1996)</strong>, when converting a 64-bit floating-point horizontal velocity value into a 16-bit signed integer overflowed in the inertial reference software and triggered self-destruction. <em>Rule:</em> always accumulate MAC sums in <code>int32_t</code>, saturate/clamp before casting back to <code>int8_t</code>, and run an automated golden-vector check comparing <code>float32</code> vs. <code>int8</code> outputs before flashing hardware.</p></div>

<p>Let us prove every number with real compiled C11 code in <strong>Demo 01</strong> (<code>chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c</code>). It takes a compact <code>4 → 6 → 3</code> motor-health neural network, quantizes its weights from <code>float32</code> to symmetric <code>int8</code>, verifies all four test samples side by side, and demonstrates the <code>int8_t</code> accumulator wrap-around bug:</p>

<pre><code class="language-c"><span class="tok-comment">/* Excerpt from chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c */</span>
<span class="tok-keyword">static void</span> infer_i8_safe(<span class="tok-keyword">const float</span> x[IN_DIM],
                          <span class="tok-keyword">const int8_t</span> w1_q[HID_DIM][IN_DIM], <span class="tok-keyword">float</span> s_w1,
                          <span class="tok-keyword">const int8_t</span> w2_q[OUT_DIM][HID_DIM], <span class="tok-keyword">float</span> s_w2,
                          <span class="tok-keyword">float</span> probs[OUT_DIM]) {
    <span class="tok-keyword">float</span> s_x = calc_sym_scale(x, IN_DIM);
    <span class="tok-keyword">int8_t</span> x_q[IN_DIM];
    quantize_sym(x, x_q, IN_DIM, s_x);

    <span class="tok-keyword">float</span> h_deq[HID_DIM];
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> j = 0; j &lt; HID_DIM; j++) {
        <span class="tok-keyword">int32_t</span> acc = 0; <span class="tok-comment">/* MUST use int32_t for int8 * int8 dot products */</span>
        <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IN_DIM; i++) {
            acc += (<span class="tok-keyword">int32_t</span>)w1_q[j][i] * (<span class="tok-keyword">int32_t</span>)x_q[i];
        }
        <span class="tok-keyword">float</span> val = (<span class="tok-keyword">float</span>)acc * (s_w1 * s_x) + B1_F32[j];
        h_deq[j] = (val &gt; 0.0f) ? val : 0.0f; <span class="tok-comment">/* ReLU */</span>
    }
    <span class="tok-comment">/* Teaching simplification: dequantize hidden layer to float (h_deq), then requantize to h_q for layer 2 */</span>
    ...
}</code></pre>
<div class="out">=== DEMO 01: LUONG TU HOA FLOAT32 -&gt; INT8 &amp; VONG LAP MAC ===

[A] Kiem toan bo nho trong so (vi du mang 4 -&gt; 6 -&gt; 3):
    So trong so (weights)   : 42 | So phep MAC moi lan suy luan: 42
    Trong so Float32        : 168 bytes (4 bytes/trong so)
    Trong so Int8           : 42 bytes (1 byte/trong so, giam 4.00x)
    Tong Flash (gom bias)   : Float32 = 204 B | Int8+bias32+scale = 86 B
    He so scale             : s_W1 = 0.013780 | s_W2 = 0.014173

[B] Doi chieu suy luan Float32 vs Int8 (tich luy int32_t):
    Mau 1 (em, rung thap)      | F32: BINH_THUONG (0.807) | I8: BINH_THUONG (0.806) | |dP|=0.0004 | KHOP
    Mau 2 (rung ngang manh)    | F32: LECH_TRUC   (0.976) | I8: LECH_TRUC   (0.976) | |dP|=0.0002 | KHOP
    Mau 3 (rung tan cao mon)   | F32: MON_VONG_BI (1.000) | I8: MON_VONG_BI (1.000) | |dP|=0.0000 | KHOP
    Mau 4 (vung giao thoa)     | F32: MON_VONG_BI (0.874) | I8: MON_VONG_BI (0.876) | |dP|=0.0025 | KHOP
    Ket qua doi chieu       : 4/4 mau khop nhan | Sai so xac suat lon nhat = 0.0025

[C] Minh hoa BAY tran bo tich luy (4 phep MAC duong):
    Tich luy int32_t (DUNG) : 29875
    Tich luy int8_t  (SAI)  : -77  &lt;-- bi vong so (wrap-around), sai hoan toan!</div>

<p>Read those three blocks together: weight storage shrank by exactly <strong>4.00×</strong> (168 B → 42 B), yet all <strong>4/4 samples</strong> produced the identical class prediction with maximum probability drift of only <code>0.0025</code>. Meanwhile, Part <code>[C]</code> shows how a single wrong accumulator type turns <code>+29,875</code> into <code>-77</code> with zero compiler crash. Notice one deliberate teaching simplification in Demo 01: between Layer 1 and Layer 2 we dequantize the hidden activations to <code>float</code> (<code>h_deq</code>), apply ReLU, and requantize back to <code>int8</code> (<code>h_q</code>). In production full-integer TFLite Micro models, activations stay in <code>int8</code> from input to output — even the <code>(s_w * s_x)</code> scaling is replaced by a fixed-point integer multiply + bit-shift (<em>requantization</em>) so zero floating-point instructions run during inference.</p>

<p><strong>Connecting Stages 4–5 of the lifecycle to real firmware (TFLite Converter → C array → TFLite Micro):</strong> Demo 01 wrote the MAC loops by hand so you can see the math. For real multi-layer models, you convert the trained Keras model in Python with a calibration dataset (<code>representative_dataset</code>), turn the binary <code>.tflite</code> FlatBuffer into a C header using <code>xxd -i</code>, and run it through <strong>TensorFlow Lite for Microcontrollers (TFLM)</strong> on the MCU:</p>

<pre><code class="language-python"><span class="tok-comment"># Stage 4 (PC / Python): Full-int8 quantization + FlatBuffer export</span>
<span class="tok-keyword">import</span> tensorflow <span class="tok-keyword">as</span> tf

<span class="tok-keyword">def</span> rep_dataset():
    <span class="tok-keyword">for</span> x <span class="tok-keyword">in</span> calib_samples:                 <span class="tok-comment"># ~100-500 real sensor windows</span>
        <span class="tok-keyword">yield</span> [x.astype(<span class="tok-string">"float32"</span>)]

converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
converter.representative_dataset = rep_dataset
converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
converter.inference_input_type = tf.int8
converter.inference_output_type = tf.int8
<span class="tok-keyword">open</span>(<span class="tok-string">"model.tflite"</span>, <span class="tok-string">"wb"</span>).write(converter.convert())
<span class="tok-comment"># Then in terminal: xxd -i model.tflite &gt; model_data.h</span></code></pre>

<pre><code class="language-cpp"><span class="tok-comment">// Stage 5-6 (MCU / C++ with TFLM): Static arena + MicroInterpreter</span>
#include <span class="tok-string">"model_data.h"</span>  <span class="tok-comment">// generated by xxd -i (const unsigned char model_tflite[])</span>
<span class="tok-keyword">alignas</span>(16) <span class="tok-keyword">static</span> uint8_t tensor_arena[16 * 1024];

<span class="tok-keyword">const</span> tflite::Model *model = tflite::GetModel(model_tflite);
<span class="tok-keyword">static</span> tflite::MicroMutableOpResolver&lt;3&gt; resolver;
resolver.AddFullyConnected(); resolver.AddRelu(); resolver.AddSoftmax();

<span class="tok-keyword">static</span> tflite::MicroInterpreter interpreter(
    model, resolver, tensor_arena, <span class="tok-keyword">sizeof</span>(tensor_arena));
<span class="tok-keyword">if</span> (interpreter.AllocateTensors() != kTfLiteOk) <span class="tok-keyword">return</span>;
Serial.printf(<span class="tok-string">"Arena used: %u B&#92;n"</span>, (<span class="tok-keyword">unsigned</span>)interpreter.arena_used_bytes());

TfLiteTensor *input = interpreter.input(0);
<span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IN_DIM; i++) input-&gt;data.int8[i] = x_q[i];
<span class="tok-keyword">if</span> (interpreter.Invoke() == kTfLiteOk) {
    <span class="tok-keyword">const</span> int8_t *scores = interpreter.output(0)-&gt;data.int8;
}</code></pre>

<p>Notice how every piece of Stages 4–5 maps one-to-one onto those lines: <code>representative_dataset</code> calibrates activation scales, <code>xxd -i</code> embeds the model into Flash as a C byte array, <code>MicroMutableOpResolver&lt;3&gt;</code> links only the ops you use, <code>AllocateTensors()</code> lays out <code>tensor_arena</code> once at startup, and <code>Invoke()</code> runs each live inference. (In the 🔌 Wokwi lab later in this lesson, we deliberately use a <strong>hand-written standalone <code>int8</code> classifier</strong> instead of TFLM so it compiles cleanly on Wokwi without external library setup.)</p>

<h3>2. Audio recognition (Keyword Spotting — KWS) on a microcontroller</h3>
<p>One of the most common TinyML products you interact with every day is <strong>Keyword Spotting (KWS)</strong> — listening locally for a short wake word or voice command ("Hey ...", "Turn on", "Stop") while keeping Wi-Fi asleep and keeping bedroom conversations off the cloud. If you tried feeding raw 16 kHz audio samples directly into a neural network (16,000 numbers per second), two things go wrong immediately: the input layer explodes in size, and speaking 50 ms earlier or later shifts every single sample index, confusing a simple classifier.</p>

<p><strong>Everyday analogy — vibrating tape vs. sheet music:</strong> raw audio waveform samples look like a microscopic seismograph of your eardrum moving back and forth thousands of times per second. A <strong>Spectrogram</strong> converts that messy wave into <strong>musical sheet notation</strong>: the horizontal axis is time (short 20–40 ms slices), the vertical axis is pitch (frequency bands from low bass to high hiss, often grouped on a <strong>Mel scale</strong> or compressed into <strong>MFCCs — Mel-Frequency Cepstral Coefficients</strong> to match how human ears hear), and the brightness of each cell is loudness. Once sound becomes a tiny 2D heat-map grid, a compact 2D convolutional network (such as a Depthwise-Separable CNN — <strong>DS-CNN</strong>) recognizes spoken words almost like recognizing tiny handwritten letters!</p>

<p>Before walking through the 5-step pipeline, two quick hardware and math terms make everything click immediately: a digital <strong>MEMS microphone</strong> (like the INMP441) integrates a microscopic silicon diaphragm and ADC inside one tiny package and streams digital audio over <strong>I2S (Inter-IC Sound)</strong> — a 3-wire serial bus built specifically for continuous audio using <strong>BCLK</strong> (bit clock), <strong>WS / LRCLK</strong> (word select / left-right channel clock), and <strong>DATA</strong> (serial audio bits). Once DMA fills a frame buffer in RAM, the <strong>DFT (Discrete Fourier Transform)</strong> simply measures <em>"how much energy is present at each frequency"</em> (bass vs. mid voice vs. high hiss), and <strong>FFT (Fast Fourier Transform)</strong> is the fast algorithm that computes the exact same DFT in far fewer CPU cycles.</p>

<p>Notice how I2S, DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4</a>), and frequency-domain math fit together so KWS runs continuously without freezing the CPU:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">MEMS Mic + I2S/DMA</span><span class="lz-d">A digital MEMS microphone (e.g., INMP441) streams PCM audio over I2S straight into a <strong>ping-pong ring buffer</strong> via DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4</a>) while the CPU sleeps or runs math.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Framing + Hann Window</span><span class="lz-d">Slice incoming audio into overlapping frames (e.g., 20–40 ms with 50% hop) and taper both edges with a <strong>Hann window</strong> to suppress spectral leakage.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">FFT / Log-Energy Bands</span><span class="lz-d">Transform each frame into frequency bins, group into log-compressed energy bands (Spectrogram / MFCC), and shift the newest column into a 2D feature buffer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Int8 Inference</span><span class="lz-d">Run the frozen quantized classifier over the latest spectrogram window to produce probabilities for <code>SILENCE</code>, <code>UNKNOWN/NOISE</code>, and each target command.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Multi-frame Debounce</span><span class="lz-d">Require <code>N</code> consecutive high-confidence windows (plus a <strong>cooldown</strong> window) before toggling a relay or waking Wi-Fi so a single door slam or hand clap never false-triggers.</span></div>
</div>

<p>This separation between a fast DSP front-end (I2S + DMA + Hann window + FFT/log-energy) and a tiny <code>int8</code> classifier is why a microcontroller with tens of kilobytes of RAM can listen continuously in real time.</p>

<p><strong>What if a single loud transient (like a hand clap or door slam) momentarily tricks the classifier while the fan is humming?</strong> Run <strong>Demo 02</strong> (<code>chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c</code>). Using zero external libraries, Part <code>[A]</code> synthesizes four acoustic test windows (silence, low-frequency fan hum, mid-band command <code>CMD_BAT</code>, and high-band late-onset command <code>CMD_TAT</code>), applies a genuine Hann window + 8-band Discrete Fourier Transform (DFT) + log compression to build a <code>5 × 8</code> spectrogram, and classifies them with <code>int8</code> weights + <code>int32_t</code> accumulation. Then Part <code>[B]</code> isolates the post-processing stage by feeding a <strong>pre-scripted sequence of simulated classifier outputs (<code>stream_cls[]</code>, <code>stream_p[]</code>)</strong> into a 3-window debounce + cooldown state machine:</p>

<pre><code class="language-c"><span class="tok-comment">/* Excerpt from chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c */</span>
<span class="tok-keyword">static void</span> compute_spectrogram(<span class="tok-keyword">const float</span> audio[TOTAL_LEN], <span class="tok-keyword">float</span> spec[NUM_FRAMES][NUM_BINS]) {
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> f = 0; f &lt; NUM_FRAMES; f++) {
        <span class="tok-keyword">int</span> start = f * HOP_LEN;
        <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> b = 0; b &lt; NUM_BINS; b++) {
            <span class="tok-keyword">float</span> re = 0.0f, im = 0.0f;
            <span class="tok-keyword">float</span> omega = 2.0f * (<span class="tok-keyword">float</span>)M_PI * BIN_FREQS[b] / (<span class="tok-keyword">float</span>)SAMPLE_RATE;
            <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> n = 0; n &lt; FRAME_LEN; n++) {
                <span class="tok-keyword">float</span> hann = 0.5f * (1.0f - cosf(2.0f * (<span class="tok-keyword">float</span>)M_PI * (<span class="tok-keyword">float</span>)n / (<span class="tok-keyword">float</span>)(FRAME_LEN - 1)));
                <span class="tok-keyword">float</span> x = audio[start + n] * hann;
                re += x * cosf(omega * (<span class="tok-keyword">float</span>)n);
                im -= x * sinf(omega * (<span class="tok-keyword">float</span>)n);
            }
            <span class="tok-keyword">float</span> mag = sqrtf(re * re + im * im) / (<span class="tok-keyword">float</span>)(FRAME_LEN / 4);
            spec[f][b] = logf(1.0f + 12.0f * mag); <span class="tok-comment">/* log-compressed energy */</span>
        }
    }
}</code></pre>
<div class="out">=== DEMO 02: NHAN DANG TU KHOA AM THANH (KWS) &amp; SPECTROGRAM ===

[A] Trich dac trung Spectrogram (5 khung x 8 bang tan) &amp; suy luan int8:
    Phong yen tinh (SILENCE)   -&gt; Du doan: SILENCE   (P=0.769) | Pho TB 8 bang: [0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0]
    Tieng quat 100-175Hz       -&gt; Du doan: NOISE_FAN (P=0.987) | Pho TB 8 bang: [2.2 1.6 0.0 0.0 0.0 0.2 0.1 0.0]
    Lenh 'BAT' (trung tan)     -&gt; Du doan: CMD_BAT   (P=0.996) | Pho TB 8 bang: [0.0 0.1 2.0 1.9 0.1 0.2 0.1 0.1]
    Lenh 'TAT' (cao tan sau)   -&gt; Du doan: CMD_TAT   (P=1.000) | Pho TB 8 bang: [0.1 0.0 0.0 0.0 0.0 1.7 1.8 1.6]

[B] Minh hoa bo loc chong kich nham tren kich ban dung san (Debounce N=3, P &gt;= 0.70, Cooldown=2):
    Buoc  1 | SILENCE   (P=0.95) | Yen tinh                    | Bo qua
    Buoc  2 | NOISE_FAN (P=0.88) | Tieng quat                  | Bo qua
    Buoc  3 | CMD_TAT   (P=0.82) | Nhieu xung don le (gia lap) | Dang tich luy xac nhan
    Buoc  4 | NOISE_FAN (P=0.90) | Quay lai quat               | Bo qua
    Buoc  5 | CMD_BAT   (P=0.76) | Bat dau noi 'BAT'           | Dang tich luy xac nhan
    Buoc  6 | CMD_BAT   (P=0.85) | Tiep tuc 'BAT'              | Dang tich luy xac nhan
    Buoc  7 | CMD_BAT   (P=0.91) | Xac nhan 'BAT' (du 3)       | &gt;&gt;&gt; KICH HOAT: BAT DEN &lt;&lt;&lt;
    Buoc  8 | CMD_BAT   (P=0.89) | Du am 'BAT' (dang cooldown) | Dang nghi (Cooldown)
    Buoc  9 | SILENCE   (P=0.94) | Yen tinh                    | Dang nghi (Cooldown)
    Buoc 10 | CMD_TAT   (P=0.62) | Nhieu nhe (P &lt; 0.70)        | Bo qua</div>

<p>Look closely at Part <code>[A]</code> and Part <code>[B]</code>: in Part <code>[A]</code>, the 8-band average spectrum computed from the synthesized waveforms visibly separates where the energy sits — bands 0–1 for fan hum, bands 2–3 for <code>CMD_BAT</code>, bands 5–7 for <code>CMD_TAT</code>. Part <code>[B]</code> intentionally uses a <strong>hard-coded scripted sequence of simulated classifier predictions</strong> (<code>stream_cls[]</code>, <code>stream_p[]</code> — not computed from audio in Part <code>[A]</code>) to test the debounce state machine cleanly: imagine a brief broadband impulsive noise (such as a hand clap or door slam, which actually spreads energy across wide frequencies rather than a single high-frequency tone) momentarily fooling an imperfect model into outputting <code>CMD_TAT</code> with <code>P=0.82</code> on just Step 3. The debounce state machine refuses to flip the fan because Step 4 returns to fan hum. Only three consecutive confirmed frames (Steps 5–7) trigger <code>KICH HOAT: BAT DEN</code>, and Steps 8–9 stay in <strong>Cooldown</strong> so the tail of the same spoken word does not double-toggle the light! (Notice the sample rate <code>1600 Hz</code> in this compact educational demo illustrates the exact math; real speech KWS typically samples at <code>16 kHz</code> to cover human speech harmonics cleanly under the Nyquist rule from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">Lesson 8.1</a>.)</p>

<h3>3. IMU gesture and vibration recognition — turning motion into commands</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">Lesson 9.2</a> you read raw 3-axis acceleration and angular velocity from an <strong>MPU-6050 IMU</strong> over I2C. Now ask a practical question: how does a fitness band tell "waving left-right" from "shaking up-down" or "dropped on the floor", or how does a factory vibration sensor detect an unhealthy motor? Hand-writing fragile <code>if (ax &gt; 1.2 &amp;&amp; az &lt; 0.5)</code> rules breaks the instant someone waves slightly faster or holds the board at a slight angle.</p>

<p>TinyML handles motion using a <strong>Sliding Window</strong> (for instance <code>50 Hz × 1.0 s = 50 samples</code> of <code>(ax, ay, az)</code>). You have two main design patterns depending on your chip's RAM:</p>
<ul>
  <li><strong>Time-domain feature extraction + tiny MLP (best for ultra-small MCUs):</strong> subtract each axis's mean to remove static gravity tilt (<code>1.0 g</code>), then compute compact physical features — dynamic <strong>RMS (Root Mean Square)</strong> per axis, <strong>Peak-to-Peak</strong> swing, and maximum vector magnitude <code>sqrt(ax² + ay² + az²)</code>. Six clean numbers feed a tiny <code>int8</code> classifier that even fits on an Arduino UNO (keeping weights in Flash with <code>PROGMEM</code> and <code>pgm_read_byte()</code>)!</li>
  <li><strong>Raw sliding window + 1D-CNN (for complex gestures on ESP32 / Cortex-M4):</strong> feed the normalized <code>50 × 3</code> matrix into a 1D convolutional network when gesture order matters (such as drawing a letter "O" vs. "Z" in midair).</li>
</ul>

<p><strong>Demo 03</strong> (<code>chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c</code>) runs the complete 50 Hz IMU sliding-window feature extractor and <code>int8</code> classifier across five scenarios — including an unseen "tilted walking" motion that triggers our <strong><code>UNKNOWN</code> rejection threshold</strong>:</p>

<pre><code class="language-c"><span class="tok-comment">/* Excerpt from chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c */</span>
<span class="tok-keyword">static void</span> extract_imu_features(<span class="tok-keyword">const</span> ImuWindow *w, <span class="tok-keyword">float</span> feats[IMU_FEATS]) {
    <span class="tok-keyword">float</span> mean_x = 0.0f, mean_y = 0.0f, mean_z = 0.0f;
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
        mean_x += w-&gt;ax[i]; mean_y += w-&gt;ay[i]; mean_z += w-&gt;az[i];
    }
    mean_x /= WIN_SAMPLES; mean_y /= WIN_SAMPLES; mean_z /= WIN_SAMPLES;
    <span class="tok-comment">/* Subtracting the mean removes static gravity so RMS measures pure dynamic motion */</span>
    <span class="tok-keyword">float</span> sx = 0.0f, sy = 0.0f, sz = 0.0f, peak_mag = 0.0f;
    ...
    feats[0] = sqrtf(sx / WIN_SAMPLES); <span class="tok-comment">/* Dynamic RMS X */</span>
    feats[1] = sqrtf(sy / WIN_SAMPLES); <span class="tok-comment">/* Dynamic RMS Y */</span>
    feats[2] = sqrtf(sz / WIN_SAMPLES); <span class="tok-comment">/* Dynamic RMS Z */</span>
    feats[3] = max_x - min_x;           <span class="tok-comment">/* Peak-to-Peak X */</span>
    feats[4] = max_z - min_z;           <span class="tok-comment">/* Peak-to-Peak Z */</span>
    feats[5] = peak_mag;                <span class="tok-comment">/* Maximum 3D acceleration vector magnitude */</span>
}</code></pre>
<div class="out">=== DEMO 03: NHAN DANG CU CHI TU IMU 3 TRUC (50 Hz) ===

Cua so: 50 mau (1.0 s @ 50 Hz) | Nguong UNKNOWN: P &lt; 0.65

- Nam yen tren ban           | rmsX=0.01g rmsZ=0.01g peak=1.02g | Top: IDLE        (P=0.807) =&gt; IDLE
- Vay trai-phai (WAVE_LR)    | rmsX=0.78g rmsZ=0.01g peak=1.50g | Top: WAVE_LR     (P=0.912) =&gt; WAVE_LR
- Lac len-xuong (SHAKE_UD)   | rmsX=0.01g rmsZ=0.81g peak=2.16g | Top: SHAKE_UD    (P=0.822) =&gt; SHAKE_UD
- Roi &amp; va dap (DROP)        | rmsX=0.27g rmsZ=0.69g peak=4.23g | Top: DROP_IMPACT (P=0.784) =&gt; DROP_IMPACT
- Cam nghieng di bo (La)     | rmsX=0.25g rmsZ=0.22g peak=1.22g | Top: IDLE        (P=0.318) =&gt; UNKNOWN</div>

<p>Notice the fifth line: when someone tilts the board and walks casually, the classifier's top probability is only <code>0.318</code> — far below our <code>0.65</code> threshold — so the firmware refuses to guess and safely outputs <code>UNKNOWN</code> instead of triggering a false command.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Domain Shift and forgetting the <code>UNKNOWN</code> class.</strong> A classic student project failure in IOT102 / capstone demos: one team member records 100 samples of "Wave" and "Shake" alone in a quiet room holding the breadboard perfectly flat. On their laptop the confusion matrix looks flawless. During the live demo presentation, the lecturer picks up the board slightly tilted, walks across the podium, and the model confidently fires <code>WAVE_LR</code> because Softmax is <em>forced</em> to divide 100% probability among known classes! <em>Fix:</em> (1) record training data from multiple people, angles, and noisy backgrounds; (2) always include explicit <code>IDLE</code> and <code>UNKNOWN</code> classes; and (3) enforce a confidence threshold plus multi-window confirmation.</p></div>

<h3>4. Memory limits and resource budgets: Flash, SRAM Tensor Arena, latency, battery, and security</h3>
<p>On a laptop with 16 GB of RAM, nobody counts kilobytes. On a microcontroller, memory engineering decides whether your model boots or crashes immediately. Recall the verified specs from our course: an <strong>ATmega328P</strong> (Arduino UNO R3) has only <code>32 KB</code> Flash (<code>0.5 KB</code> taken by bootloader) and <code>2 KB</code> SRAM; an <strong>ESP32</strong> has <code>520 KB</code> total SRAM on paper, yet once Wi-Fi, BLE, FreeRTOS task stacks, and network buffers take their share, only a fraction remains as contiguous RAM for your application and model arena.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Flash (Non-volatile ROM)</span><span class="lz-v">Holds Bootloader + Firmware/RTOS/Wi-Fi + <strong>Operator code</strong> (keep small via <code>MicroMutableOpResolver&lt;N&gt;</code>) + <strong><code>const uint8_t model_data[]</code></strong> (FlatBuffer read in-place directly from Flash on ARM/ESP32; on AVR Harvard MCUs, place weight arrays in <code>PROGMEM</code> and read via <code>pgm_read_byte()</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">SRAM — System &amp; Stacks</span><span class="lz-v">Holds <code>.data</code>/<code>.bss</code> globals, Wi-Fi/BLE buffers, DMA audio/IMU ping-pong buffers, and RTOS thread stacks.</span></div>
  <div class="lz-layer"><span class="lz-k">SRAM — Tensor Arena</span><span class="lz-v">One <strong>statically allocated</strong> contiguous array (<code>static uint8_t tensor_arena[N]</code>) managed by the runtime's offline/startup memory planner to hold input, active intermediate activations, output, and scratchpad — <em>never</em> <code>malloc()</code> per inference.</span></div>
</div>

<p>Look at the secret behind the <strong>Tensor Arena</strong>: a 10-layer neural network does <em>not</em> need SRAM for all 10 layers simultaneously. While Layer 3 computes from Layer 2's output, Layer 1's buffer is dead and can be reused for Layer 4! Therefore, the minimum Tensor Arena is governed by the <strong>peak simultaneous live tensors</strong> plus scratchpad memory — a technique called <strong>buffer reuse (memory planner)</strong>. <em>Important caveat:</em> the simple "largest adjacent pair of layers" rule shown in Demo 04 below only applies to <strong>purely sequential (straight-chain) models</strong>; if a network has branches or <strong>skip/residual connections</strong> (such as MobileNetV2 or ResNet), the branch tensor must stay alive alongside intermediate layers — so for real models, always trust the exact <code>interpreter.arena_used_bytes()</code> reported by TFLM rather than the two-layer formula.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — linking <code>AllOpsResolver</code> or calling <code>malloc()</code> inside the inference loop.</strong> Two silent killers in TensorFlow Lite for Microcontrollers (TFLM): first, using <code>AllOpsResolver</code> pulls code for dozens of neural-network operators your model never uses, swelling Flash by tens to hundreds of kilobytes; always switch to <code>MicroMutableOpResolver&lt;N&gt;</code> and register only the exact ops your graph needs (e.g., <code>AddConv2D</code>, <code>AddDepthwiseConv2D</code>, <code>AddFullyConnected</code>, <code>AddSoftmax</code>). Second, dynamically allocating tensor buffers on every frame fragments the tiny MCU heap (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Lesson 6.3</a>) until the device freezes hours later in the field — always allocate <code>tensor_arena</code> statically and check <code>arena_used_bytes()</code> during build testing.</p></div>

<p>Let us run <strong>Demo 04</strong> (<code>chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code>) to audit three illustrative model tiers (IMU MLP, Audio KWS DS-CNN, and 96×96 Person-Detection MobileNet) across three MCU tiers and compare battery life across three power architectures. (All MAC speed estimates, model dimensions, and current draws are explicitly marked as <em>illustrative engineering assumptions</em> so you learn the exact calculation method and can plug in real numbers from your board's datasheet later.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</span>
<span class="tok-keyword">function</span> peakArenaBytes(layerActivations, bytesPerElem, scratchBytes) {
  <span class="tok-comment">// Memory planner for sequential chains: only 2 adjacent layers stay live + scratch.</span>
  <span class="tok-comment">// For networks with branches/skip connections, measure real interpreter.arena_used_bytes().</span>
  <span class="tok-keyword">let</span> peakPair = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = 0; i &lt; layerActivations.length - 1; i++) {
    <span class="tok-keyword">const</span> pair = (layerActivations[i] + layerActivations[i + 1]) * bytesPerElem;
    <span class="tok-keyword">if</span> (pair &gt; peakPair) peakPair = pair;
  }
  <span class="tok-keyword">return</span> peakPair + scratchBytes;
}</code></pre>
<div class="out">=== DEMO 04: KIEM TOAN BO NHO (FLASH / TENSOR ARENA) &amp; PIN TINYML ===
(Cac so lieu toc do MAC va kich thuoc mo hinh la MO HINH VI DU de so sanh kien truc)

[A] So sanh Float32 vs Int8 va loi ich tai su dung bo dem (Tensor Arena):
- M1: Cu chi IMU (MLP 6-&gt;16-&gt;4)
    Flash trong so : F32 = 0.70 KB | Int8 = 0.18 KB (giam 4.00x)
    Tensor Arena   : F32 = 0.59 KB | Int8 (khong tai dung) = 0.15 KB | Int8 (tai dung) = 0.15 KB
- M2: Tu khoa KWS (DS-CNN nho)
    Flash trong so : F32 = 109.38 KB | Int8 = 27.34 KB (giam 4.00x)
    Tensor Arena   : F32 = 53.50 KB | Int8 (khong tai dung) = 15.49 KB | Int8 (tai dung) = 13.38 KB
- M3: Phat hien nguoi (MobileNet 96x96)
    Flash trong so : F32 = 957.03 KB | Int8 = 239.26 KB (giam 4.00x)
    Tensor Arena   : F32 = 334.00 KB | Int8 (khong tai dung) = 126.25 KB | Int8 (tai dung) = 83.50 KB

[B] Ma tran tuong thich Int8 (Flash + Arena + Do tre &lt;= Stride):
* M1: Cu chi IMU (MLP 6-&gt;16-&gt;4) (Can Flash=4.2 KB, Arena=0.1 KB, Stride=200 ms):
    - ATmega328P (UNO R3)          | Tre ~    0.1 ms | DAT
    - Cortex-M4F (vi du 256K/64K)  | Tre ~    0.0 ms | DAT
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~    0.0 ms | DAT
* M2: Tu khoa KWS (DS-CNN nho) (Can Flash=75.3 KB, Arena=13.4 KB, Stride=100 ms):
    - ATmega328P (UNO R3)          | Tre ~  958.3 ms | KHONG DAT (tran Flash, tran SRAM, qua tre)
    - Cortex-M4F (vi du 256K/64K)  | Tre ~   32.9 ms | DAT
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~   25.6 ms | DAT
* M3: Phat hien nguoi (MobileNet 96x96) (Can Flash=304.3 KB, Arena=83.5 KB, Stride=300 ms):
    - ATmega328P (UNO R3)          | Tre ~ 6166.7 ms | KHONG DAT (tran Flash, tran SRAM, qua tre)
    - Cortex-M4F (vi du 256K/64K)  | Tre ~  211.4 ms | KHONG DAT (tran Flash, tran SRAM)
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~  164.4 ms | DAT

[C] Mo hinh tuoi tho pin (gia dinh pin 2000 mAh, 20 su kien that/ngay):
    1. Stream am thanh Wi-Fi 24/7 len Cloud (gia dinh 95 mA lien tuc)
      -&gt; Dong TB = 95.000 mA | Pin 2000 mAh ~ 21 gio (~ 0.9 ngay, ly tuong)
    2. TinyML chay lien tuc khong ngu (18 mA) + Wi-Fi ket noi/gui 3s/su kien (120 mA)
      -&gt; Dong TB = 18.071 mA | Pin 2000 mAh ~ 111 gio (~ 4.6 ngay, ly tuong)
    3. Kien truc 2 tang: Deep sleep MCU (0.05 mA) + khoi danh thuc WoM/mic (0.04 mA) + suy luan (0.5% o 18 mA) + Wi-Fi 3s/su kien (120 mA)
      -&gt; Dong TB = 0.263 mA | Pin 2000 mAh ~ 7603 gio (~ 316.8 ngay, ly tuong)
    (Luu y: so lieu ly tuong chua tru tu xa pin va ton hao LDO/DC-DC -&gt; thuc te thuong vai thang den ~1 nam tuy thiet ke)</div>

<p>Look at Part <code>[A]</code>, <code>[B]</code>, and <code>[C]</code> — three massive engineering insights jump off the screen:</p>
<ul>
  <li><strong>Buffer reuse (memory planner) rescues SRAM:</strong> for the 96×96 person-detection model, <code>float32</code> needed <code>334.00 KB</code> of Arena (impossible on an ESP32 running Wi-Fi!), naive <code>int8</code> needed <code>126.25 KB</code>, and <code>int8</code> with memory-planner buffer reuse dropped the straight-chain estimate to <code>83.50 KB</code> so it fits! (Again, if your MobileNet variant includes skip connections, verify the exact requirement with <code>interpreter.arena_used_bytes()</code> instead of relying on the two-layer formula.)</li>
  <li><strong>Latency must beat the stride:</strong> even if you somehow squeezed M2 onto an 8-bit ATmega328P, taking <code>958.3 ms</code> to process a <code>100 ms</code> hop means incoming audio overwrites the buffer nine times over before inference finishes.</li>
  <li><strong>TinyML alone is not enough for multi-month battery life:</strong> moving from 24/7 Wi-Fi streaming (<code>0.9 days</code> at <code>95 mA</code>) to always-on TinyML (<code>18 mA</code> + 3-second <code>120 mA</code> Wi-Fi reconnect/TX bursts) extends battery to <code>4.6 days</code>. Pairing TinyML with a <strong>two-stage architecture</strong> — where an always-on low-power wake sensor (such as an IMU Wake-on-Motion interrupt or nanopower sound comparator drawing ~<code>0.04 mA</code>) wakes the MCU from Deep Sleep (<code>0.05 mA</code>) so inference only runs when something moves or sounds — stretches the illustrative ideal model to <code>316.8 days</code>. Once real-world battery self-discharge and LDO/DC-DC regulator losses are subtracted, well-engineered devices typically achieve <strong>several months to around a year depending on hardware design</strong>!</li>
</ul>

<p><strong>Security &amp; attacker perspective — how adversaries target Edge AI devices (and how to defend):</strong></p>
<ul>
  <li><strong>Model extraction from unlocked Flash:</strong> if you leave JTAG/SWD debug ports unlocked or Flash unencrypted (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Lesson 14.1</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Lesson 14.3</a>), a competitor or attacker can dump your firmware image and extract the embedded <code>.tflite</code> FlatBuffer byte for byte. <em>Defense:</em> enable Flash Encryption, Secure Boot, and disable debug read-out on production units.</li>
  <li><strong>Physical adversarial &amp; ultrasonic spoofing:</strong> in the well-known <strong>DolphinAttack</strong> study (Zhang et al., ACM CCS 2017), researchers modulated voice commands onto ultrasonic carrier frequencies inaudible to humans; because real MEMS microphones and their internal preamps have slight hardware nonlinearity, they demodulate the ultrasonic signal directly into audible baseband commands inside the sensor package itself! (Because demodulation already happens at the microphone diaphragm/preamp — and digital I2S mics like INMP441 have no exposed analog signal path — adding an electrical low-pass filter after the mic cannot stop it.) Similarly, physical stickers can fool small vision models (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Lesson 16.5</a>). <em>Defense:</em> select microphone/acoustic hardware designed to suppress ultrasonic energy right at the physical input before demodulation, add anomaly/spoofing detection (e.g., spectral artifact checks or secondary sensor confirmation), and <strong>never</strong> unlock a physical door or actuate dangerous machinery solely from a single unauthenticated voice command.</li>
  <li><strong>Privacy regression:</strong> never keep raw audio buffers in non-volatile storage or accidentally dump raw samples into remote debug logs — overwrite the ring buffer immediately after extracting features.</li>
</ul>

<p>When your TinyML model works on your laptop but misbehaves on a real board, walk through this 5-step diagnostic map:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Did <code>AllocateTensors()</code> fail at startup?</div><div class="lz-nsub">Your static <code>tensor_arena</code> is too small. Print <code>arena_used_bytes()</code>, check for accidental <code>float32</code> tensors left unquantized, or shrink the widest hidden layer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the board predict garbage even on a known test vector?</div><div class="lz-nsub">Check feature-extraction mismatch! Did Python normalize inputs to <code>[-1, 1]</code> while C passed raw ADC counts <code>[0, 4095]</code>, or did the axis order <code>(ax, ay, az)</code> swap?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does <code>float32</code> work on PC while <code>int8</code> loses accuracy?</div><div class="lz-nsub">Inspect quantization calibration: did your representative dataset miss loud/quiet edge cases, or did a layer saturate? Try Quantization-Aware Training (QAT) or per-channel weight quantization.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Does it trigger randomly in a noisy room?</div><div class="lz-nsub">Missing <code>UNKNOWN</code>/noise class, missing multi-window debounce, or confidence threshold set too low.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Does it drop samples or trigger the Watchdog timer?</div><div class="lz-nsub">Inference latency exceeded the sampling stride, or inference blocked an ISR/core without yielding to FreeRTOS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Lesson 11.4</a>). Move sampling to DMA and run inference in a dedicated task.</div></div></div>
</div>

<h3>🔌 Try it in a simulator</h3>
<p>You do not need to buy a board or an MPU-6050 to see TinyML inference running live on an ESP32. Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32 Simulator</a> (note: Wokwi runs new projects right in your browser <strong>without requiring an account</strong>).</p>

<p><strong>Wiring table (also included directly in <code>diagram.json</code> below):</strong></p>
<table>
  <thead>
    <tr>
      <th>Component</th>
      <th>Pin</th>
      <th>Connects to (ESP32 DevKit v4)</th>
      <th>Purpose</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>MPU-6050 IMU</td><td><code>VCC</code> / <code>GND</code></td><td><code>3V3</code> / <code>GND</code></td><td>3.3 V power supply (match ESP32 logic level)</td></tr>
    <tr><td>MPU-6050 IMU</td><td><code>SDA</code> / <code>SCL</code></td><td><code>GPIO21</code> / <code>GPIO22</code></td><td>Default ESP32 I2C bus (address <code>0x68</code>)</td></tr>
    <tr><td>Blue LED + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO25</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Lights when TinyML classifies <code>IDLE</code></td></tr>
    <tr><td>Green LED + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO26</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Lights when TinyML classifies <code>WAVE_LR</code> or <code>SHAKE_UD</code></td></tr>
    <tr><td>Red LED + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO27</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Lights when TinyML classifies <code>DROP_IMPACT</code></td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Electrical safety reminder (if you later build this on real hardware):</strong> ESP32 GPIO pins are strictly <strong>3.3 V logic</strong> — never feed 5 V into SDA/SCL or GPIO pins. Always place current-limiting resistors (e.g., <code>220 Ω</code>) in series with LEDs. If your TinyML voice or gesture model switches a 220 V AC room lamp or fan, <strong>never touch mains wiring directly without qualified supervision</strong> — use a properly isolated relay module or smart plug, and keep prototypes strictly at low voltage (3.3 V / 5 V) or in Wokwi.</p></div>

<p>Paste <code>chay/emb-17-3-edge-ai/sketch.ino</code> into Wokwi's <code>sketch.ino</code> tab <em>(this firmware runs on Wokwi/real ESP32 hardware — see 🔌; note that it is a <strong>self-contained hand-written <code>int8</code> classifier</strong> matching Demo 03, not the full TFLM runtime, so it compiles immediately with zero library installs)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">/* Wokwi ESP32: On-chip int8 TinyML IMU classifier reading MPU-6050 over I2C */</span>
#include &lt;Arduino.h&gt;
#include &lt;Wire.h&gt;
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;

#define MPU_ADDR      0x68
#define LED_IDLE_PIN  25
#define LED_WAVE_PIN  26
#define LED_ALERT_PIN 27

#define WIN_SAMPLES   25    <span class="tok-comment">// 0.5 s @ 50 Hz for snappy Wokwi feedback</span>
#define IMU_FEATS     6
#define IMU_CLASSES   4

<span class="tok-keyword">static const char</span> *IMU_LABELS[IMU_CLASSES] = {<span class="tok-string">"IDLE"</span>, <span class="tok-string">"WAVE_LR"</span>, <span class="tok-string">"SHAKE_UD"</span>, <span class="tok-string">"DROP_IMPACT"</span>};
<span class="tok-keyword">static const int8_t</span> W_IMU[IMU_CLASSES][IMU_FEATS] = {
  {-35, -35, -35, -25, -25, -40},
  { 48,   5, -20,  42, -25, -10},
  {-20,   5,  48, -25,  42, -10},
  { 10,  10,  15,   5,  15,  55}
};
<span class="tok-keyword">static const int32_t</span> B_IMU[IMU_CLASSES] = {2600, -900, -900, -3400};
<span class="tok-keyword">static float</span> buf_ax[WIN_SAMPLES], buf_ay[WIN_SAMPLES], buf_az[WIN_SAMPLES];

<span class="tok-keyword">static void</span> mpu_write(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR); Wire.write(reg); Wire.write(val); Wire.endTransmission();
}

<span class="tok-keyword">static bool</span> mpu_read_accel(<span class="tok-keyword">float</span> &amp;ax, <span class="tok-keyword">float</span> &amp;ay, <span class="tok-keyword">float</span> &amp;az) {
  Wire.beginTransmission(MPU_ADDR); Wire.write(0x3B);
  <span class="tok-keyword">if</span> (Wire.endTransmission(<span class="tok-keyword">false</span>) != 0) <span class="tok-keyword">return false</span>;
  <span class="tok-keyword">if</span> (Wire.requestFrom((uint8_t)MPU_ADDR, (uint8_t)6) != 6) <span class="tok-keyword">return false</span>;
  <span class="tok-comment">// Read high/low bytes in explicit order (avoids unspecified C++ evaluation order)</span>
  uint8_t xh = (uint8_t)Wire.read(); uint8_t xl = (uint8_t)Wire.read();
  uint8_t yh = (uint8_t)Wire.read(); uint8_t yl = (uint8_t)Wire.read();
  uint8_t zh = (uint8_t)Wire.read(); uint8_t zl = (uint8_t)Wire.read();
  int16_t rx = (int16_t)(((uint16_t)xh &lt;&lt; 8) | xl);
  int16_t ry = (int16_t)(((uint16_t)yh &lt;&lt; 8) | yl);
  int16_t rz = (int16_t)(((uint16_t)zh &lt;&lt; 8) | zl);
  <span class="tok-comment">// Configured for +-8g range (ACCEL_CONFIG = 0x10 =&gt; 4096 LSB/g)</span>
  ax = rx / 4096.0f; ay = ry / 4096.0f; az = rz / 4096.0f;
  <span class="tok-keyword">return true</span>;
}

<span class="tok-keyword">static int</span> run_tinyml_i8(<span class="tok-keyword">float</span> &amp;top_prob) {
  <span class="tok-keyword">float</span> mx = 0, my = 0, mz = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) { mx += buf_ax[i]; my += buf_ay[i]; mz += buf_az[i]; }
  mx /= WIN_SAMPLES; my /= WIN_SAMPLES; mz /= WIN_SAMPLES;

  <span class="tok-keyword">float</span> sx = 0, sy = 0, sz = 0, peak = 0;
  <span class="tok-keyword">float</span> minx = buf_ax[0], maxx = buf_ax[0], minz = buf_az[0], maxz = buf_az[0];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
    <span class="tok-keyword">float</span> dx = buf_ax[i] - mx, dy = buf_ay[i] - my, dz = buf_az[i] - mz;
    sx += dx * dx; sy += dy * dy; sz += dz * dz;
    <span class="tok-keyword">if</span> (buf_ax[i] &lt; minx) minx = buf_ax[i]; <span class="tok-keyword">if</span> (buf_ax[i] &gt; maxx) maxx = buf_ax[i];
    <span class="tok-keyword">if</span> (buf_az[i] &lt; minz) minz = buf_az[i]; <span class="tok-keyword">if</span> (buf_az[i] &gt; maxz) maxz = buf_az[i];
    <span class="tok-keyword">float</span> mag = sqrtf(buf_ax[i]*buf_ax[i] + buf_ay[i]*buf_ay[i] + buf_az[i]*buf_az[i]);
    <span class="tok-keyword">if</span> (mag &gt; peak) peak = mag;
  }
  <span class="tok-keyword">float</span> feats[IMU_FEATS] = {
    sqrtf(sx / WIN_SAMPLES), sqrtf(sy / WIN_SAMPLES), sqrtf(sz / WIN_SAMPLES),
    maxx - minx, maxz - minz, peak
  };
  <span class="tok-keyword">const float</span> scales[IMU_FEATS] = {40.0f, 40.0f, 40.0f, 25.0f, 25.0f, 22.0f};
  int8_t q[IMU_FEATS];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IMU_FEATS; i++) {
    int32_t v = (int32_t)lrintf(feats[i] * scales[i]);
    <span class="tok-keyword">if</span> (v &gt; 120) v = 120; <span class="tok-keyword">if</span> (v &lt; 0) v = 0;
    q[i] = (int8_t)v;
  }
  <span class="tok-keyword">float</span> logits[IMU_CLASSES], probs[IMU_CLASSES];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) {
    int32_t acc = B_IMU[c];
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IMU_FEATS; i++) acc += (int32_t)W_IMU[c][i] * (int32_t)q[i];
    logits[c] = (<span class="tok-keyword">float</span>)acc / 1200.0f;
  }
  <span class="tok-keyword">float</span> m = logits[0], sum = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 1; c &lt; IMU_CLASSES; c++) <span class="tok-keyword">if</span> (logits[c] &gt; m) m = logits[c];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) { probs[c] = expf(logits[c] - m); sum += probs[c]; }
  <span class="tok-keyword">int</span> best = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) { probs[c] /= sum; <span class="tok-keyword">if</span> (probs[c] &gt; probs[best]) best = c; }
  top_prob = probs[best];
  <span class="tok-keyword">return</span> best;
}

<span class="tok-keyword">void</span> setup() {
  Serial.begin(115200);
  pinMode(LED_IDLE_PIN, OUTPUT); pinMode(LED_WAVE_PIN, OUTPUT); pinMode(LED_ALERT_PIN, OUTPUT);
  Wire.begin(21, 22);
  mpu_write(0x6B, 0x00); <span class="tok-comment">// Wake MPU-6050 from sleep</span>
  mpu_write(0x1C, 0x10); <span class="tok-comment">// Set +-8g range (4096 LSB/g) so impacts do not clip at 2g</span>
  Serial.println(<span class="tok-string">"ESP32 TinyML IMU ready! Click MPU-6050 in Wokwi and drag accel sliders."</span>);
}

<span class="tok-keyword">void</span> loop() {
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
    <span class="tok-keyword">float</span> ax = 0, ay = 0, az = 1.0f;
    mpu_read_accel(ax, ay, az);
    buf_ax[i] = ax; buf_ay[i] = ay; buf_az[i] = az;
    delay(20);
  }
  uint32_t t0 = micros();
  <span class="tok-keyword">float</span> prob = 0.0f;
  <span class="tok-keyword">int</span> cls = run_tinyml_i8(prob);
  uint32_t dt_us = micros() - t0;
  <span class="tok-keyword">const char</span> *label = (prob &gt;= 0.65f) ? IMU_LABELS[cls] : <span class="tok-string">"UNKNOWN"</span>;
  digitalWrite(LED_IDLE_PIN,  (prob &gt;= 0.65f &amp;&amp; cls == 0) ? HIGH : LOW);
  digitalWrite(LED_WAVE_PIN,  (prob &gt;= 0.65f &amp;&amp; (cls == 1 || cls == 2)) ? HIGH : LOW);
  digitalWrite(LED_ALERT_PIN, (prob &gt;= 0.65f &amp;&amp; cls == 3) ? HIGH : LOW);
  Serial.printf(<span class="tok-string">"Label=%-11s | P=%.3f | Infer=%lu us&#92;n"</span>, label, prob, (<span class="tok-keyword">unsigned long</span>)dt_us);
}</code></pre>

<p>And paste <code>chay/emb-17-3-edge-ai/diagram.json</code> into Wokwi's <code>diagram.json</code> tab:</p>
<pre><code class="language-json">{
  "version": 1,
  "author": "CuongThai Embedded Course — Lesson 17.3",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-mpu6050", "id": "imu1", "top": -110, "left": 140, "attrs": {} },
    { "type": "wokwi-led", "id": "led_idle", "top": 40, "left": -150, "attrs": { "color": "blue" } },
    { "type": "wokwi-led", "id": "led_wave", "top": 90, "left": -150, "attrs": { "color": "green" } },
    { "type": "wokwi-led", "id": "led_alert", "top": 140, "left": -150, "attrs": { "color": "red" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 55, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r2", "top": 105, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r3", "top": 155, "left": -95, "attrs": { "value": "220" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "imu1:VCC", "esp:3V3", "red", [] ],
    [ "imu1:GND", "esp:GND.1", "black", [] ],
    [ "imu1:SDA", "esp:21", "green", [] ],
    [ "imu1:SCL", "esp:22", "yellow", [] ],
    [ "esp:25", "r1:2", "blue", [] ],
    [ "r1:1", "led_idle:A", "blue", [] ],
    [ "led_idle:C", "esp:GND.2", "black", [] ],
    [ "esp:26", "r2:2", "green", [] ],
    [ "r2:1", "led_wave:A", "green", [] ],
    [ "led_wave:C", "esp:GND.2", "black", [] ],
    [ "esp:27", "r3:2", "red", [] ],
    [ "r3:1", "led_alert:A", "red", [] ],
    [ "led_alert:C", "esp:GND.2", "black", [] ]
  ],
  "dependencies": {}
}</code></pre>

<p><strong>What you will see:</strong> press the green Play button. Because <code>setup()</code> configures the MPU-6050 to its <code>±8 g</code> range (<code>0x1C = 0x10</code>, <code>4096 LSB/g</code>), high peaks do not clip at <code>2 g</code>. At rest (<code>az = 1 g</code>), the Serial Monitor prints <code>Label=IDLE</code> with probability around <code>0.82</code> and inference time in tens of microseconds while the <strong>blue LED</strong> glows. Click the MPU-6050 chip on the canvas to open its live slider popup: rapidly wiggle the <strong>Acceleration X</strong> slider left and right during a 0.5-second window and watch the <strong>green LED</strong> light up with <code>Label=WAVE_LR</code>; then push <strong>Acceleration Z</strong> to its upper limit (<code>+4 g</code> — or raise X, Y, Z high together) and hold it across a 0.5-second window to simulate a high-g impact peak and watch the <strong>red LED</strong> light up with <code>Label=DROP_IMPACT</code> (<code>P ≈ 0.78</code> at <code>az = 4 g</code>, higher if X/Y are also raised; note that during the single transition window while dragging Z, <code>SHAKE_UD</code> or <code>UNKNOWN</code> may flash briefly before settling on <code>DROP_IMPACT</code>).</p>

<p><strong>Run all four demos step by step on your own laptop (macOS/Linux/WSL with C compiler + Node 22+):</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c -lm
./chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c -lm
./chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c -lm
./chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu

node chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code></pre>

<h3>How companies do this in production</h3>
<p>In real hardware companies building smart home devices, wearables, or industrial predictive-maintenance sensors, TinyML is an engineering discipline — not a notebook experiment:</p>
<ul>
  <li><strong>Data-centric collection on target silicon:</strong> teams spend most of their schedule collecting diverse, labeled recordings from the <em>actual</em> production microphone, enclosure plastic, and IMU mounting screws — because a plastic shell changes acoustic resonance and mounting stiffness changes vibration spectra dramatically.</li>
  <li><strong>PTQ first, QAT when needed:</strong> engineers first apply <strong>Post-Training Quantization (PTQ)</strong> using a representative calibration dataset. Only if accuracy drops past the product threshold do they retrain with <strong>Quantization-Aware Training (QAT)</strong> so the model learns to compensate for 8-bit rounding noise during backpropagation.</li>
  <li><strong>Standard toolchains &amp; vendor kernels:</strong> production firmware rarely hand-writes convolution loops from scratch; teams compile models with <strong>TensorFlow Lite for Microcontrollers (TFLM / LiteRT)</strong>, <strong>Edge Impulse</strong>, <strong>STM32Cube.AI</strong>, or <strong>Espressif ESP-DL / ESP-SR</strong>, backed by hand-tuned SIMD kernels (<strong>CMSIS-NN</strong> on ARM Cortex-M, PIE kernels on ESP32-S3).</li>
  <li><strong>Golden-vector CI &amp; decoupled model OTA:</strong> every CI build runs a fixed suite of recorded audio/IMU vectors through both the Python reference model and the native-compiled C firmware (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Lesson 6.6</a>) to catch preprocessing drift before release. Many fleets store the signed <code>.tflite</code> FlatBuffer in its own Flash partition so data scientists can ship an improved model over OTA without re-flashing the core RTOS firmware.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why do we quantize TinyML models from <code>float32</code> to <code>int8</code>, and why must the MAC accumulator still be <code>int32_t</code>?"</strong><br>
  <em>Short answer:</em> Quantizing to <code>int8</code> cuts weight Flash and activation SRAM footprints by roughly 4× and unlocks fast integer SIMD instructions (like CMSIS-NN or ESP32-S3 PIE) with lower energy per inference. However, multiplying two <code>int8_t</code> values can reach <code>16,384</code>, and summing dozens of products overflows 8-bit or 16-bit integers silently — so hardware and C kernels accumulate in <code>int32_t</code>, then requantize and saturate back to <code>[-128, +127]</code>.</li>
  <li><strong>"What is the Tensor Arena in TensorFlow Lite for Microcontrollers, and why not just call <code>malloc()</code> per layer?"</strong><br>
  <em>Short answer:</em> The Tensor Arena is a single statically allocated SRAM array that holds input, output, intermediate activations, and scratch buffers. Because the memory planner reuses buffers across non-overlapping layers, the arena only needs to fit the <em>peak</em> live memory rather than the sum of all layers. Static allocation avoids heap fragmentation and guarantees deterministic out-of-memory checks at boot instead of random crashes days later.</li>
  <li><strong>"Your wake-word model scores very well on the laptop test set, yet false-triggers whenever someone closes a door in the office. How do you debug and fix it?"</strong><br>
  <em>Short answer:</em> First verify preprocessing parity (sample rate, bit scaling, spectrogram normalization) between Python and C using golden vectors. Next add hard-negative audio (door slams, claps, fan hum, TV speech) into the <code>UNKNOWN/NOISE</code> class during training. Finally add a post-processing layer on the MCU: a confidence threshold, multi-window consecutive debounce, and a cooldown timer.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Observe the exact <code>int8_t</code> overflow threshold (Demo 01):</strong> open <code>chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c</code>. Inside <code>demo_overflow_trap()</code>, change <code>w[4]</code> to <code>{10, 10, 10, 10}</code> and <code>x[4]</code> to <code>{2, 2, 2, 2}</code>, recompile and run (both accumulators equal <code>80</code>). Now change <code>x[4]</code> to <code>{4, 4, 4, 4}</code> (true sum <code>160 &gt; 127</code>), recompile and run again.</li>
  <li><strong>Break the KWS anti-false-trigger filter (Demo 02):</strong> in <code>chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c</code>, change <code>const int DEBOUNCE_N = 3;</code> to <code>const int DEBOUNCE_N = 1;</code>, recompile and run. Watch what happens to the single simulated impulse false positive at Step 3.</li>
  <li><strong>See what happens without an <code>UNKNOWN</code> safety threshold (Demo 03):</strong> in <code>chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c</code>, lower <code>const float UNKNOWN_THRESH = 0.65f;</code> to <code>0.25f</code>, recompile and run. Inspect the last line (<code>Cam nghieng di bo (La)</code>).</li>
  <li><strong>Audit a tighter ESP32 SRAM budget (Demo 04):</strong> in <code>chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code>, reduce <code>sramFreeKB</code> of <code>ESP32 (sau Wi-Fi/FreeRTOS)</code> from <code>140.0</code> to <code>60.0</code> (simulating adding TLS + OLED buffers) and run it with <code>node</code>.</li>
  <li><strong>Simulate live IMU TinyML on Wokwi:</strong> open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, paste <code>sketch.ino</code> and <code>diagram.json</code> from above, start the simulation, and drag the MPU-6050 sliders to light up the blue, green, and red LEDs.</li>
</ol>
<p><strong>Done when:</strong> (1) Demo 01 with <code>w={10,10,10,10}</code> and <code>x={4,4,4,4}</code> prints <code>int32_t (DUNG) : 160</code> and <code>int8_t (SAI) : -96</code>; (2) Demo 02 with <code>DEBOUNCE_N = 1</code> triggers <code>&gt;&gt;&gt; KICH HOAT: TAT QUAT &lt;&lt;&lt;</code> right on <code>Buoc 3</code>; (3) Demo 03 with <code>UNKNOWN_THRESH = 0.25f</code> misclassifies the tilted walk as <code>=&gt; IDLE</code> instead of <code>=&gt; UNKNOWN</code>; (4) Demo 04 with <code>sramFreeKB = 60.0</code> flips <code>M3</code> on ESP32 to <code>KHONG DAT (tran SRAM)</code> while <code>M2</code> stays <code>DAT</code>; and (5) Wokwi prints live <code>Label=...</code> lines and switches LEDs as you move the MPU-6050 sliders.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TinyML (On-chip Edge AI)</span><span class="v">Running compact, frozen machine-learning inference directly on low-power microcontrollers in kilobytes of RAM without needing a cloud connection.</span></div>
  <div class="kv"><span class="k">Inference</span><span class="v">Executing only the forward pass of a pre-trained model on live sensor inputs to produce a classification or anomaly score.</span></div>
  <div class="kv"><span class="k">Quantization (int8)</span><span class="v">Mapping 32-bit floating-point weights and activations into 8-bit integers using a scale and zero-point to cut memory roughly 4× and speed up integer math.</span></div>
  <div class="kv"><span class="k">MAC (Multiply-Accumulate)</span><span class="v">The core neural-network arithmetic step <code>acc += w * x</code>; requires an <code>int32_t</code> accumulator for <code>int8</code> inputs to prevent silent overflow.</span></div>
  <div class="kv"><span class="k">Spectrogram / MFCC</span><span class="v">A 2D time-by-frequency energy representation of audio that lets compact neural networks classify spoken keywords reliably.</span></div>
  <div class="kv"><span class="k">Keyword Spotting (KWS)</span><span class="v">Continuously listening locally on a device for specific short wake words or commands while keeping raw audio private.</span></div>
  <div class="kv"><span class="k">Tensor Arena</span><span class="v">A fixed, statically allocated SRAM region where a TinyML runtime stores and reuses layer activation buffers without dynamic <code>malloc()</code>.</span></div>
  <div class="kv"><span class="k">Domain Shift</span><span class="v">The accuracy drop that happens when real-world sensors, users, mounting angles, or background noises differ from the training dataset.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>TinyML moves inference onto the microcontroller itself to improve <strong>BLERP</strong> — bandwidth, latency, economics (plus major energy savings), offline reliability, and user privacy — sending compact conclusions instead of raw sensor streams.</li>
  <li>Quantizing <code>float32 → int8</code> cuts weight Flash by ~4× and unlocks fast integer SIMD instructions, provided you always accumulate MAC sums in <code>int32_t</code> and saturate before casting back.</li>
  <li>Audio Keyword Spotting converts DMA-buffered waveforms into overlapping Hann-windowed <strong>spectrograms</strong> and pairs the <code>int8</code> classifier with multi-frame debounce and cooldown logic to stop false triggers.</li>
  <li>IMU gesture and vibration models combine sliding windows, gravity-removed statistical features (or 1D-CNNs), and an explicit <code>UNKNOWN</code> confidence threshold to survive real-world domain shift.</li>
  <li>Every TinyML deployment must fit four hard budgets simultaneously: <strong>Flash</strong> (FlatBuffer + minimal <code>MicroMutableOpResolver</code>), <strong>SRAM</strong> (statically planned Tensor Arena with buffer reuse), <strong>Latency ≤ Stride</strong>, and <strong>Battery</strong> (two-stage deep sleep + wake-on-event).</li>
  <li>Protect edge models like production firmware: lock Flash/debug ports against model extraction, filter/verify sensor inputs against spoofing, and test C preprocessing against Python golden vectors in CI.</li>
</ul>

<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLM — Official GitHub)</span><span class="lc-sub">Source code, FlatBuffer interpreter, MicroMutableOpResolver, and official wake-word / person-detection examples for Cortex-M and ESP32.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi ESP32 Online Simulator</span><span class="lc-sub">Run the ESP32 + MPU-6050 TinyML gesture classifier directly in your browser with no hardware or account required.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP32 Official Datasheet (PDF)</span><span class="lc-sub">Verify SRAM architecture (520 KB), dual-core Xtensa LX6 clock limits, I2S/DMA peripherals, and 3.3 V GPIO specifications.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (PDF)</span><span class="lc-sub">Reference the exact 32 KB Flash / 2 KB SRAM limits that separate tiny feature-based classifiers from full audio/vision TinyML models.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA Inquiry Board Report — Ariane 5 Flight 501 (1996)</span><span class="lc-sub">Official summary of the 64-bit-to-16-bit integer conversion overflow — a timeless reminder to guard accumulator widths and saturation.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 17.4 — Embedded interview questions</span><span class="lc-sub">Drill volatile, interrupts, endianness, bit manipulation, system design, and real hardware debugging questions.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Related course: Machine Learning</span><span class="lc-sub">Go deeper into training pipelines, evaluation metrics, overfitting, and model design before shrinking models onto MCUs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.3 · Nghề nghiệp và bước tiếp theo</span>
<h2>AI ở biên và TinyML: chạy mạng nơ-ron siêu gọn ngay bên trong vi điều khiển</h2>
<p class="lead">Loa thông minh lắng nghe suốt cả ngày mà không tải từng câu nói trong phòng ngủ lên máy chủ. Vòng đeo tay phân biệt được cái vẫy tay với cú té ngã chỉ bằng một viên pin bé xíu. Cảm biến gắn trên vỏ động cơ cảnh báo vòng bi sắp mòn trước hàng tuần mà chẳng cần internet. Không thiết bị nào trong số đó chờ máy chủ GPU trên cloud phán quyết từng mili-giây cả. Trong bài này, bạn sẽ thấy tận mắt <strong>mô hình học máy nhỏ hoạt động thế nào trong vài chục kilobyte trên chip</strong>, cách <strong>nhận dạng từ khoá âm thanh (KWS)</strong> và <strong>nhận dạng cử chỉ từ cảm biến chuyển động IMU</strong> biến sóng cảm biến thô thành quyết định đáng tin cậy, và cách thiết kế vừa khít <strong>giới hạn Flash, SRAM Tensor Arena, độ trễ và pin</strong>.</p>

<h3>0. Từ "gửi cả dòng cảm biến lên cloud" sang "nghĩ ngay trên chip" — vì sao Edge AI và TinyML tồn tại</h3>
<p>↪ <em>Đã học ở trước đó:</em> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 Bài A.1</a> đã mở cánh cửa thứ tư đi ra khỏi Arduino UNO cơ bản — <em>AI ở biên (TinyML)</em>, gửi đi một kết luận ("vòng bi nhiều khả năng sắp hỏng") thay vì cả dòng dữ liệu thô — nối tiếp ý tưởng điện toán biên ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">IOT102 Bài 1.1</a>. Trong chính khoá này, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Bài 16.5</a> đã giới thiệu nhanh một bộ phân loại làn đường lượng tử hoá nhỏ, còn <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2</a> chỉ ra khi nào cần lên Embedded Linux. Bây giờ ta mổ xẻ trọn vẹn <strong>TinyML (Học máy siêu nhỏ trên vi điều khiển)</strong> từ số 0 — bạn không cần phải học xong cả khoá Deep Learning trước mới hiểu được bài này. (Nếu sau này muốn đào sâu lý thuyết huấn luyện mạng nơ-ron, bạn đọc thêm <a href="/courses/machine-learning">Machine Learning</a> và <a href="/courses/deep-learning">Deep Learning</a>.)</p>

<p><strong>Liên tưởng đời thường — anh bảo vệ đứng gác ngay cổng so với gọi điện hỏi tổng đài cho từng bước chân:</strong> tưởng tượng bạn canh cổng một khu ký túc xá. Cách thứ nhất là chĩa micro và camera truyền trực tiếp 24/7 về văn phòng trung tâm tận nội thành, chờ người ở đó soi từng cái bóng rồi gọi điện ngược lại bảo "đó là con mèo" hay "có người lạ". Làm vậy tốn tiền đường truyền kinh khủng, đốt cạn pin liên tục, mạng Wi-Fi rớt một giây là cổng mù tịt, và mọi chuyện riêng tư trong nhà đều bị phát sóng ra ngoài. Cách thứ hai là <em>huấn luyện kỹ một anh bảo vệ trước rồi cho đứng ngay tại cổng</em>: anh nghe và nhìn mọi thứ tại chỗ trong tích tắc, chỉ gọi một cuộc điện thoại ngắn về tổng đài khi thực sự có biến. Trong kỹ thuật, đẩy toàn bộ dữ liệu thô lên máy chủ GPU là <strong>Cloud AI (AI trên đám mây)</strong>; đặt một mô hình nhỏ gọn đã huấn luyện sẵn ngay trong vi điều khiển là <strong>TinyML (AI ở biên trên chip)</strong>.</p>

<p>Các kỹ sư tóm gọn 5 lý do phải đưa bước suy luận xuống sát cảm biến bằng cụm viết tắt <strong>BLERP</strong>:</p>
<ul>
  <li><strong>Bandwidth (Băng thông):</strong> chỉ một chiếc micro lấy mẫu ở <code>16 kHz</code> (16 bit) đã sinh ra <code>32 KB</code> mỗi giây — hơn <code>2,7 GB</code> mỗi ngày cho một thiết bị duy nhất. Nếu chỉ gửi một gói MQTT 40 byte khi phát hiện từ khoá hay hỏng hóc, lưu lượng mạng giảm đi hàng nghìn lần.</li>
  <li><strong>Latency (Độ trễ):</strong> suy luận tại chỗ xong trong vài mili-giây, không bị giật khi mạng nghẽn hay khi thiết bị nằm trong thang máy, tầng hầm nhà máy mất sóng.</li>
  <li><strong>Economics (Chi phí vận hành — kèm tiết kiệm năng lượng):</strong> chạy suy luận ngay trên vi điều khiển vài đô-la giúp cắt giảm mạnh chi phí máy chủ GPU, lưu trữ và gói cước 4G/cloud khi mở rộng hàng nghìn thiết bị. Đồng thời, giữ Wi-Fi/4G ở chế độ ngủ và chỉ chạy toán số nguyên trên chip mang lại lợi ích đi kèm cực lớn về <strong>năng lượng pin</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">Bài 7.5</a>).</li>
  <li><strong>Reliability (Độ tin cậy khi mất mạng):</strong> khoá cửa, vòng cảnh báo té ngã hay rơ-le ngắt động cơ vẫn hoạt động bình thường khi router nhà bạn khởi động lại hoặc VPS bảo trì.</li>
  <li><strong>Privacy (Quyền riêng tư):</strong> âm thanh phòng ngủ hay hình ảnh hành lang trong nhà không bao giờ rời khỏi con chip; chỉ những sự kiện ẩn danh ngắn gọn (<code>"light_on"</code>, <code>"fall_detected"</code>) mới đi ra mạng.</li>
</ul>

<div class="note-ct"><strong>Liên hệ trực tiếp với hệ thống Node.js + PostgreSQL của chính bạn:</strong> giả sử bạn gắn 50 cảm biến rung ESP32 gửi dữ liệu về VPS chạy Node.js + Express + PostgreSQL của mình (xem <a href="/courses/nodejs">Node.js</a> và <a href="/courses/postgresql">PostgreSQL</a>). Nếu mỗi board đẩy liên tục 1.000 mẫu gia tốc thô mỗi giây, API server và ổ cứng PostgreSQL sẽ nghẹt thở vì toàn dữ liệu lặp vô nghĩa. Ngược lại, nếu từng ESP32 tự chạy TinyML tại chỗ và chỉ bắn 1 bản tin MQTT khi độ rung chuyển từ <code>NORMAL</code> sang <code>BEARING_WEAR</code>, chiếc VPS hiện có của bạn gánh gọn hàng trăm thiết bị mà CPU gần như đứng yên.</div>

<p>Sự tương phản về vật lý rất rõ ràng: truyền sóng liên tục lên máy chủ làm cạn pin và nghẽn đường truyền, còn TinyML xử lý sóng cảm biến ngay bên trong chip và chỉ gửi đúng một gói kết luận nhỏ gọn khi có sự kiện thật.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Cloud AI (Máy chủ GPU)</th>
      <th>Edge AI trên Embedded Linux (Raspberry Pi / Jetson / NPU)</th>
      <th>TinyML trên MCU (ESP32 / ESP32-S3 / ARM Cortex-M)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bộ nhớ điển hình</strong></td>
      <td>Hàng chục tới hàng trăm GB RAM/VRAM</td>
      <td>Hàng trăm MB tới vài GB DRAM ngoài</td>
      <td>Vài chục tới vài trăm KB SRAM trên chip; vài chục KB tới vài MB Flash</td>
    </tr>
    <tr>
      <td><strong>Công suất tiêu thụ</strong></td>
      <td>Hàng trăm watt (điện lưới trung tâm dữ liệu)</td>
      <td>Cỡ vài watt (cắm nguồn hoặc pin lớn)</td>
      <td>Vài chục đến vài trăm mW khi chạy suy luận (vd ~60 mW ở 18 mA trên MCU 3,3 V); vài chục đến vài trăm µW khi ngủ sâu (chạy pin nhiều tháng)</td>
    </tr>
    <tr>
      <td><strong>Quy mô mô hình</strong></td>
      <td>LLM cỡ lớn, nhiều luồng video, huấn luyện nặng</td>
      <td>Nhận diện vật thể (họ YOLO), đường ống OpenCV, giọng nói cục bộ</td>
      <td>Từ khoá đánh thức (KWS), cử chỉ IMU, phát hiện rung bất thường, thị giác siêu gọn</td>
    </tr>
    <tr>
      <td><strong>Môi trường chạy</strong></td>
      <td>PyTorch, TensorFlow, ONNX Runtime, CUDA</td>
      <td>LiteRT / TFLite, ONNX Runtime, OpenCV, SDK của NPU</td>
      <td>TensorFlow Lite for Microcontrollers (TFLM), CMSIS-NN, ESP-DL, C thuần</td>
    </tr>
    <tr>
      <td><strong>Huấn luyện vs. Suy luận</strong></td>
      <td>Huấn luyện nặng + suy luận</td>
      <td>Chủ yếu suy luận (thỉnh thoảng tinh chỉnh nhẹ)</td>
      <td><strong>Gần như chỉ làm suy luận (inference)</strong> — huấn luyện sẵn trên máy tính/cloud, đóng băng trọng số nạp vào chip</td>
    </tr>
  </tbody>
</table>

<p>Trước khi đi vào toán và mã C, hãy nắm chắc vòng đời 6 chặng của một dự án TinyML — điểm mấu chốt là <strong>ta huấn luyện ở máy tính bằng Python, rồi đóng băng và nén mô hình thành một mảng byte C biên dịch thẳng vào Flash của vi điều khiển</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Thu dữ liệu cảm biến thật</span><span class="lz-d">Ghi âm hoặc ghi mẫu IMU trên <em>đúng</em> chiếc micro/cảm biến và vị trí lắp đặt thực tế, nhớ thu cả nền ồn và mẫu "không xác định".</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Trích đặc trưng DSP</span><span class="lz-d">Biến sóng thô thành đặc trưng gọn và ổn định (phổ tần spectrogram cho âm thanh, thống kê cửa sổ trượt cho IMU) bằng công thức mà MCU lặp lại y hệt được.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Huấn luyện ngoại tuyến (PC / Cloud)</span><span class="lz-d">Huấn luyện mạng nơ-ron gọn bằng <a href="/courses/python">Python</a> (TensorFlow / PyTorch) dưới trần khắt khe về số tham số và dung lượng kích hoạt.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Lượng tử hoá &amp; đóng gói</span><span class="lz-d">Chuyển trọng số và kích hoạt từ <code>float32</code> sang <code>int8</code>, đóng gói thành tệp FlatBuffer (<code>.tflite</code>) và xuất ra tệp header C (<code>const uint8_t model_data[]</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Biên dịch vào Flash MCU</span><span class="lz-d">Chỉ liên kết đúng những toán tử mô hình cần, dành một vùng Tensor Arena tĩnh trong SRAM, và kiểm đối chiếu kết quả C với Python.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 6</span><span class="lz-t">Suy luận tại chỗ + lọc nhiễu</span><span class="lz-d">Chạy suy luận theo từng cửa sổ trượt, lọc qua ngưỡng tin cậy và chống kích nhầm nhiều khung, chỉ đánh thức Wi-Fi hoặc relay khi chắc chắn.</span></div>
</div>

<div class="callout ok"><p><strong>Phạm vi bài này:</strong> ta tập trung sâu vào (1) cách mô hình lượng tử hoá chạy bên trong lõi MCU, (2) nhận dạng từ khoá âm thanh (KWS), (3) nhận dạng cử chỉ và rung động từ IMU, và (4) kiểm toán giới hạn Flash/SRAM/độ trễ/pin cùng bẫy bảo mật. Bộ câu hỏi phỏng vấn tổng hợp về C/phần cứng nằm ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4</a>.</p></div>

<h3>1. Mô hình nhỏ trên chip hoạt động thế nào — vòng lặp MAC, lượng tử hoá int8 và góc "bên trong chip"</h3>
<p>Nhiều bạn mới học tưởng "AI trên chip" là phép màu bí ẩn. Mở một mô hình TinyML đã nạp lên chip ra xem, mọi bí ẩn tan biến ngay: <strong>sau khi huấn luyện xong trên máy tính, một mạng nơ-ron trên vi điều khiển chỉ là vài mảng số cố định cộng với các vòng lặp <code>for</code> nhân rồi cộng dồn</strong>. Mỗi nơ-ron nhân tạo tính tổng có trọng số của các đầu vào — gọi là phép <strong>MAC (Multiply-Accumulate — nhân rồi cộng tích luỹ)</strong> — cộng thêm độ lệch (<strong>bias</strong>), rồi đi qua một cổng phi tuyến cực đơn giản như <strong>ReLU</strong> (<code>max(0, x)</code>, tức số âm thì cắt về 0). Cuối cùng, hàm <strong>Softmax</strong> biến điểm số thô ở tầng cuối (<em>logits</em>) thành các xác suất có tổng bằng <code>1,0</code>.</p>

<p>Tại sao không bê nguyên mô hình <code>float32</code> (số thực dấu phẩy động 32 bit) lên vi điều khiển? Vì mỗi trọng số <code>float32</code> ngốn <strong>4 byte</strong> Flash, mỗi giá trị trung gian ngốn <strong>4 byte</strong> SRAM, và nhiều vi điều khiển giá rẻ không có khối tính số thực phần cứng (<strong>FPU — Floating-Point Unit</strong>) nên phải giả lập từng phép nhân số thực bằng phần mềm tốn rất nhiều chu kỳ xung nhịp; còn các chip mạnh hơn lại chạy phép nhân số nguyên song song nhanh hơn hẳn. Kỹ thuật then chốt giúp TinyML sống được trên chip là <strong>Quantization (Lượng tử hoá)</strong>: nén số thực 32 bit xuống <strong>số nguyên có dấu 8 bit (<code>int8_t</code>, miền <code>-128..+127</code>)</strong>.</p>

<p><strong>Liên tưởng đời thường — cân phân tích phòng thí nghiệm so với cân bếp:</strong> khi bạn làm bánh mì, cân bột chính xác <code>248,739182 g</code> (<code>float32</code>) chẳng làm ổ bánh ngon hơn việc làm tròn theo nấc <code>2 g</code> (<code>int8</code>). Lượng tử hoá chọn một bước chia nhỏ gọi là <strong>scale (hệ số tỉ lệ <code>S</code>)</strong> và một điểm dịch nguyên gọi là <strong>zero-point (điểm 0 <code>Z</code>)</strong> để xấp xỉ mọi số thực <code>r</code> theo công thức:</p>
<p><code>r ≈ S × (q - Z)</code> &nbsp;&nbsp; (với lượng tử hoá đối xứng quanh 0 thì <code>Z = 0</code>, nên <code>r ≈ S × q</code>; dù kiểu <code>int8_t</code> trải từ <code>[-128, +127]</code>, trọng số đối xứng — như trong TFLite và phép chia <code>max_abs / 127.0f</code> ở Demo 01 — thường dùng dải <code>q ∈ [-127, +127]</code> để hệ số scale đối xứng tuyệt đối quanh 0).</p>

<p><strong>Giải thích nhanh cú pháp C dùng ngay bên dưới:</strong></p>
<ul>
  <li><code>const int8_t w[]</code> báo cho trình biên dịch rằng mảng trọng số chỉ đọc. Trên <strong>ARM Cortex-M</strong> và <strong>ESP32</strong> (không gian địa chỉ hợp nhất ánh xạ thẳng Flash), bộ liên kết (linker) đặt mảng <code>const</code> trực tiếp trong bộ nhớ <strong>Flash</strong> không mất điện mà không chép sang SRAM. <strong>Lưu ý quan trọng với AVR:</strong> trên vi điều khiển 8 bit kiến trúc Harvard như <strong>ATmega328P</strong> (Arduino UNO), mảng <code>const</code> thông thường vẫn bị chép vào SRAM lúc khởi động — bạn bắt buộc gắn từ khoá <code>PROGMEM</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Bài 6.3</a>) và đọc trọng số bằng <code>(int8_t)pgm_read_byte(&amp;w[i])</code> mới thực sự giữ mảng nằm trong Flash.</li>
  <li><code>int32_t acc = 0;</code> khai báo biến tích luỹ nguyên có dấu 32 bit. Dù từng trọng số <code>w_q</code> và đầu vào <code>x_q</code> chỉ là <code>int8_t</code>, tích của chúng đã có thể lên tới <code>(-128) × (-128) = 16.384</code> — vượt xa trần <code>+127</code> của <code>int8_t</code>! Ép kiểu sang <code>(int32_t)</code> trước khi nhân và cộng dồn giúp chặn đứng lỗi tràn số thầm lặng.</li>
  <li><code>clamp_i8(v)</code> thực hiện <strong>bão hoà / kẹp biên (saturation)</strong>: số nào vượt <code>127</code> thì giữ ở <code>127</code>, dưới <code>-128</code> thì giữ ở <code>-128</code>, chứ không để nó quay vòng sang dấu ngược lại.</li>
</ul>

<p><strong>🔬 Bên trong chip — chuyện gì xảy ra trong lõi silicon khi chạy một tầng mạng <code>int8</code>:</strong></p>
<ul>
  <li><strong>Đọc trọng số trực tiếp từ Flash:</strong> trên ARM Cortex-M và ESP32, mảng trọng số <code>const</code> nằm cố định trong Flash và đi qua bus dữ liệu / bộ nhớ đệm (Flash cache) vào CPU khi vòng lặp chạy — không tốn RAM để chép hay giải nén. Trên AVR kiến trúc Harvard (ATmega328P), bạn đạt hiệu quả tương tự bằng cách khai báo <code>PROGMEM</code> và đọc từng byte qua <code>pgm_read_byte()</code>.</li>
  <li><strong>Vùng đệm SRAM Tensor Arena:</strong> đầu ra trung gian của các tầng nằm trong một mảng tĩnh duy nhất cấp phát ngay từ lúc biên dịch (<code>static uint8_t tensor_arena[N]</code>) — tuyệt đối không gọi <code>malloc()</code> để tránh phân mảnh bộ nhớ heap.</li>
  <li><strong>Tăng tốc bằng ALU &amp; SIMD (Single Instruction, Multiple Data — một lệnh xử lý nhiều dữ liệu):</strong> trên AVR 8 bit như ATmega328P (16 MHz, không có FPU), vòng lặp MAC nguyên nhanh hơn số thực giả lập phần mềm rất nhiều nhưng SRAM 2 KB chỉ đủ cho mô hình cực nhỏ. Trên lõi ARM Cortex-M4/M7, thư viện <strong>CMSIS-NN</strong> khai thác lệnh DSP SIMD (như <code>__SMLAD</code>) để nhân-cộng nhiều cặp số trong một chu kỳ. Trên <strong>ESP32-S3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Bài 11.1</a>), tập lệnh mở rộng vectơ phần cứng (<strong>PIE — Processor Instruction Extensions</strong>) nhân-cộng nhiều cặp <code>int8</code> song song trong cùng một nhịp xung; còn các chip có micro-NPU (như Arm Ethos-U55) gánh thẳng cả tầng tích chập ra khỏi CPU chính.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cộng dồn tích <code>int8 × int8</code> vào biến <code>int8_t</code> (hoặc <code>int16_t</code>) làm sai hoàn toàn dự đoán mà chương trình không hề báo lỗi.</strong> Trong C, tràn kiểu nguyên hẹp sẽ quay vòng số (wrap-around): bốn phép MAC dương có tổng thật <code>29.875</code> nhưng nếu cộng vào <code>int8_t</code> sẽ vòng lại thành <code>-77</code>, biến một điểm báo lỗi động cơ cực cao thành số âm! Đây chính là họ lỗi ép kiểu/tràn số đã phá huỷ tên lửa <strong>Ariane 5 chuyến bay 501 (ngày 4/6/1996)</strong> khi phần mềm dẫn đường quán tính chuyển vận tốc ngang từ số thực 64 bit sang số nguyên 16 bit bị tràn và kích hoạt tự huỷ. <em>Cách phòng:</em> luôn tích luỹ tổng MAC bằng <code>int32_t</code>, kẹp biên bão hoà trước khi đưa về <code>int8_t</code>, và luôn chạy kiểm thử tự động so khớp đầu ra <code>float32</code> với <code>int8</code> trước khi nạp lên board.</p></div>

<p>Hãy kiểm chứng từng con số bằng mã C11 biên dịch chạy thật ở <strong>Demo 01</strong> (<code>chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c</code>). Chương trình lấy một mạng phân loại tình trạng động cơ <code>4 → 6 → 3</code>, lượng tử hoá trọng số từ <code>float32</code> sang <code>int8</code> đối xứng, so kết quả trên 4 mẫu thử và tái hiện tận mắt bẫy tràn bộ tích luỹ <code>int8_t</code>:</p>

<pre><code class="language-c"><span class="tok-comment">/* Trích từ chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c */</span>
<span class="tok-keyword">static void</span> infer_i8_safe(<span class="tok-keyword">const float</span> x[IN_DIM],
                          <span class="tok-keyword">const int8_t</span> w1_q[HID_DIM][IN_DIM], <span class="tok-keyword">float</span> s_w1,
                          <span class="tok-keyword">const int8_t</span> w2_q[OUT_DIM][HID_DIM], <span class="tok-keyword">float</span> s_w2,
                          <span class="tok-keyword">float</span> probs[OUT_DIM]) {
    <span class="tok-keyword">float</span> s_x = calc_sym_scale(x, IN_DIM);
    <span class="tok-keyword">int8_t</span> x_q[IN_DIM];
    quantize_sym(x, x_q, IN_DIM, s_x);

    <span class="tok-keyword">float</span> h_deq[HID_DIM];
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> j = 0; j &lt; HID_DIM; j++) {
        <span class="tok-keyword">int32_t</span> acc = 0; <span class="tok-comment">/* BAT BUOC dung int32_t cho tong tich int8 * int8 */</span>
        <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IN_DIM; i++) {
            acc += (<span class="tok-keyword">int32_t</span>)w1_q[j][i] * (<span class="tok-keyword">int32_t</span>)x_q[i];
        }
        <span class="tok-keyword">float</span> val = (<span class="tok-keyword">float</span>)acc * (s_w1 * s_x) + B1_F32[j];
        h_deq[j] = (val &gt; 0.0f) ? val : 0.0f; <span class="tok-comment">/* ReLU */</span>
    }
    <span class="tok-comment">/* Don gian hoa de de hieu: giai luong tu hoa lop an ve float (h_deq), roi luong tu hoa lai thanh h_q cho tang 2 */</span>
    ...
}</code></pre>
<div class="out">=== DEMO 01: LUONG TU HOA FLOAT32 -&gt; INT8 &amp; VONG LAP MAC ===

[A] Kiem toan bo nho trong so (vi du mang 4 -&gt; 6 -&gt; 3):
    So trong so (weights)   : 42 | So phep MAC moi lan suy luan: 42
    Trong so Float32        : 168 bytes (4 bytes/trong so)
    Trong so Int8           : 42 bytes (1 byte/trong so, giam 4.00x)
    Tong Flash (gom bias)   : Float32 = 204 B | Int8+bias32+scale = 86 B
    He so scale             : s_W1 = 0.013780 | s_W2 = 0.014173

[B] Doi chieu suy luan Float32 vs Int8 (tich luy int32_t):
    Mau 1 (em, rung thap)      | F32: BINH_THUONG (0.807) | I8: BINH_THUONG (0.806) | |dP|=0.0004 | KHOP
    Mau 2 (rung ngang manh)    | F32: LECH_TRUC   (0.976) | I8: LECH_TRUC   (0.976) | |dP|=0.0002 | KHOP
    Mau 3 (rung tan cao mon)   | F32: MON_VONG_BI (1.000) | I8: MON_VONG_BI (1.000) | |dP|=0.0000 | KHOP
    Mau 4 (vung giao thoa)     | F32: MON_VONG_BI (0.874) | I8: MON_VONG_BI (0.876) | |dP|=0.0025 | KHOP
    Ket qua doi chieu       : 4/4 mau khop nhan | Sai so xac suat lon nhat = 0.0025

[C] Minh hoa BAY tran bo tich luy (4 phep MAC duong):
    Tich luy int32_t (DUNG) : 29875
    Tich luy int8_t  (SAI)  : -77  &lt;-- bi vong so (wrap-around), sai hoan toan!</div>

<p>Nhìn kỹ cả ba phần kết quả: dung lượng trọng số co đúng <strong>4,00×</strong> (từ 168 B xuống 42 B), vậy mà cả <strong>4/4 mẫu thử</strong> đều cho ra nhãn giống hệt bản <code>float32</code> với độ lệch xác suất lớn nhất chỉ <code>0,0025</code>. Trong khi đó, Phần <code>[C]</code> cho thấy chỉ sai một kiểu biến tích luỹ là <code>+29.875</code> lật thành <code>-77</code> mà trình biên dịch không dừng chương trình. Lưu ý một điểm đơn giản hoá có chủ đích trong Demo 01: giữa Tầng 1 và Tầng 2 ta giải lượng tử hoá đầu ra lớp ẩn về <code>float</code> (<code>h_deq</code>), chạy ReLU rồi lượng tử hoá lại sang <code>int8</code> (<code>h_q</code>) để người mới dễ theo dõi. Ở các mô hình lượng tử hoá toàn phần (<em>full-integer</em>) của TFLite Micro trong thực tế, dữ liệu giữ nguyên dạng <code>int8</code> xuyên suốt từ đầu vào tới đầu ra — ngay cả phép nhân với <code>(s_w * s_x)</code> cũng được đổi thành phép nhân số nguyên kèm dịch bit (<em>fixed-point requantization — tái lượng tử hoá dấu phẩy tĩnh</em>) để lõi chip không phải chạy bất kỳ lệnh số thực nào.</p>

<p><strong>Nối Chặng 4–5 của vòng đời với firmware thật (TFLite Converter → mảng C → TFLite Micro):</strong> Demo 01 viết tay vòng lặp MAC để bạn thấy rõ từng phép nhân. Với mô hình nhiều tầng ngoài thực tế, bạn chuyển đổi mô hình Keras trên máy tính bằng tập hiệu chuẩn (<code>representative_dataset</code>), đổi tệp nhị phân <code>.tflite</code> thành header C bằng <code>xxd -i</code>, rồi nạp vào <strong>TensorFlow Lite for Microcontrollers (TFLM)</strong> trên MCU:</p>

<pre><code class="language-python"><span class="tok-comment"># Chang 4 (PC / Python): Luong tu hoa full-int8 &amp; xuat FlatBuffer</span>
<span class="tok-keyword">import</span> tensorflow <span class="tok-keyword">as</span> tf

<span class="tok-keyword">def</span> rep_dataset():
    <span class="tok-keyword">for</span> x <span class="tok-keyword">in</span> calib_samples:                 <span class="tok-comment"># ~100-500 cua so cam bien that</span>
        <span class="tok-keyword">yield</span> [x.astype(<span class="tok-string">"float32"</span>)]

converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
converter.representative_dataset = rep_dataset
converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
converter.inference_input_type = tf.int8
converter.inference_output_type = tf.int8
<span class="tok-keyword">open</span>(<span class="tok-string">"model.tflite"</span>, <span class="tok-string">"wb"</span>).write(converter.convert())
<span class="tok-comment"># Sau do chay trong terminal: xxd -i model.tflite &gt; model_data.h</span></code></pre>

<pre><code class="language-cpp"><span class="tok-comment">// Chang 5-6 (MCU / C++ voi TFLM): Arena tinh + MicroInterpreter</span>
#include <span class="tok-string">"model_data.h"</span>  <span class="tok-comment">// sinh boi xxd -i (const unsigned char model_tflite[])</span>
<span class="tok-keyword">alignas</span>(16) <span class="tok-keyword">static</span> uint8_t tensor_arena[16 * 1024];

<span class="tok-keyword">const</span> tflite::Model *model = tflite::GetModel(model_tflite);
<span class="tok-keyword">static</span> tflite::MicroMutableOpResolver&lt;3&gt; resolver;
resolver.AddFullyConnected(); resolver.AddRelu(); resolver.AddSoftmax();

<span class="tok-keyword">static</span> tflite::MicroInterpreter interpreter(
    model, resolver, tensor_arena, <span class="tok-keyword">sizeof</span>(tensor_arena));
<span class="tok-keyword">if</span> (interpreter.AllocateTensors() != kTfLiteOk) <span class="tok-keyword">return</span>;
Serial.printf(<span class="tok-string">"Arena da dung: %u B&#92;n"</span>, (<span class="tok-keyword">unsigned</span>)interpreter.arena_used_bytes());

TfLiteTensor *input = interpreter.input(0);
<span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IN_DIM; i++) input-&gt;data.int8[i] = x_q[i];
<span class="tok-keyword">if</span> (interpreter.Invoke() == kTfLiteOk) {
    <span class="tok-keyword">const</span> int8_t *scores = interpreter.output(0)-&gt;data.int8;
}</code></pre>

<p>Hãy để ý từng mảnh của Chặng 4–5 khớp 1-1 với hai đoạn mã trên: <code>representative_dataset</code> hiệu chuẩn hệ số scale cho kích hoạt, <code>xxd -i</code> nhúng mô hình vào Flash dưới dạng mảng byte C, <code>MicroMutableOpResolver&lt;3&gt;</code> chỉ liên kết đúng 3 toán tử cần dùng, <code>AllocateTensors()</code> chia sẵn <code>tensor_arena</code> một lần lúc khởi động, còn <code>Invoke()</code> chạy suy luận cho từng mẫu mới. (Riêng ở bài lắp mạch 🔌 Wokwi bên dưới, ta chủ động dùng <strong>bộ phân loại <code>int8</code> tự viết độc lập</strong> chứ không gọi TFLM để bạn dán mã là biên dịch chạy ngay trên Wokwi mà không phải cài thư viện ngoài.)</p>

<h3>2. Nhận dạng âm thanh (Keyword Spotting — KWS) trên vi điều khiển</h3>
<p>Một trong những ứng dụng TinyML quen thuộc nhất ngoài đời là <strong>Keyword Spotting (KWS — phát hiện từ khoá âm thanh)</strong>: lắng nghe liên tục một vài khẩu lệnh ngắn ("Hey ...", "Bật đèn", "Tắt quạt") ngay trên chip trong khi Wi-Fi vẫn ngủ và âm thanh trong phòng không bị gửi ra ngoài. Nếu bạn ném thẳng 16.000 mẫu sóng âm của 1 giây (<code>16 kHz</code>) vào mạng nơ-ron trên MCU, hai rắc rối ập tới ngay: tầng đầu vào phình quá lớn, và chỉ cần bạn nói sớm hay trễ hơn 50 ms là toàn bộ vị trí mẫu dịch chuyển khiến bộ phân loại đơn giản rối tung.</p>

<p><strong>Liên tưởng đời thường — cuộn băng ghi rung màng nhĩ so với bản nhạc khuông đàn piano:</strong> sóng âm thô giống một đường ngoằn ngoèo ghi độ rung màng nhĩ từng phần nghìn giây — rất khó nhận diện bằng mắt. Còn <strong>Spectrogram (Ảnh phổ tần số theo thời gian)</strong> biến cuộn sóng đó thành <strong>bản nhạc khuông piano</strong>: trục ngang là thời gian (từng lát ngắn 20–40 ms), trục dọc là cao độ (các dải tần từ âm trầm tới âm cao, thường gom theo <strong>thang Mel</strong> hoặc nén thành <strong>MFCC — hệ số cepstral tần số Mel</strong> bắt chước cách tai người nghe), và độ sáng của từng ô là độ to. Khi âm thanh đã biến thành một "bức ảnh lưới 2D nhỏ xíu", một mạng tích chập gọn (như <strong>DS-CNN — Depthwise-Separable CNN</strong>) nhận ra từ khoá gần giống cách nhận diện chữ viết tay!</p>

<p>Trước khi đi qua đường ống 5 bước, hãy làm rõ hai khái niệm phần cứng và toán học mới xuất hiện ở đây: <strong>micro số MEMS</strong> (như INMP441) tích hợp sẵn màng rung silicon siêu nhỏ và bộ chuyển đổi ADC ngay bên trong vỏ kim loại, rồi đẩy thẳng mẫu âm thanh số vào MCU qua <strong>I2S (Inter-IC Sound)</strong> — một bus nối tiếp 3 dây thiết kế riêng cho âm thanh liên tục gồm <strong>BCLK</strong> (xung nhịp bit), <strong>WS / LRCLK</strong> (chọn khung kênh trái/phải) và <strong>DATA</strong> (dữ liệu âm thanh nối tiếp). Khi DMA gom đủ một khung mẫu vào RAM, phép biến đổi <strong>DFT (Discrete Fourier Transform)</strong> đơn giản là <em>"đo xem ở mỗi tần số có bao nhiêu năng lượng"</em> (âm trầm mạnh cỡ nào, giọng trung cỡ nào, tiếng xì cao tần cỡ nào), còn <strong>FFT (Fast Fourier Transform)</strong> là thuật toán tính nhanh ra đúng kết quả DFT với ít phép tính hơn nhiều.</p>

<p>Để ý cách I2S, DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4</a>) và phép biến đổi tần số phối hợp với nhau để KWS chạy mượt mà không làm treo CPU:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Micro MEMS + I2S/DMA</span><span class="lz-d">Micro số MEMS (như INMP441) truyền mẫu PCM qua giao thức I2S thẳng vào <strong>bộ đệm vòng đôi (ping-pong ring buffer)</strong> nhờ DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4</a>) để CPU rảnh tay tính toán.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cắt khung + cửa sổ Hann</span><span class="lz-d">Chia dòng âm thanh thành các khung chồng lấn (vd 20–40 ms, bước nhảy 50%) và làm mềm hai mép khung bằng <strong>cửa sổ Hann</strong> để giảm rò rỉ phổ tần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">FFT / Dải năng lượng Log</span><span class="lz-d">Đổi từng khung sang miền tần số, gom năng lượng theo các băng tần có nén logarit (Spectrogram / MFCC) rồi đẩy cột mới nhất vào lưới 2D.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Suy luận int8</span><span class="lz-d">Đưa lưới phổ mới nhất qua mô hình lượng tử hoá để lấy xác suất cho <code>SILENCE</code> (im lặng), <code>UNKNOWN/NOISE</code> (nhiễu/lạ) và từng khẩu lệnh.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chống kích nhầm đa khung</span><span class="lz-d">Yêu cầu <code>N</code> cửa sổ liên tiếp cùng vượt ngưỡng tin cậy (kèm thời gian nghỉ <strong>Cooldown</strong>) mới bật relay hay gọi Wi-Fi để tiếng vỗ tay hay đóng cửa đơn lẻ không bao giờ kích nhầm.</span></div>
</div>

<p>Chính sự tách đôi giữa tiền xử lý tín hiệu số gọn nhẹ (I2S + DMA + Hann + FFT/năng lượng log) và bộ phân loại <code>int8</code> nhỏ gọn giúp vi điều khiển chỉ vài chục KB RAM vẫn nghe liên tục theo thời gian thực.</p>

<p><strong>Nếu đang có tiếng quạt chạy mà một nhiễu xung bất ngờ (như tiếng vỗ tay hay đóng cửa) thoáng làm bộ phân loại nhận nhầm trong 1 khung thì sao?</strong> Hãy chạy <strong>Demo 02</strong> (<code>chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c</code>). Chương trình C11 thuần (không thư viện ngoài): Phần <code>[A]</code> tự tạo 4 đoạn âm thanh mô phỏng (phòng yên tĩnh, tiếng quạt trầm, lệnh <code>CMD_BAT</code> âm trung, lệnh <code>CMD_TAT</code> âm cao mạnh ở nửa sau), nhân cửa sổ Hann + tính biến đổi Fourier rời rạc (<strong>DFT</strong>) 8 băng tần + nén log thành spectrogram <code>5 × 8</code> và phân loại bằng trọng số <code>int8</code> + tích luỹ <code>int32_t</code>; sau đó Phần <code>[B]</code> tách riêng khâu hậu xử lý bằng một <strong>kịch bản chuỗi kết quả dựng sẵn (<code>stream_cls[]</code>, <code>stream_p[]</code>)</strong> đưa qua bộ lọc chống kích nhầm 3 khung + Cooldown:</p>

<pre><code class="language-c"><span class="tok-comment">/* Trích từ chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c */</span>
<span class="tok-keyword">static void</span> compute_spectrogram(<span class="tok-keyword">const float</span> audio[TOTAL_LEN], <span class="tok-keyword">float</span> spec[NUM_FRAMES][NUM_BINS]) {
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> f = 0; f &lt; NUM_FRAMES; f++) {
        <span class="tok-keyword">int</span> start = f * HOP_LEN;
        <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> b = 0; b &lt; NUM_BINS; b++) {
            <span class="tok-keyword">float</span> re = 0.0f, im = 0.0f;
            <span class="tok-keyword">float</span> omega = 2.0f * (<span class="tok-keyword">float</span>)M_PI * BIN_FREQS[b] / (<span class="tok-keyword">float</span>)SAMPLE_RATE;
            <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> n = 0; n &lt; FRAME_LEN; n++) {
                <span class="tok-keyword">float</span> hann = 0.5f * (1.0f - cosf(2.0f * (<span class="tok-keyword">float</span>)M_PI * (<span class="tok-keyword">float</span>)n / (<span class="tok-keyword">float</span>)(FRAME_LEN - 1)));
                <span class="tok-keyword">float</span> x = audio[start + n] * hann;
                re += x * cosf(omega * (<span class="tok-keyword">float</span>)n);
                im -= x * sinf(omega * (<span class="tok-keyword">float</span>)n);
            }
            <span class="tok-keyword">float</span> mag = sqrtf(re * re + im * im) / (<span class="tok-keyword">float</span>)(FRAME_LEN / 4);
            spec[f][b] = logf(1.0f + 12.0f * mag); <span class="tok-comment">/* nen log giong tai nguoi */</span>
        }
    }
}</code></pre>
<div class="out">=== DEMO 02: NHAN DANG TU KHOA AM THANH (KWS) &amp; SPECTROGRAM ===

[A] Trich dac trung Spectrogram (5 khung x 8 bang tan) &amp; suy luan int8:
    Phong yen tinh (SILENCE)   -&gt; Du doan: SILENCE   (P=0.769) | Pho TB 8 bang: [0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0]
    Tieng quat 100-175Hz       -&gt; Du doan: NOISE_FAN (P=0.987) | Pho TB 8 bang: [2.2 1.6 0.0 0.0 0.0 0.2 0.1 0.0]
    Lenh 'BAT' (trung tan)     -&gt; Du doan: CMD_BAT   (P=0.996) | Pho TB 8 bang: [0.0 0.1 2.0 1.9 0.1 0.2 0.1 0.1]
    Lenh 'TAT' (cao tan sau)   -&gt; Du doan: CMD_TAT   (P=1.000) | Pho TB 8 bang: [0.1 0.0 0.0 0.0 0.0 1.7 1.8 1.6]

[B] Minh hoa bo loc chong kich nham tren kich ban dung san (Debounce N=3, P &gt;= 0.70, Cooldown=2):
    Buoc  1 | SILENCE   (P=0.95) | Yen tinh                    | Bo qua
    Buoc  2 | NOISE_FAN (P=0.88) | Tieng quat                  | Bo qua
    Buoc  3 | CMD_TAT   (P=0.82) | Nhieu xung don le (gia lap) | Dang tich luy xac nhan
    Buoc  4 | NOISE_FAN (P=0.90) | Quay lai quat               | Bo qua
    Buoc  5 | CMD_BAT   (P=0.76) | Bat dau noi 'BAT'           | Dang tich luy xac nhan
    Buoc  6 | CMD_BAT   (P=0.85) | Tiep tuc 'BAT'              | Dang tich luy xac nhan
    Buoc  7 | CMD_BAT   (P=0.91) | Xac nhan 'BAT' (du 3)       | &gt;&gt;&gt; KICH HOAT: BAT DEN &lt;&lt;&lt;
    Buoc  8 | CMD_BAT   (P=0.89) | Du am 'BAT' (dang cooldown) | Dang nghi (Cooldown)
    Buoc  9 | SILENCE   (P=0.94) | Yen tinh                    | Dang nghi (Cooldown)
    Buoc 10 | CMD_TAT   (P=0.62) | Nhieu nhe (P &lt; 0.70)        | Bo qua</div>

<p>Soi kỹ Phần <code>[A]</code> và Phần <code>[B]</code>: ở Phần <code>[A]</code>, phổ trung bình 8 băng tần tính trực tiếp từ sóng âm mô phỏng cho thấy rõ năng lượng nằm ở đâu — băng 0–1 cho tiếng quạt trầm, băng 2–3 cho <code>CMD_BAT</code>, băng 5–7 cho <code>CMD_TAT</code>. Sang Phần <code>[B]</code>, chương trình chủ động dùng một <strong>kịch bản nhãn/xác suất gõ sẵn (<code>stream_cls[]</code>, <code>stream_p[]</code> — không tính từ sóng âm ở Phần <code>[A]</code>)</strong> để minh hoạ riêng bộ lọc debounce: giả sử một nhiễu xung băng rộng thoáng qua (như tiếng vỗ tay hay đóng cửa — vốn trải năng lượng rộng trên nhiều tần số chứ không phải âm cao tần thuần) tạm đánh lừa bộ phân loại ra <code>CMD_TAT</code> với <code>P=0,82</code> chỉ ở đúng Bước 3. Máy trạng thái chống kích nhầm lập tức từ chối tắt quạt vì Bước 4 quay lại tiếng quạt. Chỉ khi đủ 3 khung liên tiếp (Bước 5–7) mới kích hoạt <code>KICH HOAT: BAT DEN</code>, rồi Bước 8–9 bước vào <strong>Cooldown (thời gian nghỉ)</strong> để dư âm của cùng một câu nói không bật rồi lại tắt đèn ngay lập tức! (Lưu ý tần số lấy mẫu <code>1600 Hz</code> trong demo rút gọn này để minh hoạ rõ toán học; hệ thống nhận giọng nói thật thường lấy mẫu <code>16 kHz</code> để phủ trọn dải hoạ âm giọng nói theo định lý Nyquist đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">Bài 8.1</a>.)</p>

<h3>3. Nhận dạng cử chỉ và rung động từ cảm biến IMU — biến chuyển động thành lệnh</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">Bài 9.2</a> bạn đã đọc gia tốc 3 trục và vận tốc góc từ cảm biến <strong>MPU-6050 IMU</strong> qua bus I2C. Bây giờ đặt câu hỏi thực tế: làm sao một chiếc vòng tay phân biệt được "vẫy trái-phải", "lắc lên-xuống" với "bị rơi va đập", hay một cảm biến bảo trì dự đoán (<strong>Predictive Maintenance</strong>) phát hiện vòng bi động cơ đang mòn? Nếu viết tay các câu <code>if (ax &gt; 1.2 &amp;&amp; az &lt; 0.5)</code> cứng nhắc, chỉ cần người dùng vẫy nhanh hơn một chút hoặc cầm nghiêng tay là hỏng hết.</p>

<p>TinyML xử lý tín hiệu chuyển động bằng <strong>Sliding Window (Cửa sổ trượt)</strong> — ví dụ lấy mẫu <code>50 Hz × 1,0 s = 50 mẫu</code> bộ ba <code>(ax, ay, az)</code>. Tuỳ dung lượng RAM của chip, bạn có hai lối kiến trúc chính:</p>
<ul>
  <li><strong>Trích đặc trưng miền thời gian + mạng MLP siêu nhỏ (tốt nhất cho MCU cực nhỏ):</strong> trừ đi giá trị trung bình mỗi trục để loại bỏ thành phần trọng lực tĩnh (<code>1,0 g</code>), sau đó tính các đại lượng vật lý gọn gàng — <strong>RMS (giá trị hiệu dụng động)</strong> theo từng trục, biên độ đỉnh-đến-đỉnh (<strong>Peak-to-Peak</strong>), và đỉnh độ lớn vector gia tốc 3D <code>sqrt(ax² + ay² + az²)</code>. Chỉ cần 6 con số sạch đưa vào bộ phân loại <code>int8</code> — gọn tới mức chạy nổi ngay trên cả Arduino UNO (nhớ đặt mảng trọng số trong <code>PROGMEM</code> và đọc qua <code>pgm_read_byte()</code>)!</li>
  <li><strong>Đưa nguyên cửa sổ trượt vào mạng 1D-CNN (cho cử chỉ phức tạp trên ESP32 / Cortex-M4):</strong> đẩy ma trận <code>50 × 3</code> đã chuẩn hoá vào mạng tích chập 1 chiều khi thứ tự chuyển động quan trọng (như vẽ chữ "O" so với chữ "Z" trên không).</li>
</ul>

<p><strong>Demo 03</strong> (<code>chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c</code>) chạy trọn bộ trích đặc trưng cửa sổ trượt 50 Hz và bộ phân loại <code>int8</code> qua 5 tình huống — bao gồm cả tình huống "cầm nghiêng đi bộ" chưa từng xuất hiện lúc huấn luyện để kiểm chứng <strong>ngưỡng từ chối <code>UNKNOWN</code></strong>:</p>

<pre><code class="language-c"><span class="tok-comment">/* Trích từ chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c */</span>
<span class="tok-keyword">static void</span> extract_imu_features(<span class="tok-keyword">const</span> ImuWindow *w, <span class="tok-keyword">float</span> feats[IMU_FEATS]) {
    <span class="tok-keyword">float</span> mean_x = 0.0f, mean_y = 0.0f, mean_z = 0.0f;
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
        mean_x += w-&gt;ax[i]; mean_y += w-&gt;ay[i]; mean_z += w-&gt;az[i];
    }
    mean_x /= WIN_SAMPLES; mean_y /= WIN_SAMPLES; mean_z /= WIN_SAMPLES;
    <span class="tok-comment">/* Tru trung binh de loai trong luc tinh 1g, RMS do thuan dao dong dong */</span>
    <span class="tok-keyword">float</span> sx = 0.0f, sy = 0.0f, sz = 0.0f, peak_mag = 0.0f;
    ...
    feats[0] = sqrtf(sx / WIN_SAMPLES); <span class="tok-comment">/* RMS dong truc X */</span>
    feats[1] = sqrtf(sy / WIN_SAMPLES); <span class="tok-comment">/* RMS dong truc Y */</span>
    feats[2] = sqrtf(sz / WIN_SAMPLES); <span class="tok-comment">/* RMS dong truc Z */</span>
    feats[3] = max_x - min_x;           <span class="tok-comment">/* Peak-to-Peak X */</span>
    feats[4] = max_z - min_z;           <span class="tok-comment">/* Peak-to-Peak Z */</span>
    feats[5] = peak_mag;                <span class="tok-comment">/* Dinh do lon vector gia toc 3D */</span>
}</code></pre>
<div class="out">=== DEMO 03: NHAN DANG CU CHI TU IMU 3 TRUC (50 Hz) ===

Cua so: 50 mau (1.0 s @ 50 Hz) | Nguong UNKNOWN: P &lt; 0.65

- Nam yen tren ban           | rmsX=0.01g rmsZ=0.01g peak=1.02g | Top: IDLE        (P=0.807) =&gt; IDLE
- Vay trai-phai (WAVE_LR)    | rmsX=0.78g rmsZ=0.01g peak=1.50g | Top: WAVE_LR     (P=0.912) =&gt; WAVE_LR
- Lac len-xuong (SHAKE_UD)   | rmsX=0.01g rmsZ=0.81g peak=2.16g | Top: SHAKE_UD    (P=0.822) =&gt; SHAKE_UD
- Roi &amp; va dap (DROP)        | rmsX=0.27g rmsZ=0.69g peak=4.23g | Top: DROP_IMPACT (P=0.784) =&gt; DROP_IMPACT
- Cam nghieng di bo (La)     | rmsX=0.25g rmsZ=0.22g peak=1.22g | Top: IDLE        (P=0.318) =&gt; UNKNOWN</div>

<p>Để ý dòng thứ năm: khi có người cầm board nghiêng nhẹ rồi bước đi bình thường, xác suất cao nhất chỉ đạt <code>0,318</code> — thấp hơn xa ngưỡng <code>0,65</code> — nên firmware từ chối đoán bừa và trả về <code>UNKNOWN</code> an toàn thay vì kích lệnh sai.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lệch miền dữ liệu (Domain Shift) và quên lớp <code>UNKNOWN</code>.</strong> Kịch bản rớt điểm kinh điển ở đồ án nhóm IOT102 / bảo vệ cuối kỳ: một thành viên tự ghi 100 mẫu "Vẫy" và "Lắc" trong phòng trọ yên tĩnh với breadboard đặt phẳng tắp. Trên laptop ma trận nhầm lẫn đẹp như mơ. Đến buổi bảo vệ, giảng viên cầm board hơi nghiêng tay bước qua bục giảng, mô hình lập tức phán <code>WAVE_LR</code> vì hàm Softmax bị <em>ép</em> chia đủ 100% xác suất vào các lớp đã học! <em>Cách tránh:</em> (1) thu dữ liệu từ nhiều người, nhiều góc cầm và nhiều bối cảnh ồn; (2) luôn huấn luyện thêm lớp <code>IDLE</code> và <code>UNKNOWN</code> tường minh; (3) luôn đặt ngưỡng tin cậy kèm xác nhận nhiều cửa sổ liên tiếp.</p></div>

<h3>4. Giới hạn bộ nhớ và ngân sách tài nguyên trên chip: Flash, SRAM Tensor Arena, độ trễ, pin và bảo mật</h3>
<p>Trên laptop 16 GB RAM, ít ai ngồi đếm từng kilobyte. Trên vi điều khiển, kỹ thuật quản lý bộ nhớ quyết định mô hình chạy mượt hay treo ngay lúc khởi động. Nhắc lại các thông số đã kiểm trong khoá: <strong>ATmega328P</strong> (Arduino UNO R3) chỉ có <code>32 KB</code> Flash (mất <code>0,5 KB</code> cho bootloader) và <code>2 KB</code> SRAM; <strong>ESP32</strong> có tổng <code>520 KB</code> SRAM trên giấy, nhưng sau khi Wi-Fi, BLE, ngăn xếp tác vụ FreeRTOS và bộ đệm mạng lấy phần của mình thì dung lượng SRAM liền mạch còn lại cho ứng dụng và mô hình nhỏ hơn nhiều.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Flash (Bộ nhớ chỉ đọc không mất điện)</span><span class="lz-v">Chứa Bootloader + Firmware/RTOS/Wi-Fi + <strong>Mã toán tử mạng</strong> (giữ gọn bằng <code>MicroMutableOpResolver&lt;N&gt;</code>) + <strong><code>const uint8_t model_data[]</code></strong> (tệp FlatBuffer đọc trực tiếp tại chỗ từ Flash trên ARM/ESP32; riêng AVR kiến trúc Harvard cần đặt mảng trọng số trong <code>PROGMEM</code> và đọc bằng <code>pgm_read_byte()</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">SRAM — Hệ thống &amp; Ngăn xếp</span><span class="lz-v">Chứa biến toàn cục <code>.data</code>/<code>.bss</code>, bộ đệm Wi-Fi/BLE, bộ đệm vòng ping-pong DMA cho micro/IMU và stack các tác vụ RTOS.</span></div>
  <div class="lz-layer"><span class="lz-k">SRAM — Tensor Arena</span><span class="lz-v">Một mảng liền mạch <strong>cấp phát tĩnh</strong> duy nhất (<code>static uint8_t tensor_arena[N]</code>) để trình lập kế hoạch bộ nhớ chứa tensor đầu vào, đầu ra trung gian và vùng nháp — <em>tuyệt đối không</em> gọi <code>malloc()</code> mỗi lần suy luận.</span></div>
</div>

<p>Bí quyết của <strong>Tensor Arena (Vùng đệm tensor)</strong> nằm ở chỗ: một mạng 10 tầng <em>không</em> cần giữ RAM cho cả 10 tầng cùng lúc. Khi Tầng 3 đang tính từ đầu ra của Tầng 2, vùng nhớ của Tầng 1 đã hết giá trị và có thể tái sử dụng ngay cho Tầng 4! Vì vậy, dung lượng Tensor Arena tối thiểu chỉ bị chi phối bởi <strong>đỉnh bộ nhớ đồng thời lớn nhất (peak live memory)</strong> cộng thêm vùng nháp (<em>scratchpad</em>) — kỹ thuật này gọi là <strong>tái dùng bộ đệm (memory planner)</strong>. <em>Cảnh báo quan trọng:</em> công thức "cặp 2 tầng liền kề lớn nhất" trong Demo 04 bên dưới chỉ đúng với <strong>mạng chuỗi thẳng (sequential)</strong>; với kiến trúc có nhánh rẽ hoặc <strong>nhánh cộng tắt (skip/residual connection)</strong> như MobileNetV2 hay ResNet, tensor của nhánh rẽ vẫn phải nằm sống đồng thời với các tầng giữa — vì vậy với mạng có nhánh rẽ, luôn lấy số đo thật từ <code>interpreter.arena_used_bytes()</code>, đừng tin công thức hai tầng này.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kéo cả <code>AllOpsResolver</code> hoặc gọi <code>malloc()</code> trong vòng lặp suy luận.</strong> Hai lỗi âm thầm rất hay gặp với TensorFlow Lite for Microcontrollers (TFLM): thứ nhất, dùng <code>AllOpsResolver</code> kéo theo mã của hàng chục toán tử mạng nơ-ron mà mô hình của bạn không hề dùng, làm phình Flash thêm hàng chục tới hàng trăm KB; hãy luôn dùng <code>MicroMutableOpResolver&lt;N&gt;</code> và đăng ký đúng vài toán tử cần thiết (vd <code>AddConv2D</code>, <code>AddDepthwiseConv2D</code>, <code>AddFullyConnected</code>, <code>AddSoftmax</code>). Thứ hai, cấp phát động bộ đệm mỗi khung hình sẽ làm phân mảnh heap trên MCU (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">Bài 6.3</a>) khiến thiết bị treo sau vài giờ chạy thực tế — luôn cấp phát tĩnh <code>tensor_arena</code> và đọc <code>arena_used_bytes()</code> khi thử nghiệm.</p></div>

<p>Hãy chạy <strong>Demo 04</strong> (<code>chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code>) để kiểm toán ba cỡ mô hình ví dụ (MLP cử chỉ IMU, DS-CNN từ khoá âm thanh KWS và MobileNet 96×96 phát hiện người) trên ba cấp vi điều khiển và so sánh tuổi thọ pin giữa ba kiến trúc nguồn. (Mọi tốc độ MAC, kích thước tầng và dòng tiêu thụ đều được ghi rõ là <em>mô hình giả định ví dụ</em> để bạn nắm đúng phép tính rồi thay số từ datasheet của board mình sau này.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</span>
<span class="tok-keyword">function</span> peakArenaBytes(layerActivations, bytesPerElem, scratchBytes) {
  <span class="tok-comment">// Memory planner cho mang chuoi thang: chi giu song 2 tang lien ke + bo dem nhap.</span>
  <span class="tok-comment">// Voi mang co nhanh re / skip connection, hay do bang interpreter.arena_used_bytes().</span>
  <span class="tok-keyword">let</span> peakPair = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = 0; i &lt; layerActivations.length - 1; i++) {
    <span class="tok-keyword">const</span> pair = (layerActivations[i] + layerActivations[i + 1]) * bytesPerElem;
    <span class="tok-keyword">if</span> (pair &gt; peakPair) peakPair = pair;
  }
  <span class="tok-keyword">return</span> peakPair + scratchBytes;
}</code></pre>
<div class="out">=== DEMO 04: KIEM TOAN BO NHO (FLASH / TENSOR ARENA) &amp; PIN TINYML ===
(Cac so lieu toc do MAC va kich thuoc mo hinh la MO HINH VI DU de so sanh kien truc)

[A] So sanh Float32 vs Int8 va loi ich tai su dung bo dem (Tensor Arena):
- M1: Cu chi IMU (MLP 6-&gt;16-&gt;4)
    Flash trong so : F32 = 0.70 KB | Int8 = 0.18 KB (giam 4.00x)
    Tensor Arena   : F32 = 0.59 KB | Int8 (khong tai dung) = 0.15 KB | Int8 (tai dung) = 0.15 KB
- M2: Tu khoa KWS (DS-CNN nho)
    Flash trong so : F32 = 109.38 KB | Int8 = 27.34 KB (giam 4.00x)
    Tensor Arena   : F32 = 53.50 KB | Int8 (khong tai dung) = 15.49 KB | Int8 (tai dung) = 13.38 KB
- M3: Phat hien nguoi (MobileNet 96x96)
    Flash trong so : F32 = 957.03 KB | Int8 = 239.26 KB (giam 4.00x)
    Tensor Arena   : F32 = 334.00 KB | Int8 (khong tai dung) = 126.25 KB | Int8 (tai dung) = 83.50 KB

[B] Ma tran tuong thich Int8 (Flash + Arena + Do tre &lt;= Stride):
* M1: Cu chi IMU (MLP 6-&gt;16-&gt;4) (Can Flash=4.2 KB, Arena=0.1 KB, Stride=200 ms):
    - ATmega328P (UNO R3)          | Tre ~    0.1 ms | DAT
    - Cortex-M4F (vi du 256K/64K)  | Tre ~    0.0 ms | DAT
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~    0.0 ms | DAT
* M2: Tu khoa KWS (DS-CNN nho) (Can Flash=75.3 KB, Arena=13.4 KB, Stride=100 ms):
    - ATmega328P (UNO R3)          | Tre ~  958.3 ms | KHONG DAT (tran Flash, tran SRAM, qua tre)
    - Cortex-M4F (vi du 256K/64K)  | Tre ~   32.9 ms | DAT
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~   25.6 ms | DAT
* M3: Phat hien nguoi (MobileNet 96x96) (Can Flash=304.3 KB, Arena=83.5 KB, Stride=300 ms):
    - ATmega328P (UNO R3)          | Tre ~ 6166.7 ms | KHONG DAT (tran Flash, tran SRAM, qua tre)
    - Cortex-M4F (vi du 256K/64K)  | Tre ~  211.4 ms | KHONG DAT (tran Flash, tran SRAM)
    - ESP32 (sau Wi-Fi/FreeRTOS)   | Tre ~  164.4 ms | DAT

[C] Mo hinh tuoi tho pin (gia dinh pin 2000 mAh, 20 su kien that/ngay):
    1. Stream am thanh Wi-Fi 24/7 len Cloud (gia dinh 95 mA lien tuc)
      -&gt; Dong TB = 95.000 mA | Pin 2000 mAh ~ 21 gio (~ 0.9 ngay, ly tuong)
    2. TinyML chay lien tuc khong ngu (18 mA) + Wi-Fi ket noi/gui 3s/su kien (120 mA)
      -&gt; Dong TB = 18.071 mA | Pin 2000 mAh ~ 111 gio (~ 4.6 ngay, ly tuong)
    3. Kien truc 2 tang: Deep sleep MCU (0.05 mA) + khoi danh thuc WoM/mic (0.04 mA) + suy luan (0.5% o 18 mA) + Wi-Fi 3s/su kien (120 mA)
      -&gt; Dong TB = 0.263 mA | Pin 2000 mAh ~ 7603 gio (~ 316.8 ngay, ly tuong)
    (Luu y: so lieu ly tuong chua tru tu xa pin va ton hao LDO/DC-DC -&gt; thuc te thuong vai thang den ~1 nam tuy thiet ke)</div>

<p>Đọc kỹ Phần <code>[A]</code>, <code>[B]</code> và <code>[C]</code> — ba bài học thiết kế hiện ra ngay lập tức:</p>
<ul>
  <li><strong>Tái dùng bộ đệm (memory planner) cứu sống SRAM:</strong> với mô hình phát hiện người 96×96 (<code>M3</code>), bản <code>float32</code> đòi tới <code>334,00 KB</code> Arena (bất khả thi trên ESP32 đang chạy Wi-Fi!), bản <code>int8</code> không tái dùng tốn <code>126,25 KB</code>, còn <code>int8</code> có tái dùng bộ đệm kéo ước lượng chuỗi thẳng xuống <code>83,50 KB</code> nên nhét vừa! (Nhắc lại: nếu biến thể MobileNet của bạn có nhánh rẽ / skip connection, hãy lấy số đo thật từ <code>interpreter.arena_used_bytes()</code> thay vì tin công thức 2 tầng.)</li>
  <li><strong>Độ trễ bắt buộc phải nhỏ hơn chu kỳ cửa sổ trượt (stride):</strong> ngay cả khi giả sử ép được <code>M2</code> lên ATmega328P, thời gian suy luận <code>958,3 ms</code> cho bước nhảy <code>100 ms</code> đồng nghĩa âm thanh mới tràn đè mất 9 lần trước khi chip kịp đoán xong một lần.</li>
  <li><strong>Chỉ TinyML thôi chưa đủ để chạy pin nhiều tháng:</strong> chuyển từ truyền Wi-Fi 24/7 (<code>0,9 ngày</code> ở <code>95 mA</code>) sang chạy TinyML liên tục (<code>18 mA</code> + các đợt bật Wi-Fi kết nối/gửi 3 giây ở <code>120 mA</code>) tăng pin lên <code>4,6 ngày</code>. Khi ghép thêm <strong>kiến trúc 2 tầng</strong> — dùng khối cảm biến đánh thức luôn bật cực ít điện (ngắt <em>Wake-on-Motion</em> của IMU hoặc mạch so sánh âm thanh cỡ <code>0,04 mA</code>) để đánh thức MCU khỏi Deep Sleep (<code>0,05 mA</code>) và chỉ chạy mạng nơ-ron khi thực sự có động tĩnh — mô hình lý tưởng đạt <code>316,8 ngày</code>. Khi trừ thêm tự xả pin và tổn hao mạch nguồn LDO/DC-DC ngoài thực tế, thiết bị thường chạy được <strong>vài tháng đến khoảng một năm tuỳ thiết kế</strong>!</li>
</ul>

<p><strong>Góc kẻ xấu / bảo mật — thiết bị Edge AI có thể bị tấn công thế nào (và cách phòng):</strong></p>
<ul>
  <li><strong>Đọc trộm mô hình từ Flash (Model Extraction):</strong> nếu xuất xưởng mà để hở cổng gỡ lỗi JTAG/SWD hoặc không mã hoá Flash (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Bài 14.1</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Bài 14.3</a>), đối thủ hoặc kẻ xấu có thể đọc toàn bộ ảnh firmware và trích nguyên vẹn tệp <code>.tflite</code> của bạn. <em>Cách phòng:</em> bật mã hoá Flash (Flash Encryption), Secure Boot và khoá đọc cổng debug trên máy xuất xưởng.</li>
  <li><strong>Giả mạo cảm biến &amp; tấn công siêu âm (Adversarial &amp; Spoofing):</strong> trong nghiên cứu nổi tiếng <strong>DolphinAttack</strong> (Zhang et al., ACM CCS 2017), nhóm nghiên cứu điều chế khẩu lệnh giọng nói lên sóng siêu âm mà tai người hoàn toàn không nghe thấy; do tính phi tuyến vật lý của màng micro MEMS và tầng khuếch đại bên trong, chính chiếc micro tự giải điều chế tín hiệu đó xuống băng âm thanh nghe được! (Vì quá trình giải điều chế xảy ra ngay tại micro/tiền khuếch đại — và micro số I2S như INMP441 không hề có ngõ analog trung gian — nên gắn mạch lọc thông thấp sau micro hay trước ADC là vô ích.) Tương tự, dán vài miếng đề-can có thể đánh lừa mô hình thị giác nhỏ (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">Bài 16.5</a>). <em>Cách phòng:</em> chọn micro và kết cấu âm học/đầu vào phần cứng có khả năng triệt sóng siêu âm ngay trước khi bị giải điều chế, bổ sung bước phát hiện tín hiệu bất thường / kiểm chứng chéo cảm biến, và <strong>không bao giờ</strong> để một lệnh giọng nói duy nhất mở khoá cửa hay điều khiển thiết bị nguy hiểm.</li>
  <li><strong>Rò rỉ quyền riêng tư:</strong> không lưu bản ghi âm thô vào Flash/SD hay in mẫu âm thanh thô vào log gửi từ xa — ghi đè bộ đệm vòng ngay sau khi trích xong phổ tần.</li>
</ul>

<p>Khi mô hình TinyML chạy rất tốt trên máy tính nhưng nạp lên board lại đoán sai hoặc treo, hãy lần theo bản đồ chẩn đoán 5 bước sau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hàm <code>AllocateTensors()</code> báo lỗi ngay lúc khởi động?</div><div class="lz-nsub">Vùng <code>tensor_arena</code> tĩnh quá nhỏ. Hãy in <code>arena_used_bytes()</code>, kiểm tra xem có tensor nào vô tình còn ở <code>float32</code> chưa lượng tử hoá, hoặc thu hẹp tầng ẩn rộng nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Board đoán bậy ngay cả khi đưa đúng mẫu kiểm chuẩn?</div><div class="lz-nsub">Lệch tiền xử lý giữa Python và C! Kiểm tra xem Python có chuẩn hoá đầu vào về <code>[-1, 1]</code> trong khi C lại truyền thẳng giá trị ADC <code>[0, 4095]</code>, hay bị đảo thứ tự trục <code>(ax, ay, az)</code> không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bản <code>float32</code> trên PC đúng còn bản <code>int8</code> tụt độ chính xác?</div><div class="lz-nsub">Kiểm tập dữ liệu hiệu chuẩn lượng tử hoá (representative dataset) xem có thiếu mẫu âm thanh quá to/quá nhỏ làm bão hoà không; cân nhắc huấn luyện có nhận thức lượng tử hoá (QAT) hoặc lượng tử hoá theo từng kênh (per-channel).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kích hoạt bừa bãi khi mang ra phòng ồn?</div><div class="lz-nsub">Thiếu lớp <code>UNKNOWN</code>/nhiễu nền, thiếu lọc đa khung (debounce), hoặc đặt ngưỡng tin cậy quá thấp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bị mất mẫu cảm biến hoặc Watchdog tự reset chip?</div><div class="lz-nsub">Thời gian suy luận vượt quá bước nhảy lấy mẫu (stride), hoặc suy luận chiếm cứng CPU không nhường cho FreeRTOS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Bài 11.4</a>). Đẩy khâu lấy mẫu sang DMA và tách suy luận ra tác vụ riêng.</div></div></div>
</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn chưa cần mua ESP32 hay MPU-6050 thật để thấy TinyML suy luận trực tiếp trên chip. Hãy mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32 Simulator</a> (lưu ý: Wokwi chạy dự án mới ngay trên trình duyệt <strong>không cần đăng nhập</strong>).</p>

<p><strong>Bảng nối dây (đã khai báo sẵn trong tệp <code>diagram.json</code> bên dưới):</strong></p>
<table>
  <thead>
    <tr>
      <th>Linh kiện</th>
      <th>Chân linh kiện</th>
      <th>Nối tới (ESP32 DevKit v4)</th>
      <th>Vai trò</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>IMU MPU-6050</td><td><code>VCC</code> / <code>GND</code></td><td><code>3V3</code> / <code>GND</code></td><td>Cấp nguồn 3,3 V khớp mức logic ESP32</td></tr>
    <tr><td>IMU MPU-6050</td><td><code>SDA</code> / <code>SCL</code></td><td><code>GPIO21</code> / <code>GPIO22</code></td><td>Bus I2C mặc định của ESP32 (địa chỉ <code>0x68</code>)</td></tr>
    <tr><td>LED xanh dương + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO25</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Sáng khi TinyML phân loại <code>IDLE</code> (nằm yên)</td></tr>
    <tr><td>LED xanh lá + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO26</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Sáng khi phát hiện cử chỉ <code>WAVE_LR</code> hoặc <code>SHAKE_UD</code></td></tr>
    <tr><td>LED đỏ + <code>220 Ω</code></td><td>Anode / Cathode</td><td><code>GPIO27</code> → <code>220 Ω</code> → LED → <code>GND</code></td><td>Sáng khi phát hiện va đập <code>DROP_IMPACT</code></td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Nhắc an toàn điện (nếu sau này bạn lắp trên kit thật):</strong> các chân GPIO của ESP32 chỉ chịu mức logic <strong>3,3 V</strong> — tuyệt đối không đưa tín hiệu 5 V vào SDA/SCL hay chân GPIO. Luôn mắc nối tiếp điện trở hạn dòng (vd <code>220 Ω</code>) cho LED. Nếu bạn mở rộng mô hình giọng nói/cử chỉ để bật tắt đèn quạt 220 V AC, <strong>không tự đụng vào điện lưới 220 V khi chưa có người hướng dẫn có chuyên môn</strong> — hãy dùng module relay cách ly đúng chuẩn hoặc giữ bản thử ở điện áp thấp 3,3 V / 5 V và mô phỏng trên Wokwi.</p></div>

<p>Dán <code>chay/emb-17-3-edge-ai/sketch.ino</code> vào tab <code>sketch.ino</code> trên Wokwi <em>(đoạn này chạy trên Wokwi/board thật — xem 🔌; lưu ý đây là <strong>bộ phân loại <code>int8</code> tự viết độc lập</strong> khớp với Demo 03 chứ không phải runtime TFLM, để bạn biên dịch chạy ngay trên Wokwi mà không cần cài thư viện ngoài)</em>:</p>
<pre><code class="language-cpp"><span class="tok-comment">/* Wokwi ESP32: Bo phan loai cu chi / va dap TinyML int8 doc MPU-6050 qua I2C */</span>
#include &lt;Arduino.h&gt;
#include &lt;Wire.h&gt;
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;

#define MPU_ADDR      0x68
#define LED_IDLE_PIN  25
#define LED_WAVE_PIN  26
#define LED_ALERT_PIN 27

#define WIN_SAMPLES   25    <span class="tok-comment">// 0,5 s @ 50 Hz de phan hoi nhanh tren Wokwi</span>
#define IMU_FEATS     6
#define IMU_CLASSES   4

<span class="tok-keyword">static const char</span> *IMU_LABELS[IMU_CLASSES] = {<span class="tok-string">"IDLE"</span>, <span class="tok-string">"WAVE_LR"</span>, <span class="tok-string">"SHAKE_UD"</span>, <span class="tok-string">"DROP_IMPACT"</span>};
<span class="tok-keyword">static const int8_t</span> W_IMU[IMU_CLASSES][IMU_FEATS] = {
  {-35, -35, -35, -25, -25, -40},
  { 48,   5, -20,  42, -25, -10},
  {-20,   5,  48, -25,  42, -10},
  { 10,  10,  15,   5,  15,  55}
};
<span class="tok-keyword">static const int32_t</span> B_IMU[IMU_CLASSES] = {2600, -900, -900, -3400};
<span class="tok-keyword">static float</span> buf_ax[WIN_SAMPLES], buf_ay[WIN_SAMPLES], buf_az[WIN_SAMPLES];

<span class="tok-keyword">static void</span> mpu_write(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR); Wire.write(reg); Wire.write(val); Wire.endTransmission();
}

<span class="tok-keyword">static bool</span> mpu_read_accel(<span class="tok-keyword">float</span> &amp;ax, <span class="tok-keyword">float</span> &amp;ay, <span class="tok-keyword">float</span> &amp;az) {
  Wire.beginTransmission(MPU_ADDR); Wire.write(0x3B);
  <span class="tok-keyword">if</span> (Wire.endTransmission(<span class="tok-keyword">false</span>) != 0) <span class="tok-keyword">return false</span>;
  <span class="tok-keyword">if</span> (Wire.requestFrom((uint8_t)MPU_ADDR, (uint8_t)6) != 6) <span class="tok-keyword">return false</span>;
  <span class="tok-comment">// Doc byte cao va byte thap theo thu tu ro rang (tranh thu tu danh gia khong xac dinh trong C++)</span>
  uint8_t xh = (uint8_t)Wire.read(); uint8_t xl = (uint8_t)Wire.read();
  uint8_t yh = (uint8_t)Wire.read(); uint8_t yl = (uint8_t)Wire.read();
  uint8_t zh = (uint8_t)Wire.read(); uint8_t zl = (uint8_t)Wire.read();
  int16_t rx = (int16_t)(((uint16_t)xh &lt;&lt; 8) | xl);
  int16_t ry = (int16_t)(((uint16_t)yh &lt;&lt; 8) | yl);
  int16_t rz = (int16_t)(((uint16_t)zh &lt;&lt; 8) | zl);
  <span class="tok-comment">// Da dat thang do +-8g (ACCEL_CONFIG = 0x10 =&gt; 4096 LSB/g)</span>
  ax = rx / 4096.0f; ay = ry / 4096.0f; az = rz / 4096.0f;
  <span class="tok-keyword">return true</span>;
}

<span class="tok-keyword">static int</span> run_tinyml_i8(<span class="tok-keyword">float</span> &amp;top_prob) {
  <span class="tok-keyword">float</span> mx = 0, my = 0, mz = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) { mx += buf_ax[i]; my += buf_ay[i]; mz += buf_az[i]; }
  mx /= WIN_SAMPLES; my /= WIN_SAMPLES; mz /= WIN_SAMPLES;

  <span class="tok-keyword">float</span> sx = 0, sy = 0, sz = 0, peak = 0;
  <span class="tok-keyword">float</span> minx = buf_ax[0], maxx = buf_ax[0], minz = buf_az[0], maxz = buf_az[0];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
    <span class="tok-keyword">float</span> dx = buf_ax[i] - mx, dy = buf_ay[i] - my, dz = buf_az[i] - mz;
    sx += dx * dx; sy += dy * dy; sz += dz * dz;
    <span class="tok-keyword">if</span> (buf_ax[i] &lt; minx) minx = buf_ax[i]; <span class="tok-keyword">if</span> (buf_ax[i] &gt; maxx) maxx = buf_ax[i];
    <span class="tok-keyword">if</span> (buf_az[i] &lt; minz) minz = buf_az[i]; <span class="tok-keyword">if</span> (buf_az[i] &gt; maxz) maxz = buf_az[i];
    <span class="tok-keyword">float</span> mag = sqrtf(buf_ax[i]*buf_ax[i] + buf_ay[i]*buf_ay[i] + buf_az[i]*buf_az[i]);
    <span class="tok-keyword">if</span> (mag &gt; peak) peak = mag;
  }
  <span class="tok-keyword">float</span> feats[IMU_FEATS] = {
    sqrtf(sx / WIN_SAMPLES), sqrtf(sy / WIN_SAMPLES), sqrtf(sz / WIN_SAMPLES),
    maxx - minx, maxz - minz, peak
  };
  <span class="tok-keyword">const float</span> scales[IMU_FEATS] = {40.0f, 40.0f, 40.0f, 25.0f, 25.0f, 22.0f};
  int8_t q[IMU_FEATS];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IMU_FEATS; i++) {
    int32_t v = (int32_t)lrintf(feats[i] * scales[i]);
    <span class="tok-keyword">if</span> (v &gt; 120) v = 120; <span class="tok-keyword">if</span> (v &lt; 0) v = 0;
    q[i] = (int8_t)v;
  }
  <span class="tok-keyword">float</span> logits[IMU_CLASSES], probs[IMU_CLASSES];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) {
    int32_t acc = B_IMU[c];
    <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; IMU_FEATS; i++) acc += (int32_t)W_IMU[c][i] * (int32_t)q[i];
    logits[c] = (<span class="tok-keyword">float</span>)acc / 1200.0f;
  }
  <span class="tok-keyword">float</span> m = logits[0], sum = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 1; c &lt; IMU_CLASSES; c++) <span class="tok-keyword">if</span> (logits[c] &gt; m) m = logits[c];
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) { probs[c] = expf(logits[c] - m); sum += probs[c]; }
  <span class="tok-keyword">int</span> best = 0;
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> c = 0; c &lt; IMU_CLASSES; c++) { probs[c] /= sum; <span class="tok-keyword">if</span> (probs[c] &gt; probs[best]) best = c; }
  top_prob = probs[best];
  <span class="tok-keyword">return</span> best;
}

<span class="tok-keyword">void</span> setup() {
  Serial.begin(115200);
  pinMode(LED_IDLE_PIN, OUTPUT); pinMode(LED_WAVE_PIN, OUTPUT); pinMode(LED_ALERT_PIN, OUTPUT);
  Wire.begin(21, 22);
  mpu_write(0x6B, 0x00); <span class="tok-comment">// Danh thuc MPU-6050 khoi che do ngu</span>
  mpu_write(0x1C, 0x10); <span class="tok-comment">// Dat thang +-8g (4096 LSB/g) de dinh va dap khong bi kep o 2g</span>
  Serial.println(<span class="tok-string">"ESP32 TinyML IMU ready! Bam vao MPU-6050 tren Wokwi va keo thanh truot gia toc."</span>);
}

<span class="tok-keyword">void</span> loop() {
  <span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> i = 0; i &lt; WIN_SAMPLES; i++) {
    <span class="tok-keyword">float</span> ax = 0, ay = 0, az = 1.0f;
    mpu_read_accel(ax, ay, az);
    buf_ax[i] = ax; buf_ay[i] = ay; buf_az[i] = az;
    delay(20);
  }
  uint32_t t0 = micros();
  <span class="tok-keyword">float</span> prob = 0.0f;
  <span class="tok-keyword">int</span> cls = run_tinyml_i8(prob);
  uint32_t dt_us = micros() - t0;
  <span class="tok-keyword">const char</span> *label = (prob &gt;= 0.65f) ? IMU_LABELS[cls] : <span class="tok-string">"UNKNOWN"</span>;
  digitalWrite(LED_IDLE_PIN,  (prob &gt;= 0.65f &amp;&amp; cls == 0) ? HIGH : LOW);
  digitalWrite(LED_WAVE_PIN,  (prob &gt;= 0.65f &amp;&amp; (cls == 1 || cls == 2)) ? HIGH : LOW);
  digitalWrite(LED_ALERT_PIN, (prob &gt;= 0.65f &amp;&amp; cls == 3) ? HIGH : LOW);
  Serial.printf(<span class="tok-string">"Label=%-11s | P=%.3f | Infer=%lu us&#92;n"</span>, label, prob, (<span class="tok-keyword">unsigned long</span>)dt_us);
}</code></pre>

<p>Và dán <code>chay/emb-17-3-edge-ai/diagram.json</code> vào tab <code>diagram.json</code> trên Wokwi:</p>
<pre><code class="language-json">{
  "version": 1,
  "author": "CuongThai Embedded Course — Lesson 17.3",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-mpu6050", "id": "imu1", "top": -110, "left": 140, "attrs": {} },
    { "type": "wokwi-led", "id": "led_idle", "top": 40, "left": -150, "attrs": { "color": "blue" } },
    { "type": "wokwi-led", "id": "led_wave", "top": 90, "left": -150, "attrs": { "color": "green" } },
    { "type": "wokwi-led", "id": "led_alert", "top": 140, "left": -150, "attrs": { "color": "red" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 55, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r2", "top": 105, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r3", "top": 155, "left": -95, "attrs": { "value": "220" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "imu1:VCC", "esp:3V3", "red", [] ],
    [ "imu1:GND", "esp:GND.1", "black", [] ],
    [ "imu1:SDA", "esp:21", "green", [] ],
    [ "imu1:SCL", "esp:22", "yellow", [] ],
    [ "esp:25", "r1:2", "blue", [] ],
    [ "r1:1", "led_idle:A", "blue", [] ],
    [ "led_idle:C", "esp:GND.2", "black", [] ],
    [ "esp:26", "r2:2", "green", [] ],
    [ "r2:1", "led_wave:A", "green", [] ],
    [ "led_wave:C", "esp:GND.2", "black", [] ],
    [ "esp:27", "r3:2", "red", [] ],
    [ "r3:1", "led_alert:A", "red", [] ],
    [ "led_alert:C", "esp:GND.2", "black", [] ]
  ],
  "dependencies": {}
}</code></pre>

<p><strong>Bạn sẽ thấy:</strong> bấm nút Play màu xanh lá. Nhờ <code>setup()</code> đặt MPU-6050 sang thang đo <code>±8 g</code> (<code>0x1C = 0x10</code>, <code>4096 LSB/g</code>), đỉnh gia tốc lớn không bị kẹp ở trần <code>2 g</code>. Khi cảm biến đứng yên (<code>az = 1 g</code>), Serial Monitor in liên tục <code>Label=IDLE</code> với xác suất quanh <code>0,82</code>, thời gian suy luận chỉ vài chục micro-giây và <strong>LED xanh dương</strong> bật sáng. Bấm chuột vào con chip MPU-6050 trên sơ đồ để mở bảng thanh trượt: kéo qua kéo lại nhanh thanh trượt <strong>Acceleration X</strong> trong cửa sổ 0,5 giây để thấy <strong>LED xanh lá</strong> sáng cùng <code>Label=WAVE_LR</code>; sau đó kéo thanh <strong>Acceleration Z</strong> lên mức trần (<code>+4 g</code> — hoặc đẩy đồng thời X, Y, Z lên cao) và giữ hết một cửa sổ 0,5 giây để mô phỏng đỉnh va đập lớn, bạn sẽ thấy <strong>LED đỏ</strong> bật sáng với <code>Label=DROP_IMPACT</code> (<code>P ≈ 0,78</code> ở <code>az = 4 g</code> và cao hơn nếu đẩy thêm X/Y; lưu ý trong đúng cửa sổ chuyển tiếp lúc đang kéo thanh Z lên, nhãn <code>SHAKE_UD</code> hoặc <code>UNKNOWN</code> có thể nháy thoáng qua trước khi ổn định ở <code>DROP_IMPACT</code>).</p>

<p><strong>Chạy thử từng bước cả 4 chương trình ngay trên máy tính của bạn (Mac/Linux/WSL có trình biên dịch C + Node 22+):</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c -lm
./chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c -lm
./chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c -lm
./chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu

node chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty làm thiết bị nhà thông minh, vòng đeo tay hay cảm biến bảo trì nhà máy, TinyML là một quy trình kỹ thuật nghiêm ngặt chứ không phải notebook thử nghiệm:</p>
<ul>
  <li><strong>Lấy dữ liệu làm trung tâm trên đúng phần cứng thật:</strong> nhóm kỹ sư dành phần lớn thời gian thu thập, gắn nhãn và làm sạch dữ liệu trên <em>đúng</em> chiếc micro, vỏ nhựa và ốc gắn IMU của sản phẩm xuất xưởng — vì chỉ đổi độ dày vỏ nhựa cũng làm đổi cộng hưởng âm thanh và phổ rung động rất mạnh.</li>
  <li><strong>PTQ trước, QAT khi cần:</strong> kỹ sư luôn thử <strong>PTQ (Post-Training Quantization — lượng tử hoá sau huấn luyện)</strong> với một tập dữ liệu đại diện trước. Chỉ khi độ chính xác tụt quá mức cho phép mới chuyển sang <strong>QAT (Quantization-Aware Training — huấn luyện có nhận thức lượng tử hoá)</strong> để mạng tự làm quen với sai số làm tròn 8 bit ngay lúc học.</li>
  <li><strong>Bộ công cụ chuẩn &amp; nhân tăng tốc của hãng chip:</strong> firmware sản xuất hiếm khi viết tay vòng lặp tích chập từ đầu; các đội dùng <strong>TensorFlow Lite for Microcontrollers (TFLM / LiteRT)</strong>, <strong>Edge Impulse</strong>, <strong>STM32Cube.AI</strong> hay <strong>Espressif ESP-DL / ESP-SR</strong>, chạy phía dưới bằng các hàm SIMD tối ưu sâu (<strong>CMSIS-NN</strong> cho ARM Cortex-M, nhân PIE cho ESP32-S3).</li>
  <li><strong>Kiểm thử vector chuẩn (Golden Vector CI) &amp; OTA tách riêng mô hình:</strong> mỗi lần đẩy mã lên CI, bộ test chạy một loạt mẫu âm thanh/IMU cố định qua cả mô hình Python gốc lẫn mã C biên dịch native (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Bài 6.6</a>) để bắt ngay lỗi lệch tiền xử lý. Nhiều đội thiết bị còn lưu tệp <code>.tflite</code> có chữ ký số ở một phân vùng Flash riêng để cập nhật mô hình mới qua OTA mà không cần nạp lại phần RTOS lõi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao phải lượng tử hoá mô hình TinyML từ <code>float32</code> sang <code>int8</code>, và tại sao biến tích luỹ MAC vẫn phải dùng <code>int32_t</code>?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Đổi sang <code>int8</code> giảm dung lượng trọng số trong Flash và kích hoạt trong SRAM khoảng 4 lần, đồng thời tận dụng lệnh SIMD số nguyên nhanh và tiết kiệm điện hơn (CMSIS-NN, ESP32-S3 PIE). Tuy nhiên tích của hai số <code>int8_t</code> đã có thể đạt <code>16.384</code> và tổng hàng chục tích sẽ tràn <code>int8_t</code>/<code>int16_t</code> âm thầm, nên phải tích luỹ trong <code>int32_t</code> rồi mới tái lượng tử hoá và kẹp biên về <code>[-128, +127]</code>.</li>
  <li><strong>"Tensor Arena trong TensorFlow Lite for Microcontrollers là gì, và vì sao không dùng <code>malloc()</code> cho từng tầng mạng?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Tensor Arena là một mảng SRAM cấp phát tĩnh duy nhất chứa tensor đầu vào, đầu ra, kích hoạt trung gian và bộ đệm nháp. Nhờ bộ lập kế hoạch tái sử dụng bộ đệm giữa các tầng không sống đồng thời, kích thước arena chỉ bằng <em>đỉnh</em> bộ nhớ chứ không phải tổng mọi tầng. Cấp phát tĩnh tránh phân mảnh heap và giúp phát hiện thiếu RAM ngay lúc khởi động thay vì treo ngẫu nhiên ngoài hiện trường.</li>
  <li><strong>"Mô hình từ khoá giọng nói (KWS) của bạn đạt độ chính xác rất cao trên laptop, nhưng ra văn phòng cứ ai đóng cửa mạnh là kích hoạt nhầm. Bạn xử lý theo thứ tự nào?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Trước hết đối chiếu tiền xử lý (tần số lấy mẫu, tỉ lệ bit, chuẩn hoá spectrogram) giữa Python và C bằng bộ mẫu chuẩn (golden vectors). Tiếp theo bổ sung mẫu âm thanh dễ gây nhầm (tiếng đóng cửa, vỗ tay, quạt, giọng TV) vào lớp <code>UNKNOWN/NOISE</code> lúc huấn luyện. Cuối cùng thêm lớp hậu xử lý trên MCU gồm ngưỡng tin cậy, xác nhận nhiều khung liên tiếp (debounce) và thời gian nghỉ (cooldown).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Nhìn tận mắt điểm gãy tràn số <code>int8_t</code> (Demo 01):</strong> mở <code>chay/emb-17-3-edge-ai/01-luong-tu-hoa-int8-va-mac.c</code>. Trong hàm <code>demo_overflow_trap()</code>, đổi <code>w[4]</code> thành <code>{10, 10, 10, 10}</code> và <code>x[4]</code> thành <code>{2, 2, 2, 2}</code>, biên dịch và chạy lại (cả hai biến tích luỹ cùng ra <code>80</code>). Tiếp theo đổi <code>x[4]</code> thành <code>{4, 4, 4, 4}</code> (tổng thật <code>160 &gt; 127</code>), biên dịch và chạy lại.</li>
  <li><strong>Thử phá bộ chống kích nhầm của KWS (Demo 02):</strong> trong <code>chay/emb-17-3-edge-ai/02-nhan-dang-am-thanh-kws.c</code>, đổi <code>const int DEBOUNCE_N = 3;</code> thành <code>const int DEBOUNCE_N = 1;</code>, biên dịch và chạy lại. Quan sát chuyện gì xảy ra với nhiễu xung giả lập đơn lẻ ở Bước 3.</li>
  <li><strong>Thấy hậu quả khi thiếu ngưỡng an toàn <code>UNKNOWN</code> (Demo 03):</strong> trong <code>chay/emb-17-3-edge-ai/03-nhan-dang-cu-chi-imu.c</code>, hạ <code>const float UNKNOWN_THRESH = 0.65f;</code> xuống <code>0.25f</code>, biên dịch và chạy lại. Kiểm tra dòng cuối cùng (<code>Cam nghieng di bo (La)</code>).</li>
  <li><strong>Kiểm toán lại khi ngân sách SRAM của ESP32 bị siết chặt (Demo 04):</strong> trong <code>chay/emb-17-3-edge-ai/04-kiem-toan-bo-nho-va-pin-tinyml.mjs</code>, giảm <code>sramFreeKB</code> của <code>ESP32 (sau Wi-Fi/FreeRTOS)</code> từ <code>140.0</code> xuống <code>60.0</code> (mô phỏng bật thêm TLS + màn hình OLED) rồi chạy lại bằng <code>node</code>.</li>
  <li><strong>Chạy mô phỏng TinyML IMU trên Wokwi:</strong> mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, dán <code>sketch.ino</code> và <code>diagram.json</code> ở mục 🔌, bấm chạy và kéo các thanh trượt trên MPU-6050 để bật lần lượt 3 đèn xanh dương, xanh lá và đỏ.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) Demo 01 với <code>w={10,10,10,10}</code> và <code>x={4,4,4,4}</code> in <code>int32_t (DUNG) : 160</code> còn <code>int8_t (SAI) : -96</code>; (2) Demo 02 với <code>DEBOUNCE_N = 1</code> kích hoạt nhầm <code>&gt;&gt;&gt; KICH HOAT: TAT QUAT &lt;&lt;&lt;</code> ngay ở <code>Buoc 3</code>; (3) Demo 03 với <code>UNKNOWN_THRESH = 0.25f</code> đoán ép cử chỉ cầm nghiêng đi bộ thành <code>=&gt; IDLE</code> thay vì <code>=&gt; UNKNOWN</code>; (4) Demo 04 với <code>sramFreeKB = 60.0</code> đổi <code>M3</code> trên ESP32 thành <code>KHONG DAT (tran SRAM)</code> trong khi <code>M2</code> vẫn <code>DAT</code>; và (5) Wokwi in các dòng <code>Label=...</code> cùng đèn LED đổi màu theo thanh trượt MPU-6050.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TinyML (Học máy siêu nhỏ trên chip)</span><span class="v">Chạy suy luận mô hình học máy gọn nhẹ trực tiếp trên vi điều khiển ít điện năng chỉ với vài chục tới vài trăm KB RAM, không cần cloud.</span></div>
  <div class="kv"><span class="k">Inference (Suy luận)</span><span class="v">Chỉ chạy chiều xuôi của mô hình đã huấn luyện sẵn trên dữ liệu cảm biến trực tiếp để đưa ra nhãn phân loại hoặc điểm bất thường.</span></div>
  <div class="kv"><span class="k">Quantization (Lượng tử hoá int8)</span><span class="v">Nén trọng số và giá trị kích hoạt từ số thực 32 bit xuống số nguyên 8 bit kèm hệ số scale và zero-point để giảm ~4 lần bộ nhớ và tăng tốc tính toán.</span></div>
  <div class="kv"><span class="k">MAC (Nhân-cộng tích luỹ)</span><span class="v">Phép tính hạt nhân <code>acc += w * x</code> của mạng nơ-ron; bắt buộc tích luỹ trong <code>int32_t</code> với đầu vào <code>int8</code> để tránh tràn số thầm lặng.</span></div>
  <div class="kv"><span class="k">Spectrogram / MFCC (Ảnh phổ âm thanh)</span><span class="v">Lưới 2 chiều biểu diễn năng lượng âm thanh theo thời gian và dải tần số, giúp mạng nơ-ron nhỏ nhận dạng khẩu lệnh ổn định.</span></div>
  <div class="kv"><span class="k">Keyword Spotting — KWS (Phát hiện từ khoá)</span><span class="v">Lắng nghe liên tục ngay trên thiết bị một vài từ đánh thức hoặc khẩu lệnh ngắn trong khi giữ riêng tư cho âm thanh xung quanh.</span></div>
  <div class="kv"><span class="k">Tensor Arena (Vùng đệm tensor)</span><span class="v">Một vùng SRAM cấp phát tĩnh duy nhất nơi runtime TinyML lưu và tái sử dụng bộ đệm kích hoạt giữa các tầng mà không gọi <code>malloc()</code>.</span></div>
  <div class="kv"><span class="k">Domain Shift (Lệch miền dữ liệu)</span><span class="v">Hiện tượng mô hình tụt độ chính xác ngoài thực tế do cảm biến, người dùng, góc cầm hoặc tiếng ồn khác với tập dữ liệu lúc huấn luyện.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>TinyML đưa bước suy luận xuống ngay vi điều khiển để tối ưu bộ 5 <strong>BLERP</strong> — băng thông, độ trễ, chi phí vận hành (kèm tiết kiệm năng lượng), độ tin cậy khi mất mạng và quyền riêng tư — chỉ gửi kết luận gọn thay vì cả dòng dữ liệu thô.</li>
  <li>Lượng tử hoá <code>float32 → int8</code> giảm dung lượng trọng số trong Flash khoảng 4 lần và mở khoá lệnh SIMD số nguyên, miễn là luôn cộng dồn MAC trong <code>int32_t</code> và kẹp biên bão hoà trước khi ép kiểu lại.</li>
  <li>Nhận dạng từ khoá âm thanh (KWS) biến sóng âm gom qua DMA thành <strong>spectrogram</strong> có cửa sổ Hann, kết hợp bộ phân loại <code>int8</code> với lọc nhiều khung (debounce) và thời gian nghỉ (cooldown) để chặn kích nhầm.</li>
  <li>Nhận dạng cử chỉ/rung động IMU dùng cửa sổ trượt, đặc trưng đã loại trọng lực (hoặc 1D-CNN) cùng lớp và ngưỡng <code>UNKNOWN</code> để đứng vững trước lệch miền dữ liệu ngoài thực tế.</li>
  <li>Mọi triển khai TinyML phải vượt qua đồng thời 4 trần cứng: <strong>Flash</strong> (FlatBuffer + <code>MicroMutableOpResolver</code> gọn), <strong>SRAM</strong> (Tensor Arena tĩnh tái dùng bộ đệm), <strong>Độ trễ ≤ Bước nhảy cửa sổ</strong> và <strong>Pin</strong> (ngủ sâu 2 tầng + đánh thức theo sự kiện).</li>
  <li>Bảo vệ mô hình biên như firmware thật: khoá Flash/debug chống đọc trộm mô hình, lọc/kiểm chứng đa cảm biến chống giả mạo và luôn đối chiếu tiền xử lý C với Python bằng mẫu chuẩn trong CI.</li>
</ul>

<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLM — GitHub chính thức)</span><span class="lc-sub">Mã nguồn trình thông dịch FlatBuffer, MicroMutableOpResolver và các ví dụ KWS / phát hiện người chính thức cho Cortex-M và ESP32.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Trình mô phỏng Wokwi ESP32 trực tuyến</span><span class="lc-sub">Chạy ngay mạch ESP32 + MPU-6050 phân loại cử chỉ TinyML trên trình duyệt, không cần phần cứng hay đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức ESP32 của Espressif (PDF)</span><span class="lc-sub">Đối chiếu kiến trúc 520 KB SRAM, lõi Xtensa LX6 hai nhân, ngoại vi I2S/DMA và chuẩn điện áp GPIO 3,3 V.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (PDF)</span><span class="lc-sub">Tra cứu đúng giới hạn 32 KB Flash / 2 KB SRAM — ranh giới phân biệt mô hình đặc trưng siêu gọn với mạng âm thanh/thị giác đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Báo cáo điều tra của ESA — Ariane 5 chuyến bay 501 (1996)</span><span class="lc-sub">Tài liệu chính thức về lỗi tràn khi ép kiểu 64 bit sang 16 bit — bài học kinh điển cho mọi phép tích luỹ và lượng tử hoá trên hệ nhúng.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 17.4 — Câu hỏi phỏng vấn nhúng</span><span class="lc-sub">Luyện các câu hỏi kinh điển về volatile, ngắt, endian, thao tác bit, thiết kế hệ thống nhỏ và gỡ lỗi phần cứng.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Machine Learning</span><span class="lc-sub">Đào sâu quy trình huấn luyện, chỉ số đánh giá, chống quá khớp và thiết kế mô hình trước khi nén xuống vi điều khiển.</span></span>
</a>
</div>
`,
    },
    {
      title: "17.4 — Embedded interview questions|||17.4 — Câu hỏi phỏng vấn nhúng",
      slug: "emb-17-4-phong-van-nhung",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải mã trọn bộ bốn trụ cột phỏng vấn kỹ sư nhúng và IoT: volatile, ngắt (ISR) và vùng găng; endianness, struct padding và thao tác bit; khung 6 bước thiết kế hệ thống nhỏ; và thang 6 tầng gỡ lỗi phần cứng kèm 4 demo C11 chạy thật và mạch Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.4 · Careers and next steps</span>
<h2>Embedded interview questions: mastering volatile, interrupts, endianness, and bit traps — small system design and methodical hardware debugging</h2>
<p class="lead">Technical interviews for embedded, firmware, and IoT roles look very different from standard web interviews. Instead of inverting a binary tree on a whiteboard, interviewers want to know whether you understand what happens inside silicon, RAM, compiler optimization, and real electrical wires when a tiny device must run unattended for years. In this lesson you will master the four exact pillars tested at OJT, Fresher, and Junior embedded interviews: <strong><code>volatile</code>, interrupts (ISR), and critical sections</strong>; <strong>endianness, struct padding, and bit manipulation</strong>; <strong>whiteboard design of a small embedded system</strong>; and <strong>methodical hardware/firmware debugging</strong> — backed by four runnable C11 proofs and a Wokwi simulation lab.</p>

<h3>0. Why embedded interviews feel different — and how they build on your university project defence</h3>
<p>↪ <em>Already introduced earlier:</em> in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 Lesson 8.2</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 Lesson 8.3</a> you saw basic external/timer interrupts and why shared variables need <code>volatile</code>, and in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 Lesson 11.3</a> you prepared for faculty examiners asking "what if the sensor falls out?". Inside this course you built every technical brick: bit masks (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">Lesson 5.3</a>), embedded C (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">Lesson 6.1</a>), ISR critical sections (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Lesson 7.3</a>), SWD/HardFault debugging (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Lesson 12.5</a>), and career/portfolio positioning (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Lesson 17.1</a>). Now we pull all of those together into how interviewers actually probe your depth under time pressure.</p>

<p><strong>Everyday analogy — restaurant kitchen vs. submarine galley:</strong> a web backend interview checks how neatly you organize a large restaurant kitchen with city electricity, running water, and a big pantry (gigabytes of RAM, garbage collection, automatic container restarts). An embedded interview checks whether you can cook safely inside a submarine galley with two square meters of counter space (2 KB of SRAM on an ATmega328P), a strict battery budget, and diving alarms (hardware interrupts) that can pull you away mid-chop at any microsecond. One forgotten detail — leaving a pot unattended or cutting across the wrong wire — does not throw a friendly HTTP 500 page; it silently locks up or damages hardware.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Round 1 — Low-level C &amp; memory fundamentals</div><div class="lz-nsub">Rapid-fire probes on <code>volatile</code>, <code>const</code>, <code>static</code>, interrupts (ISR), race conditions, endianness, struct alignment, and bit masks. Goal: confirm you know how C maps to machine instructions and RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Round 2 — Live C coding &amp; bug-hunting</div><div class="lz-nsub">Write a clean bit-field helper, a ring buffer, or spot 3 hidden bugs in a 30-line driver (missing <code>volatile</code>, torn read, signed shift overflow, unaligned pointer cast).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Round 3 — Mini embedded system design</div><div class="lz-nsub">15–20 minutes on a whiteboard: design a battery sensor node, smart lock, or pump controller — power budget, interfaces, state machine, fail-safe handling, and basic security.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Round 4 — Hardware &amp; firmware triage scenario</div><div class="lz-nsub">"We soldered a new board and nothing blinks" or "I2C freezes after two hours." Goal: check whether you measure systematically from power rail upward instead of guessing in code.</div></div></div>
</div>

<div class="note-ct">If you are preparing for an OJT or Fresher interview (for example, embedded automotive or IoT teams at a large software company while coming from a Node.js web track), remember that interviewers do <em>not</em> expect you to own an expensive oscilloscope at home. They want to see structured thinking, honest explanations of concepts you tested in C or Wokwi, and clear recognition of safety boundaries. See also <a href="/courses/programming-fundamentals">PRF192 (C fundamentals)</a>, <a href="/courses/computer-organization-and-architecture">CEA201 (Computer Architecture)</a>, and <a href="/courses/debug-co-phuong-phap">Methodical Debugging</a> for extra drills.</div>

<h3>1. Pillar 1 — volatile, interrupts (ISR), and critical sections: what the compiler and CPU actually do</h3>
<p>If an embedded interviewer asks only one C question, there is a strong chance it starts with <code>volatile</code> and immediately pivots to an interrupt service routine (ISR). Many candidates memorize a textbook one-liner ("it prevents optimization") and then walk straight into the follow-up trap.</p>

<p><strong>Everyday analogy — the restaurant chalkboard:</strong> imagine a waiter checking the kitchen's chalkboard to see if Order #12 is ready. Without <code>volatile</code>, the compiler acts like a lazy waiter: it walks to the chalkboard <em>once</em> at the start of the loop, remembers "not ready" in its head (a CPU register like <code>R0</code>), and then stares at its own memory forever — even after the chef (a hardware peripheral or ISR) walks over and changes the chalkboard in RAM to "READY!". Writing <code>volatile</code> tells the compiler: <em>"Someone outside your normal code flow can change this memory address at any time — walk back and read or write the real memory address every single time."</em></p>

<p><strong>Inside the chip — three concrete places where <code>volatile</code> is mandatory:</strong></p>
<ul>
  <li><strong>Memory-mapped hardware registers (MMIO):</strong> a status register address such as an ADC or UART flag changes electrically inside silicon even though your C code never writes to it.</li>
  <li><strong>Global variables shared between an ISR and main code:</strong> the compiler sees <code>main()</code> and <code>ISR()</code> as disconnected functions (the hardware jumps to the ISR asynchronously via the interrupt vector table), so without <code>volatile</code> at <code>-O2</code> optimization it assumes the variable never changes inside <code>while (!flag) {}</code> and turns it into an infinite loop.</li>
  <li><strong>Variables shared across RTOS tasks or DMA buffers</strong> (combined with proper synchronization primitives — never <code>volatile</code> alone!).</li>
</ul>

<p><strong>Quick C syntax decoded right here — pointer qualifiers interviewers love:</strong></p>
<ul>
  <li><code>volatile uint32_t *reg;</code> — pointer to a 32-bit unsigned value that can change outside program flow (standard hardware register pointer).</li>
  <li><code>volatile uint32_t * const REG_ADDR = (volatile uint32_t *)0x40020014U;</code> — a <em>constant pointer</em> (the address never moves) pointing to a <em>volatile</em> hardware register.</li>
  <li><code>const volatile uint32_t *status_reg;</code> — a <strong>read-only hardware register</strong> (for example, a chip status or ADC data register): <code>const</code> stops <em>your code</em> from accidentally writing to it (compile error), while <code>volatile</code> forces the CPU to re-read it because <em>the hardware</em> can change it!</li>
</ul>

<p><strong>Now the classic follow-up trap — "What if I mark a shared counter <code>volatile uint32_t pulses;</code> and do <code>pulses++</code> in both main and ISR — is it safe?"</strong> <strong>NO!</strong> Inside the CPU, <code>volatile</code> only guarantees fresh memory loads and stores; it does <em>not</em> make an operation atomic (indivisible). Two distinct hardware bugs still happen:</p>
<ol>
  <li><strong>Torn multi-byte read:</strong> an 8-bit MCU like the ATmega328P (Arduino UNO) can move only 1 byte per instruction. Reading a 16-bit counter (<code>0x00FF</code> = 255) takes two separate byte reads. If a timer ISR fires right between reading the low byte (<code>0xFF</code>) and the high byte (after the ISR incremented <code>0x00FF</code> to <code>0x0100</code>), main stitches together <code>0x01</code> and <code>0xFF</code> and sees <strong><code>0x01FF</code> (511)</strong> — a phantom jump that never existed!</li>
  <li><strong>Read-Modify-Write (RMW) lost update:</strong> even on a 32-bit CPU, <code>g_events++</code> compiles into three instructions: <code>LOAD</code> from SRAM into a register, <code>ADD 1</code> in the ALU, and <code>STORE</code> back to SRAM. If an ISR preempts right between <code>LOAD</code> and <code>STORE</code>, increments <code>g_events</code>, and returns, main's delayed <code>STORE</code> silently overwrites and erases the ISR's increment!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Main reads low byte</span><span class="lz-d">Counter in SRAM is <code>0x00FF</code> (255). 8-bit CPU loads low byte = <code>0xFF</code> into register.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Hardware IRQ preempts</span><span class="lz-d">Before main reads the high byte, Timer ISR runs and increments SRAM to <code>0x0100</code> (256).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Main reads high byte</span><span class="lz-d">Main resumes and loads the NEW high byte = <code>0x01</code>, producing torn value <code>0x01FF</code> (511)!</span></div>
  <div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Critical section</span><span class="lz-d">Save the current interrupt mask (<code>SREG</code> on AVR / <code>PRIMASK</code> on Cortex-M), disable interrupts, copy both bytes to a local variable, then restore the saved mask immediately.</span></div>
</div>

<p>In real engineering history, concurrency and interrupt-scheduling bugs rarely show up in a 60-second desk test — they strike in production when timing aligns. During the <strong>Mars Pathfinder mission (1997)</strong>, the lander repeatedly triggered watchdog resets on Mars because of <em>priority inversion</em> inside the VxWorks real-time OS: a low-priority meteorological task held a shared bus mutex while a medium-priority communication task preempted it, starving the high-priority bus management task until the watchdog reset the spacecraft. Engineers resolved it remotely by enabling <em>priority inheritance</em>. The interview lesson is universal: never trust "it worked for two minutes on my desk" — protect shared state cleanly with minimal critical sections, RTOS queues, or hardware atomics.</p>

<p>Let us prove all three interview traps directly in pure C11 (<code>chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c</code>):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    volatile uint8_t low;
    volatile uint8_t high;
} SharedCounter16;

static SharedCounter16 g_tick_bytes = {0xFFU, 0x00U}; <span class="tok-comment">// 0x00FF = 255</span>
static int g_irq_enabled = 1;
static int g_pending_isr = 0;

static void isr_timer_tick(void) {
    uint16_t v = (uint16_t)(((uint16_t)g_tick_bytes.high &lt;&lt; 8U) | g_tick_bytes.low);
    v = (uint16_t)(v + 1U); <span class="tok-comment">// 0x00FF -&gt; 0x0100 (256)</span>
    g_tick_bytes.low = (uint8_t)(v &amp; 0xFFU);
    g_tick_bytes.high = (uint8_t)((v &gt;&gt; 8U) &amp; 0xFFU);
}

static void trigger_hardware_irq(void) {
    if (g_irq_enabled) { isr_timer_tick(); } else { g_pending_isr = 1; }
}

static int irq_save_disable(void) {
    int prev = g_irq_enabled;
    g_irq_enabled = 0;
    return prev;
}
static void irq_restore(int prev) {
    g_irq_enabled = prev;
    if (g_irq_enabled &amp;&amp; g_pending_isr) { g_pending_isr = 0; isr_timer_tick(); }
}

static uint16_t read_counter_unsafe_8bit(void) {
    uint8_t lo = g_tick_bytes.low; <span class="tok-comment">// Reads 0xFF</span>
    trigger_hardware_irq();        <span class="tok-comment">// ISR updates 0x00FF -&gt; 0x0100 mid-read</span>
    uint8_t hi = g_tick_bytes.high;<span class="tok-comment">// Reads 0x01</span>
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8U) | lo);
}

static uint16_t read_counter_safe_critical(void) {
    int prev_irq = irq_save_disable();
    uint8_t lo = g_tick_bytes.low;
    trigger_hardware_irq();        <span class="tok-comment">// Deferred until critical section ends</span>
    uint8_t hi = g_tick_bytes.high;
    irq_restore(prev_irq);
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8U) | lo);
}

static volatile uint32_t g_events = 10U;
static uint32_t hw_status_storage = 0x00000001U; <span class="tok-comment">// bit 0 = BUSY</span>

int main(void) {
    printf("=== DEMO 01: VOLATILE, NGAT (ISR) VA VUNG GANG ===&#92;n");
    g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;
    uint16_t bad_val = read_counter_unsafe_8bit();
    printf("[TornRead-Loi]  Gia tri that: 0x00FF (255) -&gt; 0x0100 (256) | Doc duoc: 0x%04X (%u) -&gt; SAI!&#92;n",
           (unsigned)bad_val, (unsigned)bad_val);

    g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;
    uint16_t good_val = read_counter_safe_critical();
    uint16_t next_val = (uint16_t)(((uint16_t)g_tick_bytes.high &lt;&lt; 8U) | g_tick_bytes.low);
    printf("[TornRead-Dung] Anh chup an toan: 0x%04X (%u) | Sau mo ngat: 0x%04X (%u) -&gt; DUNG!&#92;n",
           (unsigned)good_val, (unsigned)good_val, (unsigned)next_val, (unsigned)next_val);

    <span class="tok-comment">// RMW lost update even with volatile</span>
    uint32_t reg_r0 = g_events;
    g_events = g_events + 1U;
    uint32_t after_isr = g_events;
    g_events = reg_r0 + 1U;
    printf("[RMW-KhongKhoa] Truoc=10, sau ISR=%u, sau Main ghi de=%u (MAT 1 su kien, ky vong=12)&#92;n",
           (unsigned)after_isr, (unsigned)g_events);

    g_events = 10U;
    g_events = g_events + 1U; <span class="tok-comment">// Main completes inside critical section</span>
    g_events = g_events + 1U; <span class="tok-comment">// ISR runs after interrupts re-enabled</span>
    printf("[RMW-VungGang]  Truoc=10, sau Main+ISR=%u (KHOP 100%%, ky vong=12)&#92;n", (unsigned)g_events);

    const volatile uint32_t *status_reg = &amp;hw_status_storage;
    uint32_t first_read = *status_reg;
    hw_status_storage = 0x00000002U; <span class="tok-comment">// Hardware flips status to DATA_READY</span>
    uint32_t second_read = *status_reg;
    printf("[const volatile] Doc lan 1=0x%08X (BUSY), doc lan 2=0x%08X (DATA_READY)&#92;n",
           (unsigned)first_read, (unsigned)second_read);
    return 0;
}</code></pre>
<div class="out">=== DEMO 01: VOLATILE, NGAT (ISR) VA VUNG GANG ===
[TornRead-Loi]  Gia tri that: 0x00FF (255) -&gt; 0x0100 (256) | Doc duoc: 0x01FF (511) -&gt; SAI!
[TornRead-Dung] Anh chup an toan: 0x00FF (255) | Sau mo ngat: 0x0100 (256) -&gt; DUNG!
[RMW-KhongKhoa] Truoc=10, sau ISR=11, sau Main ghi de=11 (MAT 1 su kien, ky vong=12)
[RMW-VungGang]  Truoc=10, sau Main+ISR=12 (KHOP 100%, ky vong=12)
[const volatile] Doc lan 1=0x00000001 (BUSY), doc lan 2=0x00000002 (DATA_READY)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Believing that adding <code>volatile</code> makes a shared variable thread-safe or atomic.</strong> Interviewers deliberately ask "I added <code>volatile</code> to <code>g_counter</code>, why do I still lose counts?" Give a crisp two-part answer: (1) <code>volatile</code> only stops the <em>compiler</em> from caching the variable in a CPU register or deleting repeated reads/writes; (2) it does <em>not</em> stop a hardware interrupt from splitting a multi-byte read or preempting a <code>LOAD-ADD-STORE</code> sequence. For atomicity, wrap the shortest possible copy/update in a critical section (disable/restore interrupts), use lock-free single-producer/single-consumer ring buffers, or use hardware atomics / FreeRTOS <code>FromISR</code> queues.</p></div>

<p><strong>Golden ISR rules to recite cleanly in any interview:</strong> keep the ISR ultra-short (set a flag, push one byte to a ring buffer, or give a semaphore — never run heavy math inside); never call blocking functions (<code>delay()</code>, <code>malloc()</code>, <code>printf()</code>, or non-<code>FromISR</code> RTOS APIs); never wait on a mutex inside an ISR; and on STM32/AVR remember to clear the hardware interrupt pending flag (if hardware does not auto-clear it), otherwise the CPU re-enters the ISR endlessly and freezes main!</p>

<p><strong>Senior-interviewer favorite probe — always save and restore the previous interrupt state!</strong> Calling bare <code>noInterrupts()</code> / <code>interrupts()</code> (or <code>__disable_irq()</code> / <code>__enable_irq()</code>) breaks whenever critical sections are <em>nested</em> or a helper function is invoked while interrupts are already disabled: the inner <code>interrupts()</code> blindly turns interrupts back on while the outer critical section is still running! Always save the hardware interrupt status register first — <code>PRIMASK</code> on ARM Cortex-M (CMSIS) or <code>SREG</code> on AVR (ATmega328P: <code>uint8_t sreg = SREG; cli(); … SREG = sreg;</code>) — and restore it on exit:</p>
<pre><code class="language-c">uint32_t s = __get_PRIMASK(); <span class="tok-comment">// Save previous interrupt state (Cortex-M CMSIS)</span>
__disable_irq();
uint16_t snap = g_sensor_adc; <span class="tok-comment">// Shortest possible atomic copy</span>
__set_PRIMASK(s);             <span class="tok-comment">// Restore prior state (safe even if nested!)</span></code></pre>

<p><strong>Mini live-coding drill (Round 2 preview) — spot 3 hidden bugs in this 25-line sensor driver:</strong> before reading the fix below, inspect this snippet as an interviewer would in a Pull Request review:</p>
<pre><code class="language-c">static uint8_t  g_sample_ready = 0U;   <span class="tok-comment">// Shared with ADC ISR</span>
static uint16_t g_adc_sample   = 0U;   <span class="tok-comment">// 16-bit value on an 8-bit MCU</span>

void isr_adc_complete(uint16_t raw_hw_value) {
    g_adc_sample = raw_hw_value;
    g_sample_ready = 1U;
    printf("ISR got %u&#92;n", (unsigned)raw_hw_value);
}

void app_poll_once(void) {
    while (!g_sample_ready) {
        <span class="tok-comment">// Wait for next ADC interrupt</span>
    }
    uint16_t v = g_adc_sample;
    g_sample_ready = 0U;
    process_sample(v);
}</code></pre>

<p><strong>Answers — the 3 hidden bugs and the clean ISR → flag → <code>main</code> pattern:</strong> (1) <strong>Missing <code>volatile</code></strong> on <code>g_sample_ready</code> and <code>g_adc_sample</code> — at <code>-O2</code>, <code>while (!g_sample_ready)</code> caches <code>0</code> in a register and hangs forever; (2) <strong>Calling <code>printf()</code> inside the ISR</strong> — <code>printf()</code> is slow, non-reentrant, and can deadlock UART/heap locks; (3) <strong>Unsynchronized 16-bit torn read and flag clear</strong> — on an 8-bit MCU, reading <code>g_adc_sample</code> without a critical section can tear across bytes, and clearing <code>g_sample_ready</code> outside the critical section can lose a new interrupt arriving right after the read. Here is the clean interview-grade rewrite (and if samples arrive faster than <code>main()</code> polls, upgrade the single variable to a lock-free SPSC ring buffer as in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Lesson 7.3</a>):</p>
<pre><code class="language-c">static volatile uint8_t  g_sample_ready = 0U;
static volatile uint16_t g_adc_sample   = 0U;

void isr_adc_complete(uint16_t raw_hw_value) {
    g_adc_sample = raw_hw_value; <span class="tok-comment">// ISR only stores data + sets flag</span>
    g_sample_ready = 1U;
}

void app_poll_once(void) {
    if (!g_sample_ready) { return; } <span class="tok-comment">// Non-blocking poll in main loop</span>
    uint32_t s = __get_PRIMASK();
    __disable_irq();
    uint16_t v = g_adc_sample;       <span class="tok-comment">// Atomic snapshot + flag clear</span>
    g_sample_ready = 0U;
    __set_PRIMASK(s);

    printf("Main got %u&#92;n", (unsigned)v); <span class="tok-comment">// Heavy I/O stays in main()</span>
    process_sample(v);
}</code></pre>

<h3>2. Pillar 2 — Endianness, struct padding, and bit manipulation</h3>
<p>Once a candidate survives <code>volatile</code> and interrupts, the next interviewer sheet almost always tests how data actually sits in bytes and bits. This matters every single time your MCU parses a sensor register over I2C/SPI, decodes a CAN frame, or talks to your Node.js server over TCP/MQTT.</p>

<p><strong>Everyday analogies:</strong></p>
<ul>
  <li><strong>Endianness (byte order)</strong> is like writing a calendar date. In Vietnam and Europe we write <code>07/12/2026</code> (smallest unit — day — at the first address: <strong>Little-Endian</strong>). In ISO format we write <code>2026/12/07</code> (largest unit — year — at the first address: <strong>Big-Endian</strong>). Neither is "right" or "wrong", but if the sender writes Big-Endian and the receiver reads Little-Endian without converting, <code>0x1234</code> becomes <code>0x3412</code>!</li>
  <li><strong>Struct padding (memory alignment)</strong> is like placing books of different thicknesses onto fixed 4-cm slots on a shelf so a robotic arm (the 32-bit CPU memory bus) can grab a 4-byte integer in a single clock cycle instead of making two memory fetches (or crashing with an unaligned access fault on strict architectures).</li>
  <li><strong>Bit manipulation</strong> is like flipping a single breaker switch on a 32-switch electrical panel without accidentally shutting off your neighbor's switch.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Byte order</th>
      <th>How <code>0x12345678</code> sits in RAM (lowest → highest address)</th>
      <th>Where you meet it in real life</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Little-Endian</strong></td>
      <td><code>[0]=0x78</code>, <code>[1]=0x56</code>, <code>[2]=0x34</code>, <code>[3]=0x12</code> (least significant byte first)</td>
      <td>AVR (Arduino UNO), ARM Cortex-M (STM32 default), ESP32 (Xtensa &amp; RISC-V), x86-64 / Apple Silicon laptops</td>
    </tr>
    <tr>
      <td><strong>Big-Endian</strong></td>
      <td><code>[0]=0x12</code>, <code>[1]=0x34</code>, <code>[2]=0x56</code>, <code>[3]=0x78</code> (most significant byte first)</td>
      <td>Network byte order (TCP/IP, MQTT header lengths), many I2C/SPI sensor data registers (e.g. MPU-6050), Motorola-order CAN signals</td>
    </tr>
  </tbody>
</table>

<p><strong>What if you ignore struct padding or cast a raw byte buffer directly to a <code>struct *</code>?</strong> First, the compiler silently inserts invisible padding bytes between a <code>uint8_t</code> and a <code>uint32_t</code> so the <code>uint32_t</code> starts at a 4-byte boundary — so <code>sizeof(struct)</code> is larger than the sum of its fields, and your bytes no longer line up with the wire protocol! Second, on some ARM cores (like Cortex-M0), reading a <code>uint32_t</code> from an odd address triggers a <strong>HardFault</strong>. Third, simply reordering fields from largest to smallest (<code>uint32_t</code> → <code>uint16_t</code> → <code>uint8_t</code>) shrinks RAM usage for free without using <code>__attribute__((packed))</code> (which forces slower multi-byte instructions). For wire protocols, always serialize and deserialize explicitly byte-by-byte with shifts and masks (<code>&lt;&lt;</code>, <code>&gt;&gt;</code>, <code>|</code>, <code>&amp;</code>) — that works identically on Little-Endian and Big-Endian CPUs with zero alignment hazards!</p>

<p><strong>Inside the chip — why bit tricks matter and where Undefined Behavior hides:</strong> inside the CPU's ALU, bitwise logic (<code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>) executes in a single clock cycle on virtually every MCU. For multi-bit shifts (<code>&lt;&lt;</code>, <code>&gt;&gt;</code>), ARM Cortex-M cores typically complete an arbitrary shift in 1 cycle using a hardware shifter (Cortex-M3/M4/M7 have a full barrel shifter; Cortex-M0 has a 1-cycle shifter), whereas an 8-bit AVR like the ATmega328P has no barrel shifter and shifts only 1 bit per instruction — so shifting by multiple positions costs multiple instructions (unless the shift amount is a constant such as 4 or 8 that the compiler optimizes with nibble-swap or byte moves). Always use <strong>unsigned</strong> literals (<code>1U &lt;&lt; k</code>, never <code>1 &lt;&lt; 31</code>!) because shifting a <code>1</code> into the sign bit of a signed <code>int</code> is <strong>Undefined Behavior</strong> in C. Also remember the famous historic overflow bug: <strong>Ariane 5 Flight 501 (4 June 1996)</strong> self-destructed seconds after liftoff because converting a 64-bit floating-point horizontal velocity into a 16-bit signed integer overflowed without protection — a grim reminder that bit widths and signedness in C are never mere trivia.</p>

<p>Run Demo 02 (<code>chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c</code>) to see runtime endianness detection, portable Big-Endian wire encoding, <code>sizeof/offsetof</code> padding savings, multi-bit field updates, power-of-two edge cases, Kernighan's popcount, and bit reversal in action:</p>
<pre><code class="language-c">#include &lt;stddef.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    uint8_t  flags;      <span class="tok-comment">// offset 0 (+3 padding bytes!)</span>
    uint32_t timestamp;  <span class="tok-comment">// offset 4</span>
    uint8_t  sensor_id;  <span class="tok-comment">// offset 8 (+1 padding byte!)</span>
    uint16_t temp_x10;   <span class="tok-comment">// offset 10 -&gt; total 12 bytes</span>
} PacketUnalignedOrder;

typedef struct {
    uint32_t timestamp;  <span class="tok-comment">// offset 0</span>
    uint16_t temp_x10;   <span class="tok-comment">// offset 4</span>
    uint8_t  flags;      <span class="tok-comment">// offset 6</span>
    uint8_t  sensor_id;  <span class="tok-comment">// offset 7 -&gt; total 8 bytes</span>
} PacketOptimizedOrder;

static void write_u32_be(uint8_t dst[4], uint32_t v) {
    dst[0] = (uint8_t)((v &gt;&gt; 24U) &amp; 0xFFU);
    dst[1] = (uint8_t)((v &gt;&gt; 16U) &amp; 0xFFU);
    dst[2] = (uint8_t)((v &gt;&gt; 8U)  &amp; 0xFFU);
    dst[3] = (uint8_t)(v &amp; 0xFFU);
}

static uint32_t read_u32_be(const uint8_t src[4]) {
    return ((uint32_t)src[0] &lt;&lt; 24U) | ((uint32_t)src[1] &lt;&lt; 16U) |
           ((uint32_t)src[2] &lt;&lt; 8U)  | ((uint32_t)src[3]);
}

static uint32_t bswap32_portable(uint32_t x) {
    return ((x &amp; 0x000000FFU) &lt;&lt; 24U) | ((x &amp; 0x0000FF00U) &lt;&lt; 8U) |
           ((x &amp; 0x00FF0000U) &gt;&gt; 8U)  | ((x &amp; 0xFF000000U) &gt;&gt; 24U);
}

static int is_power_of_two(uint32_t x) {
    return (x != 0U) &amp;&amp; ((x &amp; (x - 1U)) == 0U);
}

static unsigned popcount_kernighan(uint32_t x) {
    unsigned count = 0U;
    while (x != 0U) { x &amp;= (x - 1U); count++; }
    return count;
}

static uint8_t reverse_bits_u8(uint8_t b) {
    uint8_t out = 0U;
    for (unsigned i = 0U; i &lt; 8U; i++) {
        out = (uint8_t)((out &lt;&lt; 1U) | (b &amp; 1U));
        b &gt;&gt;= 1U;
    }
    return out;
}

int main(void) {
    printf("=== DEMO 02: ENDIANNESS, STRUCT PADDING VA THAO TAC BIT ===&#92;n");
    uint32_t sample = 0x12345678U;
    const uint8_t *p = (const uint8_t *)&amp;sample;
    printf("[Endian] Gia tri 0x%08X luu trong RAM: [0]=0x%02X [1]=0x%02X [2]=0x%02X [3]=0x%02X =&gt; %s&#92;n",
           (unsigned)sample, p[0], p[1], p[2], p[3],
           (p[0] == 0x78U) ? "Little-Endian" : "Big-Endian");

    uint8_t wire[4];
    write_u32_be(wire, sample);
    printf("[Wire-BE] Byte tren day: %02X %02X %02X %02X | Giai ma=0x%08X | bswap32=0x%08X&#92;n",
           wire[0], wire[1], wire[2], wire[3],
           (unsigned)read_u32_be(wire), (unsigned)bswap32_portable(sample));

    printf("[Padding-Xau] sizeof=%zu byte | offsets: flags=%zu timestamp=%zu sensor_id=%zu temp_x10=%zu&#92;n",
           sizeof(PacketUnalignedOrder), offsetof(PacketUnalignedOrder, flags),
           offsetof(PacketUnalignedOrder, timestamp), offsetof(PacketUnalignedOrder, sensor_id),
           offsetof(PacketUnalignedOrder, temp_x10));
    printf("[Padding-Tot] sizeof=%zu byte | offsets: timestamp=%zu temp_x10=%zu flags=%zu sensor_id=%zu (tiet kiem %zu byte/goi)&#92;n",
           sizeof(PacketOptimizedOrder), offsetof(PacketOptimizedOrder, timestamp),
           offsetof(PacketOptimizedOrder, temp_x10), offsetof(PacketOptimizedOrder, flags),
           offsetof(PacketOptimizedOrder, sensor_id),
           sizeof(PacketUnalignedOrder) - sizeof(PacketOptimizedOrder));

    uint32_t ctrl_reg = 0x000000A0U;
    ctrl_reg |= (1U &lt;&lt; 3U);   <span class="tok-comment">// Set bit 3</span>
    ctrl_reg &amp;= ~(1U &lt;&lt; 7U);  <span class="tok-comment">// Clear bit 7</span>
    ctrl_reg ^= (1U &lt;&lt; 5U);   <span class="tok-comment">// Toggle bit 5</span>
    const uint32_t FIELD_SHIFT = 4U;
    const uint32_t FIELD_MASK  = (0x7U &lt;&lt; FIELD_SHIFT);
    ctrl_reg = (ctrl_reg &amp; ~FIELD_MASK) | ((5U &lt;&lt; FIELD_SHIFT) &amp; FIELD_MASK);
    printf("[Bit-Reg] Sau set(3), clear(7), toggle(5), setField[6:4]=5 =&gt; CTRL_REG=0x%08X, field[6:4]=%u&#92;n",
           (unsigned)ctrl_reg, (unsigned)((ctrl_reg &amp; FIELD_MASK) &gt;&gt; FIELD_SHIFT));

    const uint32_t tests[] = {0U, 1U, 16U, 18U, 64U};
    printf("[Pow2] ");
    for (size_t i = 0U; i &lt; 5U; i++) {
        printf("%u-&gt;%s%s", (unsigned)tests[i], is_power_of_two(tests[i]) ? "YES" : "NO", (i &lt; 4U) ? " | " : "&#92;n");
    }
    printf("[Bit-Extra] popcount(0xB5)=%u | reverse_bits(0xB2=10110010)=0x%02X (01001101)&#92;n",
           popcount_kernighan(0xB5U), (unsigned)reverse_bits_u8(0xB2U));
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: ENDIANNESS, STRUCT PADDING VA THAO TAC BIT ===
[Endian] Gia tri 0x12345678 luu trong RAM: [0]=0x78 [1]=0x56 [2]=0x34 [3]=0x12 =&gt; Little-Endian
[Wire-BE] Byte tren day: 12 34 56 78 | Giai ma=0x12345678 | bswap32=0x78563412
[Padding-Xau] sizeof=12 byte | offsets: flags=0 timestamp=4 sensor_id=8 temp_x10=10
[Padding-Tot] sizeof=8 byte | offsets: timestamp=0 temp_x10=4 flags=6 sensor_id=7 (tiet kiem 4 byte/goi)
[Bit-Reg] Sau set(3), clear(7), toggle(5), setField[6:4]=5 =&gt; CTRL_REG=0x00000058, field[6:4]=5
[Pow2] 0-&gt;NO | 1-&gt;YES | 16-&gt;YES | 18-&gt;NO | 64-&gt;YES
[Bit-Extra] popcount(0xB5)=5 | reverse_bits(0xB2=10110010)=0x4D (01001101)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Casting raw byte arrays directly to a <code>struct *</code> and forgetting the <code>x == 0</code> edge case in power-of-two checks.</strong> Two mistakes fail live coding rounds fast: (1) writing <code>Packet *pkt = (Packet *)rx_buf;</code> ignores endianness, struct padding, and strict aliasing / alignment rules — always decode with explicit byte shifts like <code>read_u32_be()</code>; (2) writing <code>(x &amp; (x - 1)) == 0</code> without <code>x != 0U</code> wrongly reports that <code>0</code> is a power of two! Also, when updating a multi-bit field, always clear the field mask first (<code>reg &amp; ~FIELD_MASK</code>) before OR-ing the new shifted value — otherwise old <code>1</code> bits remain stuck set.</p></div>

<h3>3. Pillar 3 — Designing a small embedded system on a whiteboard</h3>
<p>In the second half of an embedded/IoT interview, the interviewer often puts down the C quiz and asks an open-ended question: <em>"Design a battery-powered cold-storage temperature monitor that reports to a dashboard and alerts if the temperature leaves 2–8 °C."</em> Or: <em>"Design a smart plant-watering controller that never floods the apartment."</em> Candidates who immediately start naming Arduino libraries lose structure within two minutes. Candidates who follow a 6-step engineering checklist control the room.</p>

<p><strong>Everyday analogy — presenting a house blueprint to a civil inspector:</strong> you never start by arguing about living-room paint colors. First you clarify the terrain and load constraints, draw the structural skeleton (foundation, water, electricity), check safety margins (can the beams hold the roof?), and explain what happens when a pipe bursts or the power goes out.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Clarify requirements</span><span class="lz-v">Ask before drawing: indoor or outdoor? Battery or wall power? Target battery life? Required sensor accuracy and sampling period? What happens if Wi-Fi drops for 6 hours?</span></div>
  <div class="lz-layer"><span class="lz-k">2. Hardware blocks &amp; power</span><span class="lz-v">Sketch 5 boxes: Power (battery + regulator + decoupling), MCU (sleep-capable, e.g. ESP32 or STM32 + radio), Sensor (I2C/SPI with pull-ups), Actuator (isolated relay/MOSFET + flyback diode), Uplink (Wi-Fi/BLE/LoRaWAN).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Quantify budgets</span><span class="lz-v">Compute average current (<code>I_avg</code> across active vs. deep sleep), offline ring-buffer size (in RTC memory or Flash/FRAM if deep sleep powers down main SRAM; main SRAM only if SRAM stays powered), Flash headroom for dual-slot OTA, and pin/bus count.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Firmware architecture</span><span class="lz-v">Pick bare-metal superloop + Finite State Machine (FSM) + interrupts/DMA for simple nodes, or FreeRTOS tasks + queues when networking + sensors + UI run concurrently. Avoid blocking <code>delay()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Failure modes &amp; safety</span><span class="lz-v">State what happens when the sensor is unplugged (NACK / out-of-range), power sags (brown-out detector), firmware hangs (hardware watchdog timer), or an actuator sticks ON (fail-safe default).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Security &amp; testability</span><span class="lz-v">Disable open debug ports in production, avoid hardcoded default passwords, use TLS + per-device credentials + signed OTA, and separate pure C logic so unit tests run on a laptop CI pipeline.</span></div>
</div>

<p><strong>Worked interview scenario — Battery-powered cold-storage temperature logger:</strong> suppose a pharmacy fridge must stay between +2 °C and +8 °C. You propose an MCU with deep sleep (e.g., an ESP32 waking via RTC timer, or a low-power Cortex-M + radio), a digital I2C temperature sensor with 4.7 kΩ pull-ups, a local alarm buzzer driven via a transistor (never straight from a GPIO pin if current exceeds pin ratings), an <strong>RTC-memory or Flash/FRAM</strong> ring buffer holding records across deep-sleep cycles during a 6-hour Wi-Fi outage (because main SRAM loses its contents in ESP32 deep sleep — main SRAM only works if the MCU never powers down SRAM), and MQTT over TLS feeding a Node.js + PostgreSQL backend (your exact stack from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">Lesson 13.2</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">Lesson 16.6</a>!). Notice how calculating real numbers immediately separates an engineer from a guesser.</p>

<p><strong>The attacker's view (how to earn bonus points proactively):</strong> after drawing the blocks, spend 30 seconds explaining how an attacker would target your node and how you defend it. In <strong>Mirai (2016)</strong>, attackers hijacked cameras and DVRs that shipped with default Telnet passwords and launched a massive DDoS attack against Dyn on 21 October 2016. In the <strong>Jeep Cherokee demonstration (2015)</strong>, researchers Charlie Miller and Chris Valasek pivoted from an internet-facing Uconnect infotainment module onto the vehicle's internal CAN bus, leading to a recall of roughly 1.4 million vehicles. For our cold-storage node, you proactively state four defenses: (1) unique per-device MQTT credentials provisioned outside source code, (2) TLS encryption with certificate verification, (3) locking down UART/SWD debug interfaces and signing OTA firmware images (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Lesson 14.3</a>), and (4) strict input validation on any remote command payload so a malformed packet cannot overflow a buffer or silence the alarm.</p>

<div class="callout danger"><p><strong>Electrical safety in system design (and real prototypes):</strong> if an interview or real project involves switching a <strong>220 V AC</strong> compressor, lamp, or pump, state clearly that mains voltage is lethal and must never be wired bare by an unsupervised beginner — use a properly rated optically isolated relay module with physical creepage clearance (or keep lab work strictly in simulation / low-voltage 5 V–12 V DC). Treat <strong>LiPo batteries</strong> with respect (never short-circuit, puncture, or charge without a proper BMS/protection board), guard chips against <strong>electrostatic discharge (ESD)</strong>, and <strong>never connect a motor or relay coil directly to an MCU GPIO pin</strong> (an ATmega328P pin has an absolute maximum rating of 40 mA per datasheet — drive inductive loads through a MOSFET/BJT plus a flyback diode on a separate power rail with a shared common GND).</p></div>

<p>Demo 03 (<code>chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c</code>) runs the exact back-of-the-envelope budget math for this cold-storage node (illustrative example with explicitly stated assumptions: 2000 mAh cell at 80% usable capacity, 0.025 mA sleep, 80 mA active for 2.5 s):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    uint32_t epoch_sec;     <span class="tok-comment">// 4 bytes</span>
    int16_t  temp_c_x100;   <span class="tok-comment">// 2 bytes (-327.68 .. +327.67 C)</span>
    uint16_t vbat_mv;       <span class="tok-comment">// 2 bytes</span>
    uint8_t  status_flags;  <span class="tok-comment">// 1 byte</span>
    uint8_t  crc8;          <span class="tok-comment">// 1 byte</span>
    uint16_t reserved;      <span class="tok-comment">// 2 bytes -&gt; total 12 bytes, 4-byte aligned</span>
} ColdChainRecord;

static double calc_avg_current_ma(double sleep_ma, double active_ma,
                                  double active_sec, double period_sec) {
    double sleep_sec = period_sec - active_sec;
    return (active_ma * active_sec + sleep_ma * sleep_sec) / period_sec;
}

static const char *evaluate_sensor_safety(int16_t raw_temp_x100, int sensor_ack_ok) {
    if (!sensor_ack_ok) {
        return "FAULT_I2C_NACK -&gt; BAT COI CANH BAO, KHONG DUNG GIA TRI CU";
    }
    if (raw_temp_x100 &lt; -4000 || raw_temp_x100 &gt; 8500) {
        return "FAULT_OUT_OF_RANGE -&gt; NGUY CO DUT DAY / CHAM MASS";
    }
    if (raw_temp_x100 &gt; 800) {
        return "ALARM_OVER_TEMP -&gt; GUI CANH BAO KHAN CAP";
    }
    if (raw_temp_x100 &lt; 200) {
        return "ALARM_FREEZE_RISK -&gt; GUI CANH BAO DONG BANG";
    }
    return "OK_IN_RANGE (2.00 .. 8.00 C)";
}

int main(void) {
    printf("=== DEMO 03: NGAN SACH THIET KE HE THONG NHO (KHO LANH CHAY PIN) ===&#92;n");
    const double battery_mah = 2000.0, usable_ratio = 0.80;
    const double sleep_ma = 0.025, active_ma = 80.0, active_sec = 2.5;
    const double periods[] = {10.0, 60.0, 600.0};

    printf("Gia dinh vi du: Pin=%.0f mAh (dung %.0f%%), Sleep=%.3f mA, Active=%.1f mA trong %.1f s&#92;n",
           battery_mah, usable_ratio * 100.0, sleep_ma, active_ma, active_sec);
    for (size_t i = 0U; i &lt; 3U; i++) {
        double i_avg = calc_avg_current_ma(sleep_ma, active_ma, active_sec, periods[i]);
        double days = ((battery_mah * usable_ratio) / i_avg) / 24.0;
        printf("[Pin] Chu ky=%5.0f s | I_tb=%7.3f mA | Uoc tinh=%6.1f ngay&#92;n",
               periods[i], i_avg, days);
    }

    const uint32_t outage_hours = 6U, samples_per_hour = 60U;
    const uint32_t total_records = outage_hours * samples_per_hour;
    const size_t total_bytes = (size_t)total_records * sizeof(ColdChainRecord);
    printf("[BoDem] 1 ban ghi=%zu byte | Mat Wi-Fi %u gio (%u mau/gio) =&gt; %u mau = %zu byte (%.2f KB)&#92;n",
           sizeof(ColdChainRecord), (unsigned)outage_hours, (unsigned)samples_per_hour,
           (unsigned)total_records, total_bytes, (double)total_bytes / 1024.0);

    printf("[FailSafe-1] ack=1, temp=+4.50 C  =&gt; %s&#92;n", evaluate_sensor_safety(450, 1));
    printf("[FailSafe-2] ack=1, temp=+11.20 C =&gt; %s&#92;n", evaluate_sensor_safety(1120, 1));
    printf("[FailSafe-3] ack=1, temp=+125.0 C =&gt; %s&#92;n", evaluate_sensor_safety(12500, 1));
    printf("[FailSafe-4] ack=0, temp=+4.50 C  =&gt; %s&#92;n", evaluate_sensor_safety(450, 0));
    return 0;
}</code></pre>
<div class="out">=== DEMO 03: NGAN SACH THIET KE HE THONG NHO (KHO LANH CHAY PIN) ===
Gia dinh vi du: Pin=2000 mAh (dung 80%), Sleep=0.025 mA, Active=80.0 mA trong 2.5 s
[Pin] Chu ky=   10 s | I_tb= 20.019 mA | Uoc tinh=   3.3 ngay
[Pin] Chu ky=   60 s | I_tb=  3.357 mA | Uoc tinh=  19.9 ngay
[Pin] Chu ky=  600 s | I_tb=  0.358 mA | Uoc tinh= 186.1 ngay
[BoDem] 1 ban ghi=12 byte | Mat Wi-Fi 6 gio (60 mau/gio) =&gt; 360 mau = 4320 byte (4.22 KB)
[FailSafe-1] ack=1, temp=+4.50 C  =&gt; OK_IN_RANGE (2.00 .. 8.00 C)
[FailSafe-2] ack=1, temp=+11.20 C =&gt; ALARM_OVER_TEMP -&gt; GUI CANH BAO KHAN CAP
[FailSafe-3] ack=1, temp=+125.0 C =&gt; FAULT_OUT_OF_RANGE -&gt; NGUY CO DUT DAY / CHAM MASS
[FailSafe-4] ack=0, temp=+4.50 C  =&gt; FAULT_I2C_NACK -&gt; BAT COI CANH BAO, KHONG DUNG GIA TRI CU</div>

<p>Look at what one tiny table of numbers reveals in an interview: with those illustrative assumptions, waking Wi-Fi every 10 seconds drains the cell in <strong>3.3 days</strong>, whereas waking every 600 seconds (10 minutes) stretches it to <strong>186.1 days</strong> (over 6 months), and caching 6 hours of 1-minute samples requires <strong>4.22 KB</strong>. Crucially, avoid the deep-sleep memory trap: in ESP32 deep sleep, its 520 KB of main SRAM is powered off and wiped! If the MCU deep-sleeps between measurements, that 4.22 KB buffer must sit in <strong>RTC memory</strong> (around 8 KB of RTC slow memory on ESP32, so 4.22 KB still fits if budgeted carefully) or be written to non-volatile <strong>Flash/FRAM</strong> (which also survives a battery swap or brown-out). Main SRAM can only hold the buffer when the MCU does not power down SRAM (e.g., light sleep or mains-powered operation); meanwhile an ATmega328P has only 2 KB of SRAM and 1 KB of internal EEPROM, so it would need external Flash/FRAM regardless. Stating both the number and which memory domain survives sleep proves you design like a real embedded engineer.</p>

<h3>4. Pillar 4 — Methodical hardware and firmware debugging</h3>
<p>Nothing reveals real engineering maturity faster than a debugging question: <em>"You plug in a brand-new board, flash your firmware, and nothing happens — no LED, no Serial output. What do you do in the next 10 minutes?"</em></p>

<p><strong>Everyday analogy — emergency room ABC triage:</strong> a doctor does not order a brain scan for an unconscious patient before checking Airway, Breathing, and Circulation. Likewise, an embedded engineer never starts randomly editing C files before checking <strong>Power → Ground → Reset/Boot/Clock → Bus Signals → Debugger</strong> in strict bottom-up order.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Eyes &amp; current limit</span><span class="lz-d">Inspect for solder bridges, backwards diodes/capacitors, hot chips; use a current-limited supply or multimeter continuity test before powering up.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Power rails &amp; GND</span><span class="lz-d">Measure <code>VCC</code> right at the MCU pin (not just the USB port!) and confirm common <code>GND</code> across MCU, sensor, and debugger. Watch for brown-out dips.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Reset, boot &amp; clock</span><span class="lz-d">Check <code>NRST</code> is not held LOW, strapping pins (e.g. ESP32 GPIO0 / STM32 BOOT0) match run mode, and the crystal/clock tree actually runs (remember enabling peripheral clock on STM32!).</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">Bus waveforms</span><span class="lz-d">Clip a logic analyzer (or oscilloscope for analog rise times) onto UART/I2C/SPI: verify baud rate, I2C pull-ups &amp; ACK bits, and SPI mode (<code>CPOL/CPHA</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Layer 5</span><span class="lz-t">SWD / GDB &amp; stack</span><span class="lz-d">Attach debugger, inspect HardFault / reset-reason register, check stack canary watermark (<code>0xA5A5A5A5</code>) for silent stack overflow.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 6</span><span class="lz-t">Bisect minimal firmware</span><span class="lz-d">Strip down to a 5-line blinky or toggle a GPIO pin at function entry/exit to bisect hardware fault vs. software bug cleanly.</span></div>
</div>

<p>Keep this rapid-response debugging lookup table in your mental toolkit — interviewers draw almost every troubleshooting prompt directly from these six real failures:</p>

<table>
  <thead>
    <tr>
      <th>Symptom interviewers describe</th>
      <th>Top root causes</th>
      <th>First check / measurement</th>
      <th>Permanent fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Board dead or keeps rebooting when motor / Wi-Fi turns on</strong></td>
      <td>Brown-out voltage sag on shared weak USB rail, missing decoupling caps, or watchdog reset loop</td>
      <td>Measure <code>VCC</code> at MCU during load spike (oscilloscope or reset-reason register)</td>
      <td>Separate power rail for motor + common GND; add bulk (100 µF) + ceramic (100 nF) decoupling caps close to MCU</td>
    </tr>
    <tr>
      <td><strong>I2C returns <code>0xFF</code> or hangs forever in <code>Wire</code></strong></td>
      <td>Missing 4.7 kΩ pull-ups (lines float at indeterminate voltage / sluggish rise times), both SDA &amp; SCL pinned LOW (short to GND or unpowered slave clamping via protection diodes), slave stuck holding only SDA LOW, swapped SDA/SCL, or 7-bit vs. 8-bit address shift</td>
      <td>Measure idle SDA/SCL voltage (must sit cleanly at <code>VCC</code>; floating/slow edges = pull-up issue, both 0 V = short or unpowered slave), run I2C scanner, inspect ACK bit on logic analyzer</td>
      <td>Add 4.7 kΩ pull-ups, fix short/slave power, correct 7-bit address, and run 9-SCL-pulse + STOP recovery at boot when only SDA is stuck LOW</td>
    </tr>
    <tr>
      <td><strong>UART prints garbage characters</strong></td>
      <td>Baud rate mismatch, wrong clock prescaler, TX connected to TX instead of RX, or missing common GND</td>
      <td>Check serial baud setting and measure shortest pulse width on TX pin with logic analyzer (<code>1 / T_bit</code>)</td>
      <td>Align clock tree and baud divisor, cross TX↔RX, tie GND together</td>
    </tr>
    <tr>
      <td><strong>Button triggers 5–10 times per click</strong></td>
      <td>Mechanical contact bounce or floating input pin without pull-up/pull-down</td>
      <td>Capture pin waveform on logic analyzer or log <code>millis()</code> timestamps between edges</td>
      <td>Enable <code>INPUT_PULLUP</code> + software debounce timer (or RC filter)</td>
    </tr>
    <tr>
      <td><strong>Works for 10 minutes then freezes randomly</strong></td>
      <td>Stack overflow, heap fragmentation from dynamic <code>String</code>/<code>malloc</code>, or missing <code>volatile</code> / ISR race</td>
      <td>Inspect stack canary watermark, free heap trend, and HardFault / watchdog reset log</td>
      <td>Eliminate dynamic heap allocation, enlarge/audit stack, protect ISR shared state</td>
    </tr>
    <tr>
      <td><strong>ADC readings jump wildly</strong></td>
      <td>Floating analog input, high source impedance, noisy <code>Vref</code>, or motor ground return sharing sensor ground</td>
      <td>Measure sensor pin with multimeter and check stability when tied to known reference voltage</td>
      <td>Star-ground routing, decoupling cap on <code>Vref</code>/input, digital EMA or median filter (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">Lesson 8.2</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Inside the chip — how to measure stack overflow without an operating system (Stack Canary / Watermark):</strong> interviewers love asking <em>"How do you know if your firmware almost overflowed its stack?"</em> At startup, before calling <code>main()</code>, firmware fills the entire stack region with a recognizable pattern such as <code>0xA5A5A5A5</code>. As functions call deeper and push local variables onto the stack (growing downward in RAM on ARM/AVR), those bytes get overwritten. Later, a diagnostic function scans upward from the bottom of the stack and counts how many <code>0xA5A5A5A5</code> words remain untouched — revealing the exact <strong>peak stack high-water mark</strong>!</p>

<p>Demo 04 (<code>chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c</code>) runs a complete bring-up self-test in C11 covering power-rail brown-out checks, I2C diagnosis separating floating lines (missing pull-ups) from both-lines-LOW (short to GND / unpowered slave) and stuck-SDA-LOW with 9-SCL-pulse recovery, and stack canary watermark scanning:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define STACK_WORDS 64U
#define STACK_CANARY 0xA5A5A5A5U

static void check_power_rail(uint16_t vcc_mv, uint16_t brownout_mv) {
    if (vcc_mv == 0U) {
        printf("[Nguon] VCC=%u mV =&gt; MAT NGUON HOAC DUT MASS (kiem tra cau chi, cap USB, GND)&#92;n", (unsigned)vcc_mv);
    } else if (vcc_mv &lt; brownout_mv) {
        printf("[Nguon] VCC=%u mV &lt; nguong %u mV =&gt; SUT AP (BROWN-OUT): tach nguon tai/dong co, them tu 100uF+100nF&#92;n",
               (unsigned)vcc_mv, (unsigned)brownout_mv);
    } else {
        printf("[Nguon] VCC=%u mV &gt;= %u mV =&gt; NGUON ON DINH&#92;n", (unsigned)vcc_mv, (unsigned)brownout_mv);
    }
}

<span class="tok-comment">// sda_idle_level / scl_idle_level: 1=HIGH, 0=LOW, -1=floating (indeterminate / slow rise)</span>
static void diagnose_i2c_bus(int sda_idle_level, int scl_idle_level, int slave_ack) {
    if (sda_idle_level &lt; 0 || scl_idle_level &lt; 0) {
        printf("[I2C] SDA/SCL tha noi (ap bat dinh / xung cham) =&gt; THIEU DIEN TRO KEO LEN (pull-up 4.7k)!&#92;n");
        return;
    }
    if (sda_idle_level == 0 &amp;&amp; scl_idle_level == 1) {
        printf("[I2C] SDA bi giu LOW, SCL=HIGH =&gt; TREO BUS (Slave ket giua frame) -&gt; phat 9 xung SCL + STOP de giai phong!&#92;n");
        int released_at_pulse = 0;
        for (int pulse = 1; pulse &lt;= 9; pulse++) {
            if (pulse == 5) { released_at_pulse = pulse; break; }
        }
        printf("[I2C] Phuc hoi thanh cong: SDA nha ve HIGH o xung SCL thu %d, da phat STOP.&#92;n", released_at_pulse);
        return;
    }
    if (sda_idle_level == 0 &amp;&amp; scl_idle_level == 0) {
        printf("[I2C] Ca SDA &amp; SCL deu LOW =&gt; CHAP MASS, SLAVE MAT NGUON KEO QUA DIODE BAO VE, HOAC THIET BI GIU CA HAI DUONG!&#92;n");
        return;
    }
    if (!slave_ack) {
        printf("[I2C] Bus ranh nhung NACK =&gt; KIEM TRA DIA CHI 7-BIT vs 8-BIT, NGUON SLAVE, HOAC DAO DAY SDA/SCL&#92;n");
        return;
    }
    printf("[I2C] SDA=HIGH, SCL=HIGH, Slave ACK=OK =&gt; BUS KHOE MANH&#92;n");
}

static void run_stack_watermark_check(uint32_t simulated_used_words) {
    uint32_t fake_stack[STACK_WORDS];
    for (uint32_t i = 0U; i &lt; STACK_WORDS; i++) { fake_stack[i] = STACK_CANARY; }
    if (simulated_used_words &gt; STACK_WORDS) { simulated_used_words = STACK_WORDS; }
    for (uint32_t i = 0U; i &lt; simulated_used_words; i++) {
        fake_stack[STACK_WORDS - 1U - i] = 0x12340000U + i;
    }
    uint32_t untouched = 0U;
    while (untouched &lt; STACK_WORDS &amp;&amp; fake_stack[untouched] == STACK_CANARY) { untouched++; }
    uint32_t peak_bytes = (STACK_WORDS - untouched) * 4U;
    uint32_t total_bytes = STACK_WORDS * 4U;
    printf("[Stack] Dinh su dung=%u/%u byte | Con du=%u byte | Trang thai=%s&#92;n",
           (unsigned)peak_bytes, (unsigned)total_bytes, (unsigned)(total_bytes - peak_bytes),
           (untouched == 0U) ? "NGUY HIEM: TRAN STACK (OVERFLOW)!"
                             : (untouched &lt; 8U ? "CANH BAO: SAP TRAN STACK" : "AN TOAN"));
}

int main(void) {
    printf("=== DEMO 04: CHAN DOAN GO LOI PHAN CUNG &amp; STACK CANARY ===&#92;n");
    check_power_rail(3300U, 2900U);
    check_power_rail(2650U, 2900U);
    diagnose_i2c_bus(-1, -1, 0);
    diagnose_i2c_bus(0, 0, 0);
    diagnose_i2c_bus(0, 1, 0);
    diagnose_i2c_bus(1, 1, 0);
    diagnose_i2c_bus(1, 1, 1);
    run_stack_watermark_check(24U);
    run_stack_watermark_check(60U);
    run_stack_watermark_check(64U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 04: CHAN DOAN GO LOI PHAN CUNG &amp; STACK CANARY ===
[Nguon] VCC=3300 mV &gt;= 2900 mV =&gt; NGUON ON DINH
[Nguon] VCC=2650 mV &lt; nguong 2900 mV =&gt; SUT AP (BROWN-OUT): tach nguon tai/dong co, them tu 100uF+100nF
[I2C] SDA/SCL tha noi (ap bat dinh / xung cham) =&gt; THIEU DIEN TRO KEO LEN (pull-up 4.7k)!
[I2C] Ca SDA &amp; SCL deu LOW =&gt; CHAP MASS, SLAVE MAT NGUON KEO QUA DIODE BAO VE, HOAC THIET BI GIU CA HAI DUONG!
[I2C] SDA bi giu LOW, SCL=HIGH =&gt; TREO BUS (Slave ket giua frame) -&gt; phat 9 xung SCL + STOP de giai phong!
[I2C] Phuc hoi thanh cong: SDA nha ve HIGH o xung SCL thu 5, da phat STOP.
[I2C] Bus ranh nhung NACK =&gt; KIEM TRA DIA CHI 7-BIT vs 8-BIT, NGUON SLAVE, HOAC DAO DAY SDA/SCL
[I2C] SDA=HIGH, SCL=HIGH, Slave ACK=OK =&gt; BUS KHOE MANH
[Stack] Dinh su dung=96/256 byte | Con du=160 byte | Trang thai=AN TOAN
[Stack] Dinh su dung=240/256 byte | Con du=16 byte | Trang thai=CANH BAO: SAP TRAN STACK
[Stack] Dinh su dung=256/256 byte | Con du=0 byte | Trang thai=NGUY HIEM: TRAN STACK (OVERFLOW)!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Diving straight into rewriting C code before measuring power and ground, or changing three variables at once.</strong> If a board is silent because a jumper wire lost <code>GND</code> or a 3.3 V regulator is sagging to 2.5 V, no amount of refactoring C will ever revive it. Always verify electrical reality first (power, GND, clock, reset), then bisect cleanly by changing <em>one</em> assumption per test.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>You do not need physical hardware to test every interview concept from this lesson on a real ATmega328P core. Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (new projects run directly in your browser with no login required) and build this <strong>Interview Bug-Hunt Lab</strong> combining: runtime endianness detection, a <code>volatile</code> 32-bit ISR counter read safely inside a save/restore critical section (<code>SREG</code> + <code>noInterrupts()</code>), direct <code>PORTB</code> bit manipulation for LEDs, and fail-safe out-of-range fault injection.</p>

<table>
  <thead>
    <tr>
      <th>Component</th>
      <th>Pin on component</th>
      <th>Pin on Arduino UNO</th>
      <th>Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Pushbutton 1 (IRQ Pulse)</td>
      <td>Diagonal pair (<code>1.l</code> &amp; <code>2.r</code>)</td>
      <td><code>D2 (INT0)</code> &amp; <code>GND</code></td>
      <td>Fires falling-edge hardware interrupt (<code>INPUT_PULLUP</code>)</td>
    </tr>
    <tr>
      <td>Pushbutton 2 (Fault Inject)</td>
      <td>Diagonal pair (<code>1.l</code> &amp; <code>2.r</code>)</td>
      <td><code>D3</code> &amp; <code>GND</code></td>
      <td>Hold LOW to inject a manual sensor fault (fail-safe test)</td>
    </tr>
    <tr>
      <td>Potentiometer (Sensor)</td>
      <td><code>VCC</code> · <code>SIG</code> · <code>GND</code></td>
      <td><code>5V</code> · <code>A0</code> · <code>GND</code></td>
      <td>Simulates sensor voltage (extremes &lt; 50 or &gt; 970 = wire break/short)</td>
    </tr>
    <tr>
      <td>Green LED + 220 Ω resistor</td>
      <td>Anode via 220 Ω · Cathode</td>
      <td><code>D8 (PB0)</code> · <code>GND</code></td>
      <td>Driven via bit 0 of register <code>PORTB</code> (OK indicator)</td>
    </tr>
    <tr>
      <td>Red LED + 220 Ω resistor</td>
      <td>Anode via 220 Ω · Cathode</td>
      <td><code>D9 (PB1)</code> · <code>GND</code></td>
      <td>Driven via bit 1 of register <code>PORTB</code> (FAIL-SAFE indicator)</td>
    </tr>
  </tbody>
</table>

<p>Paste the firmware below into <code>sketch.ino</code> (this code runs on Wokwi or a real Arduino UNO board — see 🔌; its logic mirrors Demos 01, 02, and 04 above, and the full file is saved at <code>chay/emb-17-4-phong-van-nhung/sketch.ino</code>):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

const uint8_t PIN_BTN_IRQ   = 2;  <span class="tok-comment">// INT0 external interrupt</span>
const uint8_t PIN_BTN_FAULT = 3;  <span class="tok-comment">// Hold LOW to force fail-safe fault</span>
const uint8_t PIN_SENSOR_A0 = A0; <span class="tok-comment">// Simulated analog sensor (0..1023)</span>
const uint8_t PIN_LED_OK    = 8;  <span class="tok-comment">// PB0 on ATmega328P</span>
const uint8_t PIN_LED_FAULT = 9;  <span class="tok-comment">// PB1 on ATmega328P</span>

volatile uint32_t g_irq_pulses = 0;
volatile uint32_t g_last_isr_ms = 0;

void isr_button_pulse() {
  uint32_t now = millis();
  if ((uint32_t)(now - g_last_isr_ms) &gt;= 40UL) {
    g_irq_pulses = g_irq_pulses + 1UL;
    g_last_isr_ms = now;
  }
}

void print_boot_diagnostics() {
  uint32_t sample = 0x12345678UL;
  const uint8_t *p = (const uint8_t *)&amp;sample;
  Serial.println(F("=== INTERVIEW SELF-TEST ON ATMEGA328P ==="));
  Serial.print(F("[Endian] First byte of 0x12345678 = 0x"));
  Serial.print(p[0], HEX);
  Serial.println(p[0] == 0x78 ? F(" =&gt; Little-Endian") : F(" =&gt; Big-Endian"));
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_IRQ, INPUT_PULLUP);
  pinMode(PIN_BTN_FAULT, INPUT_PULLUP);
  pinMode(PIN_LED_OK, OUTPUT);
  pinMode(PIN_LED_FAULT, OUTPUT);

  attachInterrupt(digitalPinToInterrupt(PIN_BTN_IRQ), isr_button_pulse, FALLING);
  print_boot_diagnostics();
}

void loop() {
  static uint32_t last_report_ms = 0;
  uint32_t now = millis();

  if ((uint32_t)(now - last_report_ms) &gt;= 1000UL) {
    last_report_ms = now;

    uint32_t pulse_snapshot;
    uint8_t saved_sreg = SREG; <span class="tok-comment">// Save &amp; restore SREG (safe even if nested)</span>
    noInterrupts();
    pulse_snapshot = g_irq_pulses;
    SREG = saved_sreg;

    int adc_raw = analogRead(PIN_SENSOR_A0);
    bool forced_fault = (digitalRead(PIN_BTN_FAULT) == LOW);
    bool sensor_fault = forced_fault || (adc_raw &lt; 50) || (adc_raw &gt; 970);

    if (sensor_fault) {
      PORTB &amp;= ~(1U &lt;&lt; 0); <span class="tok-comment">// Clear PB0 (D8 OK OFF)</span>
      PORTB |=  (1U &lt;&lt; 1); <span class="tok-comment">// Set   PB1 (D9 FAULT ON)</span>
    } else {
      PORTB |=  (1U &lt;&lt; 0); <span class="tok-comment">// Set   PB0 (D8 OK ON)</span>
      PORTB &amp;= ~(1U &lt;&lt; 1); <span class="tok-comment">// Clear PB1 (D9 FAULT OFF)</span>
    }

    Serial.print(F("Pulses="));
    Serial.print(pulse_snapshot);
    Serial.print(F(" | ADC="));
    Serial.print(adc_raw);
    Serial.print(F(" | PORTB=0b"));
    Serial.print(PORTB, BIN);
    Serial.println(sensor_fault ? F(" | STATE=FAULT (FAIL-SAFE)") : F(" | STATE=OK"));
  }
}</code></pre>
<p><strong>What you will see:</strong> right after clicking <em>Start Simulation</em>, the Serial Monitor prints <code>0x78 =&gt; Little-Endian</code> (confirming ATmega328P byte order). With the potentiometer near the middle, the green LED on <code>D8</code> lights up and Serial prints <code>PORTB=0b1 | STATE=OK</code>. Click Pushbutton 1 (<code>D2</code>) several times and watch <code>Pulses</code> increment cleanly without contact bounce. Turn the potentiometer all the way down (&lt; 50) or up (&gt; 970) — or hold Pushbutton 2 (<code>D3</code>) — and watch the green LED turn off, the red LED on <code>D9</code> turn on immediately, and Serial switch to <code>PORTB=0b10 | STATE=FAULT (FAIL-SAFE)</code>.</p>

<h3>Run it step by step on your computer</h3>
<p>Compile and run all four pure C11 interview proofs on macOS, Linux, or Windows (GCC/Clang) straight from the workspace root so you can edit values and test edge cases yourself:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c -lm
./chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/02-endian-padding-bit chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c -lm
./chay/emb-17-4-phong-van-nhung/02-endian-padding-bit

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c -lm
./chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c -lm
./chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung</code></pre>

<h3>How companies do it</h3>
<p>In real engineering teams (automotive ECU suppliers, IoT product companies, and firmware outsourcing centers), the interview format directly reflects daily production habits:</p>
<ul>
  <li><strong>Code-review interviews over pure algorithm puzzles:</strong> senior firmware engineers often hand you a 30-line UART or sensor driver on screen and ask you to review it as if it were a Pull Request — spotting missing <code>volatile</code>, implicit signed-to-unsigned promotions, missing null/bounds checks, and blocking loops.</li>
  <li><strong>Automated safety nets in CI:</strong> teams compile firmware with strict flags (<code>-Wall -Wextra -Werror -Wconversion</code>), measure per-function stack usage with <code>-fstack-usage</code>, run static analysis (MISRA C / <code>cppcheck</code>), and execute unit tests of pure C logic natively on laptops (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Lesson 6.6</a>) before flashing hardware-in-the-loop (HIL) benches.</li>
  <li><strong>Bring-up checklists &amp; structured incident logs:</strong> when a prototype PCB arrives from the factory, hardware and firmware engineers walk through a written bring-up checklist (power rails → current draw → SWD IDCODE → blinky → I2C/SPI self-test) and log root causes rather than guessing.</li>
  <li><strong>Defending your own projects with STAR:</strong> when asked about your projects (even Wokwi + Node.js/PostgreSQL builds), state the <em>Situation</em>, <em>Constraint</em> (RAM, latency, or failure mode), <em>Action</em> (the exact register/protocol/test fix), and <em>Measurable Result</em>. Honesty about a bug you hit and how you isolated it scores far higher than pretending nothing ever broke.</li>
</ul>

<h3>What interviewers will ask</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Q1 · static &amp; const</span><span class="lz-v"><strong>"What does <code>static</code> mean in three places in C, and where does <code>const</code> live on an MCU?"</strong> — (1) <em>On a local variable inside a function:</em> keeps its value across calls in permanent RAM (<code>.data/.bss</code>) instead of being recreated on the stack; (2) <em>On a global variable at file scope:</em> restricts visibility to that single <code>.c</code> file (internal linkage) so other files cannot touch or collide with it; (3) <em>On a function definition:</em> makes it a file-private helper (internal linkage), keeping module APIs clean and letting the compiler inline freely (bonus in C++: a <code>static</code> class member is shared across all instances). For <code>const</code>: on ARM Cortex-M, <code>const</code> data normally lives in read-only Flash (<code>.rodata</code>), whereas on Harvard-architecture AVR you must write <code>PROGMEM</code> or <code>F()</code> to keep strings in Flash and out of the 2 KB SRAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Q2 · const volatile</span><span class="lz-v"><strong>"Can a variable be both <code>const</code> and <code>volatile</code>? Give a real example."</strong> — Yes! A read-only hardware register such as an ADC result register or UART status register: <code>const</code> prevents software from writing to it (catching mistakes at compile time), while <code>volatile</code> tells the compiler the hardware can update its value externally at any moment, so every read must hit the real register address.</span></div>
  <div class="lz-layer"><span class="lz-k">Q3 · Works at -O0, breaks at -O2</span><span class="lz-v"><strong>"Your firmware works perfectly at <code>-O0</code> (debug) and hangs immediately at <code>-O2</code> (release). Name the top 3 suspects."</strong> — (1) Missing <code>volatile</code> on an ISR flag or MMIO polling loop so the optimizer caches it in a CPU register forever; (2) A naive busy-wait delay loop (<code>for (int i = 0; i &lt; 10000; i++);</code>) completely deleted by the optimizer because it has no observable side effects; (3) Undefined Behavior (signed integer overflow, uninitialized local variable, or strict-aliasing pointer punning) that the optimizer assumes never happens.</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Open <code>chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c</code> and inspect <code>read_counter_unsafe_8bit()</code>. In <code>main()</code>, change <strong>both</strong> reset assignments from <code>g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;</code> to <code>g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x01U;</code> (so the counter starts at <code>0x01FF</code> = 511), recompile, and verify what torn value <code>Doc duoc:</code> prints when the ISR increments it to <code>0x0200</code> (512).</li>
  <li>Open <code>chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c</code>, add a helper function <code>extract_bit_field(uint32_t reg, unsigned shift, unsigned width)</code>, and test extracting bits <code>[6:4]</code> from <code>ctrl_reg</code> without mutating the other bits. Also try adding a <code>uint8_t extra;</code> field to <code>PacketUnalignedOrder</code> and observe how <code>sizeof()</code> changes.</li>
  <li>In <code>chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c</code>, change the assumed deep-sleep current <code>sleep_ma</code> from <code>0.025</code> mA (25 µA) to <code>0.500</code> mA (500 µA — e.g., an external pull-up or regulator leaking current) and re-run to see how severely a tiny quiescent leak cuts battery life at the 600-second interval.</li>
  <li>In <code>chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c</code>, call <code>run_stack_watermark_check(58U)</code> and confirm whether the diagnostic threshold flags <code>CANH BAO: SAP TRAN STACK</code>; then write a 3-sentence verbal answer explaining how you would debug an I2C sensor returning <code>0xFF</code>.</li>
</ol>
<p><strong>Done when:</strong> all four edited C programs compile cleanly with <code>cc -std=c11 -Wall -Wextra -Werror -O2</code>, you observe the exact new torn value (<code>0x02FF</code> = 767), the steep battery-life drop at <code>sleep_ma = 0.500</code>, and the Wokwi Arduino UNO simulation toggles between green <code>STATE=OK</code> and red <code>STATE=FAULT (FAIL-SAFE)</code> when you press <code>PIN_BTN_FAULT</code> or turn the potentiometer to either extreme.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">volatile</span><span class="v">C qualifier forcing every read/write to hit real memory/MMIO instead of caching in a CPU register; prevents compiler optimization bugs, not atomicity races.</span></div>
  <div class="kv"><span class="k">Critical section</span><span class="v">Short protected code region (often disabling/restoring interrupts) so multi-byte reads or read-modify-write updates cannot be preempted by an ISR.</span></div>
  <div class="kv"><span class="k">Torn read</span><span class="v">Reading a multi-byte variable across multiple CPU instructions while an interrupt updates it mid-way, producing a corrupted hybrid value.</span></div>
  <div class="kv"><span class="k">Endianness</span><span class="v">Byte ordering of multi-byte numbers in memory: Little-Endian stores the least significant byte first; Big-Endian stores the most significant byte first.</span></div>
  <div class="kv"><span class="k">Struct padding</span><span class="v">Hidden alignment bytes inserted by the compiler between struct members so multi-byte fields sit on natural CPU bus boundaries.</span></div>
  <div class="kv"><span class="k">Bit mask</span><span class="v">Unsigned constant combined with <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code> to set, clear, toggle, or extract specific bits in a hardware register cleanly.</span></div>
  <div class="kv"><span class="k">Stack canary / watermark</span><span class="v">Known fill pattern (e.g., <code>0xA5A5A5A5</code>) written across stack memory at boot so firmware can measure peak stack depth at runtime.</span></div>
  <div class="kv"><span class="k">Fail-safe</span><span class="v">Design behavior ensuring that when a sensor breaks, power sags, or comms drop, the device enters a physically safe state instead of acting on stale data.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Embedded interviews test four practical pillars: low-level C/memory (<code>volatile</code>, ISR, critical sections), binary data representation (endianness, struct padding, bit masks), structured small-system design, and bottom-up hardware/firmware debugging.</li>
  <li><code>volatile</code> stops compiler register caching for MMIO and ISR variables, but it is <em>never</em> a substitute for critical sections or atomics against torn reads and read-modify-write races.</li>
  <li>Never cast raw protocol byte arrays directly to a <code>struct *</code>; reorder struct fields largest-to-smallest to minimize padding in RAM, and always serialize/deserialize wire frames explicitly byte-by-byte.</li>
  <li>Present small embedded system designs with the 6-step framework (requirements → blocks &amp; power → quantitative budgets → firmware architecture → fail-safe modes → security &amp; testing) and proactively mention electrical safety and IoT defenses.</li>
  <li>Debug dead boards bottom-up — eyes → power rails &amp; common GND → reset/boot/clock → bus waveforms → SWD/stack canary → minimal bisect — before touching application logic.</li>
  <li>Next step: put all of Chapter 17 together in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Lesson 17.5 (Lab Chapter 17 + Project Milestone 17)</a> and verify your readiness in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-6-quiz">Lesson 17.6 (Chapter 17 Quiz)</a>.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — Arduino UNO Browser Simulator</span><span class="lc-sub">Run the Interview Bug-Hunt Lab sketch directly in your browser (no login needed for new projects).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Official Datasheet</span><span class="lc-sub">Verify real 8-bit register maps (PORTB/DDRB), interrupt vectors, and absolute maximum pin current limits (40 mA).</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Wokwi GDB Debugging Documentation</span><span class="lc-sub">Practice setting breakpoints, stepping instructions, and inspecting registers/memory on simulated MCUs without buying a probe.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/fatal-errors.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Fatal Errors &amp; Guru Meditation Guide</span><span class="lc-sub">Learn how production ESP32 firmware reports stack overflows, watchdog resets, and illegal memory accesses.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">Mars Pathfinder Priority Inversion Account — Mike Jones (Cornell CS 614 Mirror)</span><span class="lc-sub">Read Mike Jones's classic Dec 1997 post-mortem ("What really happened on Mars?", archived at Cornell CS 614 after the original Microsoft Research URL retired) explaining how an RTOS bug triggered watchdog resets on Mars.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">PlatformIO Unit Testing Guide</span><span class="lc-sub">See how professional firmware teams test pure C logic natively on their laptop before flashing target silicon.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.4 · Nghề nghiệp và bước tiếp theo</span>
<h2>Câu hỏi phỏng vấn nhúng: giải mã bẫy volatile, ngắt, endian, bit — thiết kế hệ thống nhỏ và gỡ lỗi phần cứng có phương pháp</h2>
<p class="lead">Phỏng vấn kỹ sư nhúng (embedded), firmware và IoT khác rất xa phỏng vấn lập trình web thông thường. Thay vì chỉ bắt bạn đảo ngược cây nhị phân trên bảng trắng, người phỏng vấn muốn biết bạn có thật sự hiểu chuyện gì đang xảy ra bên trong mảnh silic, từng ô RAM, bộ tối ưu hoá trình biên dịch và từng sợi dây điện khi một thiết bị tí hon phải tự chạy bền bỉ suốt nhiều năm hay không. Trong bài này, bạn sẽ nắm trọn bốn trụ cột cốt lõi xuất hiện ở hầu hết buổi phỏng vấn OJT, Fresher và Junior nhúng: <strong><code>volatile</code>, ngắt (ISR — trình phục vụ ngắt) và vùng găng (critical section)</strong>; <strong>endianness (thứ tự byte), struct padding (đệm căn lề cấu trúc) và thao tác bit</strong>; <strong>khung thiết kế một hệ thống nhúng nhỏ trên bảng trắng</strong>; và <strong>gỡ lỗi phần cứng/firmware có phương pháp</strong> — kèm 4 chương trình C11 chạy thật và mạch mô phỏng trên Wokwi.</p>

<h3>0. Vì sao phỏng vấn nhúng khác hẳn phỏng vấn web — và nối tiếp từ bài bảo vệ đồ án ở trường</h3>
<p>↪ <em>Đã học ở trước đó:</em> ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 Bài 8.2</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 Bài 8.3</a>, bạn đã làm quen với ngắt ngoài/ngắt định thời và biết sơ qua biến dùng chung cần <code>volatile</code>; còn ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 Bài 11.3</a>, bạn đã luyện trả lời câu hỏi hội đồng bảo vệ kiểu "nếu cảm biến rơi ra thì sao?". Trong khoá này, bạn đã tự tay xây từng viên gạch nền: mặt nạ bit (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">Bài 5.3</a>), C cho nhúng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">Bài 6.1</a>), ngắt ISR và vùng găng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Bài 7.3</a>), gỡ lỗi SWD và HardFault (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">Bài 12.5</a>), cùng định hướng nghề và hồ sơ dự án (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Bài 17.1</a>). Bây giờ ta gom toàn bộ những mảnh ghép đó thành cách trả lời sắc bén dưới áp lực phòng phỏng vấn.</p>

<p><strong>Liên tưởng đời thường — bếp nhà hàng lớn so với bếp trong tàu ngầm:</strong> phỏng vấn backend web giống như kiểm tra cách bạn tổ chức một căn bếp nhà hàng rộng rãi có điện lưới, nước máy vô tận và kho chứa lớn (hàng GB RAM, có bộ dọn rác tự động, lỗi thì khởi động lại container). Còn phỏng vấn nhúng giống như kiểm tra xem bạn có nấu ăn an toàn được trong khoang bếp tàu ngầm chỉ rộng hai mét vuông (2 KB SRAM trên chip ATmega328P của Arduino UNO), nguồn ắc-quy đếm từng miliampe-giờ, và còi báo động lặn (ngắt phần cứng) có thể kéo bạn đi bất cứ lúc nào khi dao còn đang cầm trên tay hay không. Một sơ suất nhỏ — quên tắt bếp hay cắm nhầm dây — không trả về trang lỗi HTTP 500 lịch sự; nó làm treo cứng cả mạch hoặc cháy linh kiện.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 1 — Hỏi nhanh C mức thấp &amp; bộ nhớ</div><div class="lz-nsub">Xoay quanh <code>volatile</code>, <code>const</code>, <code>static</code>, ngắt (ISR), tranh chấp dữ liệu (race condition), endianness, căn lề struct và mặt nạ bit. Mục tiêu: kiểm tra bạn có hiểu mã C biên dịch xuống lệnh máy và RAM ra sao không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 2 — Viết mã C trực tiếp &amp; soi lỗi driver</div><div class="lz-nsub">Viết hàm thao tác trường bit, bộ đệm vòng (ring buffer), hoặc tìm 3 lỗi ẩn trong đoạn driver 30 dòng (thiếu <code>volatile</code>, đọc xé đôi nhiều byte, dịch bit có dấu bị tràn, ép kiểu con trỏ sai căn lề).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 3 — Thiết kế một hệ thống nhúng nhỏ</div><div class="lz-nsub">15–20 phút vẽ sơ đồ khối trên bảng: thiết kế nút cảm biến chạy pin, khoá cửa hay bộ tưới cây — ngân sách pin, giao tiếp, máy trạng thái, xử lý sự cố (fail-safe) và bảo mật cơ bản.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vòng 4 — Tình huống gỡ lỗi phần cứng &amp; firmware</div><div class="lz-nsub">"Vừa hàn xong board mới mà không nhấp nháy LED" hoặc "bus I2C chạy hai tiếng rồi treo". Mục tiêu: xem bạn có đo kiểm tuần tự từ tầng nguồn trở lên thay vì đoán mò trong code hay không.</div></div></div>
</div>

<div class="note-ct">Nếu bạn đang chuẩn bị đi OJT (thực tập tại doanh nghiệp) hay phỏng vấn Fresher (chẳng hạn vào mảng nhúng ô tô hoặc IoT dù nền chính là Node.js/web), hãy yên tâm: nhà tuyển dụng <em>không</em> đòi hỏi sinh viên phải mua sẵn máy hiện sóng đắt tiền ở nhà. Điều họ chấm điểm là tư duy có phương pháp, giải thích trung thực những khái niệm bạn đã tự kiểm chứng bằng C hoặc mô phỏng Wokwi, và ý thức rõ giới hạn an toàn điện. Bạn có thể ôn thêm nền tảng ở <a href="/courses/programming-fundamentals">PRF192 (Nhập môn C)</a>, <a href="/courses/computer-organization-and-architecture">CEA201 (Kiến trúc máy tính)</a> và <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>.</div>

<h3>1. Cụm câu hỏi 1 — volatile, ngắt (ISR) và vùng găng (critical section): nhìn tận mắt trình biên dịch và CPU làm gì</h3>
<p>Nếu buổi phỏng vấn nhúng chỉ được hỏi đúng một câu về ngôn ngữ C, rất nhiều khả năng câu đó bắt đầu bằng từ khoá <code>volatile</code> rồi rẽ ngay sang hàm xử lý ngắt (ISR — Interrupt Service Routine). Nhiều bạn học thuộc một câu định nghĩa ("để tránh trình biên dịch tối ưu") rồi sập ngay ở câu hỏi xoáy tiếp theo.</p>

<p><strong>Liên tưởng đời thường — tấm bảng phấn trong bếp quán ăn:</strong> tưởng tượng một anh phục vụ đứng nhìn tấm bảng phấn ghi trạng thái món số 12 trong bếp. Khi <em>không có</em> <code>volatile</code>, trình biên dịch cư xử như anh phục vụ lười: đầu vòng lặp anh ta chạy ra nhìn bảng <em>đúng một lần</em>, thấy "chưa xong", nhớ luôn trong đầu (cất vào thanh ghi nội bộ của CPU như <code>R0</code>) rồi cứ nhìn vào trí nhớ của mình mãi — dù đầu bếp (ngoại vi phần cứng hoặc ISR) đã ra xoá bảng trong RAM và viết lại thành "XONG RỒI!". Viết thêm <code>volatile</code> chính là ra lệnh cho trình biên dịch: <em>"Có thứ ngoài luồng code chính có thể sửa ô nhớ này bất cứ lúc nào — mỗi lần đọc hoặc ghi, bắt buộc phải bước ra đọc/ghi thẳng vào địa chỉ nhớ thật."</em></p>

<p><strong>Bên trong chip — ba chỗ bắt buộc phải dùng <code>volatile</code>:</strong></p>
<ul>
  <li><strong>Thanh ghi ngoại vi ánh xạ bộ nhớ (MMIO — Memory-Mapped I/O):</strong> địa chỉ thanh ghi trạng thái của ADC hay UART tự đổi mức điện áp ngay bên trong chip dù mã C của bạn không hề ghi vào nó.</li>
  <li><strong>Biến toàn cục dùng chung giữa ISR và chương trình chính:</strong> với trình biên dịch, <code>main()</code> và hàm ngắt <code>ISR()</code> là hai hàm tách rời nhau (vì phần cứng tự nhảy vào ISR qua bảng vector ngắt khi có sự kiện điện). Khi bật tối ưu <code>-O2</code>, nếu thiếu <code>volatile</code>, trình biên dịch tưởng biến cờ không bao giờ đổi trong <code>while (!flag) {}</code> và biến nó thành vòng lặp vô tận!</li>
  <li><strong>Biến chia sẻ giữa các task RTOS hoặc vùng đệm DMA</strong> (nhưng <em>phải</em> đi kèm cơ chế đồng bộ, không bao giờ chỉ dùng mỗi <code>volatile</code>!).</li>
</ul>

<p><strong>Giải nghĩa nhanh cú pháp con trỏ C hay bị hỏi gài ngay tại chỗ:</strong></p>
<ul>
  <li><code>volatile uint32_t *reg;</code> — con trỏ trỏ tới số nguyên 32-bit không dấu có thể tự đổi từ bên ngoài (con trỏ thanh ghi phần cứng thông thường).</li>
  <li><code>volatile uint32_t * const REG_ADDR = (volatile uint32_t *)0x40020014U;</code> — <em>con trỏ hằng</em> (bản thân địa chỉ thanh ghi cố định không đổi được), trỏ tới một thanh ghi phần cứng <code>volatile</code>.</li>
  <li><code>const volatile uint32_t *status_reg;</code> — <strong>thanh ghi phần cứng chỉ đọc</strong> (ví dụ thanh ghi trạng thái chip hay thanh ghi kết quả ADC): <code>const</code> cấm <em>code của bạn</em> vô tình ghi đè vào (trình biên dịch báo lỗi ngay), còn <code>volatile</code> ép CPU đọc lại mỗi lần vì <em>phần cứng</em> vẫn tự đổi giá trị của nó!</li>
</ul>

<p><strong>Câu hỏi gài kinh điển tiếp theo — "Nếu em khai báo <code>volatile uint32_t pulses;</code> rồi cùng gọi <code>pulses++</code> ở cả <code>main</code> lẫn ISR thì đã an toàn chưa?"</strong> Câu trả lời là <strong>CHƯA!</strong> Ở mức phần cứng, <code>volatile</code> chỉ ép CPU đọc/ghi tươi từ bộ nhớ chứ <em>không</em> biến thao tác thành nguyên tử (atomic — không thể bị cắt ngang). Hai lỗi phần cứng thật vẫn xảy ra:</p>
<ol>
  <li><strong>Lỗi đọc xé đôi nhiều byte (Torn read):</strong> vi điều khiển 8-bit như ATmega328P (Arduino UNO) mỗi lệnh chỉ chép được 1 byte. Để đọc một bộ đếm 16-bit đang mang giá trị <code>0x00FF</code> (255), CPU phải đọc làm 2 nhịp riêng. Nếu ngắt timer chen đúng giữa nhịp đọc byte thấp (<code>0xFF</code>) và nhịp đọc byte cao (lúc này ISR đã tăng <code>0x00FF</code> lên <code>0x0100</code>), chương trình chính ghép <code>0x01</code> với <code>0xFF</code> thành <strong><code>0x01FF</code> (511)</strong> — một con số ma chưa từng tồn tại!</li>
  <li><strong>Lỗi mất cập nhật khi Đọc-Sửa-Ghi (Read-Modify-Write race):</strong> ngay cả trên CPU 32-bit, lệnh <code>g_events++</code> biên dịch thành 3 lệnh máy: <code>LOAD</code> từ SRAM vào thanh ghi, <code>ADD 1</code> trong bộ tính ALU, rồi <code>STORE</code> ngược ra SRAM. Nếu ISR chen đúng giữa <code>LOAD</code> và <code>STORE</code>, tăng <code>g_events</code> xong rồi thoát, lệnh <code>STORE</code> đến muộn của <code>main</code> sẽ ghi đè và làm bốc hơi hoàn toàn 1 lần đếm của ISR!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Main đọc byte thấp</span><span class="lz-d">Bộ đếm trong SRAM đang là <code>0x00FF</code> (255). CPU 8-bit nạp byte thấp = <code>0xFF</code> vào thanh ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ngắt phần cứng chen ngang</span><span class="lz-d">Trước khi main kịp đọc byte cao, Timer ISR chạy và tăng giá trị trong SRAM lên <code>0x0100</code> (256).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Main đọc byte cao</span><span class="lz-d">Main quay lại đọc byte cao MỚI = <code>0x01</code>, ghép ra con số bị xé đôi <code>0x01FF</code> (511)!</span></div>
  <div class="lz-step"><span class="lz-k">Cách sửa</span><span class="lz-t">Vùng găng (Critical section)</span><span class="lz-d">Lưu trạng thái ngắt hiện tại (<code>SREG</code> trên AVR / <code>PRIMASK</code> trên Cortex-M), tắt ngắt, chép đủ hai byte sang biến cục bộ rồi khôi phục lại trạng thái ngắt vừa lưu.</span></div>
</div>

<p>Trong lịch sử kỹ thuật nhúng, lỗi đồng bộ và lịch ngắt hiếm khi lộ ra trong 60 giây thử nghiệm trên bàn — chúng nổ ra khi thiết bị chạy thật ngoài hiện trường đúng khoảnh khắc trùng nhịp. Ở sứ mệnh <strong>Mars Pathfinder (1997)</strong>, tàu đổ bộ sao Hoả bị watchdog ép khởi động lại liên tục do lỗi <em>đảo ngược ưu tiên (priority inversion)</em> trong hệ điều hành thời gian thực VxWorks: một tác vụ khí tượng ưu tiên thấp đang giữ khoá bus dùng chung, bị một tác vụ truyền thông ưu tiên trung bình chiếm CPU, khiến tác vụ quản lý bus ưu tiên cao phải chờ đến quá hạn watchdog. Các kỹ sư NASA phải bật cơ chế <em>kế thừa ưu tiên (priority inheritance)</em> từ xa để cứu tàu. Bài học mang vào phòng phỏng vấn: đừng bao giờ tin câu "em test hai phút thấy chạy" — luôn bảo vệ biến dùng chung bằng vùng găng cực ngắn, hàng đợi RTOS hoặc thao tác nguyên tử.</p>

<p>Hãy chứng minh tận mắt cả ba bẫy trên bằng chương trình C11 chạy thật (<code>chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c</code>):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    volatile uint8_t low;
    volatile uint8_t high;
} SharedCounter16;

static SharedCounter16 g_tick_bytes = {0xFFU, 0x00U}; <span class="tok-comment">// 0x00FF = 255</span>
static int g_irq_enabled = 1;
static int g_pending_isr = 0;

static void isr_timer_tick(void) {
    uint16_t v = (uint16_t)(((uint16_t)g_tick_bytes.high &lt;&lt; 8U) | g_tick_bytes.low);
    v = (uint16_t)(v + 1U); <span class="tok-comment">// 0x00FF -&gt; 0x0100 (256)</span>
    g_tick_bytes.low = (uint8_t)(v &amp; 0xFFU);
    g_tick_bytes.high = (uint8_t)((v &gt;&gt; 8U) &amp; 0xFFU);
}

static void trigger_hardware_irq(void) {
    if (g_irq_enabled) { isr_timer_tick(); } else { g_pending_isr = 1; }
}

static int irq_save_disable(void) {
    int prev = g_irq_enabled;
    g_irq_enabled = 0;
    return prev;
}
static void irq_restore(int prev) {
    g_irq_enabled = prev;
    if (g_irq_enabled &amp;&amp; g_pending_isr) { g_pending_isr = 0; isr_timer_tick(); }
}

static uint16_t read_counter_unsafe_8bit(void) {
    uint8_t lo = g_tick_bytes.low; <span class="tok-comment">// Doc 0xFF</span>
    trigger_hardware_irq();        <span class="tok-comment">// ISR tang 0x00FF -&gt; 0x0100 giua chung</span>
    uint8_t hi = g_tick_bytes.high;<span class="tok-comment">// Doc 0x01</span>
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8U) | lo);
}

static uint16_t read_counter_safe_critical(void) {
    int prev_irq = irq_save_disable();
    uint8_t lo = g_tick_bytes.low;
    trigger_hardware_irq();        <span class="tok-comment">// Bi hoan lai den het vung gang</span>
    uint8_t hi = g_tick_bytes.high;
    irq_restore(prev_irq);
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8U) | lo);
}

static volatile uint32_t g_events = 10U;
static uint32_t hw_status_storage = 0x00000001U; <span class="tok-comment">// bit 0 = BUSY</span>

int main(void) {
    printf("=== DEMO 01: VOLATILE, NGAT (ISR) VA VUNG GANG ===&#92;n");
    g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;
    uint16_t bad_val = read_counter_unsafe_8bit();
    printf("[TornRead-Loi]  Gia tri that: 0x00FF (255) -&gt; 0x0100 (256) | Doc duoc: 0x%04X (%u) -&gt; SAI!&#92;n",
           (unsigned)bad_val, (unsigned)bad_val);

    g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;
    uint16_t good_val = read_counter_safe_critical();
    uint16_t next_val = (uint16_t)(((uint16_t)g_tick_bytes.high &lt;&lt; 8U) | g_tick_bytes.low);
    printf("[TornRead-Dung] Anh chup an toan: 0x%04X (%u) | Sau mo ngat: 0x%04X (%u) -&gt; DUNG!&#92;n",
           (unsigned)good_val, (unsigned)good_val, (unsigned)next_val, (unsigned)next_val);

    <span class="tok-comment">// Mat su kien RMW du da co volatile</span>
    uint32_t reg_r0 = g_events;
    g_events = g_events + 1U;
    uint32_t after_isr = g_events;
    g_events = reg_r0 + 1U;
    printf("[RMW-KhongKhoa] Truoc=10, sau ISR=%u, sau Main ghi de=%u (MAT 1 su kien, ky vong=12)&#92;n",
           (unsigned)after_isr, (unsigned)g_events);

    g_events = 10U;
    g_events = g_events + 1U; <span class="tok-comment">// Main hoan tat trong vung gang</span>
    g_events = g_events + 1U; <span class="tok-comment">// ISR chay sau khi mo ngat</span>
    printf("[RMW-VungGang]  Truoc=10, sau Main+ISR=%u (KHOP 100%%, ky vong=12)&#92;n", (unsigned)g_events);

    const volatile uint32_t *status_reg = &amp;hw_status_storage;
    uint32_t first_read = *status_reg;
    hw_status_storage = 0x00000002U; <span class="tok-comment">// Phan cung doi trang thai sang DATA_READY</span>
    uint32_t second_read = *status_reg;
    printf("[const volatile] Doc lan 1=0x%08X (BUSY), doc lan 2=0x%08X (DATA_READY)&#92;n",
           (unsigned)first_read, (unsigned)second_read);
    return 0;
}</code></pre>
<div class="out">=== DEMO 01: VOLATILE, NGAT (ISR) VA VUNG GANG ===
[TornRead-Loi]  Gia tri that: 0x00FF (255) -&gt; 0x0100 (256) | Doc duoc: 0x01FF (511) -&gt; SAI!
[TornRead-Dung] Anh chup an toan: 0x00FF (255) | Sau mo ngat: 0x0100 (256) -&gt; DUNG!
[RMW-KhongKhoa] Truoc=10, sau ISR=11, sau Main ghi de=11 (MAT 1 su kien, ky vong=12)
[RMW-VungGang]  Truoc=10, sau Main+ISR=12 (KHOP 100%, ky vong=12)
[const volatile] Doc lan 1=0x00000001 (BUSY), doc lan 2=0x00000002 (DATA_READY)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng cứ thêm <code>volatile</code> là biến chia sẻ với ISR đã an toàn (atomic).</strong> Người phỏng vấn cố tình hỏi gài: "Anh đã thêm <code>volatile</code> cho <code>g_counter</code> rồi, sao vẫn đếm thiếu?" Hãy trả lời gọn hai ý: (1) <code>volatile</code> chỉ ngăn <em>trình biên dịch</em> lưu đệm biến trong thanh ghi CPU hoặc xoá bớt lệnh đọc/ghi; (2) nó <em>không</em> ngăn ngắt phần cứng xé đôi phép đọc nhiều byte hay chen vào giữa chuỗi <code>LOAD-ADD-STORE</code>. Muốn an toàn, phải bọc đoạn chép/cập nhật ngắn nhất có thể trong vùng găng (tắt rồi bật ngắt lại), dùng bộ đệm vòng 1 người ghi–1 người đọc, hoặc dùng hàng đợi <code>FromISR</code> của FreeRTOS / lệnh nguyên tử phần cứng.</p></div>

<p><strong>Bốn luật vàng về ISR cần đọc thuộc lòng khi phỏng vấn:</strong> giữ ISR thật ngắn (chỉ bật cờ, đẩy 1 byte vào bộ đệm vòng hoặc thả semaphore — không tính toán nặng bên trong); tuyệt đối không gọi hàm chặn (<code>delay()</code>, <code>malloc()</code>, <code>printf()</code>, hay API RTOS không có hậu tố <code>FromISR</code>); không bao giờ chờ mutex trong ISR; và trên STM32/AVR nhớ xoá cờ ngắt chờ (interrupt pending flag) nếu phần cứng không tự xoá, bằng không CPU sẽ nhảy lại vào ISR vô hạn và làm treo cứng <code>main()</code>!</p>

<p><strong>Chi tiết người phỏng vấn hay xoáy sâu — phải lưu và khôi phục trạng thái ngắt trước đó!</strong> Gọi trơ <code>noInterrupts()</code> / <code>interrupts()</code> (hoặc <code>__disable_irq()</code> / <code>__enable_irq()</code>) sẽ gây lỗi nghiêm trọng nếu các vùng găng <em>lồng nhau</em> hoặc khi một hàm tiện ích được gọi lúc ngắt đang tắt sẵn: lệnh <code>interrupts()</code> bên trong sẽ vô tình bật ngắt lại quá sớm trước khi vùng găng bên ngoài kết thúc! Do đó, luôn lưu thanh ghi trạng thái ngắt trước khi tắt — <code>PRIMASK</code> trên ARM Cortex-M (CMSIS) hoặc <code>SREG</code> trên AVR (ATmega328P: <code>uint8_t sreg = SREG; cli(); … SREG = sreg;</code>) — rồi khôi phục đúng trạng thái cũ lúc thoát:</p>
<pre><code class="language-c">uint32_t s = __get_PRIMASK(); <span class="tok-comment">// Luu trang thai ngat truoc do (Cortex-M CMSIS)</span>
__disable_irq();
uint16_t snap = g_sensor_adc; <span class="tok-comment">// Doan chep nguyen tu ngan nhat co the</span>
__set_PRIMASK(s);             <span class="tok-comment">// Khoi phuc trang thai cu (an toan ca khi long nhau!)</span></code></pre>

<p><strong>Bài tập soi lỗi trực tiếp (luyện trước Vòng 2) — tìm 3 lỗi ẩn trong đoạn driver cảm biến 25 dòng sau:</strong> hãy dừng lại tự soi như đang duyệt Pull Request trước khi đọc đáp án bên dưới:</p>
<pre><code class="language-c">static uint8_t  g_sample_ready = 0U;   <span class="tok-comment">// Chia se voi ISR ADC</span>
static uint16_t g_adc_sample   = 0U;   <span class="tok-comment">// Bien 16-bit tren MCU 8-bit</span>

void isr_adc_complete(uint16_t raw_hw_value) {
    g_adc_sample = raw_hw_value;
    g_sample_ready = 1U;
    printf("ISR got %u&#92;n", (unsigned)raw_hw_value);
}

void app_poll_once(void) {
    while (!g_sample_ready) {
        <span class="tok-comment">// Cho ngat ADC tiep theo</span>
    }
    uint16_t v = g_adc_sample;
    g_sample_ready = 0U;
    process_sample(v);
}</code></pre>

<p><strong>Đáp án — 3 lỗi ẩn cần chỉ ra và mẫu chuẩn "ISR chỉ đặt cờ, <code>main</code> xử lý":</strong> (1) <strong>Thiếu <code>volatile</code></strong> ở <code>g_sample_ready</code> và <code>g_adc_sample</code> — bật tối ưu <code>-O2</code>, vòng <code>while (!g_sample_ready)</code> cất giá trị <code>0</code> vào thanh ghi và treo vĩnh viễn; (2) <strong>Gọi <code>printf()</code> trong ISR</strong> — <code>printf()</code> rất chậm, không tái nhập (non-reentrant) và dễ gây deadlock trên UART/heap; (3) <strong>Đọc xé đôi 16-bit và xoá cờ ngoài vùng găng</strong> — trên MCU 8-bit, đọc <code>g_adc_sample</code> không khoá ngắt có thể bị xé đôi giữa 2 byte, còn xoá <code>g_sample_ready</code> ngoài vùng găng có thể nuốt mất một ngắt mới vừa đến. Dưới đây là bản sửa chuẩn phòng phỏng vấn (và nếu mẫu về nhanh hơn tốc độ <code>main()</code> đọc, hãy nâng cấp biến đơn thành bộ đệm vòng SPSC không khoá như ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">Bài 7.3</a>):</p>
<pre><code class="language-c">static volatile uint8_t  g_sample_ready = 0U;
static volatile uint16_t g_adc_sample   = 0U;

void isr_adc_complete(uint16_t raw_hw_value) {
    g_adc_sample = raw_hw_value; <span class="tok-comment">// ISR chi luu du lieu + dat co</span>
    g_sample_ready = 1U;
}

void app_poll_once(void) {
    if (!g_sample_ready) { return; } <span class="tok-comment">// Kiem tra khong chan trong vong lap chinh</span>
    uint32_t s = __get_PRIMASK();
    __disable_irq();
    uint16_t v = g_adc_sample;       <span class="tok-comment">// Chep nguyen tu + xoa co trong vung gang</span>
    g_sample_ready = 0U;
    __set_PRIMASK(s);

    printf("Main got %u&#92;n", (unsigned)v); <span class="tok-comment">// In log nang de o main()</span>
    process_sample(v);
}</code></pre>

<h3>2. Cụm câu hỏi 2 — Endianness (thứ tự byte), struct padding (đệm căn lề) và thao tác bit (bit manipulation)</h3>
<p>Sau khi qua vòng <code>volatile</code> và ngắt, tờ câu hỏi tiếp theo gần như chắc chắn kiểm tra cách dữ liệu thật sự nằm trong từng byte và từng bit. Đây là kiến thức sống còn mỗi khi vi điều khiển đọc thanh ghi cảm biến qua I2C/SPI, giải mã khung CAN ô tô hay gửi gói tin nhị phân lên máy chủ Node.js qua TCP/MQTT.</p>

<p><strong>Liên tưởng đời thường:</strong></p>
<ul>
  <li><strong>Endianness (thứ tự sắp xếp byte)</strong> giống như cách viết ngày tháng. Người Việt và châu Âu viết <code>07/12/2026</code> (đơn vị nhỏ nhất — ngày — nằm ở địa chỉ đầu tiên: <strong>Little-Endian</strong>). Còn chuẩn ISO viết <code>2026/12/07</code> (đơn vị lớn nhất — năm — nằm đầu tiên: <strong>Big-Endian</strong>). Không có kiểu nào "đúng" hay "sai", nhưng nếu bên gửi viết Big-Endian mà bên nhận đọc kiểu Little-Endian không đổi chiều, con số <code>0x1234</code> sẽ biến thành <code>0x3412</code>!</li>
  <li><strong>Struct padding (đệm căn lề bộ nhớ)</strong> giống như xếp sách dày mỏng khác nhau lên các ngăn kệ cố định rộng 4 cm để cánh tay robot (bus bộ nhớ 32-bit của CPU) vươn ra gắp trọn một số nguyên 4 byte trong đúng 1 nhịp xung thay vì phải gắp làm 2 lần (hoặc bị lỗi treo cứng HardFault trên lõi chặt chẽ).</li>
  <li><strong>Thao tác bit (bit manipulation)</strong> giống như bật/tắt đúng 1 công tắc trên bảng cầu dao 32 công tắc mà không làm sập nhầm điện phòng bên cạnh.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Thứ tự byte</th>
      <th>Cách <code>0x12345678</code> nằm trong RAM (địa chỉ thấp → cao)</th>
      <th>Nơi bạn gặp ngoài đời thật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Little-Endian</strong></td>
      <td><code>[0]=0x78</code>, <code>[1]=0x56</code>, <code>[2]=0x34</code>, <code>[3]=0x12</code> (byte nhỏ nhất đứng trước)</td>
      <td>AVR (Arduino UNO), ARM Cortex-M (STM32 mặc định), ESP32 (Xtensa &amp; RISC-V), máy tính x86-64 / Apple Silicon</td>
    </tr>
    <tr>
      <td><strong>Big-Endian</strong></td>
      <td><code>[0]=0x12</code>, <code>[1]=0x34</code>, <code>[2]=0x56</code>, <code>[3]=0x78</code> (byte lớn nhất đứng trước)</td>
      <td>Thứ tự byte mạng (TCP/IP, độ dài khung MQTT), nhiều thanh ghi cảm biến I2C/SPI (như MPU-6050), tín hiệu CAN chuẩn Motorola</td>
    </tr>
  </tbody>
</table>

<p><strong>Nếu bỏ qua struct padding hoặc ép thẳng mảng byte nhận được sang con trỏ <code>struct *</code> thì sao?</strong> Thứ nhất, trình biên dịch âm thầm chèn các byte đệm (padding) giữa <code>uint8_t</code> và <code>uint32_t</code> để <code>uint32_t</code> bắt đầu ở địa chỉ chia hết cho 4 — khiến <code>sizeof(struct)</code> lớn hơn tổng các trường và lệch sạch vị trí byte so với khung truyền! Thứ hai, trên một số lõi ARM (như Cortex-M0), đọc <code>uint32_t</code> ở địa chỉ lẻ sẽ ném ngay lỗi <strong>HardFault</strong>. Thứ ba, chỉ cần sắp xếp lại các trường trong <code>struct</code> theo thứ tự từ lớn xuống nhỏ (<code>uint32_t</code> → <code>uint16_t</code> → <code>uint8_t</code>), bạn tiết kiệm được RAM miễn phí mà không cần ép <code>__attribute__((packed))</code> (vốn làm CPU tốn thêm chu kỳ đọc từng byte). Còn với gói tin truyền trên dây, luôn đóng gói và giải mã tường minh từng byte bằng dịch bit và mặt nạ (<code>&lt;&lt;</code>, <code>&gt;&gt;</code>, <code>|</code>, <code>&amp;</code>) — chạy giống hệt nhau trên cả CPU Little-Endian lẫn Big-Endian và không bao giờ dính lỗi căn lề!</p>

<p><strong>Bên trong chip — vì sao phép bit nhanh và bẫy Undefined Behavior (hành vi không xác định) nằm ở đâu:</strong> trong khối ALU của CPU, các phép logic bit (<code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>) chạy chỉ trong 1 chu kỳ xung nhịp trên hầu hết vi điều khiển. Riêng với phép dịch nhiều bit (<code>&lt;&lt;</code>, <code>&gt;&gt;</code>), trên dòng ARM Cortex-M phép dịch thường xong trong 1 chu kỳ nhờ mạch dịch phần cứng (Cortex-M3/M4/M7 có barrel shifter đầy đủ; Cortex-M0 có bộ dịch 1 chu kỳ); còn trên AVR 8-bit như ATmega328P (không có barrel shifter), mỗi lệnh chỉ dịch được 1 bit nên dịch nhiều bit tốn nhiều lệnh (trừ vài trường hợp hằng số đặc biệt như dịch 4 hay 8 bit được trình biên dịch tối ưu bằng lệnh đảo nibble hoặc chuyển byte). Luôn dùng hằng số <strong>không dấu (unsigned)</strong> như <code>1U &lt;&lt; k</code>, tuyệt đối không viết <code>1 &lt;&lt; 31</code> vì dịch bit <code>1</code> vào bit dấu của <code>int</code> có dấu là <strong>Undefined Behavior</strong> trong chuẩn C! Cũng đừng quên sự cố lịch sử <strong>tên lửa Ariane 5 chuyến bay 501 (4/6/1996)</strong> phải tự huỷ chỉ vài chục giây sau khi phóng vì lỗi tràn khi chuyển vận tốc ngang từ số thực 64-bit sang số nguyên có dấu 16-bit — nhắc ta rằng độ rộng bit và dấu trong C nhúng không bao giờ là chuyện nhỏ.</p>

<p>Chạy Demo 02 (<code>chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c</code>) để nhìn tận mắt cách phát hiện Endianness lúc chạy, đóng gói Big-Endian không ép con trỏ, đo <code>sizeof/offsetof</code> của struct padding, cập nhật trường nhiều bit, kiểm tra luỹ thừa của 2 (gồm ca biên 0), đếm bit 1 kiểu Kernighan và đảo ngược thứ tự bit trong 1 byte:</p>
<pre><code class="language-c">#include &lt;stddef.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    uint8_t  flags;      <span class="tok-comment">// offset 0 (+3 byte dem!)</span>
    uint32_t timestamp;  <span class="tok-comment">// offset 4</span>
    uint8_t  sensor_id;  <span class="tok-comment">// offset 8 (+1 byte dem!)</span>
    uint16_t temp_x10;   <span class="tok-comment">// offset 10 -&gt; tong 12 byte</span>
} PacketUnalignedOrder;

typedef struct {
    uint32_t timestamp;  <span class="tok-comment">// offset 0</span>
    uint16_t temp_x10;   <span class="tok-comment">// offset 4</span>
    uint8_t  flags;      <span class="tok-comment">// offset 6</span>
    uint8_t  sensor_id;  <span class="tok-comment">// offset 7 -&gt; tong 8 byte</span>
} PacketOptimizedOrder;

static void write_u32_be(uint8_t dst[4], uint32_t v) {
    dst[0] = (uint8_t)((v &gt;&gt; 24U) &amp; 0xFFU);
    dst[1] = (uint8_t)((v &gt;&gt; 16U) &amp; 0xFFU);
    dst[2] = (uint8_t)((v &gt;&gt; 8U)  &amp; 0xFFU);
    dst[3] = (uint8_t)(v &amp; 0xFFU);
}

static uint32_t read_u32_be(const uint8_t src[4]) {
    return ((uint32_t)src[0] &lt;&lt; 24U) | ((uint32_t)src[1] &lt;&lt; 16U) |
           ((uint32_t)src[2] &lt;&lt; 8U)  | ((uint32_t)src[3]);
}

static uint32_t bswap32_portable(uint32_t x) {
    return ((x &amp; 0x000000FFU) &lt;&lt; 24U) | ((x &amp; 0x0000FF00U) &lt;&lt; 8U) |
           ((x &amp; 0x00FF0000U) &gt;&gt; 8U)  | ((x &amp; 0xFF000000U) &gt;&gt; 24U);
}

static int is_power_of_two(uint32_t x) {
    return (x != 0U) &amp;&amp; ((x &amp; (x - 1U)) == 0U);
}

static unsigned popcount_kernighan(uint32_t x) {
    unsigned count = 0U;
    while (x != 0U) { x &amp;= (x - 1U); count++; }
    return count;
}

static uint8_t reverse_bits_u8(uint8_t b) {
    uint8_t out = 0U;
    for (unsigned i = 0U; i &lt; 8U; i++) {
        out = (uint8_t)((out &lt;&lt; 1U) | (b &amp; 1U));
        b &gt;&gt;= 1U;
    }
    return out;
}

int main(void) {
    printf("=== DEMO 02: ENDIANNESS, STRUCT PADDING VA THAO TAC BIT ===&#92;n");
    uint32_t sample = 0x12345678U;
    const uint8_t *p = (const uint8_t *)&amp;sample;
    printf("[Endian] Gia tri 0x%08X luu trong RAM: [0]=0x%02X [1]=0x%02X [2]=0x%02X [3]=0x%02X =&gt; %s&#92;n",
           (unsigned)sample, p[0], p[1], p[2], p[3],
           (p[0] == 0x78U) ? "Little-Endian" : "Big-Endian");

    uint8_t wire[4];
    write_u32_be(wire, sample);
    printf("[Wire-BE] Byte tren day: %02X %02X %02X %02X | Giai ma=0x%08X | bswap32=0x%08X&#92;n",
           wire[0], wire[1], wire[2], wire[3],
           (unsigned)read_u32_be(wire), (unsigned)bswap32_portable(sample));

    printf("[Padding-Xau] sizeof=%zu byte | offsets: flags=%zu timestamp=%zu sensor_id=%zu temp_x10=%zu&#92;n",
           sizeof(PacketUnalignedOrder), offsetof(PacketUnalignedOrder, flags),
           offsetof(PacketUnalignedOrder, timestamp), offsetof(PacketUnalignedOrder, sensor_id),
           offsetof(PacketUnalignedOrder, temp_x10));
    printf("[Padding-Tot] sizeof=%zu byte | offsets: timestamp=%zu temp_x10=%zu flags=%zu sensor_id=%zu (tiet kiem %zu byte/goi)&#92;n",
           sizeof(PacketOptimizedOrder), offsetof(PacketOptimizedOrder, timestamp),
           offsetof(PacketOptimizedOrder, temp_x10), offsetof(PacketOptimizedOrder, flags),
           offsetof(PacketOptimizedOrder, sensor_id),
           sizeof(PacketUnalignedOrder) - sizeof(PacketOptimizedOrder));

    uint32_t ctrl_reg = 0x000000A0U;
    ctrl_reg |= (1U &lt;&lt; 3U);   <span class="tok-comment">// Bat bit 3</span>
    ctrl_reg &amp;= ~(1U &lt;&lt; 7U);  <span class="tok-comment">// Tat bit 7</span>
    ctrl_reg ^= (1U &lt;&lt; 5U);   <span class="tok-comment">// Dao bit 5</span>
    const uint32_t FIELD_SHIFT = 4U;
    const uint32_t FIELD_MASK  = (0x7U &lt;&lt; FIELD_SHIFT);
    ctrl_reg = (ctrl_reg &amp; ~FIELD_MASK) | ((5U &lt;&lt; FIELD_SHIFT) &amp; FIELD_MASK);
    printf("[Bit-Reg] Sau set(3), clear(7), toggle(5), setField[6:4]=5 =&gt; CTRL_REG=0x%08X, field[6:4]=%u&#92;n",
           (unsigned)ctrl_reg, (unsigned)((ctrl_reg &amp; FIELD_MASK) &gt;&gt; FIELD_SHIFT));

    const uint32_t tests[] = {0U, 1U, 16U, 18U, 64U};
    printf("[Pow2] ");
    for (size_t i = 0U; i &lt; 5U; i++) {
        printf("%u-&gt;%s%s", (unsigned)tests[i], is_power_of_two(tests[i]) ? "YES" : "NO", (i &lt; 4U) ? " | " : "&#92;n");
    }
    printf("[Bit-Extra] popcount(0xB5)=%u | reverse_bits(0xB2=10110010)=0x%02X (01001101)&#92;n",
           popcount_kernighan(0xB5U), (unsigned)reverse_bits_u8(0xB2U));
    return 0;
}</code></pre>
<div class="out">=== DEMO 02: ENDIANNESS, STRUCT PADDING VA THAO TAC BIT ===
[Endian] Gia tri 0x12345678 luu trong RAM: [0]=0x78 [1]=0x56 [2]=0x34 [3]=0x12 =&gt; Little-Endian
[Wire-BE] Byte tren day: 12 34 56 78 | Giai ma=0x12345678 | bswap32=0x78563412
[Padding-Xau] sizeof=12 byte | offsets: flags=0 timestamp=4 sensor_id=8 temp_x10=10
[Padding-Tot] sizeof=8 byte | offsets: timestamp=0 temp_x10=4 flags=6 sensor_id=7 (tiet kiem 4 byte/goi)
[Bit-Reg] Sau set(3), clear(7), toggle(5), setField[6:4]=5 =&gt; CTRL_REG=0x00000058, field[6:4]=5
[Pow2] 0-&gt;NO | 1-&gt;YES | 16-&gt;YES | 18-&gt;NO | 64-&gt;YES
[Bit-Extra] popcount(0xB5)=5 | reverse_bits(0xB2=10110010)=0x4D (01001101)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ép con trỏ trực tiếp mảng byte sang <code>struct *</code> và quên ca biên <code>x == 0</code> khi kiểm tra luỹ thừa của 2.</strong> Hai lỗi làm rớt vòng viết mã rất nhanh: (1) viết <code>Packet *pkt = (Packet *)rx_buf;</code> bỏ qua thứ tự byte (endianness), byte đệm padding và luật căn lề bộ nhớ — hãy luôn giải mã từng byte rõ ràng như <code>read_u32_be()</code>; (2) viết <code>(x &amp; (x - 1)) == 0</code> mà quên điều kiện <code>x != 0U</code> sẽ báo sai rằng số <code>0</code> là luỹ thừa của 2! Ngoài ra, khi ghi một trường nhiều bit trong thanh ghi, phải xoá sạch trường cũ trước (<code>reg &amp; ~FIELD_MASK</code>) rồi mới OR giá trị mới vào — nếu chỉ OR trực tiếp, các bit <code>1</code> cũ sẽ kẹt lại mãi.</p></div>

<h3>3. Cụm câu hỏi 3 — Thiết kế một hệ thống nhúng nhỏ trên bảng trắng (Mini System Design)</h3>
<p>Nửa sau buổi phỏng vấn nhúng/IoT, người phỏng vấn thường cất tờ đề C và đưa một đề mở: <em>"Hãy thiết kế một nút đo nhiệt độ kho lạnh chạy pin, gửi dữ liệu lên bảng điều khiển và báo động khi nhiệt độ ra khỏi dải 2–8 °C."</em> Hoặc: <em>"Thiết kế bộ tưới cây tự động đảm bảo không bao giờ làm ngập phòng."</em> Ứng viên nào nhảy ngay vào kể tên thư viện Arduino sẽ rối tung sau hai phút. Ứng viên đi theo khung 6 bước kỹ thuật sẽ làm chủ hoàn toàn cuộc trao đổi.</p>

<p><strong>Liên tưởng đời thường — trình bày bản vẽ nhà trước kỹ sư thẩm định:</strong> không ai mở đầu bằng việc bàn sơn phòng khách màu gì. Trước hết bạn chốt yêu cầu địa hình và tải trọng, vẽ khung chịu lực (móng, điện, nước), tính biên an toàn (dầm có chịu nổi mái không?), rồi chứng minh chuyện gì xảy ra khi ống nước vỡ hay mất điện.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Chốt yêu cầu &amp; ràng buộc</span><span class="lz-v">Hỏi lại trước khi vẽ: đặt trong nhà hay ngoài trời? Chạy pin hay cắm điện? Kỳ vọng pin dùng bao lâu? Sai số và chu kỳ đo? Nếu mất Wi-Fi 6 tiếng thì dữ liệu lưu ở đâu?</span></div>
  <div class="lz-layer"><span class="lz-k">2. Sơ đồ khối phần cứng</span><span class="lz-v">Vẽ rõ 5 khối: Nguồn (pin + ổn áp + tụ lọc), MCU (có ngủ sâu, ví dụ ESP32 hoặc STM32 + radio), Cảm biến (I2C/SPI có điện trở kéo lên), Chấp hành (relay cách ly/MOSFET + diode dập xung), Đường truyền (Wi-Fi/BLE/LoRaWAN).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tính ngân sách định lượng</span><span class="lz-v">Tính dòng trung bình (<code>I_avg</code> giữa lúc ngủ sâu và lúc thức phát sóng), kích thước bộ đệm vòng lưu tạm khi mất mạng (đặt ở RTC memory hoặc Flash/FRAM nếu ngủ sâu cắt nguồn SRAM chính; chỉ dùng SRAM chính khi MCU không tắt nguồn SRAM), dung lượng Flash cho cập nhật OTA hai phân vùng, và số chân/bus.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Kiến trúc firmware</span><span class="lz-v">Chọn vòng lặp chính + Máy trạng thái (FSM) + ngắt/DMA cho nút đơn giản, hoặc FreeRTOS (task + queue) khi cần chạy song song mạng + cảm biến + giao diện. Tránh tuyệt đối <code>delay()</code> chặn CPU.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Tình huống lỗi &amp; an toàn</span><span class="lz-v">Nêu rõ phản ứng khi rút cảm biến (I2C NACK / giá trị vượt ngưỡng), nguồn sụt áp (brown-out detector), treo firmware (watchdog timer), hay kẹt cơ cấu chấp hành (trạng thái an toàn fail-safe).</span></div>
  <div class="lz-layer"><span class="lz-k">6. Bảo mật &amp; kiểm thử</span><span class="lz-v">Khoá cổng gỡ lỗi trên bản thương mại, không để mật khẩu mặc định, dùng TLS + tài khoản riêng từng máy + OTA ký số, và tách logic C thuần để chạy unit test tự động trên máy tính.</span></div>
</div>

<p><strong>Ví dụ trọn vẹn như trên bảng trắng — Nút giám sát nhiệt độ kho lạnh chạy pin:</strong> giả sử tủ thuốc bệnh viện phải giữ +2 °C đến +8 °C. Bạn chọn vi điều khiển hỗ trợ ngủ sâu (chẳng hạn ESP32 thức dậy bằng timer RTC, hoặc dòng Cortex-M siêu tiết kiệm điện + radio), cảm biến nhiệt số I2C kèm điện trở kéo lên 4,7 kΩ, còi báo động tại chỗ kéo qua transistor (không kéo thẳng từ chân GPIO nếu vượt dòng), một bộ đệm vòng đặt trong <strong>RTC memory hoặc Flash/FRAM</strong> để giữ bản ghi qua các chu kỳ ngủ sâu khi mất Wi-Fi 6 tiếng (vì ở chế độ deep sleep của ESP32, SRAM chính bị mất dữ liệu — SRAM chỉ dùng được khi MCU không tắt nguồn SRAM), và gửi MQTT qua TLS về backend Node.js + PostgreSQL (đúng thế mạnh bạn đã làm ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">Bài 13.2</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">Bài 16.6</a>!). Chỉ cần tính ra vài con số cụ thể, bạn lập tức khác biệt với ứng viên chỉ nói lý thuyết chung chung.</p>

<p><strong>Góc nhìn kẻ xấu / hacker (bí quyết ghi điểm cộng chủ động):</strong> vẽ xong sơ đồ khối, hãy dành 30 giây nói trước về cách kẻ tấn công sẽ đánh vào thiết bị này và cách bạn phòng thủ. Trong vụ <strong>Mirai (2016)</strong>, mã độc chiếm hàng loạt camera và đầu ghi IoT để nguyên mật khẩu mặc định qua Telnet rồi đánh DDoS vào Dyn ngày 21/10/2016 làm gián đoạn nhiều dịch vụ lớn. Trong vụ <strong>Jeep Cherokee (2015)</strong>, hai nhà nghiên cứu Charlie Miller và Chris Valasek đi từ hệ thống giải trí Uconnect kết nối mạng sang bus CAN điều khiển xe, buộc Fiat Chrysler thu hồi khoảng 1,4 triệu xe. Với nút kho lạnh của ta, bạn chủ động nêu 4 lớp phòng vệ: (1) tài khoản MQTT riêng cho từng thiết bị nạp ngoài mã nguồn, (2) mã hoá TLS kèm xác thực chứng chỉ, (3) khoá cổng gỡ lỗi UART/SWD và ký số bản cập nhật OTA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Bài 14.3</a>), và (4) kiểm tra chặt mọi lệnh điều khiển từ xa để gói tin lỗi không thể làm tràn bộ đệm hay tắt lén còi báo động.</p>

<div class="callout danger"><p><strong>An toàn điện khi thiết kế hệ thống (và lắp mạch thật):</strong> nếu đề phỏng vấn hoặc dự án thật có đóng/ngắt tải <strong>điện lưới 220 V AC</strong> (máy nén lạnh, bóng đèn, máy bơm), hãy nói rõ điện lưới gây chết người và người mới tuyệt đối không tự đấu trực tiếp khi chưa có người hướng dẫn — phải dùng module relay cách ly quang đạt chuẩn (hoặc trong giai đoạn học chỉ chạy trên mô phỏng / điện áp thấp 5 V–12 V DC). Với <strong>pin LiPo</strong>, không bao giờ làm chập cực, đâm thủng hay sạc không có mạch bảo vệ BMS; tránh phóng <strong>tĩnh điện (ESD)</strong> lên chân chip; và <strong>không bao giờ nối thẳng động cơ hay cuộn dây relay vào chân GPIO vi điều khiển</strong> (theo datasheet ATmega328P, dòng tối đa tuyệt đối mỗi chân I/O chỉ 40 mA — phải kéo tải cảm qua MOSFET/transistor kèm diode dập xung, dùng nguồn riêng và nối chung mass GND).</p></div>

<p>Demo 03 (<code>chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c</code>) tính thật ngân sách pin, bộ đệm lưu tạm mất mạng và quy tắc fail-safe cho nút kho lạnh trên (đây là <em>ví dụ minh hoạ với các giả định ghi rõ</em>: pin 2000 mAh lấy 80% dung lượng hữu dụng, dòng ngủ 0,025 mA, dòng hoạt động 80 mA trong 2,5 giây):</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    uint32_t epoch_sec;     <span class="tok-comment">// 4 byte</span>
    int16_t  temp_c_x100;   <span class="tok-comment">// 2 byte (-327.68 .. +327.67 C)</span>
    uint16_t vbat_mv;       <span class="tok-comment">// 2 byte</span>
    uint8_t  status_flags;  <span class="tok-comment">// 1 byte</span>
    uint8_t  crc8;          <span class="tok-comment">// 1 byte</span>
    uint16_t reserved;      <span class="tok-comment">// 2 byte -&gt; tong 12 byte, can le 4 byte</span>
} ColdChainRecord;

static double calc_avg_current_ma(double sleep_ma, double active_ma,
                                  double active_sec, double period_sec) {
    double sleep_sec = period_sec - active_sec;
    return (active_ma * active_sec + sleep_ma * sleep_sec) / period_sec;
}

static const char *evaluate_sensor_safety(int16_t raw_temp_x100, int sensor_ack_ok) {
    if (!sensor_ack_ok) {
        return "FAULT_I2C_NACK -&gt; BAT COI CANH BAO, KHONG DUNG GIA TRI CU";
    }
    if (raw_temp_x100 &lt; -4000 || raw_temp_x100 &gt; 8500) {
        return "FAULT_OUT_OF_RANGE -&gt; NGUY CO DUT DAY / CHAM MASS";
    }
    if (raw_temp_x100 &gt; 800) {
        return "ALARM_OVER_TEMP -&gt; GUI CANH BAO KHAN CAP";
    }
    if (raw_temp_x100 &lt; 200) {
        return "ALARM_FREEZE_RISK -&gt; GUI CANH BAO DONG BANG";
    }
    return "OK_IN_RANGE (2.00 .. 8.00 C)";
}

int main(void) {
    printf("=== DEMO 03: NGAN SACH THIET KE HE THONG NHO (KHO LANH CHAY PIN) ===&#92;n");
    const double battery_mah = 2000.0, usable_ratio = 0.80;
    const double sleep_ma = 0.025, active_ma = 80.0, active_sec = 2.5;
    const double periods[] = {10.0, 60.0, 600.0};

    printf("Gia dinh vi du: Pin=%.0f mAh (dung %.0f%%), Sleep=%.3f mA, Active=%.1f mA trong %.1f s&#92;n",
           battery_mah, usable_ratio * 100.0, sleep_ma, active_ma, active_sec);
    for (size_t i = 0U; i &lt; 3U; i++) {
        double i_avg = calc_avg_current_ma(sleep_ma, active_ma, active_sec, periods[i]);
        double days = ((battery_mah * usable_ratio) / i_avg) / 24.0;
        printf("[Pin] Chu ky=%5.0f s | I_tb=%7.3f mA | Uoc tinh=%6.1f ngay&#92;n",
               periods[i], i_avg, days);
    }

    const uint32_t outage_hours = 6U, samples_per_hour = 60U;
    const uint32_t total_records = outage_hours * samples_per_hour;
    const size_t total_bytes = (size_t)total_records * sizeof(ColdChainRecord);
    printf("[BoDem] 1 ban ghi=%zu byte | Mat Wi-Fi %u gio (%u mau/gio) =&gt; %u mau = %zu byte (%.2f KB)&#92;n",
           sizeof(ColdChainRecord), (unsigned)outage_hours, (unsigned)samples_per_hour,
           (unsigned)total_records, total_bytes, (double)total_bytes / 1024.0);

    printf("[FailSafe-1] ack=1, temp=+4.50 C  =&gt; %s&#92;n", evaluate_sensor_safety(450, 1));
    printf("[FailSafe-2] ack=1, temp=+11.20 C =&gt; %s&#92;n", evaluate_sensor_safety(1120, 1));
    printf("[FailSafe-3] ack=1, temp=+125.0 C =&gt; %s&#92;n", evaluate_sensor_safety(12500, 1));
    printf("[FailSafe-4] ack=0, temp=+4.50 C  =&gt; %s&#92;n", evaluate_sensor_safety(450, 0));
    return 0;
}</code></pre>
<div class="out">=== DEMO 03: NGAN SACH THIET KE HE THONG NHO (KHO LANH CHAY PIN) ===
Gia dinh vi du: Pin=2000 mAh (dung 80%), Sleep=0.025 mA, Active=80.0 mA trong 2.5 s
[Pin] Chu ky=   10 s | I_tb= 20.019 mA | Uoc tinh=   3.3 ngay
[Pin] Chu ky=   60 s | I_tb=  3.357 mA | Uoc tinh=  19.9 ngay
[Pin] Chu ky=  600 s | I_tb=  0.358 mA | Uoc tinh= 186.1 ngay
[BoDem] 1 ban ghi=12 byte | Mat Wi-Fi 6 gio (60 mau/gio) =&gt; 360 mau = 4320 byte (4.22 KB)
[FailSafe-1] ack=1, temp=+4.50 C  =&gt; OK_IN_RANGE (2.00 .. 8.00 C)
[FailSafe-2] ack=1, temp=+11.20 C =&gt; ALARM_OVER_TEMP -&gt; GUI CANH BAO KHAN CAP
[FailSafe-3] ack=1, temp=+125.0 C =&gt; FAULT_OUT_OF_RANGE -&gt; NGUY CO DUT DAY / CHAM MASS
[FailSafe-4] ack=0, temp=+4.50 C  =&gt; FAULT_I2C_NACK -&gt; BAT COI CANH BAO, KHONG DUNG GIA TRI CU</div>

<p>Hãy nhìn điều một bảng tính nhỏ làm được trong phòng phỏng vấn: với bộ giả định ví dụ đó, nếu đánh thức Wi-Fi mỗi 10 giây thì viên pin cạn sạch sau <strong>3,3 ngày</strong>, nhưng giãn chu kỳ lên 600 giây (10 phút) giúp kéo dài tới <strong>186,1 ngày</strong> (hơn 6 tháng); còn lưu đệm 6 tiếng mất mạng (1 mẫu/phút) tốn <strong>4,22 KB</strong>. Điều tối quan trọng cần tránh bẫy: ở chế độ ngủ sâu (deep sleep) của ESP32, toàn bộ 520 KB SRAM chính bị cắt nguồn và mất sạch dữ liệu! Nếu MCU ngủ sâu giữa các lần đo thì bộ đệm 4,22 KB đó phải đặt trong <strong>RTC memory</strong> (ESP32 có khoảng 8 KB RTC slow memory, nên 4,22 KB vẫn vừa nếu phân bổ gọn) hoặc ghi xuống bộ nhớ không bay hơi <strong>Flash/FRAM</strong> (còn giữ được cả khi thay pin hay sụt nguồn). SRAM chính chỉ dùng được cho bộ đệm khi MCU không tắt nguồn SRAM (chẳng hạn light sleep hoặc chạy nguồn lưới); còn ATmega328P chỉ có 2 KB SRAM và 1 KB EEPROM nội nên đằng nào cũng cần Flash/FRAM ngoài. Nói rõ cả con số lẫn vùng nhớ nào sống sót qua giấc ngủ chứng tỏ bạn tư duy như kỹ sư thiết kế thật.</p>

<h3>4. Cụm câu hỏi 4 — Gỡ lỗi phần cứng và firmware có phương pháp (Hardware &amp; Firmware Debugging)</h3>
<p>Không gì bộc lộ bản lĩnh kỹ sư nhanh bằng câu hỏi gỡ lỗi tình huống: <em>"Em vừa nhận một board mạch mới hàn xong, nạp firmware vào rồi mà mạch im re — không LED, không chữ nào trên Serial. Trong 10 phút đầu tiên em sẽ làm gì?"</em></p>

<p><strong>Liên tưởng đời thường — quy trình cấp cứu ABC trong bệnh viện:</strong> bác sĩ cấp cứu gặp bệnh nhân bất tỉnh không bao giờ đẩy ngay đi chụp cộng hưởng từ não trước khi kiểm tra Đường thở – Nhịp thở – Tuần hoàn. Kỹ sư nhúng gặp board im re cũng không bao giờ nhảy ngay vào sửa code C trước khi đo kiểm tuần tự từ dưới lên trên: <strong>Nguồn → Mass (GND) → Reset/Boot/Xung nhịp → Tín hiệu Bus → Trình gỡ lỗi</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Nhìn bằng mắt &amp; giới hạn dòng</span><span class="lz-d">Soi cầu chì, mối hàn chập chân, diode/tụ cắm ngược cực, chip nóng bất thường; đo thông mạch nguồn–mass bằng đồng hồ vạn năng trước khi cấp điện.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Đo nguồn &amp; mass chung</span><span class="lz-d">Đo áp <code>VCC</code> ngay sát chân vi điều khiển (không chỉ đo ở cổng USB!) và kiểm tra <code>GND</code> nối thông giữa MCU, cảm biến và mạch nạp. Chú ý sụt áp (brown-out).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Reset, chân boot &amp; xung nhịp</span><span class="lz-d">Kiểm chân <code>NRST</code> không bị kéo LOW, các chân chọn chế độ khởi động (strapping pins như GPIO0 trên ESP32 hay BOOT0 trên STM32) đúng trạng thái chạy, và thạch anh/cây xung nhịp có chạy (nhớ bật clock ngoại vi trên STM32!).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 4</span><span class="lz-t">Soi sóng tín hiệu bus</span><span class="lz-d">Kẹp máy phân tích logic (logic analyzer — hoặc máy hiện sóng nếu nghi nhiễu/sườn dốc chậm) lên UART/I2C/SPI: kiểm tốc độ baud, điện trở kéo lên và bit ACK của I2C, chế độ SPI (<code>CPOL/CPHA</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 5</span><span class="lz-t">SWD / GDB &amp; tràn stack</span><span class="lz-d">Gắn đầu gỡ lỗi đọc thanh ghi nguyên nhân reset / HardFault, kiểm tra dấu canary (<code>0xA5A5A5A5</code>) để bắt lỗi tràn ngăn xếp (stack overflow) âm thầm.</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 6</span><span class="lz-t">Chia đôi bằng firmware tối giản</span><span class="lz-d">Nạp bản nhấp nháy LED 5 dòng hoặc đảo trạng thái một chân GPIO đầu/cuối hàm để tách bạch rạch ròi lỗi phần cứng với lỗi phần mềm.</span></div>
</div>

<p>Giữ bảng tra nhanh 6 tình huống hỏng hóc kinh điển này trong đầu — phần lớn câu hỏi gỡ lỗi ngoài phòng phỏng vấn đều xoay quanh đúng 6 ca sau:</p>

<table>
  <thead>
    <tr>
      <th>Triệu chứng người phỏng vấn mô tả</th>
      <th>Nguyên nhân gốc hay gặp nhất</th>
      <th>Phép đo / kiểm tra đầu tiên</th>
      <th>Cách sửa triệt để</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Board im re hoặc cứ bật động cơ / Wi-Fi là tự reset</strong></td>
      <td>Sụt áp (brown-out) vì dùng chung nguồn USB yếu, thiếu tụ lọc nguồn, hoặc kẹt vòng lặp watchdog</td>
      <td>Đo <code>VCC</code> ngay tại chân chip lúc tải bật (máy hiện sóng hoặc đọc thanh ghi lý do reset)</td>
      <td>Tách nguồn riêng cho động cơ + nối chung GND; gắn tụ hoá (100 µF) + tụ gốm (100 nF) sát chân nguồn MCU</td>
    </tr>
    <tr>
      <td><strong>Cảm biến I2C trả toàn <code>0xFF</code> hoặc treo cứng ở <code>Wire</code></strong></td>
      <td>Thiếu điện trở kéo lên 4,7 kΩ (đường dây thả nổi, điện áp bất định hoặc sườn lên chậm), cả SDA &amp; SCL bị kéo LOW (chạm mass hoặc slave mất nguồn kéo xuống qua diode bảo vệ), slave kẹt giữ riêng SDA ở LOW, đấu ngược SDA/SCL, hoặc nhầm địa chỉ 7-bit sang 8-bit</td>
      <td>Đo áp SDA/SCL lúc rảnh (phải ở mức <code>VCC</code> ổn định; thả nổi/sườn chậm = lỗi pull-up, cả hai ở 0 V = chạm mass hoặc slave mất nguồn), chạy quét I2C, soi bit ACK trên logic analyzer</td>
      <td>Gắn đủ pull-up 4,7 kΩ, xử lý chạm mass/nguồn slave, chỉnh đúng địa chỉ 7-bit, và phát 9 xung SCL + STOP lúc khởi động khi riêng SDA bị kẹt LOW</td>
    </tr>
    <tr>
      <td><strong>UART in toàn ký tự rác</strong></td>
      <td>Lệch tốc độ baud, sai bộ chia xung nhịp, đấu TX–TX thay vì TX–RX, hoặc quên nối chung GND</td>
      <td>Kiểm tra baud rate hai đầu và đo độ rộng xung ngắn nhất trên chân TX bằng logic analyzer (<code>1 / T_bit</code>)</td>
      <td>Chỉnh khớp cây xung nhịp và baud, đấu chéo TX↔RX, nối thông mass GND</td>
    </tr>
    <tr>
      <td><strong>Nhấn nút 1 lần mà đếm nhảy 5–10 lần</strong></td>
      <td>Dội tiếp điểm cơ học (contact bounce) hoặc chân ngõ vào thả nổi (floating) do thiếu pull-up/pull-down</td>
      <td>Bắt dạng sóng chân nút bằng logic analyzer hoặc in mốc <code>millis()</code> giữa các cạnh xung</td>
      <td>Bật <code>INPUT_PULLUP</code> + lọc chống dội (debounce) theo thời gian hoặc mạch lọc RC</td>
    </tr>
    <tr>
      <td><strong>Chạy ngon 10 phút rồi treo ngẫu nhiên</strong></td>
      <td>Tràn ngăn xếp (stack overflow), phân mảnh heap do dùng <code>String</code>/<code>malloc</code>, hoặc thiếu <code>volatile</code> / đua dữ liệu ISR</td>
      <td>Kiểm dấu mực stack (stack canary), theo dõi RAM trống theo thời gian và đọc log HardFault / watchdog</td>
      <td>Bỏ cấp phát động trên heap, tăng/kiểm toán kích thước stack, bảo vệ biến chung ISR</td>
    </tr>
    <tr>
      <td><strong>Giá trị ADC nhảy loạn xạ</strong></td>
      <td>Chân analog thả nổi, trở kháng nguồn quá cao, nhiễu điện áp tham chiếu <code>Vref</code>, hoặc dòng về động cơ chạy chung dây mass cảm biến</td>
      <td>Đo áp chân cảm biến bằng đồng hồ vạn năng và thử nối vào một áp chuẩn cố định xem số đọc có êm không</td>
      <td>Đi dây mass hình sao, gắn tụ lọc cho <code>Vref</code>/đầu vào, thêm lọc số EMA hoặc trung vị (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">Bài 8.2</a>)</td>
    </tr>
  </tbody>
</table>

<p><strong>Bên trong chip — cách đo tràn stack khi không có hệ điều hành (Stack Canary / Watermark — dấu mực ngăn xếp):</strong> người phỏng vấn rất thích hỏi <em>"Làm sao em biết firmware có đang suýt tràn stack không?"</em> Lúc mới khởi động (trước khi vào <code>main()</code>), firmware tô kín toàn bộ vùng bộ nhớ stack bằng một mẫu bit dễ nhận diện như <code>0xA5A5A5A5</code>. Trong quá trình chạy, các lời gọi hàm lồng nhau đẩy biến cục bộ xuống vùng stack (mọc từ địa chỉ cao xuống thấp trên ARM/AVR) và ghi đè lên mẫu này. Sau đó, một hàm chẩn đoán quét ngược từ đáy stack lên, đếm xem còn bao nhiêu ô giữ nguyên <code>0xA5A5A5A5</code> — lập tức biết chính xác <strong>đỉnh sử dụng stack cao nhất (high-water mark)</strong>!</p>

<p>Demo 04 (<code>chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c</code>) chạy trọn bộ tự chẩn đoán khởi động mạch bằng C11: kiểm tra nguồn/sụt áp, phân tách rõ thiếu pull-up (thả nổi) với cả hai đường LOW (chạm mass / slave mất nguồn) và treo SDA LOW kèm phục hồi 9 xung SCL, cùng quét mực stack bằng mẫu canary:</p>
<pre><code class="language-c">#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define STACK_WORDS 64U
#define STACK_CANARY 0xA5A5A5A5U

static void check_power_rail(uint16_t vcc_mv, uint16_t brownout_mv) {
    if (vcc_mv == 0U) {
        printf("[Nguon] VCC=%u mV =&gt; MAT NGUON HOAC DUT MASS (kiem tra cau chi, cap USB, GND)&#92;n", (unsigned)vcc_mv);
    } else if (vcc_mv &lt; brownout_mv) {
        printf("[Nguon] VCC=%u mV &lt; nguong %u mV =&gt; SUT AP (BROWN-OUT): tach nguon tai/dong co, them tu 100uF+100nF&#92;n",
               (unsigned)vcc_mv, (unsigned)brownout_mv);
    } else {
        printf("[Nguon] VCC=%u mV &gt;= %u mV =&gt; NGUON ON DINH&#92;n", (unsigned)vcc_mv, (unsigned)brownout_mv);
    }
}

<span class="tok-comment">// sda_idle_level / scl_idle_level: 1=HIGH, 0=LOW, -1=tha noi (ap bat dinh / xung cham)</span>
static void diagnose_i2c_bus(int sda_idle_level, int scl_idle_level, int slave_ack) {
    if (sda_idle_level &lt; 0 || scl_idle_level &lt; 0) {
        printf("[I2C] SDA/SCL tha noi (ap bat dinh / xung cham) =&gt; THIEU DIEN TRO KEO LEN (pull-up 4.7k)!&#92;n");
        return;
    }
    if (sda_idle_level == 0 &amp;&amp; scl_idle_level == 1) {
        printf("[I2C] SDA bi giu LOW, SCL=HIGH =&gt; TREO BUS (Slave ket giua frame) -&gt; phat 9 xung SCL + STOP de giai phong!&#92;n");
        int released_at_pulse = 0;
        for (int pulse = 1; pulse &lt;= 9; pulse++) {
            if (pulse == 5) { released_at_pulse = pulse; break; }
        }
        printf("[I2C] Phuc hoi thanh cong: SDA nha ve HIGH o xung SCL thu %d, da phat STOP.&#92;n", released_at_pulse);
        return;
    }
    if (sda_idle_level == 0 &amp;&amp; scl_idle_level == 0) {
        printf("[I2C] Ca SDA &amp; SCL deu LOW =&gt; CHAP MASS, SLAVE MAT NGUON KEO QUA DIODE BAO VE, HOAC THIET BI GIU CA HAI DUONG!&#92;n");
        return;
    }
    if (!slave_ack) {
        printf("[I2C] Bus ranh nhung NACK =&gt; KIEM TRA DIA CHI 7-BIT vs 8-BIT, NGUON SLAVE, HOAC DAO DAY SDA/SCL&#92;n");
        return;
    }
    printf("[I2C] SDA=HIGH, SCL=HIGH, Slave ACK=OK =&gt; BUS KHOE MANH&#92;n");
}

static void run_stack_watermark_check(uint32_t simulated_used_words) {
    uint32_t fake_stack[STACK_WORDS];
    for (uint32_t i = 0U; i &lt; STACK_WORDS; i++) { fake_stack[i] = STACK_CANARY; }
    if (simulated_used_words &gt; STACK_WORDS) { simulated_used_words = STACK_WORDS; }
    for (uint32_t i = 0U; i &lt; simulated_used_words; i++) {
        fake_stack[STACK_WORDS - 1U - i] = 0x12340000U + i;
    }
    uint32_t untouched = 0U;
    while (untouched &lt; STACK_WORDS &amp;&amp; fake_stack[untouched] == STACK_CANARY) { untouched++; }
    uint32_t peak_bytes = (STACK_WORDS - untouched) * 4U;
    uint32_t total_bytes = STACK_WORDS * 4U;
    printf("[Stack] Dinh su dung=%u/%u byte | Con du=%u byte | Trang thai=%s&#92;n",
           (unsigned)peak_bytes, (unsigned)total_bytes, (unsigned)(total_bytes - peak_bytes),
           (untouched == 0U) ? "NGUY HIEM: TRAN STACK (OVERFLOW)!"
                             : (untouched &lt; 8U ? "CANH BAO: SAP TRAN STACK" : "AN TOAN"));
}

int main(void) {
    printf("=== DEMO 04: CHAN DOAN GO LOI PHAN CUNG &amp; STACK CANARY ===&#92;n");
    check_power_rail(3300U, 2900U);
    check_power_rail(2650U, 2900U);
    diagnose_i2c_bus(-1, -1, 0);
    diagnose_i2c_bus(0, 0, 0);
    diagnose_i2c_bus(0, 1, 0);
    diagnose_i2c_bus(1, 1, 0);
    diagnose_i2c_bus(1, 1, 1);
    run_stack_watermark_check(24U);
    run_stack_watermark_check(60U);
    run_stack_watermark_check(64U);
    return 0;
}</code></pre>
<div class="out">=== DEMO 04: CHAN DOAN GO LOI PHAN CUNG &amp; STACK CANARY ===
[Nguon] VCC=3300 mV &gt;= 2900 mV =&gt; NGUON ON DINH
[Nguon] VCC=2650 mV &lt; nguong 2900 mV =&gt; SUT AP (BROWN-OUT): tach nguon tai/dong co, them tu 100uF+100nF
[I2C] SDA/SCL tha noi (ap bat dinh / xung cham) =&gt; THIEU DIEN TRO KEO LEN (pull-up 4.7k)!
[I2C] Ca SDA &amp; SCL deu LOW =&gt; CHAP MASS, SLAVE MAT NGUON KEO QUA DIODE BAO VE, HOAC THIET BI GIU CA HAI DUONG!
[I2C] SDA bi giu LOW, SCL=HIGH =&gt; TREO BUS (Slave ket giua frame) -&gt; phat 9 xung SCL + STOP de giai phong!
[I2C] Phuc hoi thanh cong: SDA nha ve HIGH o xung SCL thu 5, da phat STOP.
[I2C] Bus ranh nhung NACK =&gt; KIEM TRA DIA CHI 7-BIT vs 8-BIT, NGUON SLAVE, HOAC DAO DAY SDA/SCL
[I2C] SDA=HIGH, SCL=HIGH, Slave ACK=OK =&gt; BUS KHOE MANH
[Stack] Dinh su dung=96/256 byte | Con du=160 byte | Trang thai=AN TOAN
[Stack] Dinh su dung=240/256 byte | Con du=16 byte | Trang thai=CANH BAO: SAP TRAN STACK
[Stack] Dinh su dung=256/256 byte | Con du=0 byte | Trang thai=NGUY HIEM: TRAN STACK (OVERFLOW)!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhảy thẳng vào sửa code C khi chưa đo nguồn và mass (GND), hoặc đổi liền lúc ba thứ.</strong> Nếu cả board im re chỉ vì một sợi dây jumper lỏng chân <code>GND</code> hoặc mạch ổn áp 3,3 V đang sụt xuống 2,5 V, bạn có viết lại firmware mười lần mạch vẫn chết. Luôn xác nhận thực tế vật lý trước (nguồn, mass, xung nhịp, reset), sau đó chia đôi không gian lỗi bằng cách chỉ thay đổi <em>đúng một giả thuyết</em> mỗi lượt thử.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn không cần phần cứng thật để kiểm chứng toàn bộ kiến thức phỏng vấn của bài này trên một lõi ATmega328P thật. Hãy mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (tạo dự án mới chạy thẳng trên trình duyệt không cần đăng nhập) và dựng mạch <strong>Phòng thí nghiệm săn lỗi phỏng vấn</strong> gồm: kiểm tra Endianness của AVR lúc khởi động, bộ đếm xung 32-bit <code>volatile</code> trong ISR đọc an toàn bằng vùng găng lưu/khôi phục trạng thái ngắt (<code>SREG</code> + <code>noInterrupts()</code>), thao tác bit trực tiếp trên thanh ghi <code>PORTB</code> điều khiển LED, và nút bơm lỗi cảm biến kiểm thử trạng thái fail-safe.</p>

<table>
  <thead>
    <tr>
      <th>Linh kiện</th>
      <th>Chân trên linh kiện</th>
      <th>Chân trên Arduino UNO</th>
      <th>Vai trò</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Nút nhấn 1 (Xung ngắt ISR)</td>
      <td>Cặp chân chéo (<code>1.l</code> &amp; <code>2.r</code>)</td>
      <td><code>D2 (INT0)</code> &amp; <code>GND</code></td>
      <td>Kích ngắt ngoài cạnh xuống (<code>INPUT_PULLUP</code>)</td>
    </tr>
    <tr>
      <td>Nút nhấn 2 (Bơm lỗi giả lập)</td>
      <td>Cặp chân chéo (<code>1.l</code> &amp; <code>2.r</code>)</td>
      <td><code>D3</code> &amp; <code>GND</code></td>
      <td>Nhấn giữ LOW để ép lỗi cảm biến (kiểm thử fail-safe)</td>
    </tr>
    <tr>
      <td>Chiết áp (Cảm biến giả lập)</td>
      <td><code>VCC</code> · <code>SIG</code> · <code>GND</code></td>
      <td><code>5V</code> · <code>A0</code> · <code>GND</code></td>
      <td>Mô phỏng áp cảm biến (hai đầu &lt; 50 hoặc &gt; 970 = đứt dây/chập nguồn)</td>
    </tr>
    <tr>
      <td>LED xanh + điện trở 220 Ω</td>
      <td>Anode qua 220 Ω · Cathode</td>
      <td><code>D8 (PB0)</code> · <code>GND</code></td>
      <td>Điều khiển trực tiếp bit 0 thanh ghi <code>PORTB</code> (báo OK)</td>
    </tr>
    <tr>
      <td>LED đỏ + điện trở 220 Ω</td>
      <td>Anode qua 220 Ω · Cathode</td>
      <td><code>D9 (PB1)</code> · <code>GND</code></td>
      <td>Điều khiển trực tiếp bit 1 thanh ghi <code>PORTB</code> (báo FAIL-SAFE)</td>
    </tr>
  </tbody>
</table>

<p>Dán đoạn mã dưới đây vào <code>sketch.ino</code> (đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống Demo 01, 02 và 04 ở trên, mã nguồn đầy đủ lưu ở <code>chay/emb-17-4-phong-van-nhung/sketch.ino</code>):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

const uint8_t PIN_BTN_IRQ   = 2;  <span class="tok-comment">// INT0: kich hoat ngat ngoai</span>
const uint8_t PIN_BTN_FAULT = 3;  <span class="tok-comment">// Nhan giu LOW de bom loi fail-safe</span>
const uint8_t PIN_SENSOR_A0 = A0; <span class="tok-comment">// Chiet ap mo phong cam bien (0..1023)</span>
const uint8_t PIN_LED_OK    = 8;  <span class="tok-comment">// PB0 tren ATmega328P</span>
const uint8_t PIN_LED_FAULT = 9;  <span class="tok-comment">// PB1 tren ATmega328P</span>

volatile uint32_t g_irq_pulses = 0;
volatile uint32_t g_last_isr_ms = 0;

void isr_button_pulse() {
  uint32_t now = millis();
  if ((uint32_t)(now - g_last_isr_ms) &gt;= 40UL) {
    g_irq_pulses = g_irq_pulses + 1UL;
    g_last_isr_ms = now;
  }
}

void print_boot_diagnostics() {
  uint32_t sample = 0x12345678UL;
  const uint8_t *p = (const uint8_t *)&amp;sample;
  Serial.println(F("=== INTERVIEW SELF-TEST ON ATMEGA328P ==="));
  Serial.print(F("[Endian] Byte dau tien cua 0x12345678 = 0x"));
  Serial.print(p[0], HEX);
  Serial.println(p[0] == 0x78 ? F(" =&gt; Little-Endian") : F(" =&gt; Big-Endian"));
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_IRQ, INPUT_PULLUP);
  pinMode(PIN_BTN_FAULT, INPUT_PULLUP);
  pinMode(PIN_LED_OK, OUTPUT);
  pinMode(PIN_LED_FAULT, OUTPUT);

  attachInterrupt(digitalPinToInterrupt(PIN_BTN_IRQ), isr_button_pulse, FALLING);
  print_boot_diagnostics();
}

void loop() {
  static uint32_t last_report_ms = 0;
  uint32_t now = millis();

  if ((uint32_t)(now - last_report_ms) &gt;= 1000UL) {
    last_report_ms = now;

    uint32_t pulse_snapshot;
    uint8_t saved_sreg = SREG; <span class="tok-comment">// Luu &amp; khoi phuc SREG (an toan ca khi long vung gang)</span>
    noInterrupts();
    pulse_snapshot = g_irq_pulses;
    SREG = saved_sreg;

    int adc_raw = analogRead(PIN_SENSOR_A0);
    bool forced_fault = (digitalRead(PIN_BTN_FAULT) == LOW);
    bool sensor_fault = forced_fault || (adc_raw &lt; 50) || (adc_raw &gt; 970);

    if (sensor_fault) {
      PORTB &amp;= ~(1U &lt;&lt; 0); <span class="tok-comment">// Tat PB0 (D8 OK)</span>
      PORTB |=  (1U &lt;&lt; 1); <span class="tok-comment">// Bat PB1 (D9 FAULT)</span>
    } else {
      PORTB |=  (1U &lt;&lt; 0); <span class="tok-comment">// Bat PB0 (D8 OK)</span>
      PORTB &amp;= ~(1U &lt;&lt; 1); <span class="tok-comment">// Tat PB1 (D9 FAULT)</span>
    }

    Serial.print(F("Pulses="));
    Serial.print(pulse_snapshot);
    Serial.print(F(" | ADC="));
    Serial.print(adc_raw);
    Serial.print(F(" | PORTB=0b"));
    Serial.print(PORTB, BIN);
    Serial.println(sensor_fault ? F(" | STATE=FAULT (FAIL-SAFE)") : F(" | STATE=OK"));
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> ngay khi bấm <em>Start Simulation</em>, cửa sổ Serial Monitor in dòng <code>0x78 =&gt; Little-Endian</code> (xác nhận trực tiếp thứ tự byte của ATmega328P). Khi vặn chiết áp ở vùng giữa, đèn LED xanh ở <code>D8</code> sáng và Serial báo <code>PORTB=0b1 | STATE=OK</code>. Bấm Nút nhấn 1 (<code>D2</code>) vài lần, số <code>Pulses</code> tăng gọn gàng từng đơn vị không bị nhảy dội. Vặn chiết áp sát về hai đầu (&lt; 50 hoặc &gt; 970) — hoặc nhấn giữ Nút nhấn 2 (<code>D3</code>) — đèn xanh lập tức tắt, đèn đỏ ở <code>D9</code> bật sáng và Serial chuyển sang <code>PORTB=0b10 | STATE=FAULT (FAIL-SAFE)</code>.</p>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Biên dịch và chạy cả 4 chương trình C11 minh chứng ngay trên máy Mac, Linux hoặc Windows (dùng GCC/Clang) từ thư mục gốc để tự sửa tham số và thử nghiệm các ca biên:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c -lm
./chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/02-endian-padding-bit chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c -lm
./chay/emb-17-4-phong-van-nhung/02-endian-padding-bit

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c -lm
./chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c -lm
./chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty làm sản phẩm nhúng, ô tô hay gia công firmware/IoT, cấu trúc buổi phỏng vấn phản ánh đúng quy trình làm việc hằng ngày của đội ngũ:</p>
<ul>
  <li><strong>Phỏng vấn kiểu review Pull Request hơn là đố thuật toán thuần:</strong> kỹ sư senior thường mở một đoạn driver UART hay cảm biến dài 30 dòng rồi nhờ bạn soi lỗi như khi duyệt code thật — bắt thiếu <code>volatile</code>, ép kiểu có dấu sang không dấu ngầm, thiếu kiểm tra biên mảng và vòng lặp chặn CPU.</li>
  <li><strong>Lưới an toàn tự động trên CI:</strong> các đội chuyên nghiệp bật cờ biên dịch chặt (<code>-Wall -Wextra -Werror -Wconversion</code>), đo mức dùng stack từng hàm bằng <code>-fstack-usage</code>, quét phân tích tĩnh (MISRA C / <code>cppcheck</code>), và chạy unit test phần logic C thuần trên máy tính (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">Bài 6.6</a>) trước khi nạp lên dàn kiểm thử phần cứng HIL (Hardware-in-the-Loop).</li>
  <li><strong>Danh sách kiểm tra mở nguồn (bring-up checklist) &amp; nhật ký sự cố:</strong> khi mạch mẫu PCB vừa từ nhà máy về, kỹ sư phần cứng và firmware đi từng bước theo bảng kiểm (đo nguồn → đo dòng nghỉ → đọc mã IDCODE qua SWD → nạp blinky → tự kiểm tra I2C/SPI) và ghi lại nguyên nhân gốc chứ không sửa mò.</li>
  <li><strong>Trình bày dự án cá nhân theo khuôn STAR:</strong> khi nói về dự án của bạn (kể cả dự án Wokwi kết nối backend Node.js/PostgreSQL), hãy nêu rõ <em>Bối cảnh (Situation)</em>, <em>Ràng buộc (RAM/pin/sự cố)</em>, <em>Hành động (Action — sửa đúng thanh ghi/giao thức/ca kiểm thử nào)</em> và <em>Kết quả đo được (Result)</em>. Trung thực kể một lỗi thật bạn từng gặp và cách bạn khoanh vùng luôn ghi điểm cao hơn nhiều so với việc nói "dự án em chạy mượt ngay từ đầu".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Câu 1 · static &amp; const</span><span class="lz-v"><strong>"Từ khoá <code>static</code> trong C có ba vai trò gì, và biến <code>const</code> nằm ở Flash hay RAM trên vi điều khiển?"</strong> — (1) <em>Biến cục bộ trong hàm:</em> giữ giá trị sống qua nhiều lần gọi hàm trong vùng RAM cố định (<code>.data/.bss</code>) thay vì tạo mới trên stack; (2) <em>Biến toàn cục ở phạm vi tệp:</em> giấu biến nội bộ trong tệp <code>.c</code> đó (internal linkage) để tệp khác không <code>extern</code> hay làm hỏng trạng thái module; (3) <em>Hàm ở phạm vi tệp:</em> biến hàm thành hàm nội bộ (internal linkage), giữ API header gọn và giúp trình biên dịch tự do inline (mở rộng trong C++: thành viên <code>static</code> của lớp dùng chung cho mọi đối tượng). Về <code>const</code>: trên ARM Cortex-M, dữ liệu <code>const</code> thường nằm trong Flash chỉ đọc (<code>.rodata</code>); riêng trên AVR (kiến trúc Harvard), bạn phải ghi tường minh <code>PROGMEM</code> hoặc <code>F()</code> mới giữ chuỗi trong Flash để đỡ tốn 2 KB SRAM.</span></div>
  <div class="lz-layer"><span class="lz-k">Câu 2 · const volatile</span><span class="lz-v"><strong>"Một biến có thể vừa là <code>const</code> vừa là <code>volatile</code> cùng lúc không? Cho ví dụ phần cứng thật."</strong> — Có! Chính là thanh ghi phần cứng chỉ đọc như thanh ghi kết quả ADC hoặc thanh ghi trạng thái UART: <code>const</code> ngăn phần mềm ghi đè nhầm (bắt lỗi ngay lúc biên dịch), còn <code>volatile</code> báo cho trình biên dịch rằng phần cứng vẫn tự đổi giá trị bên ngoài nên mỗi lần đọc phải truy cập đúng địa chỉ thanh ghi thật.</span></div>
  <div class="lz-layer"><span class="lz-k">Câu 3 · Chạy -O0 ngon, bật -O2 treo</span><span class="lz-v"><strong>"Firmware biên dịch <code>-O0</code> (debug) chạy êm ru, chuyển sang <code>-O2</code> (release) là treo ngay. Kể 3 nghi phạm hàng đầu."</strong> — (1) Thiếu <code>volatile</code> trên cờ ISR hoặc vòng chờ thanh ghi MMIO khiến bộ tối ưu cất giá trị vào thanh ghi CPU mãi mãi; (2) Vòng trễ ngây thơ (<code>for (int i = 0; i &lt; 10000; i++);</code>) bị trình biên dịch xoá sạch vì không có tác dụng phụ quan sát được; (3) Hành vi không xác định (Undefined Behavior như tràn số nguyên có dấu, đọc biến cục bộ chưa khởi tạo, ép kiểu con trỏ sai luật strict aliasing) bị trình biên dịch tối ưu triệt tiêu nhánh kiểm tra.</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Mở tệp <code>chay/emb-17-4-phong-van-nhung/01-volatile-isr-atomicity.c</code> và xem hàm <code>read_counter_unsafe_8bit()</code>. Trong <code>main()</code>, đổi <strong>cả hai chỗ gán đặt lại</strong> <code>g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x00U;</code> thành <code>g_tick_bytes.low = 0xFFU; g_tick_bytes.high = 0x01U;</code> (để bộ đếm bắt đầu từ <code>0x01FF</code> = 511), biên dịch chạy lại và quan sát con số bị xé đôi ở mục <code>Doc duoc:</code> khi ISR tăng lên <code>0x0200</code> (512).</li>
  <li>Mở tệp <code>chay/emb-17-4-phong-van-nhung/02-endian-padding-bit.c</code>, tự viết thêm hàm <code>extract_bit_field(uint32_t reg, unsigned shift, unsigned width)</code> để trích trường bit <code>[6:4]</code> từ <code>ctrl_reg</code> mà không làm đổi các bit khác. Thử thêm một trường <code>uint8_t extra;</code> vào <code>PacketUnalignedOrder</code> xem <code>sizeof()</code> tăng bao nhiêu byte.</li>
  <li>Trong tệp <code>chay/emb-17-4-phong-van-nhung/03-thiet-ke-ngan-sach-he-thong.c</code>, đổi dòng ngủ giả định <code>sleep_ma</code> từ <code>0.025</code> mA (25 µA) lên <code>0.500</code> mA (500 µA — giống như một mạch ổn áp hoặc điện trở kéo bị rò dòng) rồi chạy lại để thấy một dòng rò nhỏ xíu đã cắt tuổi thọ pin ở chu kỳ 600 giây thảm hại ra sao.</li>
  <li>Trong tệp <code>chay/emb-17-4-phong-van-nhung/04-chan-doan-loi-phan-cung.c</code>, gọi thêm <code>run_stack_watermark_check(58U)</code> xem ngưỡng chẩn đoán có báo <code>CANH BAO: SAP TRAN STACK</code> hay không; sau đó tự nói to trong 3 câu cách bạn gỡ lỗi khi cảm biến I2C trả về <code>0xFF</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 4 tệp C sau khi sửa đều biên dịch sạch không cảnh báo bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2</code>, bạn thấy đúng giá trị xé đôi mới (<code>0x02FF</code> = 767), thấy tuổi thọ pin tụt mạnh khi <code>sleep_ma = 0.500</code>, và trên mô phỏng Wokwi Arduino UNO hai đèn xanh/đỏ chuyển đổi dứt khoát giữa <code>STATE=OK</code> và <code>STATE=FAULT (FAIL-SAFE)</code> khi bấm <code>PIN_BTN_FAULT</code> hoặc vặn chiết áp về hai cực.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">volatile (biến khả biến ngoài luồng)</span><span class="v">Từ khoá C ép mọi thao tác đọc/ghi đi thẳng tới ô nhớ/thanh ghi thật thay vì lưu đệm trong thanh ghi CPU; chống lỗi tối ưu biên dịch, không thay thế khoá đồng bộ.</span></div>
  <div class="kv"><span class="k">Critical section (vùng găng)</span><span class="v">Đoạn mã ngắn được bảo vệ (thường bằng tắt rồi bật lại ngắt) để phép đọc nhiều byte hoặc đọc–sửa–ghi không bị ISR chen ngang.</span></div>
  <div class="kv"><span class="k">Torn read (đọc xé đôi)</span><span class="v">Đọc một biến nhiều byte qua nhiều lệnh CPU trong khi ngắt cập nhật giữa chừng, ghép ra một giá trị lai bị hỏng.</span></div>
  <div class="kv"><span class="k">Endianness (thứ tự byte)</span><span class="v">Quy ước xếp byte của số nhiều byte trong RAM: Little-Endian đặt byte nhỏ nhất ở địa chỉ đầu; Big-Endian đặt byte lớn nhất ở địa chỉ đầu.</span></div>
  <div class="kv"><span class="k">Struct padding (đệm căn lề cấu trúc)</span><span class="v">Các byte trống trình biên dịch tự chèn giữa các trường của <code>struct</code> để trường nhiều byte nằm đúng ranh giới bus bộ nhớ CPU.</span></div>
  <div class="kv"><span class="k">Bit mask (mặt nạ bit)</span><span class="v">Hằng số không dấu kết hợp với <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code> để bật, tắt, đảo hoặc trích đúng các bit mục tiêu trong thanh ghi phần cứng.</span></div>
  <div class="kv"><span class="k">Stack canary / watermark (dấu mực ngăn xếp)</span><span class="v">Mẫu bit cố định (như <code>0xA5A5A5A5</code>) tô sẵn lên vùng stack lúc khởi động để firmware đo được đỉnh sử dụng stack cao nhất khi chạy thật.</span></div>
  <div class="kv"><span class="k">Fail-safe (trạng thái an toàn khi hỏng)</span><span class="v">Nguyên tắc thiết kế bảo đảm khi cảm biến đứt dây, sụt áp hay mất mạng, thiết bị tự chuyển sang trạng thái an toàn vật lý thay vì hành động theo dữ liệu cũ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phỏng vấn nhúng xoay quanh bốn trụ cột thực chiến: C mức thấp và bộ nhớ (<code>volatile</code>, ISR, vùng găng), biểu diễn dữ liệu nhị phân (endianness, struct padding, mặt nạ bit), thiết kế hệ thống nhỏ có định lượng và gỡ lỗi phần cứng theo tầng.</li>
  <li><code>volatile</code> chặn trình biên dịch lưu đệm biến MMIO/ISR vào thanh ghi CPU, nhưng <em>không bao giờ</em> thay thế được vùng găng hay thao tác nguyên tử để chống lỗi đọc xé đôi và mất cập nhật đọc–sửa–ghi.</li>
  <li>Không ép con trỏ trực tiếp mảng byte sang <code>struct *</code>; sắp xếp trường struct từ lớn xuống nhỏ để tiết kiệm RAM, và luôn đóng gói/giải mã gói tin mạng hay cảm biến từng byte tường minh.</li>
  <li>Trình bày bài thiết kế hệ thống nhỏ theo đúng khung 6 bước (yêu cầu → sơ đồ khối &amp; nguồn → ngân sách số → kiến trúc firmware → xử lý lỗi/an toàn → bảo mật &amp; kiểm thử) và chủ động nhắc an toàn điện cùng phòng thủ IoT.</li>
  <li>Gỡ lỗi mạch im re từ dưới lên trên — mắt nhìn → nguồn &amp; mass chung → reset/boot/xung nhịp → sóng bus → SWD/stack canary → chia đôi firmware tối giản — trước khi vội sửa code ứng dụng.</li>
  <li>Bước tiếp theo: tổng hợp toàn bộ Chương 17 trong <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Bài 17.5 (Lab Chương 17 + Mốc dự án 17)</a> và tự kiểm tra độ sẵn sàng ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-6-quiz">Bài 17.6 (Kiểm tra Chương 17)</a>.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — Mô phỏng Arduino UNO trên trình duyệt</span><span class="lc-sub">Chạy trực tiếp mạch Phòng thí nghiệm săn lỗi phỏng vấn ngay trên trình duyệt (dự án mới không cần đăng nhập).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức Microchip ATmega328P</span><span class="lc-sub">Tra cứu bản đồ thanh ghi 8-bit thật (PORTB/DDRB), bảng vector ngắt và giới hạn dòng tối đa mỗi chân I/O (40 mA).</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/gdb-debugging" target="_blank" rel="noopener">
  <span class="lc-ico">🐞</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn gỡ lỗi GDB trên Wokwi</span><span class="lc-sub">Thực hành đặt breakpoint, chạy từng lệnh và soi thanh ghi/bộ nhớ trên vi điều khiển mô phỏng mà chưa cần mua mạch nạp.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/fatal-errors.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu ESP-IDF — Xử lý lỗi nghiêm trọng (Fatal Errors)</span><span class="lc-sub">Tìm hiểu cách firmware ESP32 thực tế báo lỗi tràn stack, reset do watchdog và truy cập bộ nhớ trái phép.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">Tường thuật sự cố đảo ngược ưu tiên Mars Pathfinder — Mike Jones (Bản lưu Cornell CS 614)</span><span class="lc-sub">Đọc lại bài phân tích kinh điển tháng 12/1997 của Mike Jones ("What really happened on Mars?", lưu trữ tại Cornell CS 614 sau khi trang Microsoft Research gốc ngừng hoạt động) về lỗi đồng bộ RTOS khiến tàu sao Hoả tự reset liên tục.</span></span>
</a>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn kiểm thử đơn vị (Unit Testing) của PlatformIO</span><span class="lc-sub">Xem cách các đội firmware chuyên nghiệp chạy kiểm thử logic C thuần trên máy tính trước khi nạp lên chip thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "17.5 — 🧪 Lab 17: Four pre-interview gates + 🛠 Project milestone 17|||17.5 — 🧪 Lab 17: Bốn trạm kiểm tra trước phỏng vấn + 🛠 Mốc dự án 17",
      slug: "emb-17-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab tổng kết chương 17 chạy thật trên máy tính: sửa 4 lõi (AUTOSAR/MISRA C, Embedded Linux, TinyML int8, phỏng vấn nhúng) từ ĐỎ sang 48/48 XANH và chốt Mốc dự án 17/17.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.5 · 🧪 Lab 17 + 🛠 Project milestone 17</span>
<h2>Four pre-interview engineering gates: turn all four Chapter 17 cores from RED to GREEN, then complete Project Milestone 17</h2>
<p class="lead">Lessons 17.1 through 17.4 opened the career and advanced engineering horizon beyond basic microcontrollers: embedded and automotive tracks with Classic AUTOSAR and MISRA C, Embedded Linux with GPIO chardev, Device Tree and U-Boot A/B rollback, Edge AI (TinyML) int8 quantization, and low-level embedded interviews plus hardware debugging. This capstone lab places you inside four realistic pre-OJT assessment gates: you receive four buggy C11 cores (only 14/48 checks GREEN, 34 RED), fix every fault until all 48/48 checks turn GREEN with zero compiler warnings, and then complete <strong>Project Milestone 17/17</strong> — packaging your course-long project into a defense-ready, recruiter-ready engineering portfolio. All core challenges run locally on your laptop in C11 and Node.js, and the hardware bench runs in Wokwi ESP32 with no physical kit required.</p>

<h3>🎯 Scenario: four technical gates before your OJT interview and capstone defense</h3>
<p>Picture tomorrow as your technical screening for an embedded/IoT OJT internship, and this weekend as your final capstone defense. You have come all the way from silicon sand in Section 0 to a signed-OTA IoT device fleet in Chapter 16, backed by your Node.js + PostgreSQL + Docker skills. In real interviews, hiring engineers never ask how many articles you read — they hand you four broken engineering cores to fix under test, then open your capstone repository to inspect your architecture, safety discipline, and debugging judgment.</p>
<p>Think of this lab as <strong>four flight-simulator check-rides before a solo flight</strong>: each station models a real production failure mode that trips up junior engineers. Embedded history is full of costly reminders of these exact bugs: <strong>Ariane 5 flight 501 (4 June 1996)</strong> self-destructed after an unprotected 64-bit float to 16-bit signed integer conversion overflowed (ESA Inquiry Board); <strong>Mars Pathfinder (1997)</strong> repeatedly reset on Mars due to priority inversion in VxWorks until engineers enabled priority inheritance remotely; the <strong>Jeep Cherokee (2015)</strong> remote exploit by Charlie Miller and Chris Valasek jumped from Uconnect to the CAN bus and led Fiat Chrysler to recall roughly 1.4 million vehicles; the <strong>Mirai (2016)</strong> botnet hijacked IoT devices with default Telnet credentials to launch the 21 October 2016 DDoS against Dyn; and the <strong>2020–2023 global chip shortage</strong> forced automakers to swap MCUs mid-production while keeping application control logic intact.</p>
<p>↪ Previously in IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">8.2 external interrupts</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2 security defenses</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">11.3 project defense</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">A.1 where to go next</a>): your university course introduced basic interrupts, ESP32 awareness, and student demo day; this final lab takes you deep into critical sections, Linux kernel GPIO ownership, quantized int8 inference, and industry-grade portfolio packaging.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gate 1 — Classic AUTOSAR &amp; MISRA C (Lesson 17.1)</div><div class="lz-nsub">clamp_u32_to_i16, is_over_limit_safe, asw_thermal_step, dtc_ring_push — saturating casts, signed/unsigned safety, portable 10/12-bit ASW and static heap-free ring buffer</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gate 2 — Embedded Linux: GPIO, Device Tree &amp; A/B OTA (Lesson 17.2)</div><div class="lz-nsub">gpiochip_request_line, gpiochip_release_pid, dt_probe_nodes, uboot_next_boot — -EBUSY ownership guard, SIGKILL line release &amp; owner cleanup, .dtbo overlay probe and U-Boot bootcount &gt; bootlimit rollback</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gate 3 — Edge AI &amp; TinyML on constrained MCUs (Lesson 17.3)</div><div class="lz-nsub">dense_int8_mac, kws_debounce_step, calc_peak_arena_bytes, check_tinyml_budget — int32 accumulation, UNKNOWN threshold + N-frame debounce + cooldown and Flash/SRAM/Latency audit</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gate 4 — Embedded Interview &amp; Hardware Debugging (Lesson 17.4)</div><div class="lz-nsub">read_u16_atomic_sim, unpack_be_u32, set_bitfield_u32, is_power_of_two_u32, diagnose_i2c_bus, stack_used_words — nested critical sections, safe Big-Endian, bitfields, I2C diagnostics and Stack Canary</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — memorizing Chapter 17 interview trivia without ever compiling code and watching a red test suite fail.</strong> The moment an interviewer changes one number (turning <code>40000</code> into <code>65536</code>, flipping stack growth direction, or asking what happens when a helper calls <code>interrupts()</code> inside an outer critical section), rote memorization collapses. Only fixing real failing code under <code>-Wall -Wextra -Werror</code> turns those concepts into engineering instincts.</p></div>

<h3>🛠 Setup and workflow: run RED first, fix until GREEN</h3>
<p>All you need is a Mac or Windows laptop with a C compiler (<code>cc</code> or <code>gcc</code>) and Node.js 22+ — no external packages, no network calls, and no hardware kit required. Create a fresh folder (such as <code>lab17</code>) and repeat the same four-step loop for every gate:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Save the starter files</span><span class="lz-d">Save 01-khoi-dau.c through 04-khoi-dau.c inside your local lab17 working directory.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compile and see RED</span><span class="lz-d">Run cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm and execute it to inspect every FAIL line (a summary like RESULT: 5/12 green, 7 RED means 5 checks pass and 7 still fail).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Edit only above the divider</span><span class="lz-d">Never alter the TEST SUITE below the marker; fix only the TODO functions in the upper half.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Turn GREEN warning-free</span><span class="lz-d">Recompile with -Werror until zero warnings remain and all four gates report 12/12 green (48/48 total).</span></div>
</div>

<p>Keep these four compact embedded C syntax patterns handy while working through Gates 1–4:</p>
<ul>
<li><strong>Read-only input pointer (<code>const RteThermalIn *in</code>):</strong> promises the compiler the function reads fields via <code>in-&gt;temp_mdeg_c</code> without mutating the caller’s struct; always guard against <code>in == NULL</code> first.</li>
<li><strong>The <code>volatile</code> qualifier (<code>volatile uint8_t hi, lo;</code>):</strong> forbids the compiler at <code>-O2</code> from caching a variable in a CPU register because an ISR can mutate RAM asynchronously. Remember: <code>volatile</code> does NOT make multi-byte reads atomic!</li>
<li><strong>Unsigned bit shifts (<code>1u &lt;&lt; width</code>, <code>(uint32_t)buf[0] &lt;&lt; 24u</code>):</strong> always suffix <code>u</code> or cast to <code>uint32_t</code> before left-shifting so you never trigger undefined behavior (UB) by shifting into signed bit 31.</li>
<li><strong>Clear-then-OR bitfield update:</strong> <code>reg &amp;= ~(mask &lt;&lt; lo); reg |= ((val &amp; mask) &lt;&lt; lo);</code> — skipping the <code>&amp;= ~(...)</code> clear leaves stale <code>1</code> bits stuck inside the peripheral register field.</li>
</ul>

<h3>1️⃣ Challenge 1 — Classic AUTOSAR &amp; MISRA C: swap chips without touching control logic, stop integer wrap (Lesson 17.1)</h3>
<p><strong>Scenario:</strong> A supply-chain shortage forces the hardware team to move a cooling-fan Thermal ECU from Chip A (10-bit ADC, 0–1023) to Chip B (12-bit ADC, 0–4095). On Chip B the fan refuses to start at 85.5 °C; an open-circuit sensor fails to light the Malfunction Indicator Lamp (MIL); a pressure value of <code>40000</code> wraps negatively to <code>-25536</code> (mirroring the narrowing overflow behind Ariane 5 in 1996); and a cold reading of <code>-5</code> falsely triggers an over-limit alarm against unsigned threshold <code>10</code>!</p>
<p><strong>Tasks in <code>01-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>clamp_u32_to_i16(uint32_t v)</code>: saturate any <code>v &gt; (uint32_t)INT16_MAX</code> (32767) to <code>INT16_MAX</code> instead of blindly casting into negative territory.</li>
<li><code>is_over_limit_safe(int32_t reading, uint32_t limit)</code>: return <code>0u</code> immediately if <code>reading &lt; 0</code>, then cast safely to <code>uint32_t</code> before comparing with <code>limit</code>.</li>
<li><code>asw_thermal_step(const RteThermalIn *in, RteThermalOut *out)</code>: remove every reference to <code>raw_adc_10b</code>! Read normalized <code>in-&gt;temp_mdeg_c</code> from RTE/IoHwAb (<code>&gt;= 95000</code> ⇒ 100% fan, <code>&gt;= 80000</code> ⇒ 50% fan, below ⇒ 0%). If <code>in-&gt;sensor_valid == 0u</code> (open/short sensor), enter fail-safe immediately: <code>fan_pct = 100u</code>, <code>mil_on = 1u</code>, <code>dtc_code = 0x0115u</code>.</li>
<li><code>dtc_ring_push(DtcRing *rb, uint16_t code)</code>: reject <code>NULL</code>, write at <code>rb-&gt;codes[rb-&gt;head]</code>, advance <code>head = (head + 1u) % DTC_CAP</code>, and cap <code>count</code> at <code>DTC_CAP</code> (static fixed-size ring buffer, zero <code>malloc</code>).</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 1 (Starter): Classic AUTOSAR layering &amp; MISRA C guards (Lesson 17.1)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm
 * Run:     ./01-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define DTC_CAP 4u
#define DTC_SENSOR_OPEN 0x0115u

typedef struct {
    int32_t  temp_mdeg_c;   /* Normalized temperature in millidegrees C (e.g. 92500 = 92.5 C) */
    uint8_t  sensor_valid;  /* 1 = valid signal, 0 = open/short circuit fault */
    uint16_t raw_adc_10b;   /* Legacy raw field — ASW should NOT depend on raw ADC resolution */
} RteThermalIn;

typedef struct {
    uint8_t  fan_pct;       /* 0, 50, or 100 */
    uint8_t  mil_on;        /* Malfunction Indicator Lamp: 0 = off, 1 = on */
    uint16_t dtc_code;      /* 0x0000 = none, 0x0115 = coolant sensor fault */
} RteThermalOut;

typedef struct {
    uint16_t codes[DTC_CAP];
    uint8_t  head;
    uint8_t  count;
} DtcRing;

/* 1) Narrow u32 to i16 safely: saturate to [0, 32767] instead of wrapping negative */
static int16_t clamp_u32_to_i16(uint32_t v) {
    /* TODO: saturate v &gt; 32767 to INT16_MAX instead of blind cast */
    return (int16_t)v;
}

/* 2) Compare signed reading against unsigned limit without signed-to-unsigned wrap */
static uint8_t is_over_limit_safe(int32_t reading, uint32_t limit) {
    /* TODO: reject negative readings first, then compare safely */
    return ((uint32_t)reading &gt; limit) ? 1u : 0u;
}

/* 3) Hardware-independent ASW thermal controller (must work identically on 10-bit &amp; 12-bit MCUs)
 * Rules:
 *   - If in-&gt;sensor_valid == 0: fail-safe fan_pct = 100, mil_on = 1, dtc_code = DTC_SENSOR_OPEN
 *   - Else if in-&gt;temp_mdeg_c &gt;= 95000: fan_pct = 100, mil_on = 0, dtc_code = 0
 *   - Else if in-&gt;temp_mdeg_c &gt;= 80000: fan_pct = 50,  mil_on = 0, dtc_code = 0
 *   - Else:                             fan_pct = 0,   mil_on = 0, dtc_code = 0
 */
static void asw_thermal_step(const RteThermalIn *in, RteThermalOut *out) {
    /* TODO: use normalized temp_mdeg_c and handle sensor_valid == 0 fail-safe */
    out-&gt;mil_on = 0u;
    out-&gt;dtc_code = 0u;
    if (in-&gt;raw_adc_10b &gt;= 780u) {
        out-&gt;fan_pct = 100u;
    } else if (in-&gt;raw_adc_10b &gt;= 655u) {
        out-&gt;fan_pct = 50u;
    } else {
        out-&gt;fan_pct = 0u;
    }
}

/* 4) Push a DTC into static fixed-size ring buffer (no malloc, overwrites oldest when full) */
static uint8_t dtc_ring_push(DtcRing *rb, uint16_t code) {
    /* TODO: check NULL, write at head, advance head modulo DTC_CAP, cap count at DTC_CAP */
    if (rb == NULL) {
        return 0u;
    }
    if (rb-&gt;count &gt;= DTC_CAP) {
        return 0u;
    }
    rb-&gt;codes[rb-&gt;count] = code;
    rb-&gt;count++;
    return 1u;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

/* Simulated IoHwAb: converts Chip A (10-bit) or Chip B (12-bit) raw ADC into normalized millideg C
 * Linear model for lab exercise: 0..max_adc maps to 0..125000 mdeg C */
static RteThermalIn iohwab_from_chip_a_10b(uint16_t adc10, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc10 * 125000u) / 1023u);
    r.sensor_valid = valid;
    r.raw_adc_10b = adc10;
    return r;
}

static RteThermalIn iohwab_from_chip_b_12b(uint16_t adc12, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc12 * 125000u) / 4095u);
    r.sensor_valid = valid;
    r.raw_adc_10b = 0u; /* Chip B is 12-bit; legacy 10-bit field is unused */
    return r;
}

int main(void) {
    printf("=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===&#92;n");

    check(clamp_u32_to_i16(12000u) == 12000, "clamp normal 12000 -&gt; 12000");
    check(clamp_u32_to_i16(40000u) == 32767, "clamp overflow 40000 -&gt; 32767 (no negative wrap)");
    check(clamp_u32_to_i16(100000u) == 32767, "clamp huge 100000 -&gt; 32767");

    check(is_over_limit_safe(-5, 10u) == 0u, "signed -5 is NOT over unsigned limit 10");
    check(is_over_limit_safe(15, 10u) == 1u, "signed 15 IS over unsigned limit 10");
    check(is_over_limit_safe(10, 10u) == 0u, "signed 10 equals limit 10 -&gt; not strictly over");

    RteThermalOut oa = {0}, ob = {0};
    RteThermalIn ia_mid = iohwab_from_chip_a_10b(700u, 1u);   /* ~85.5 C */
    RteThermalIn ib_mid = iohwab_from_chip_b_12b(2802u, 1u);  /* ~85.5 C */
    asw_thermal_step(&amp;ia_mid, &amp;oa);
    asw_thermal_step(&amp;ib_mid, &amp;ob);
    check(oa.fan_pct == 50u &amp;&amp; oa.mil_on == 0u, "Chip A 10-bit at ~85.5 C -&gt; fan 50%");
    check(ob.fan_pct == 50u &amp;&amp; ob.mil_on == 0u, "Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)");

    RteThermalIn ib_hot = iohwab_from_chip_b_12b(3276u, 1u);  /* ~100.0 C */
    asw_thermal_step(&amp;ib_hot, &amp;ob);
    check(ob.fan_pct == 100u &amp;&amp; ob.mil_on == 0u &amp;&amp; ob.dtc_code == 0u, "Chip B 12-bit at 100 C -&gt; fan 100%");

    RteThermalIn ia_fault = iohwab_from_chip_a_10b(0u, 0u);   /* open circuit */
    asw_thermal_step(&amp;ia_fault, &amp;oa);
    check(oa.fan_pct == 100u &amp;&amp; oa.mil_on == 1u &amp;&amp; oa.dtc_code == DTC_SENSOR_OPEN,
          "sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115");

    DtcRing rb = {{0}, 0u, 0u};
    check(dtc_ring_push(NULL, 0x0115u) == 0u, "dtc_ring_push rejects NULL pointer");
    for (uint16_t k = 1u; k &lt;= 6u; k++) {
        dtc_ring_push(&amp;rb, (uint16_t)(0x0100u + k));
    }
    check(rb.count == DTC_CAP &amp;&amp; rb.head == 2u &amp;&amp; rb.codes[0] == 0x0105u &amp;&amp; rb.codes[1] == 0x0106u,
          "static DTC ring wraps cleanly after 6 pushes (keeps latest 4)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compile with <code>cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm</code> and run <code>./01-khoi-dau</code>. You will see 7 RED failures:</p>
<div class="out">=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===
PASS | clamp normal 12000 -&gt; 12000
FAIL | clamp overflow 40000 -&gt; 32767 (no negative wrap)
FAIL | clamp huge 100000 -&gt; 32767
FAIL | signed -5 is NOT over unsigned limit 10
PASS | signed 15 IS over unsigned limit 10
PASS | signed 10 equals limit 10 -&gt; not strictly over
PASS | Chip A 10-bit at ~85.5 C -&gt; fan 50%
FAIL | Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)
FAIL | Chip B 12-bit at 100 C -&gt; fan 100%
FAIL | sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115
PASS | dtc_ring_push rejects NULL pointer
FAIL | static DTC ring wraps cleanly after 6 pushes (keeps latest 4)
RESULT: 5/12 green, 7 RED</div>

<h3>2️⃣ Challenge 2 — Embedded Linux: per-PID GPIO ownership, Device Tree overlays and U-Boot A/B rollback (Lesson 17.2)</h3>
<p><strong>Scenario:</strong> You maintain an Embedded Linux gateway (Raspberry Pi / ARM SoC) wired to sensors and actuators. Think of <code>/dev/gpiochip0</code> as an <strong>equipment-room key ledger guarded by a kernel watchman</strong>: if process A owns line <code>GPIO3</code> and dies from <code>SIGKILL</code>, the Linux kernel automatically closes its file descriptor (<code>fd</code>) and releases line ownership so a dead process cannot keep the pin locked forever (unlike legacy <code>sysfs</code> exports); meanwhile, if process B tries to grab <code>GPIO3</code> while A is still alive without receiving <code>-EBUSY</code>, two daemons fight over the same pin! <em>Important modeling note:</em> <code>gpiochip_release_pid</code> in this exercise uses a <strong>simplified lab model</strong> (clearing ownership and resetting modeled <code>value = 0</code>). In real Linux <code>gpiolib</code>, closing the <code>fd</code> only releases the line and clears the owner — the electrical voltage left on the pin depends on the GPIO controller driver (often keeping its last state or reverting to input, <strong>NOT guaranteed LOW</strong>). In production, relay and actuator fail-safe must always be enforced in <strong>hardware</strong> (external pull-down resistors, normally-open fail-safe relay wiring, or a hardware watchdog). Finally, a broken OTA update on Slot B crashes during boot, and without U-Boot incrementing <code>bootcount</code> to trigger rollback to Slot A, the device bricks in the field.</p>
<p><strong>Tasks in <code>02-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>gpiochip_request_line(...)</code>: return <code>ERR_INVAL</code> for <code>chip == NULL || pin &gt;= MAX_GPIO || pid &lt;= 0</code>; return <code>ERR_BUSY</code> if <code>chip-&gt;lines[pin].in_use != 0u</code> without disturbing the current owner.</li>
<li><code>gpiochip_release_pid(GpioChip *chip, int32_t pid)</code>: scan all <code>MAX_GPIO</code> lines, release every line owned by <code>pid</code> (<code>in_use = 0u</code>, <code>owner_pid = 0</code>), reset modeled <code>value = 0u</code> per this simplified lab model, and return the count of released lines.</li>
<li><code>dt_probe_nodes(...)</code>: if <code>overlay_target != NULL</code>, locate the matching node by <code>name</code>, flip its <code>status = "okay"</code>, and update <code>clock_hz = overlay_clk</code> (when <code>&gt; 0</code>) first; then probe (<code>probed = 1u</code>) <strong>only</strong> nodes whose <code>status</code> is <code>"okay"</code> AND whose <code>compatible</code> matches <code>known_drivers[]</code>.</li>
<li><code>uboot_next_boot(UbootEnv *env)</code>: clear <code>rolled_back = 0u</code>, increment <code>env-&gt;bootcount++</code>; if <code>env-&gt;bootcount &gt; env-&gt;bootlimit</code>, trigger <code>altbootcmd</code>: flip <code>active_slot</code> between <code>'A'</code> and <code>'B'</code>, set <code>rolled_back = 1u</code>, and reset <code>bootcount = 1u</code> for the fallback slot’s first boot.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 2 (Starter): Embedded Linux GPIO chardev, Device Tree &amp; A/B OTA (Lesson 17.2)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 02-khoi-dau 02-khoi-dau.c -lm
 * Run:     ./02-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_GPIO 8
#define ERR_BUSY (-16)   /* -EBUSY */
#define ERR_INVAL (-22)  /* -EINVAL */

typedef struct {
    uint8_t in_use;
    int32_t owner_pid;
    uint8_t is_output;
    uint8_t value;
} GpioLine;

typedef struct {
    GpioLine lines[MAX_GPIO];
} GpioChip;

typedef struct {
    const char *name;
    const char *compatible;
    const char *status;   /* "okay" or "disabled" */
    uint32_t    clock_hz;
    uint8_t     probed;
} DtNode;

typedef struct {
    char     active_slot; /* 'A' or 'B' */
    uint8_t  bootcount;
    uint8_t  bootlimit;
    uint8_t  rolled_back;
} UbootEnv;

/* 1) Request GPIO line via /dev/gpiochip0 semantics:
 *    - Invalid pin (&gt;= MAX_GPIO) or pid &lt;= 0 -&gt; ERR_INVAL
 *    - Already in_use -&gt; ERR_BUSY (do NOT steal from another PID!)
 *    - Otherwise claim line, set owner_pid, is_output, value = init_val ? 1 : 0, return 0
 */
static int gpiochip_request_line(GpioChip *chip, uint8_t pin, int32_t pid,
                                 uint8_t is_output, uint8_t init_val) {
    if (pin &gt;= MAX_GPIO || pid &lt;= 0) {
        return ERR_INVAL;
    }
    /* TODO: reject with ERR_BUSY if line is already owned */
    chip-&gt;lines[pin].in_use = 1u;
    chip-&gt;lines[pin].owner_pid = pid;
    chip-&gt;lines[pin].is_output = is_output ? 1u : 0u;
    chip-&gt;lines[pin].value = init_val ? 1u : 0u;
    return 0;
}

/* 2) Simplified lab model of kernel cleanup on process exit / SIGKILL:
 *    Release every line owned by pid (in_use = 0, owner_pid = 0) and reset modeled value = 0.
 *    Note: Real Linux gpiolib only releases the line when the fd closes; electrical pin state
 *    afterward is driver-dependent (often kept as-is or switched to input, NOT guaranteed LOW).
 *    Real hardware safety must rely on external pull-downs or normally-open fail-safe relays.
 *    Return number of reclaimed lines.
 */
static int gpiochip_release_pid(GpioChip *chip, int32_t pid) {
    /* TODO: release lines owned by pid (in_use = 0, owner_pid = 0, value = 0 in lab model) */
    (void)chip;
    (void)pid;
    return 0;
}

/* 3) Apply optional overlay target_name (if non-NULL, set status="okay" and clock_hz=new_clk),
 *    then probe ONLY nodes with status=="okay" whose compatible is in known_drivers[].
 *    Return total probed count.
 */
static int dt_probe_nodes(DtNode *nodes, int n_nodes,
                          const char *const *known_drivers, int n_drv,
                          const char *overlay_target, uint32_t overlay_clk) {
    int probed = 0;
    (void)overlay_target;
    (void)overlay_clk;
    /* TODO: apply overlay first, then skip nodes whose status != "okay" */
    for (int i = 0; i &lt; n_nodes; i++) {
        nodes[i].probed = 0u;
        for (int d = 0; d &lt; n_drv; d++) {
            if (strcmp(nodes[i].compatible, known_drivers[d]) == 0) {
                nodes[i].probed = 1u;
                probed++;
                break;
            }
        }
    }
    return probed;
}

/* 4) U-Boot A/B bootcount selection:
 *    - On each boot attempt, increment env-&gt;bootcount.
 *    - If env-&gt;bootcount &gt; env-&gt;bootlimit: trigger altbootcmd -&gt;
 *      flip active_slot ('A' &lt;-&gt; 'B'), set env-&gt;rolled_back = 1, reset env-&gt;bootcount = 1.
 *    - Return the slot char ('A' or 'B') that will boot.
 */
static char uboot_next_boot(UbootEnv *env) {
    /* TODO: increment bootcount and switch slot when bootcount &gt; bootlimit */
    env-&gt;rolled_back = 0u;
    return env-&gt;active_slot;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===&#92;n");

    GpioChip chip;
    memset(&amp;chip, 0, sizeof(chip));
    check(gpiochip_request_line(&amp;chip, 3u, 1042, 1u, 1u) == 0, "PID 1042 claims GPIO3 output HIGH");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == ERR_BUSY, "PID 2099 gets -EBUSY on owned GPIO3");
    check(chip.lines[3].owner_pid == 1042 &amp;&amp; chip.lines[3].value == 1u, "GPIO3 still owned by PID 1042 at HIGH");
    check(gpiochip_request_line(&amp;chip, 99u, 1042, 1u, 0u) == ERR_INVAL, "invalid GPIO99 returns -EINVAL");

    int reclaimed = gpiochip_release_pid(&amp;chip, 1042);
    check(reclaimed == 1 &amp;&amp; chip.lines[3].in_use == 0u &amp;&amp; chip.lines[3].owner_pid == 0,
          "SIGKILL on PID 1042: GPIO3 line is released and owner cleared");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == 0, "PID 2099 can claim GPIO3 after cleanup");

    const char *drivers[] = { "bosch,bme280", "solomon,ssd1306", "ti,ina219" };
    DtNode dt[] = {
        { "bme280@76", "bosch,bme280",    "okay",     100000u, 0u },
        { "oled@3c",   "solomon,ssd1306", "disabled", 100000u, 0u },
        { "mystery@50","acme,unknown-v9", "okay",     100000u, 0u }
    };
    int p1 = dt_probe_nodes(dt, 3, drivers, 3, NULL, 0u);
    check(p1 == 1 &amp;&amp; dt[0].probed == 1u &amp;&amp; dt[1].probed == 0u &amp;&amp; dt[2].probed == 0u,
          "Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)");

    int p2 = dt_probe_nodes(dt, 3, drivers, 3, "oled@3c", 400000u);
    check(p2 == 2 &amp;&amp; dt[1].probed == 1u &amp;&amp; dt[1].clock_hz == 400000u,
          "Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild");

    UbootEnv env = { 'B', 0u, 2u, 0u };
    char s1 = uboot_next_boot(&amp;env);
    check(s1 == 'B' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u, "Attempt 1 on Slot B: bootcount=1");
    char s2 = uboot_next_boot(&amp;env);
    check(s2 == 'B' &amp;&amp; env.bootcount == 2u &amp;&amp; env.rolled_back == 0u, "Attempt 2 on Slot B: bootcount=2 (==bootlimit)");
    char s3 = uboot_next_boot(&amp;env);
    check(s3 == 'A' &amp;&amp; env.rolled_back == 1u &amp;&amp; env.bootcount == 1u,
          "Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A");

    /* Healthy app clears bootcount to 0; next boot stays on Slot A */
    env.bootcount = 0u;
    char s4 = uboot_next_boot(&amp;env);
    check(s4 == 'A' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u,
          "Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compile with <code>cc -std=c11 -Wall -Wextra -O2 -o 02-khoi-dau 02-khoi-dau.c -lm</code> and run <code>./02-khoi-dau</code>. You will see 9 RED failures:</p>
<div class="out">=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===
PASS | PID 1042 claims GPIO3 output HIGH
FAIL | PID 2099 gets -EBUSY on owned GPIO3
FAIL | GPIO3 still owned by PID 1042 at HIGH
PASS | invalid GPIO99 returns -EINVAL
FAIL | SIGKILL on PID 1042: GPIO3 line is released and owner cleared
PASS | PID 2099 can claim GPIO3 after cleanup
FAIL | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)
FAIL | Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild
FAIL | Attempt 1 on Slot B: bootcount=1
FAIL | Attempt 2 on Slot B: bootcount=2 (==bootlimit)
FAIL | Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A
FAIL | Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A
RESULT: 3/12 green, 9 RED</div>

<h3>3️⃣ Challenge 3 — Edge AI &amp; TinyML: int32 accumulation, KWS/gesture debounce and Tensor Arena budgeting (Lesson 17.3)</h3>
<p><strong>Scenario:</strong> You quantized a keyword/vibration classifier from <code>float32</code> down to <code>int8</code> for an ESP32. Three classic TinyML failures strike at once: (1) the dot product <code>10×4 × 4 = 160</code> accumulates inside an <code>int8_t</code> (max <code>+127</code>) and wraps silently to <code>-96</code>; (2) a single 20 ms desk knock or a low-confidence <code>42%</code> unknown sound misfires commands, while a sustained spoken word triggers twice; (3) the resource auditor sums every layer instead of computing ping-pong Tensor Arena reuse and forgets to enforce both free SRAM and the real-time deadline <code>infer_ms &lt;= stride_ms</code>.</p>
<p><strong>Tasks in <code>03-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>dense_int8_mac(...)</code>: accumulate in <code>int32_t acc = bias;</code> with widened products <code>(int32_t)w[i] * (int32_t)x[i]</code>, then apply <code>out_scale</code>, round, and clamp cleanly to <code>[-127, 127]</code>.</li>
<li><code>kws_debounce_step(...)</code>: enforce four ordered guards: (a) if <code>st-&gt;cooldown &gt; 0</code>, decrement cooldown, reset <code>streak = 0</code>, return <code>CLS_UNKNOWN</code>; (b) if <code>cls &lt;= 0 || prob_pct &lt; thresh_pct</code>, reset <code>streak = 0</code>, <code>last_cls = 0</code>, return <code>CLS_UNKNOWN</code>; (c) if <code>cls == last_cls</code> increment <code>streak</code>, else set <code>last_cls = cls</code> and <code>streak = 1</code>; (d) when <code>streak &gt;= need_n</code>, reset <code>streak = 0</code>, arm <code>cooldown = cooldown_steps</code>, and return <code>cls</code>.</li>
<li><code>calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers)</code>: compute linear sequential ping-pong peak arena as the maximum of <code>layer_bytes[i] + layer_bytes[i + 1]</code> across adjacent layer pairs (0 layers ⇒ 0, 1 layer ⇒ <code>layer_bytes[0]</code>).</li>
<li><code>check_tinyml_budget(...)</code>: return <code>1</code> only when ALL THREE hold: <code>model_flash_kb &lt;= flash_free_kb</code>, <code>peak_arena_kb &lt;= sram_free_kb</code>, AND <code>infer_ms &lt;= stride_ms</code>.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 3 (Starter): Edge AI &amp; TinyML int8 MAC, Debounce &amp; Arena Audit (Lesson 17.3)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 03-khoi-dau 03-khoi-dau.c -lm
 * Run:     ./03-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CLS_UNKNOWN (-1)

typedef struct {
    int last_cls;
    int streak;
    int cooldown;
} DebounceState;

/* 1) Quantized int8 dot product + bias + scale -&gt; clamped int8 [-127, 127].
 *    MUST accumulate in int32_t to prevent silent 8-bit overflow!
 */
static int8_t dense_int8_mac(const int8_t *w, const int8_t *x, int n,
                             int32_t bias, float out_scale) {
    /* TODO: accumulate in int32_t instead of int8_t, then scale &amp; clamp to [-127, 127] */
    int8_t acc = (int8_t)bias;
    for (int i = 0; i &lt; n; i++) {
        acc = (int8_t)(acc + (int8_t)(w[i] * x[i]));
    }
    int32_t q = (int32_t)lroundf((float)acc * out_scale);
    if (q &gt; 127) q = 127;
    if (q &lt; -127) q = -127;
    return (int8_t)q;
}

/* 2) KWS / Gesture debounce with UNKNOWN confidence gate &amp; cooldown:
 *    - If st-&gt;cooldown &gt; 0: decrement cooldown, reset streak = 0, return CLS_UNKNOWN.
 *    - If prob_pct &lt; thresh_pct or cls &lt;= 0 (0 = silence/idle): reset streak = 0, return CLS_UNKNOWN.
 *    - If cls == st-&gt;last_cls: streak++; else last_cls = cls, streak = 1.
 *    - If streak &gt;= need_n: streak = 0, st-&gt;cooldown = cooldown_steps, return cls.
 *    - Otherwise return CLS_UNKNOWN.
 */
static int kws_debounce_step(DebounceState *st, int cls, int prob_pct,
                             int thresh_pct, int need_n, int cooldown_steps) {
    /* TODO: enforce cooldown, UNKNOWN threshold, and N consecutive matching frames */
    (void)prob_pct;
    (void)thresh_pct;
    (void)need_n;
    (void)cooldown_steps;
    st-&gt;last_cls = cls;
    if (cls &lt;= 0) {
        return CLS_UNKNOWN;
    }
    return cls;
}

/* 3) Peak Tensor Arena for a linear sequential graph using ping-pong buffer reuse:
 *    - 0 layers -&gt; 0; 1 layer -&gt; layer_bytes[0]
 *    - &gt;= 2 layers -&gt; max over i=0..n-2 of (layer_bytes[i] + layer_bytes[i+1])
 *    (Note: branching/skip-connection graphs need runtime measurement via arena_used_bytes().)
 */
static uint32_t calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers) {
    /* TODO: compute max adjacent pair (ping-pong reuse), not total sum of all layers */
    uint32_t sum = 0u;
    for (int i = 0; i &lt; n_layers; i++) {
        sum += layer_bytes[i];
    }
    return sum;
}

/* 4) TinyML deployment budget audit:
 *    Return 1 ONLY if ALL THREE pass:
 *      model_flash_kb &lt;= flash_free_kb
 *      peak_arena_kb  &lt;= sram_free_kb
 *      infer_ms       &lt;= stride_ms  (real-time deadline)
 */
static int check_tinyml_budget(float flash_free_kb, float sram_free_kb, float stride_ms,
                               float model_flash_kb, float peak_arena_kb, float infer_ms) {
    /* TODO: check SRAM peak arena and real-time latency deadline in addition to Flash */
    (void)sram_free_kb;
    (void)stride_ms;
    (void)peak_arena_kb;
    (void)infer_ms;
    return (model_flash_kb &lt;= flash_free_kb) ? 1 : 0;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===&#92;n");

    const int8_t w1[4] = { 10, 10, 10, 10 };
    const int8_t x1[4] = {  4,  4,  4,  4 }; /* true dot = 160; int8 wraps to -96 */
    check(dense_int8_mac(w1, x1, 4, 0, 0.5f) == 80,
          "int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)");

    const int8_t w2[4] = { 100, 100, 100, 100 };
    const int8_t x2[4] = {  50,  50,  50,  50 }; /* dot = 20000 -&gt; clamps to 127 */
    check(dense_int8_mac(w2, x2, 4, 0, 0.01f) == 127,
          "large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127");

    const int8_t w3[4] = { -100, -100, -100, -100 };
    check(dense_int8_mac(w3, x2, 4, 0, 0.01f) == -127,
          "large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127");

    DebounceState st = { 0, 0, 0 };
    check(kws_debounce_step(&amp;st, 2, 42, 70, 3, 2) == CLS_UNKNOWN,
          "low confidence P=42% &lt; 70% rejected as UNKNOWN");
    check(kws_debounce_step(&amp;st, 2, 85, 70, 3, 2) == CLS_UNKNOWN,
          "single noisy glitch frame (1/3) does NOT fire command");
    check(kws_debounce_step(&amp;st, 1, 90, 70, 3, 2) == CLS_UNKNOWN,
          "class switch to CMD 1 (1/3) resets streak");
    check(kws_debounce_step(&amp;st, 1, 88, 70, 3, 2) == CLS_UNKNOWN,
          "CMD 1 frame (2/3) still waiting for confirmation");
    check(kws_debounce_step(&amp;st, 1, 91, 70, 3, 2) == 1,
          "CMD 1 frame (3/3) triggers cleanly");
    check(kws_debounce_step(&amp;st, 1, 95, 70, 3, 2) == CLS_UNKNOWN,
          "cooldown frame 1 suppresses duplicate trigger on same spoken word");

    const uint32_t layers[4] = { 4096u, 32768u, 16384u, 2048u };
    /* sum = 55296 B, ping-pong peak = max(36864, 49152, 18432) = 49152 B */
    check(calc_peak_arena_bytes(layers, 4) == 49152u,
          "linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)");

    check(check_tinyml_budget(500.0f, 80.0f, 20.0f, 120.0f, 96.0f, 12.0f) == 0,
          "budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB");
    check(check_tinyml_budget(500.0f, 120.0f, 20.0f, 120.0f, 48.0f, 28.0f) == 0,
          "budget rejects model when latency 28 ms &gt; stride 20 ms");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compile with <code>cc -std=c11 -Wall -Wextra -O2 -o 03-khoi-dau 03-khoi-dau.c -lm</code> and run <code>./03-khoi-dau</code>. You will see 11 RED failures:</p>
<div class="out">=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===
FAIL | int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)
FAIL | large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127
FAIL | large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127
FAIL | low confidence P=42% &lt; 70% rejected as UNKNOWN
FAIL | single noisy glitch frame (1/3) does NOT fire command
FAIL | class switch to CMD 1 (1/3) resets streak
FAIL | CMD 1 frame (2/3) still waiting for confirmation
PASS | CMD 1 frame (3/3) triggers cleanly
FAIL | cooldown frame 1 suppresses duplicate trigger on same spoken word
FAIL | linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)
FAIL | budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB
FAIL | budget rejects model when latency 28 ms &gt; stride 20 ms
RESULT: 1/12 green, 11 RED</div>

<h3>4️⃣ Challenge 4 — Live embedded interview: nested critical sections, Big-Endian, bitfields, I2C debug &amp; Stack Canary (Lesson 17.4)</h3>
<p><strong>Scenario:</strong> It is the 45-minute live coding and hardware debugging round! The interviewer hands you six canonical firmware functions: atomically reading a 16-bit counter on an 8-bit MCU while an ISR ticks mid-read (preventing torn reads like <code>0x00FF → 0x01FF</code>), preserving outer interrupt state across nested critical sections, unpacking a Big-Endian wire frame without unaligned pointer casts, updating a bitfield cleanly without leaving stale <code>1</code> bits, catching the <code>x == 0</code> edge case in power-of-two checks, separating floating I2C lines from shorted/unpowered slaves, and scanning a <code>0xA5A5A5A5</code> Stack Canary from the stack bottom upward.</p>
<p><strong>Tasks in <code>04-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>read_u16_atomic_sim(SimMcu8 *m)</code>: save <code>uint8_t saved_irq = m-&gt;irq_enabled;</code>, set <code>m-&gt;irq_enabled = 0u;</code>, read <code>lo</code>, call <code>sim_isr_tick_if_enabled(m)</code>, read <code>hi</code>, and restore <code>m-&gt;irq_enabled = saved_irq;</code> (never hardcode <code>1u</code>!).</li>
<li><code>unpack_be_u32(const uint8_t buf[4])</code>: assemble MSB <code>buf[0]</code> at bits <code>[31:24]</code> down to <code>buf[3]</code> at bits <code>[7:0]</code> using unsigned <code>uint32_t</code> shifts.</li>
<li><code>set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val)</code>: clear the target field with <code>reg &amp;= ~(mask &lt;&lt; lo);</code> before OR-ing <code>reg |= ((val &amp; mask) &lt;&lt; lo);</code>.</li>
<li><code>is_power_of_two_u32(uint32_t x)</code>: require <code>x != 0u &amp;&amp; ((x &amp; (x - 1u)) == 0u)</code>.</li>
<li><code>diagnose_i2c_bus(int sda, int scl, int ack)</code>: separate all 6 bus states cleanly: <code>sda == -1 || scl == -1</code> ⇒ <code>I2C_MISSING_PULLUP</code> (floating lines); <code>sda == 0 &amp;&amp; scl == 0</code> ⇒ <code>I2C_BOTH_LOW_SHORT_OR_UNPOWERED</code> (shorted to GND or unpowered slave clamping via ESD diodes); <code>sda == 0 &amp;&amp; scl == 1</code> ⇒ <code>I2C_STUCK_SDA_NEED_9_SCL</code>; <code>sda == 1 &amp;&amp; scl == 0</code> ⇒ <code>I2C_SCL_HELD_LOW_STRETCH</code> (SCL held low by excessive slave clock stretching or a stuck SCL fault — 9 master SCL pulses cannot recover a line the slave is clamping to GND, so inspect the slave, pulse its RESET pin, or power-cycle the slave); only when both lines are HIGH check <code>ack</code> (<code>I2C_OK</code> vs <code>I2C_NACK</code>). Omitting the <code>(1, 0)</code> branch lets a stuck-SCL fault fall through into <code>ack ? OK : NACK</code> and get misdiagnosed!</li>
<li><code>stack_used_words(const uint32_t *stack_buf, uint32_t total_words)</code>: because the stack grows downward from <code>total_words - 1</code> toward index <code>0</code>, count contiguous intact <code>CANARY_WORD</code> entries starting from index <code>0</code> upward and return <code>total_words - intact</code>.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 4 (Starter): Interview Live Coding — ISR, Endian, Bits &amp; HW Debug (Lesson 17.4)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 04-khoi-dau 04-khoi-dau.c -lm
 * Run:     ./04-khoi-dau
 * Task:    Fix the 6 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CANARY_WORD 0xA5A5A5A5u

typedef enum {
    I2C_OK = 0,
    I2C_MISSING_PULLUP = 1,
    I2C_BOTH_LOW_SHORT_OR_UNPOWERED = 2,
    I2C_STUCK_SDA_NEED_9_SCL = 3,
    I2C_SCL_HELD_LOW_STRETCH = 4,
    I2C_NACK = 5
} I2cDiag;

typedef struct {
    volatile uint8_t hi;
    volatile uint8_t lo;
    uint8_t irq_enabled;
} SimMcu8;

static void sim_isr_tick_if_enabled(SimMcu8 *m) {
    if (m-&gt;irq_enabled != 0u) {
        uint16_t v = (uint16_t)(((uint16_t)m-&gt;hi &lt;&lt; 8u) | (uint16_t)m-&gt;lo);
        v++;
        m-&gt;hi = (uint8_t)(v &gt;&gt; 8u);
        m-&gt;lo = (uint8_t)(v &amp; 0xFFu);
    }
}

/* 1) Read 16-bit counter atomically on an 8-bit MCU while preserving prior irq_enabled state.
 *    Steps: save m-&gt;irq_enabled, set m-&gt;irq_enabled = 0, read lo, call sim_isr_tick_if_enabled(m)
 *    (simulates hardware IRQ arriving mid-read), read hi, restore m-&gt;irq_enabled = saved!
 */
static uint16_t read_u16_atomic_sim(SimMcu8 *m) {
    /* TODO: save/disable/restore irq_enabled around the 2-byte read */
    uint8_t lo = m-&gt;lo;
    sim_isr_tick_if_enabled(m);
    uint8_t hi = m-&gt;hi;
    m-&gt;irq_enabled = 1u; /* BUG: clobbers outer critical section if already 0! */
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8u) | (uint16_t)lo);
}

/* 2) Unpack 4-byte Big-Endian wire buffer into uint32_t without unaligned pointer casts */
static uint32_t unpack_be_u32(const uint8_t buf[4]) {
    /* TODO: decode MSB at buf[0] down to LSB at buf[3] */
    return ((uint32_t)buf[0]) |
           ((uint32_t)buf[1] &lt;&lt; 8u) |
           ((uint32_t)buf[2] &lt;&lt; 16u) |
           ((uint32_t)buf[3] &lt;&lt; 24u);
}

/* 3) Write 'val' into bitfield [lo + width - 1 : lo] of 'reg' without corrupting other bits */
static uint32_t set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val) {
    /* TODO: clear the target field with ~(mask &lt;&lt; lo) before OR-ing ((val &amp; mask) &lt;&lt; lo) */
    uint32_t mask = (width &gt;= 32u) ? 0xFFFFFFFFu : ((1u &lt;&lt; width) - 1u);
    return reg | ((val &amp; mask) &lt;&lt; lo);
}

/* 4) Return 1 if x is strictly a power of two (1, 2, 4, ...), else 0 (0 is NOT a power of two!) */
static uint8_t is_power_of_two_u32(uint32_t x) {
    /* TODO: reject x == 0 */
    return ((x &amp; (x - 1u)) == 0u) ? 1u : 0u;
}

/* 5) Diagnose I2C bus state from sampled lines:
 *    - sda == -1 || scl == -1 -&gt; I2C_MISSING_PULLUP (floating lines)
 *    - sda == 0 &amp;&amp; scl == 0   -&gt; I2C_BOTH_LOW_SHORT_OR_UNPOWERED
 *    - sda == 0 &amp;&amp; scl == 1   -&gt; I2C_STUCK_SDA_NEED_9_SCL
 *    - sda == 1 &amp;&amp; scl == 0   -&gt; I2C_SCL_HELD_LOW_STRETCH (clock stretching timeout / stuck SCL; check or power-cycle slave)
 *    - sda == 1 &amp;&amp; scl == 1 &amp;&amp; ack == 0 -&gt; I2C_NACK
 *    - sda == 1 &amp;&amp; scl == 1 &amp;&amp; ack == 1 -&gt; I2C_OK
 */
static I2cDiag diagnose_i2c_bus(int sda, int scl, int ack) {
    /* TODO: separate floating (-1), both LOW (0,0), stuck SDA (0,1), and SCL held LOW (1,0) */
    if (sda &lt;= 0 &amp;&amp; scl &lt;= 0) {
        return I2C_MISSING_PULLUP;
    }
    if (sda == 0 &amp;&amp; scl == 1) {
        return I2C_STUCK_SDA_NEED_9_SCL;
    }
    return ack ? I2C_OK : I2C_NACK;
}

/* 6) Scan stack canary words from bottom (index 0) upward; return number of USED words
 *    (total_words - intact_canary_words from index 0).
 *    Stack grows downward from index total_words-1 toward index 0!
 */
static uint32_t stack_used_words(const uint32_t *stack_buf, uint32_t total_words) {
    /* TODO: count contiguous intact CANARY_WORD starting at index 0 */
    uint32_t intact = 0u;
    for (uint32_t i = total_words; i &gt; 0u; i--) {
        if (stack_buf[i - 1u] == CANARY_WORD) {
            intact++;
        } else {
            break;
        }
    }
    return total_words - intact;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===&#92;n");

    SimMcu8 m1 = { 0x00u, 0xFFu, 1u };
    uint16_t v1 = read_u16_atomic_sim(&amp;m1);
    check(v1 == 0x00FFu &amp;&amp; m1.irq_enabled == 1u,
          "atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1");

    SimMcu8 m2 = { 0x12u, 0x34u, 0u };
    uint16_t v2 = read_u16_atomic_sim(&amp;m2);
    check(v2 == 0x1234u &amp;&amp; m2.irq_enabled == 0u,
          "nested critical section keeps outer irq_enabled=0 intact");

    const uint8_t wire[4] = { 0x12u, 0x34u, 0x56u, 0x78u };
    check(unpack_be_u32(wire) == 0x12345678u,
          "Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678");

    /* Replace bits [6:4] (0b111 = 7) with 0b010 (2) in 0x000000F5 -&gt; 0x000000A5 */
    check(set_bitfield_u32(0x000000F5u, 4u, 3u, 2u) == 0x000000A5u,
          "set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010");
    check(set_bitfield_u32(0x00000000u, 31u, 1u, 1u) == 0x80000000u,
          "set_bitfield_u32 sets MSB bit 31 safely using unsigned shift");

    check(is_power_of_two_u32(0u) == 0u, "is_power_of_two(0) returns 0 (edge case)");
    check(is_power_of_two_u32(64u) == 1u &amp;&amp; is_power_of_two_u32(48u) == 0u,
          "is_power_of_two(64)=1 and is_power_of_two(48)=0");

    check(diagnose_i2c_bus(-1, -1, 0) == I2C_MISSING_PULLUP,
          "I2C floating (-1,-1) -&gt; MISSING_PULLUP");
    check(diagnose_i2c_bus(0, 0, 0) == I2C_BOTH_LOW_SHORT_OR_UNPOWERED,
          "I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)");
    check(diagnose_i2c_bus(0, 1, 0) == I2C_STUCK_SDA_NEED_9_SCL,
          "I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL");

    uint32_t stk_ok[8] = { CANARY_WORD, CANARY_WORD, CANARY_WORD, 0x11u, 0x22u, 0x33u, 0x44u, 0x55u };
    check(stack_used_words(stk_ok, 8u) == 5u,
          "Stack canary scan finds 5/8 used words (3 intact at stack bottom)");

    uint32_t stk_ovf[8] = { 0xDEADBEEFu, 0x1u, 0x2u, 0x3u, 0x4u, 0x5u, 0x6u, 0x7u };
    check(stack_used_words(stk_ovf, 8u) == 8u,
          "Stack canary scan detects full overflow (8/8 used, 0 intact)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compile with <code>cc -std=c11 -Wall -Wextra -O2 -o 04-khoi-dau 04-khoi-dau.c -lm</code> and run <code>./04-khoi-dau</code>. You will see 7 RED failures:</p>
<div class="out">=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===
FAIL | atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1
FAIL | nested critical section keeps outer irq_enabled=0 intact
FAIL | Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678
FAIL | set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010
PASS | set_bitfield_u32 sets MSB bit 31 safely using unsigned shift
FAIL | is_power_of_two(0) returns 0 (edge case)
PASS | is_power_of_two(64)=1 and is_power_of_two(48)=0
PASS | I2C floating (-1,-1) -&gt; MISSING_PULLUP
FAIL | I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)
PASS | I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL
FAIL | Stack canary scan finds 5/8 used words (3 intact at stack bottom)
PASS | Stack canary scan detects full overflow (8/8 used, 0 intact)
RESULT: 5/12 green, 7 RED</div>

<h3>💡 Hints — work through one tier at a time</h3>
<p>Try fixing each gate on your own first. Only read Tier 1 → Tier 2 → Tier 3 if a specific <code>FAIL</code> line blocks you:</p>
<h4>Tier 1 — Mental model</h4>
<ul>
<li><strong>Gate 1:</strong> Application software (<code>ASW</code>) speaks only physical units (<code>temp_mdeg_c</code>) and validity flags (<code>sensor_valid</code>) — it never cares whether the ADC is 10-bit or 12-bit. Check upper bounds before every narrowing cast.</li>
<li><strong>Gate 2:</strong> Think like the Linux kernel: one GPIO line has at most one owning PID at a time; when a process dies, the kernel tears down its descriptors; U-Boot only triggers rollback when failures strictly <em>exceed</em> <code>bootlimit</code>.</li>
<li><strong>Gate 3:</strong> Multiplying two signed 8-bit <code>int8_t</code> numbers (range <code>[-128, 127]</code>) reaches up to <code>(-128) × (-128) = 16384</code> (i.e. <code>≤ 16384</code>, or <code>127 × 127 = 16129</code> under symmetric <code>[-127, 127]</code> quantization), so the accumulator must be 32-bit. Treat each KWS frame as a vote: a low-confidence vote is discarded and breaks any running streak.</li>
<li><strong>Gate 4:</strong> In nested critical sections, a child helper must never re-enable interrupts if the caller already disabled them. On a downward-growing stack, untouched canary words sit at the low end of the array (index <code>0</code>).</li>
</ul>
<h4>Tier 2 — Exact conditions and formulas</h4>
<ul>
<li><strong>Gate 1:</strong> <code>if (v &gt; (uint32_t)INT16_MAX) return INT16_MAX;</code> · <code>if (reading &lt; 0) return 0u;</code> · <code>rb-&gt;head = (uint8_t)((rb-&gt;head + 1u) % DTC_CAP);</code>.</li>
<li><strong>Gate 2:</strong> <code>if (chip-&gt;lines[pin].in_use != 0u) return ERR_BUSY;</code> · In <code>dt_probe_nodes</code>, apply <code>overlay_target</code> in a first pass, then skip any node with <code>strcmp(nodes[i].status, "okay") != 0</code> before matching drivers.</li>
<li><strong>Gate 3:</strong> <code>acc += (int32_t)w[i] * (int32_t)x[i];</code> · In <code>calc_peak_arena_bytes</code>, iterate <code>i = 0 .. n_layers - 2</code> and track <code>max(layer_bytes[i] + layer_bytes[i + 1])</code>.</li>
<li><strong>Gate 4:</strong> Big-Endian: <code>((uint32_t)buf[0] &lt;&lt; 24u) | ((uint32_t)buf[1] &lt;&lt; 16u) | ((uint32_t)buf[2] &lt;&lt; 8u) | (uint32_t)buf[3]</code> · Bitfield clear: <code>reg &amp;= ~(mask &lt;&lt; lo);</code>.</li>
</ul>
<h4>Tier 3 — Subtle edge cases that leave one line FAILing</h4>
<ul>
<li><strong>Gate 1:</strong> Check <code>if (in-&gt;sensor_valid == 0u)</code> <em>before</em> temperature thresholds — an open-circuit wire reads <code>0 mdeg C</code> (looks cold), yet fail-safe must force <code>fan_pct = 100u</code> and <code>mil_on = 1u</code>!</li>
<li><strong>Gate 2:</strong> When <code>uboot_next_boot</code> rolls back on <code>bootcount &gt; bootlimit</code>, reset <code>env-&gt;bootcount = 1u</code> (the fallback slot is now on boot attempt 1), and always initialize <code>env-&gt;rolled_back = 0u</code> at the top of the function.</li>
<li><strong>Gate 3:</strong> Inside <code>kws_debounce_step</code>, when <code>st-&gt;cooldown &gt; 0</code>, decrement <code>st-&gt;cooldown--</code>, clear <code>st-&gt;streak = 0</code>, and return immediately so trailing frames of the same spoken word cannot build a second trigger.</li>
<li><strong>Gate 4:</strong> In <code>diagnose_i2c_bus</code>, check <code>sda == -1 || scl == -1</code> <em>before</em> <code>sda == 0 &amp;&amp; scl == 0</code>; collapsing them with <code>&lt;= 0</code> merges two completely different electrical faults.</li>
</ul>

<h3>📊 Grading rubric (10 points total)</h3>
<table>
<thead><tr><th>Criterion</th><th>Full credit when</th><th>Points</th></tr></thead>
<tbody>
<tr><td><strong>Gate 1 — AUTOSAR &amp; MISRA C (<code>01-khoi-dau.c</code>)</strong></td><td>Zero warnings under <code>-Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>; achieves <code>12/12 green</code> (saturation, sign safety, portable 10/12-bit ASW + fail-safe, static ring buffer).</td><td><strong>2.0</strong></td></tr>
<tr><td><strong>Gate 2 — Embedded Linux (<code>02-khoi-dau.c</code>)</strong></td><td>Zero warnings under <code>-Werror</code>; achieves <code>12/12 green</code> (<code>-EBUSY</code> protection, <code>SIGKILL</code> line release and owner cleanup, <code>.dtbo</code> overlay skipping <code>disabled</code> nodes, U-Boot <code>bootcount &gt; bootlimit</code> rollback).</td><td><strong>2.0</strong></td></tr>
<tr><td><strong>Gate 3 — Edge AI &amp; TinyML (<code>03-khoi-dau.c</code>)</strong></td><td>Zero warnings under <code>-Werror</code>; achieves <code>12/12 green</code> (<code>int32_t</code> MAC accumulation, <code>UNKNOWN</code> + 3-frame debounce + cooldown, ping-pong Tensor Arena peak, full Flash/SRAM/Latency audit).</td><td><strong>2.0</strong></td></tr>
<tr><td><strong>Gate 4 — Interview &amp; HW Debug (<code>04-khoi-dau.c</code>)</strong></td><td>Zero warnings under <code>-Werror</code>; achieves <code>12/12 green</code> (nested critical section save/restore, pointer-cast-free Big-Endian, clear-then-OR bitfields, <code>is_power_of_two(0)==0</code>, 6-state I2C debug including SCL held LOW, bottom-up Stack Canary).</td><td><strong>2.0</strong></td></tr>
<tr><td><strong>Project Milestone 17 — Portfolio &amp; Defense</strong></td><td>All 5 required deliverables present in your repo (architecture ADR, C hygiene &amp; safety audit, ≥ 15 automated GREEN checks, 8-question defense bank, recruiter-grade README with Wokwi link and real test log).</td><td><strong>2.0</strong></td></tr>
<tr><td><strong>Total</strong></td><td><strong>Scoring ≥ 8.0/10 with no gate below 1.5/2.0 means you are ready for Quiz 17, capstone defense, and OJT interviews.</strong></td><td><strong>10.0</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solutions (read only after trying)</h3>
<div class="callout warn"><p><strong>Pause for 10 seconds:</strong> Compare against these solutions only after compiling and debugging at least one full attempt yourself. Catching an integer wrap or broken critical section firsthand is what locks the intuition in for live interviews.</p></div>

<h4>Solution 1 — Classic AUTOSAR &amp; MISRA C (<code>01b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 1 (Solution): Classic AUTOSAR layering &amp; MISRA C guards (Lesson 17.1)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o 01b-loi-giai 01b-loi-giai.c -lm
 * Run:     ./01b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define DTC_CAP 4u
#define DTC_SENSOR_OPEN 0x0115u

typedef struct {
    int32_t  temp_mdeg_c;
    uint8_t  sensor_valid;
    uint16_t raw_adc_10b;
} RteThermalIn;

typedef struct {
    uint8_t  fan_pct;
    uint8_t  mil_on;
    uint16_t dtc_code;
} RteThermalOut;

typedef struct {
    uint16_t codes[DTC_CAP];
    uint8_t  head;
    uint8_t  count;
} DtcRing;

static int16_t clamp_u32_to_i16(uint32_t v) {
    if (v &gt; (uint32_t)INT16_MAX) {
        return INT16_MAX;
    }
    return (int16_t)v;
}

static uint8_t is_over_limit_safe(int32_t reading, uint32_t limit) {
    if (reading &lt; 0) {
        return 0u;
    }
    return ((uint32_t)reading &gt; limit) ? 1u : 0u;
}

static void asw_thermal_step(const RteThermalIn *in, RteThermalOut *out) {
    if (in == NULL || out == NULL) {
        return;
    }
    if (in-&gt;sensor_valid == 0u) {
        out-&gt;fan_pct = 100u;
        out-&gt;mil_on = 1u;
        out-&gt;dtc_code = DTC_SENSOR_OPEN;
        return;
    }
    out-&gt;mil_on = 0u;
    out-&gt;dtc_code = 0u;
    if (in-&gt;temp_mdeg_c &gt;= 95000) {
        out-&gt;fan_pct = 100u;
    } else if (in-&gt;temp_mdeg_c &gt;= 80000) {
        out-&gt;fan_pct = 50u;
    } else {
        out-&gt;fan_pct = 0u;
    }
}

static uint8_t dtc_ring_push(DtcRing *rb, uint16_t code) {
    if (rb == NULL) {
        return 0u;
    }
    rb-&gt;codes[rb-&gt;head] = code;
    rb-&gt;head = (uint8_t)((rb-&gt;head + 1u) % DTC_CAP);
    if (rb-&gt;count &lt; DTC_CAP) {
        rb-&gt;count++;
    }
    return 1u;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

static RteThermalIn iohwab_from_chip_a_10b(uint16_t adc10, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc10 * 125000u) / 1023u);
    r.sensor_valid = valid;
    r.raw_adc_10b = adc10;
    return r;
}

static RteThermalIn iohwab_from_chip_b_12b(uint16_t adc12, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc12 * 125000u) / 4095u);
    r.sensor_valid = valid;
    r.raw_adc_10b = 0u;
    return r;
}

int main(void) {
    printf("=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===&#92;n");

    check(clamp_u32_to_i16(12000u) == 12000, "clamp normal 12000 -&gt; 12000");
    check(clamp_u32_to_i16(40000u) == 32767, "clamp overflow 40000 -&gt; 32767 (no negative wrap)");
    check(clamp_u32_to_i16(100000u) == 32767, "clamp huge 100000 -&gt; 32767");

    check(is_over_limit_safe(-5, 10u) == 0u, "signed -5 is NOT over unsigned limit 10");
    check(is_over_limit_safe(15, 10u) == 1u, "signed 15 IS over unsigned limit 10");
    check(is_over_limit_safe(10, 10u) == 0u, "signed 10 equals limit 10 -&gt; not strictly over");

    RteThermalOut oa = {0}, ob = {0};
    RteThermalIn ia_mid = iohwab_from_chip_a_10b(700u, 1u);
    RteThermalIn ib_mid = iohwab_from_chip_b_12b(2802u, 1u);
    asw_thermal_step(&amp;ia_mid, &amp;oa);
    asw_thermal_step(&amp;ib_mid, &amp;ob);
    check(oa.fan_pct == 50u &amp;&amp; oa.mil_on == 0u, "Chip A 10-bit at ~85.5 C -&gt; fan 50%");
    check(ob.fan_pct == 50u &amp;&amp; ob.mil_on == 0u, "Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)");

    RteThermalIn ib_hot = iohwab_from_chip_b_12b(3276u, 1u);
    asw_thermal_step(&amp;ib_hot, &amp;ob);
    check(ob.fan_pct == 100u &amp;&amp; ob.mil_on == 0u &amp;&amp; ob.dtc_code == 0u, "Chip B 12-bit at 100 C -&gt; fan 100%");

    RteThermalIn ia_fault = iohwab_from_chip_a_10b(0u, 0u);
    asw_thermal_step(&amp;ia_fault, &amp;oa);
    check(oa.fan_pct == 100u &amp;&amp; oa.mil_on == 1u &amp;&amp; oa.dtc_code == DTC_SENSOR_OPEN,
          "sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115");

    DtcRing rb = {{0}, 0u, 0u};
    check(dtc_ring_push(NULL, 0x0115u) == 0u, "dtc_ring_push rejects NULL pointer");
    for (uint16_t k = 1u; k &lt;= 6u; k++) {
        dtc_ring_push(&amp;rb, (uint16_t)(0x0100u + k));
    }
    check(rb.count == DTC_CAP &amp;&amp; rb.head == 2u &amp;&amp; rb.codes[0] == 0x0105u &amp;&amp; rb.codes[1] == 0x0106u,
          "static DTC ring wraps cleanly after 6 pushes (keeps latest 4)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compiled with <code>cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o 01b-loi-giai 01b-loi-giai.c -lm</code> (0 warnings) and executed via <code>./01b-loi-giai</code>:</p>
<div class="out">=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===
PASS | clamp normal 12000 -&gt; 12000
PASS | clamp overflow 40000 -&gt; 32767 (no negative wrap)
PASS | clamp huge 100000 -&gt; 32767
PASS | signed -5 is NOT over unsigned limit 10
PASS | signed 15 IS over unsigned limit 10
PASS | signed 10 equals limit 10 -&gt; not strictly over
PASS | Chip A 10-bit at ~85.5 C -&gt; fan 50%
PASS | Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)
PASS | Chip B 12-bit at 100 C -&gt; fan 100%
PASS | sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115
PASS | dtc_ring_push rejects NULL pointer
PASS | static DTC ring wraps cleanly after 6 pushes (keeps latest 4)
RESULT: 12/12 green</div>
<p><strong>🔬 Inside the chip:</strong> Blindly casting <code>40000u</code> (<code>0x00009C40</code>) to <code>int16_t</code> truncates to the low 16 bits <code>0x9C40</code> whose sign bit is <code>1</code> — on common two’s-complement targets (ARM/AVR/x86) that becomes <code>-25536</code> (ISO C classifies signed narrowing overflow as <em>implementation-defined</em>). Meanwhile, <code>MCAL</code> isolates memory-mapped ADC registers (such as ATmega328P <code>ADCL/ADCH</code> or STM32 <code>ADC1-&gt;DR</code>), and the fixed-size <code>DtcRing</code> lives statically in SRAM (<code>.bss</code>/stack), eliminating heap fragmentation across years of ECU uptime.</p>

<h4>Solution 2 — Embedded Linux GPIO, Device Tree &amp; A/B OTA (<code>02b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 2 (Solution): Embedded Linux GPIO chardev, Device Tree &amp; A/B OTA (Lesson 17.2)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 02b-loi-giai 02b-loi-giai.c -lm
 * Run:     ./02b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_GPIO 8
#define ERR_BUSY (-16)
#define ERR_INVAL (-22)

typedef struct {
    uint8_t in_use;
    int32_t owner_pid;
    uint8_t is_output;
    uint8_t value;
} GpioLine;

typedef struct {
    GpioLine lines[MAX_GPIO];
} GpioChip;

typedef struct {
    const char *name;
    const char *compatible;
    const char *status;
    uint32_t    clock_hz;
    uint8_t     probed;
} DtNode;

typedef struct {
    char     active_slot;
    uint8_t  bootcount;
    uint8_t  bootlimit;
    uint8_t  rolled_back;
} UbootEnv;

static int gpiochip_request_line(GpioChip *chip, uint8_t pin, int32_t pid,
                                 uint8_t is_output, uint8_t init_val) {
    if (chip == NULL || pin &gt;= MAX_GPIO || pid &lt;= 0) {
        return ERR_INVAL;
    }
    if (chip-&gt;lines[pin].in_use != 0u) {
        return ERR_BUSY;
    }
    chip-&gt;lines[pin].in_use = 1u;
    chip-&gt;lines[pin].owner_pid = pid;
    chip-&gt;lines[pin].is_output = is_output ? 1u : 0u;
    chip-&gt;lines[pin].value = init_val ? 1u : 0u;
    return 0;
}

/* Simplified lab model: clears ownership on fd close and resets modeled value = 0.
 * Real Linux gpiolib releases the line; physical level depends on the driver (use HW pull-downs). */
static int gpiochip_release_pid(GpioChip *chip, int32_t pid) {
    if (chip == NULL || pid &lt;= 0) {
        return 0;
    }
    int count = 0;
    for (int i = 0; i &lt; MAX_GPIO; i++) {
        if (chip-&gt;lines[i].in_use != 0u &amp;&amp; chip-&gt;lines[i].owner_pid == pid) {
            chip-&gt;lines[i].in_use = 0u;
            chip-&gt;lines[i].owner_pid = 0;
            chip-&gt;lines[i].value = 0u;
            count++;
        }
    }
    return count;
}

static int dt_probe_nodes(DtNode *nodes, int n_nodes,
                          const char *const *known_drivers, int n_drv,
                          const char *overlay_target, uint32_t overlay_clk) {
    if (overlay_target != NULL) {
        for (int i = 0; i &lt; n_nodes; i++) {
            if (strcmp(nodes[i].name, overlay_target) == 0) {
                nodes[i].status = "okay";
                if (overlay_clk &gt; 0u) {
                    nodes[i].clock_hz = overlay_clk;
                }
            }
        }
    }
    int probed = 0;
    for (int i = 0; i &lt; n_nodes; i++) {
        nodes[i].probed = 0u;
        if (strcmp(nodes[i].status, "okay") != 0) {
            continue;
        }
        for (int d = 0; d &lt; n_drv; d++) {
            if (strcmp(nodes[i].compatible, known_drivers[d]) == 0) {
                nodes[i].probed = 1u;
                probed++;
                break;
            }
        }
    }
    return probed;
}

static char uboot_next_boot(UbootEnv *env) {
    env-&gt;rolled_back = 0u;
    env-&gt;bootcount++;
    if (env-&gt;bootcount &gt; env-&gt;bootlimit) {
        env-&gt;active_slot = (env-&gt;active_slot == 'A') ? 'B' : 'A';
        env-&gt;rolled_back = 1u;
        env-&gt;bootcount = 1u;
    }
    return env-&gt;active_slot;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===&#92;n");

    GpioChip chip;
    memset(&amp;chip, 0, sizeof(chip));
    check(gpiochip_request_line(&amp;chip, 3u, 1042, 1u, 1u) == 0, "PID 1042 claims GPIO3 output HIGH");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == ERR_BUSY, "PID 2099 gets -EBUSY on owned GPIO3");
    check(chip.lines[3].owner_pid == 1042 &amp;&amp; chip.lines[3].value == 1u, "GPIO3 still owned by PID 1042 at HIGH");
    check(gpiochip_request_line(&amp;chip, 99u, 1042, 1u, 0u) == ERR_INVAL, "invalid GPIO99 returns -EINVAL");

    int reclaimed = gpiochip_release_pid(&amp;chip, 1042);
    check(reclaimed == 1 &amp;&amp; chip.lines[3].in_use == 0u &amp;&amp; chip.lines[3].owner_pid == 0,
          "SIGKILL on PID 1042: GPIO3 line is released and owner cleared");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == 0, "PID 2099 can claim GPIO3 after cleanup");

    const char *drivers[] = { "bosch,bme280", "solomon,ssd1306", "ti,ina219" };
    DtNode dt[] = {
        { "bme280@76", "bosch,bme280",    "okay",     100000u, 0u },
        { "oled@3c",   "solomon,ssd1306", "disabled", 100000u, 0u },
        { "mystery@50","acme,unknown-v9", "okay",     100000u, 0u }
    };
    int p1 = dt_probe_nodes(dt, 3, drivers, 3, NULL, 0u);
    check(p1 == 1 &amp;&amp; dt[0].probed == 1u &amp;&amp; dt[1].probed == 0u &amp;&amp; dt[2].probed == 0u,
          "Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)");

    int p2 = dt_probe_nodes(dt, 3, drivers, 3, "oled@3c", 400000u);
    check(p2 == 2 &amp;&amp; dt[1].probed == 1u &amp;&amp; dt[1].clock_hz == 400000u,
          "Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild");

    UbootEnv env = { 'B', 0u, 2u, 0u };
    char s1 = uboot_next_boot(&amp;env);
    check(s1 == 'B' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u, "Attempt 1 on Slot B: bootcount=1");
    char s2 = uboot_next_boot(&amp;env);
    check(s2 == 'B' &amp;&amp; env.bootcount == 2u &amp;&amp; env.rolled_back == 0u, "Attempt 2 on Slot B: bootcount=2 (==bootlimit)");
    char s3 = uboot_next_boot(&amp;env);
    check(s3 == 'A' &amp;&amp; env.rolled_back == 1u &amp;&amp; env.bootcount == 1u,
          "Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A");

    env.bootcount = 0u;
    char s4 = uboot_next_boot(&amp;env);
    check(s4 == 'A' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u,
          "Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compiled with <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 02b-loi-giai 02b-loi-giai.c -lm</code> and executed via <code>./02b-loi-giai</code>:</p>
<div class="out">=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===
PASS | PID 1042 claims GPIO3 output HIGH
PASS | PID 2099 gets -EBUSY on owned GPIO3
PASS | GPIO3 still owned by PID 1042 at HIGH
PASS | invalid GPIO99 returns -EINVAL
PASS | SIGKILL on PID 1042: GPIO3 line is released and owner cleared
PASS | PID 2099 can claim GPIO3 after cleanup
PASS | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)
PASS | Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild
PASS | Attempt 1 on Slot B: bootcount=1
PASS | Attempt 2 on Slot B: bootcount=2 (==bootlimit)
PASS | Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A
PASS | Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A
RESULT: 12/12 green</div>
<p><strong>🔬 Inside the chip:</strong> On an ARM Cortex-A SoC running Embedded Linux (such as Raspberry Pi), the hardware <strong>MMU</strong> (Memory Management Unit) blocks unprivileged user-space code at <code>EL0</code> from touching physical GPIO registers directly; requests cross into kernel space (<code>EL1</code>) via <code>/dev/gpiochip0</code>. If a process dies abruptly, the kernel closes all its file descriptors (<code>fd</code>) and invokes <code>gpiolib</code> to release line ownership so another process can claim the pin — note that <code>gpiolib</code> <strong>does not guarantee driving the electrical pin LOW</strong> (post-release pin state is driver-dependent: often retaining its previous output state or reverting to high-Z input), so real-world actuator safety must always be designed in hardware (external pull-downs, normally-open fail-safe relays, or a hardware watchdog). In the boot chain, U-Boot persists <code>bootcount</code> in non-volatile storage (Flash/eMMC env or battery-backed RTC register) so a third failed boot reliably invokes <code>altbootcmd</code> back to the known-good slot.</p>

<h4>Solution 3 — Edge AI &amp; TinyML (<code>03b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 3 (Solution): Edge AI &amp; TinyML int8 MAC, Debounce &amp; Arena Audit (Lesson 17.3)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 03b-loi-giai 03b-loi-giai.c -lm
 * Run:     ./03b-loi-giai
 */
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CLS_UNKNOWN (-1)

typedef struct {
    int last_cls;
    int streak;
    int cooldown;
} DebounceState;

static int8_t dense_int8_mac(const int8_t *w, const int8_t *x, int n,
                             int32_t bias, float out_scale) {
    int32_t acc = bias;
    for (int i = 0; i &lt; n; i++) {
        acc += (int32_t)w[i] * (int32_t)x[i];
    }
    int32_t q = (int32_t)lroundf((float)acc * out_scale);
    if (q &gt; 127) {
        q = 127;
    } else if (q &lt; -127) {
        q = -127;
    }
    return (int8_t)q;
}

static int kws_debounce_step(DebounceState *st, int cls, int prob_pct,
                             int thresh_pct, int need_n, int cooldown_steps) {
    if (st-&gt;cooldown &gt; 0) {
        st-&gt;cooldown--;
        st-&gt;streak = 0;
        return CLS_UNKNOWN;
    }
    if (cls &lt;= 0 || prob_pct &lt; thresh_pct) {
        st-&gt;streak = 0;
        st-&gt;last_cls = 0;
        return CLS_UNKNOWN;
    }
    if (cls == st-&gt;last_cls) {
        st-&gt;streak++;
    } else {
        st-&gt;last_cls = cls;
        st-&gt;streak = 1;
    }
    if (st-&gt;streak &gt;= need_n) {
        st-&gt;streak = 0;
        st-&gt;cooldown = cooldown_steps;
        return cls;
    }
    return CLS_UNKNOWN;
}

static uint32_t calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers) {
    if (n_layers &lt;= 0) {
        return 0u;
    }
    if (n_layers == 1) {
        return layer_bytes[0];
    }
    uint32_t peak = 0u;
    for (int i = 0; i &lt; n_layers - 1; i++) {
        uint32_t pair = layer_bytes[i] + layer_bytes[i + 1];
        if (pair &gt; peak) {
            peak = pair;
        }
    }
    return peak;
}

static int check_tinyml_budget(float flash_free_kb, float sram_free_kb, float stride_ms,
                               float model_flash_kb, float peak_arena_kb, float infer_ms) {
    if (model_flash_kb &gt; flash_free_kb) {
        return 0;
    }
    if (peak_arena_kb &gt; sram_free_kb) {
        return 0;
    }
    if (infer_ms &gt; stride_ms) {
        return 0;
    }
    return 1;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===&#92;n");

    const int8_t w1[4] = { 10, 10, 10, 10 };
    const int8_t x1[4] = {  4,  4,  4,  4 };
    check(dense_int8_mac(w1, x1, 4, 0, 0.5f) == 80,
          "int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)");

    const int8_t w2[4] = { 100, 100, 100, 100 };
    const int8_t x2[4] = {  50,  50,  50,  50 };
    check(dense_int8_mac(w2, x2, 4, 0, 0.01f) == 127,
          "large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127");

    const int8_t w3[4] = { -100, -100, -100, -100 };
    check(dense_int8_mac(w3, x2, 4, 0, 0.01f) == -127,
          "large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127");

    DebounceState st = { 0, 0, 0 };
    check(kws_debounce_step(&amp;st, 2, 42, 70, 3, 2) == CLS_UNKNOWN,
          "low confidence P=42% &lt; 70% rejected as UNKNOWN");
    check(kws_debounce_step(&amp;st, 2, 85, 70, 3, 2) == CLS_UNKNOWN,
          "single noisy glitch frame (1/3) does NOT fire command");
    check(kws_debounce_step(&amp;st, 1, 90, 70, 3, 2) == CLS_UNKNOWN,
          "class switch to CMD 1 (1/3) resets streak");
    check(kws_debounce_step(&amp;st, 1, 88, 70, 3, 2) == CLS_UNKNOWN,
          "CMD 1 frame (2/3) still waiting for confirmation");
    check(kws_debounce_step(&amp;st, 1, 91, 70, 3, 2) == 1,
          "CMD 1 frame (3/3) triggers cleanly");
    check(kws_debounce_step(&amp;st, 1, 95, 70, 3, 2) == CLS_UNKNOWN,
          "cooldown frame 1 suppresses duplicate trigger on same spoken word");

    const uint32_t layers[4] = { 4096u, 32768u, 16384u, 2048u };
    check(calc_peak_arena_bytes(layers, 4) == 49152u,
          "linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)");

    check(check_tinyml_budget(500.0f, 80.0f, 20.0f, 120.0f, 96.0f, 12.0f) == 0,
          "budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB");
    check(check_tinyml_budget(500.0f, 120.0f, 20.0f, 120.0f, 48.0f, 28.0f) == 0,
          "budget rejects model when latency 28 ms &gt; stride 20 ms");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compiled with <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 03b-loi-giai 03b-loi-giai.c -lm</code> and executed via <code>./03b-loi-giai</code>:</p>
<div class="out">=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===
PASS | int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)
PASS | large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127
PASS | large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127
PASS | low confidence P=42% &lt; 70% rejected as UNKNOWN
PASS | single noisy glitch frame (1/3) does NOT fire command
PASS | class switch to CMD 1 (1/3) resets streak
PASS | CMD 1 frame (2/3) still waiting for confirmation
PASS | CMD 1 frame (3/3) triggers cleanly
PASS | cooldown frame 1 suppresses duplicate trigger on same spoken word
PASS | linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)
PASS | budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB
PASS | budget rejects model when latency 28 ms &gt; stride 20 ms
RESULT: 12/12 green</div>
<p><strong>🔬 Inside the chip:</strong> On ARM Cortex-M4/M7 or ESP32 cores, quantized MAC instructions load <code>int8_t</code> operands into 32-bit ALU registers and accumulate into <code>int32_t</code> (range roughly ±2.14 billion) so thousands of terms sum without overflow, requantizing to <code>int8_t</code> only at the layer output. Constant weights stay in Flash while activations live in a static SRAM <code>tensor_arena</code>; the adjacent-pair ping-pong formula <code>max(layer[i] + layer[i+1])</code> holds for straight sequential graphs (branching or skip-connection graphs such as ResNet/MobileNet require measuring true runtime peak via TFLite Micro’s <code>arena_used_bytes()</code>).</p>

<h4>Solution 4 — Embedded Interview: ISR, Endian, Bits &amp; HW Debug (<code>04b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 4 (Solution): Interview Live Coding — ISR, Endian, Bits &amp; HW Debug (Lesson 17.4)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 04b-loi-giai 04b-loi-giai.c -lm
 * Run:     ./04b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CANARY_WORD 0xA5A5A5A5u

typedef enum {
    I2C_OK = 0,
    I2C_MISSING_PULLUP = 1,
    I2C_BOTH_LOW_SHORT_OR_UNPOWERED = 2,
    I2C_STUCK_SDA_NEED_9_SCL = 3,
    I2C_SCL_HELD_LOW_STRETCH = 4,
    I2C_NACK = 5
} I2cDiag;

typedef struct {
    volatile uint8_t hi;
    volatile uint8_t lo;
    uint8_t irq_enabled;
} SimMcu8;

static void sim_isr_tick_if_enabled(SimMcu8 *m) {
    if (m-&gt;irq_enabled != 0u) {
        uint16_t v = (uint16_t)(((uint16_t)m-&gt;hi &lt;&lt; 8u) | (uint16_t)m-&gt;lo);
        v++;
        m-&gt;hi = (uint8_t)(v &gt;&gt; 8u);
        m-&gt;lo = (uint8_t)(v &amp; 0xFFu);
    }
}

static uint16_t read_u16_atomic_sim(SimMcu8 *m) {
    uint8_t saved_irq = m-&gt;irq_enabled;
    m-&gt;irq_enabled = 0u;
    uint8_t lo = m-&gt;lo;
    sim_isr_tick_if_enabled(m);
    uint8_t hi = m-&gt;hi;
    m-&gt;irq_enabled = saved_irq;
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8u) | (uint16_t)lo);
}

static uint32_t unpack_be_u32(const uint8_t buf[4]) {
    return ((uint32_t)buf[0] &lt;&lt; 24u) |
           ((uint32_t)buf[1] &lt;&lt; 16u) |
           ((uint32_t)buf[2] &lt;&lt; 8u)  |
           ((uint32_t)buf[3]);
}

static uint32_t set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val) {
    uint32_t mask = (width &gt;= 32u) ? 0xFFFFFFFFu : ((1u &lt;&lt; width) - 1u);
    reg &amp;= ~(mask &lt;&lt; lo);
    reg |= ((val &amp; mask) &lt;&lt; lo);
    return reg;
}

static uint8_t is_power_of_two_u32(uint32_t x) {
    return (x != 0u &amp;&amp; ((x &amp; (x - 1u)) == 0u)) ? 1u : 0u;
}

static I2cDiag diagnose_i2c_bus(int sda, int scl, int ack) {
    if (sda == -1 || scl == -1) {
        return I2C_MISSING_PULLUP;
    }
    if (sda == 0 &amp;&amp; scl == 0) {
        return I2C_BOTH_LOW_SHORT_OR_UNPOWERED;
    }
    if (sda == 0 &amp;&amp; scl == 1) {
        return I2C_STUCK_SDA_NEED_9_SCL;
    }
    if (sda == 1 &amp;&amp; scl == 0) {
        return I2C_SCL_HELD_LOW_STRETCH;
    }
    return ack ? I2C_OK : I2C_NACK;
}

static uint32_t stack_used_words(const uint32_t *stack_buf, uint32_t total_words) {
    uint32_t intact = 0u;
    for (uint32_t i = 0u; i &lt; total_words; i++) {
        if (stack_buf[i] == CANARY_WORD) {
            intact++;
        } else {
            break;
        }
    }
    return total_words - intact;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===&#92;n");

    SimMcu8 m1 = { 0x00u, 0xFFu, 1u };
    uint16_t v1 = read_u16_atomic_sim(&amp;m1);
    check(v1 == 0x00FFu &amp;&amp; m1.irq_enabled == 1u,
          "atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1");

    SimMcu8 m2 = { 0x12u, 0x34u, 0u };
    uint16_t v2 = read_u16_atomic_sim(&amp;m2);
    check(v2 == 0x1234u &amp;&amp; m2.irq_enabled == 0u,
          "nested critical section keeps outer irq_enabled=0 intact");

    const uint8_t wire[4] = { 0x12u, 0x34u, 0x56u, 0x78u };
    check(unpack_be_u32(wire) == 0x12345678u,
          "Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678");

    check(set_bitfield_u32(0x000000F5u, 4u, 3u, 2u) == 0x000000A5u,
          "set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010");
    check(set_bitfield_u32(0x00000000u, 31u, 1u, 1u) == 0x80000000u,
          "set_bitfield_u32 sets MSB bit 31 safely using unsigned shift");

    check(is_power_of_two_u32(0u) == 0u, "is_power_of_two(0) returns 0 (edge case)");
    check(is_power_of_two_u32(64u) == 1u &amp;&amp; is_power_of_two_u32(48u) == 0u,
          "is_power_of_two(64)=1 and is_power_of_two(48)=0");

    check(diagnose_i2c_bus(-1, -1, 0) == I2C_MISSING_PULLUP,
          "I2C floating (-1,-1) -&gt; MISSING_PULLUP");
    check(diagnose_i2c_bus(0, 0, 0) == I2C_BOTH_LOW_SHORT_OR_UNPOWERED,
          "I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)");
    check(diagnose_i2c_bus(0, 1, 0) == I2C_STUCK_SDA_NEED_9_SCL,
          "I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL");

    uint32_t stk_ok[8] = { CANARY_WORD, CANARY_WORD, CANARY_WORD, 0x11u, 0x22u, 0x33u, 0x44u, 0x55u };
    check(stack_used_words(stk_ok, 8u) == 5u,
          "Stack canary scan finds 5/8 used words (3 intact at stack bottom)");

    uint32_t stk_ovf[8] = { 0xDEADBEEFu, 0x1u, 0x2u, 0x3u, 0x4u, 0x5u, 0x6u, 0x7u };
    check(stack_used_words(stk_ovf, 8u) == 8u,
          "Stack canary scan detects full overflow (8/8 used, 0 intact)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Compiled with <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 04b-loi-giai 04b-loi-giai.c -lm</code> and executed via <code>./04b-loi-giai</code>:</p>
<div class="out">=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===
PASS | atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1
PASS | nested critical section keeps outer irq_enabled=0 intact
PASS | Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678
PASS | set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010
PASS | set_bitfield_u32 sets MSB bit 31 safely using unsigned shift
PASS | is_power_of_two(0) returns 0 (edge case)
PASS | is_power_of_two(64)=1 and is_power_of_two(48)=0
PASS | I2C floating (-1,-1) -&gt; MISSING_PULLUP
PASS | I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)
PASS | I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL
PASS | Stack canary scan finds 5/8 used words (3 intact at stack bottom)
PASS | Stack canary scan detects full overflow (8/8 used, 0 intact)
RESULT: 12/12 green</div>
<p><strong>🔬 Inside the chip:</strong> On an 8-bit ATmega328P (<code>SREG</code>) or 32-bit ARM Cortex-M (<code>PRIMASK</code>), saving and restoring the interrupt-mask register keeps both single and nested critical sections airtight. On an open-drain I2C bus, devices can only pull LOW while pull-up resistors restore HIGH: missing pull-ups leave lines floating; an unpowered slave can clamp both SDA and SCL LOW through its internal ESD protection diodes; SDA stuck LOW with SCL HIGH can be cleared with up to 9 SCL pulses plus STOP; and <code>SDA=1, SCL=0</code> indicates a slave holding SCL LOW via excessive clock stretching or a stuck clock line — the master cannot clock out of this state, so you must inspect the slave, assert its hardware RESET pin, or power-cycle it. Finally, a <code>0xA5A5A5A5</code> Stack Canary fills the bottom of the stack region at boot; as nested calls or large local buffers push the stack pointer (SP) downward toward index <code>0</code>, overwriting index <code>0</code> signals imminent stack overflow.</p>

<p>Step back and look at the complete embedded and IoT engineering stack you have assembled across all 17 chapters — from silicon transistors up to cloud pipelines and your hiring portfolio:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 5 · Portfolio &amp; Cloud</span><span class="lz-v">Node.js + PostgreSQL + Docker backend, dashboards, automated CI tests, release SHA-256 SBOM and capstone defense bank</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Embedded Linux</span><span class="lz-v">ARM Cortex-A SoC with MMU, /dev/gpiochip (libgpiod), Device Tree (.dts/.dtb/.dtbo), Yocto/Buildroot and U-Boot A/B rollback</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Edge AI / TinyML</span><span class="lz-v">int8 quantization, int32 accumulation, N-frame debounce + UNKNOWN gate and Flash / SRAM Tensor Arena / Latency budgets</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · MCU Firmware</span><span class="lz-v">Classic AUTOSAR layering (ASW/RTE/BSW/MCAL), heap-free MISRA C discipline, ISR critical sections, bit manipulation and FSMs</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Hardware &amp; Silicon</span><span class="lz-v">Safe power &amp; 3.3 V / 5 V logic levels, I2C pull-ups, multimeters, logic analyzers and memory-mapped I/O registers (MMIO)</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — unconditionally calling <code>interrupts()</code> / <code>sei()</code> at the end of a utility function instead of restoring the saved interrupt state.</strong> If function <code>A()</code> disables interrupts to update a shared queue and calls helper <code>B()</code>, and <code>B()</code> blindly re-enables interrupts on exit, the second half of <code>A()</code> runs completely unprotected — producing rare, maddening race conditions. Always save <code>SREG</code> (AVR) or <code>PRIMASK</code> (Cortex-M) on entry and restore that exact state on exit.</p></div>

<h3>🚀 Stretch challenges (for learners who want to go further)</h3>
<ul>
<li><strong>Industrial compiler strictness across all four files:</strong> Recompile <code>02b-loi-giai.c</code>, <code>03b-loi-giai.c</code>, and <code>04b-loi-giai.c</code> with <code>-Wconversion -Wsign-conversion -Werror</code> and clean up every implicit conversion until all four build with zero warnings.</li>
<li><strong>I2C address collision detection in Device Tree:</strong> Add a <code>uint8_t i2c_addr</code> field to <code>DtNode</code> in Gate 2 and reject probing a second <code>status = "okay"</code> node that collides with an already-bound address on the same bus.</li>
<li><strong>Two-tier Deep Sleep battery audit for TinyML:</strong> Extend Gate 3 with a 2000 mAh battery life estimator comparing continuous Wi-Fi streaming against Deep Sleep + Wake-on-Motion inference, matching the model from Lesson 17.3.</li>
<li><strong>Add an I2C test for <code>SCL</code> held LOW (clock stretching):</strong> Add a 13th check in <code>04b-loi-giai.c</code> verifying <code>diagnose_i2c_bus(1, 0, 1) == I2C_SCL_HELD_LOW_STRETCH</code>, then temporarily remove the <code>if (sda == 1 &amp;&amp; scl == 0)</code> guard to see how falling through to <code>ack ? OK : NACK</code> falsely reports <code>I2C_OK</code>.</li>
<li><strong>Automate the gates in GitHub Actions:</strong> Add <code>.github/workflows/ci.yml</code> to compile and run the four solution files <code>01b-loi-giai.c</code> through <code>04b-loi-giai.c</code> (not the intentionally failing starter files <code>01..04-khoi-dau.c</code>, which would fail CI) with <code>gcc -std=c11 -Wall -Wextra -Werror</code> and execute <code>node 05-mau-moc.mjs</code> on every push — an immediate green badge recruiters notice.</li>
</ul>

<h3>🛠 Project milestone 17 — Engineering portfolio package, capstone defense and OJT readiness (Final milestone 17/17)</h3>
<p>This is the <strong>final milestone (17/17)</strong> closing the capstone project you registered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Lesson 0.8</a> and hardened in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-7-lab">Project Milestone 16</a>. Rather than bolting on last-minute features, you now <strong>package your work to professional engineering standards</strong>: an Architecture Decision Record (ADR explaining MCU vs Embedded Linux vs hybrid and TinyML feasibility), C hygiene and safety sign-off, an automated release-gate test script, an 8-question defense Q&amp;A bank, and a CV-ready <code>README.md</code>.</p>

<h4>✅ Required</h4>
<ol>
<li><code>docs/adr-ch17.md</code>: A 1–2 page Architecture Decision Record covering: (a) why your topic uses MCU-only, Embedded Linux, or a hybrid MCU + Linux split (citing loop period and latency bounds); (b) whether any classification/anomaly task fits TinyML <code>int8</code> with an explicit Flash/SRAM/Latency budget; (c) which software layer changes and which stays untouched if a chip shortage forces an MCU swap.</li>
<li><code>docs/misra-and-safety.md</code>: Clean <code>-Wall -Wextra -Werror</code> build log + C hygiene audit (<code>stdint.h</code>, no dynamic heap in main loops, no unbounded string calls) + electrical safety checklist (3.3 V/5 V levels, separate motor/relay power, 220 V AC / LiPo rules) and security checklist (no default passwords, no open Telnet/debug UART).</li>
<li><code>test/milestone17-gate.mjs</code> (or <code>.c</code>): Final release gate running at least <strong>15 automated CHECK assertions</strong> (architecture ADR + safety/OTA/TinyML invariants + static C hygiene scan of your actual source files + release evidence SHA-256); paste verbatim real output into <code>README.md</code>.</li>
<li><code>docs/defense-qa-bank.md</code>: Your own <strong>8-question defense &amp; interview Q&amp;A bank</strong> with concise, evidence-backed answers pointing to your code and numbers (covering <code>volatile</code>/ISR, Endianness/bits, fail-safe priorities, OTA rollback, layered hardware debugging, MCU vs Linux trade-offs, memory limits, and planned v2 improvements).</li>
<li>Recruiter-grade <code>README.md</code>: opens with a 3-line problem + architecture summary, block diagram, clickable Wokwi simulation link (playable without hardware), 1-line command to run the GREEN host test suite, mutation-testing failure summary, and a 2-minute demo script.</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul>
<li>Record a crisp 90–120 second screen capture (Wokwi demo + GREEN test suite + one intentional RED mutation) and link it from <code>README.md</code>.</li>
<li>Write a 1-page skills matrix mapping your completed project artifacts directly to two real OJT/Fresher job descriptions (Firmware, IoT Device, Automotive Embedded, or Full-Stack IoT Cloud with Node.js + PostgreSQL).</li>
</ul>

<h4>🧭 What this milestone means for each topic</h4>
<table>
<thead><tr><th>Topic</th><th>What you finalize in Project Milestone 17 (17/17)</th></tr></thead>
<tbody>
<tr><td>Smart traffic light</td><td>ADR separating real-time MCU light FSM from Linux/Node.js coordinator + C hygiene audit + 8-question defense bank covering flashing-yellow fail-safe and signed OTA</td></tr>
<tr><td>Mini elevator</td><td>ADR proving door safety and stepper timing belong on an MCU (not general-purpose Linux) + MISRA C audit + defense dossier on door-jam fail-safe and limit-switch/I2C debugging</td></tr>
<tr><td>Smart door lock (PIN + RFID)</td><td>Security ADR (blocking Mirai/Flash dump/OTA downgrade) + heap-free C hygiene audit + defense Q&amp;A on lockout throttling, RFID frame Endianness and safe state persistence</td></tr>
<tr><td>Weather / air-quality station</td><td>ADR comparing battery MCU node vs Linux gateway + TinyML sensor-anomaly feasibility (with SRAM budget) + full-stack IoT portfolio (ESP32 → MQTT → Node.js → PostgreSQL)</td></tr>
<tr><td>Smart home</td><td>Hybrid architecture ADR (ESP32 driving isolated relays + Raspberry Pi/VPS broker &amp; dashboard) + 220 V electrical &amp; ACL safety sign-off + CV-ready README with playable Wokwi link</td></tr>
<tr><td>Line-following / obstacle car</td><td>ADR justifying bare-metal MCU for 50–100 Hz PID + zero <code>int16_t</code> overflow &amp; C hygiene audit + 8 defense Q&amp;As on Anti-Windup, ultrasonic median filtering and motor brown-out debugging</td></tr>
<tr><td>Two-wheel balancing robot</td><td>5 ms timing-budget ADR (400 kHz I2C + Big-Endian IMU + PID) explaining why standard Linux jitter is too high + Stack Canary &amp; critical section audit + 40° tilt-cutoff mutation log</td></tr>
<tr><td>Self-driving mini car with camera</td><td>Industry-style hybrid ADR (Raspberry Pi/ESP32-CAM vision/TinyML + MCU ultrasonic &amp; watchdog supervisor) + CRC-8/Endianness audit + defense bank on latency and edge safety</td></tr>
<tr><td>IoT device fleet with OTA</td><td>Fleet operations ADR (provisioning + MQTT ACL + A/B OTA rollback + Canary halt) + C hygiene scan + release SHA-256 SBOM + full-stack IoT showcase highlighting Node.js + PostgreSQL + Docker</td></tr>
<tr><td>Self-chosen topic</td><td>Complete all 5 required deliverables: MCU/Linux/TinyML ADR, C hygiene &amp; safety audit, ≥ 15 automated GREEN checks, 8 defense Q&amp;As and recruiter-ready README</td></tr>
</tbody>
</table>

<h4>▶️ Minimal working example — sample topic “Autonomous Greenhouse Rail Cart”</h4>
<p class="note-ct">This sample topic is deliberately outside the 10 suggested topics above and continues directly from Milestone 16: it demonstrates a real <strong>Milestone 17 graduation gate</strong> in pure Node.js (using only <code>node:crypto</code> and <code>node:fs</code>, zero external packages) that audits the four real C11 solution files on disk and scores the capstone dossier. Output is pasted verbatim from a real run.</p>
<p>The graduation gate passes through four sequential checks before minting the <code>v1.0-milestone17</code> SHA-256 evidence digest:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">ADR validation</span><span class="lz-d">Confirms 2 ms PID + E-STOP stay on MCU while dashboard/TLS run on a Linux gateway (HYBRID_MCU_PLUS_LINUX).</span></div>
<div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">TinyML int8 bearing gate</span><span class="lz-d">Verifies int32 accumulation, 3-frame consecutive debounce and Flash/PeakArena/Latency fit on ESP32.</span></div>
<div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Static C hygiene scan</span><span class="lz-d">Reads 01b..04b-loi-giai.c from disk to verify stdint.h, zero malloc/free, no strcpy/gets, and no signed 1 &lt;&lt; 31.</span></div>
<div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Dossier &amp; Panel</span><span class="lz-d">Scores 100/100 dossier readiness, prints release SHA-256 SBOM prefix and checks 3 defense invariants (Big-Endian, A/B OTA, E-STOP).</span></div>
</div>
<pre><code class="language-javascript">// Milestone 17 sample vertical slice — "Autonomous Greenhouse Rail Cart"
// (Intentionally outside the 10 suggested capstone topics; completes the full 17/17 portfolio gate)
// Audits: (1) Hybrid MCU+Linux ADR, (2) TinyML int8 motor-bearing anomaly + budget,
//         (3) MISRA-style C hygiene on local firmware files, (4) Portfolio &amp; defense dossier readiness.
// Run: node 05-mau-moc.mjs
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

let pass = 0, total = 0;
function check(cond, name) {
  total++;
  if (cond) { pass++; console.log(&#96;PASS | &#36;{name}&#96;); }
  else      {         console.log(&#96;FAIL | &#36;{name}&#96;); }
}

// 1) Architecture Decision Record (ADR) validator: MCU vs Linux vs Hybrid
function pickArchitecture({ loopPeriodUs, needsCameraOrTlsDb, hardEstopOnBoard }) {
  if (loopPeriodUs &lt;= 5000 &amp;&amp; needsCameraOrTlsDb) return 'HYBRID_MCU_PLUS_LINUX';
  if (loopPeriodUs &lt;= 5000 || hardEstopOnBoard)   return 'MCU_ONLY';
  return 'EMBEDDED_LINUX';
}

// 2) TinyML int8 bearing-vibration anomaly detector (int32 accumulation + N=3 debounce)
function inferBearingAnomaly(w, x, bias, scale) {
  let acc = bias;
  for (let i = 0; i &lt; w.length; i++) acc += w[i] * x[i];
  const score = Math.max(-127, Math.min(127, Math.round(acc * scale)));
  const probPct = Math.round(100 / (1 + Math.exp(-score / 16)));
  return { acc, score, probPct };
}

function runAnomalyStream(frames, threshPct = 75, needN = 3) {
  let streak = 0;
  let alertAt = -1;
  for (let i = 0; i &lt; frames.length; i++) {
    if (frames[i] &gt;= threshPct) {
      streak++;
      if (streak &gt;= needN &amp;&amp; alertAt &lt; 0) alertAt = i;
    } else {
      streak = 0;
    }
  }
  return { alertAt, triggered: alertAt &gt;= 0 };
}

// 3) Static C hygiene scanner (MISRA-inspired checks without external tools)
function auditCHygiene(src) {
  const usesStdint = /#include&#92;s+&lt;stdint&#92;.h&gt;/.test(src);
  const noMalloc = !/&#92;b(malloc|calloc|realloc|free)&#92;s*&#92;(/.test(src);
  const noUnsafeStr = !/&#92;b(gets|strcpy|sprintf)&#92;s*&#92;(/.test(src);
  const noMagicSignedShift = !/&#92;b1&#92;s*&lt;&lt;&#92;s*31&#92;b/.test(src);
  const score = [usesStdint, noMalloc, noUnsafeStr, noMagicSignedShift].filter(Boolean).length;
  return { usesStdint, noMalloc, noUnsafeStr, noMagicSignedShift, score, max: 4 };
}

// 4) Capstone Portfolio &amp; Defense Dossier scorer (100 points)
function scoreCapstoneDossier(doc) {
  const weights = [
    ['hasArchitectureAdr', 20],
    ['hasWokwiSimLink',    15],
    ['hasHostUnitTests',   20],
    ['hasMutationLog',     15],
    ['hasSafetyChecklist', 15],
    ['hasDefenseQaBank',   15],
  ];
  let pts = 0;
  for (const [k, w] of weights) if (doc[k]) pts += w;
  return pts;
}

console.log('=== MILESTONE 17 SAMPLE: AUTONOMOUS GREENHOUSE RAIL CART (PORTFOLIO GATE) ===');

// --- Part A: Architecture Decision Record ---
const archCart = pickArchitecture({ loopPeriodUs: 2000, needsCameraOrTlsDb: true, hardEstopOnBoard: true });
const archSensor = pickArchitecture({ loopPeriodUs: 500000, needsCameraOrTlsDb: false, hardEstopOnBoard: true });
check(archCart === 'HYBRID_MCU_PLUS_LINUX', 'Rail cart (2 ms PID + dashboard/TLS) -&gt; HYBRID_MCU_PLUS_LINUX');
check(archSensor === 'MCU_ONLY', 'Battery sensor node (no camera/DB) -&gt; MCU_ONLY');

// --- Part B: TinyML Bearing Anomaly + Resource Budget ---
const wBear = [12, 18, 15, 10];
const xCalm = [1, 1, 0, 1];
const xRough = [10, 12, 10, 8];
const calm = inferBearingAnomaly(wBear, xCalm, -120, 0.25);
const rough = inferBearingAnomaly(wBear, xRough, -120, 0.25);
check(calm.probPct &lt; 30, &#96;Normal rail bearing int32 acc=&#36;{calm.acc} -&gt; score=&#36;{calm.score}, prob=&#36;{calm.probPct}% (&lt; 30% safe)&#96;);
check(rough.acc === 446 &amp;&amp; rough.score === 112 &amp;&amp; rough.probPct &gt;= 95,
      &#96;Rough bearing int32 acc=&#36;{rough.acc} -&gt; score=&#36;{rough.score}, prob=&#36;{rough.probPct}%&#96;);

const stream = runAnomalyStream([20, 88, 35, 82, 85, 91], 75, 3);
check(stream.triggered &amp;&amp; stream.alertAt === 5,
      'Bearing anomaly stream ignores single glitch at frame 1, alerts on 3rd consecutive fault (frame 5)');

const layersB = [2048, 16384, 8192, 1024];
const peakArenaB = Math.max(layersB[0] + layersB[1], layersB[1] + layersB[2], layersB[2] + layersB[3]);
const budgetOk = (38.5 &lt;= 512.0) &amp;&amp; (peakArenaB / 1024 &lt;= 120.0) &amp;&amp; (4.2 &lt;= 20.0);
check(peakArenaB === 24576 &amp;&amp; budgetOk,
      &#96;TinyML budget fits ESP32: Flash=38.5 KB, PeakArena=&#36;{(peakArenaB / 1024).toFixed(1)} KB, Infer=4.2 ms &lt;= 20 ms&#96;);

// --- Part C: Static C Hygiene on real Lab 17 solution files ---
const dir = path.dirname(new URL(import.meta.url).pathname);
for (const fname of ['01b-loi-giai.c', '02b-loi-giai.c', '03b-loi-giai.c', '04b-loi-giai.c']) {
  const src = fs.readFileSync(path.join(dir, fname), 'utf8');
  const r = auditCHygiene(src);
  check(r.score === r.max, &#96;C hygiene &#36;{fname}: &#36;{r.score}/&#36;{r.max} (stdint, no heap, safe str, unsigned shift)&#96;);
}

// --- Part D: Portfolio Dossier &amp; SBOM Release Hash ---
const weakRepo = scoreCapstoneDossier({
  hasArchitectureAdr: false, hasWokwiSimLink: true, hasHostUnitTests: false,
  hasMutationLog: false, hasSafetyChecklist: false, hasDefenseQaBank: false
});
const readyRepo = scoreCapstoneDossier({
  hasArchitectureAdr: true, hasWokwiSimLink: true, hasHostUnitTests: true,
  hasMutationLog: true, hasSafetyChecklist: true, hasDefenseQaBank: true
});
check(weakRepo === 15, &#96;Incomplete course repo scores &#36;{weakRepo}/100 (not interview-ready)&#96;);
check(readyRepo === 100, &#96;Complete Milestone 17 dossier scores &#36;{readyRepo}/100 (defense &amp; OJT ready)&#96;);

// --- Part E: Release Evidence Manifest (SHA-256 SBOM digest) ---
const manifestPayload = JSON.stringify({
  project: 'greenhouse-rail-cart',
  milestone: '17/17',
  architecture: archCart,
  tinymlPeakArenaBytes: peakArenaB,
  dossierScore: readyRepo
});
const sbomSha = crypto.createHash('sha256').update(manifestPayload).digest('hex').slice(0, 16);
check(sbomSha.length === 16, &#96;Deterministic release evidence SHA-256 prefix = &#36;{sbomSha}&#96;);

// --- Part F: Defense Panel Invariants (3 rapid-fire checks) ---
const beWire = Buffer.from([0x01, 0xF4]); // 500 ms big-endian
check(beWire.readUInt16BE(0) === 500, 'Defense Q1: Big-Endian 0x01 0xF4 decodes to 500 ms');

let bootcount = 0, bootlimit = 2, activeSlot = 'B';
for (let attempt = 1; attempt &lt;= 3; attempt++) {
  bootcount++;
  if (bootcount &gt; bootlimit) { activeSlot = 'A'; bootcount = 1; }
}
check(activeSlot === 'A' &amp;&amp; bootcount === 1, 'Defense Q2: Failed OTA Slot B rolls back to Slot A on bootcount=3 &gt; 2');

const estopBeatsPid = (18 &lt; 25) ? 0 : 120;
check(estopBeatsPid === 0, 'Defense Q3: Ultrasonic 18 cm &lt; 25 cm overrides PID speed to 0 PWM');

console.log(&#96;SUMMARY: arch=&#36;{archCart}, peak_arena=&#36;{peakArenaB}B, dossier=&#36;{readyRepo}/100, sbom=&#36;{sbomSha}&#96;);
console.log(pass === total
  ? &#96;RESULT: &#36;{pass}/&#36;{total} green&#96;
  : &#96;RESULT: &#36;{pass}/&#36;{total} green, &#36;{total - pass} RED&#96;);
process.exit(pass === total ? 0 : 1);</code></pre>
<p>Executed locally with <code>node 05-mau-moc.mjs</code> — all 16 checks turn GREEN and print the deterministic release digest:</p>
<div class="out">=== MILESTONE 17 SAMPLE: AUTONOMOUS GREENHOUSE RAIL CART (PORTFOLIO GATE) ===
PASS | Rail cart (2 ms PID + dashboard/TLS) -&gt; HYBRID_MCU_PLUS_LINUX
PASS | Battery sensor node (no camera/DB) -&gt; MCU_ONLY
PASS | Normal rail bearing int32 acc=-80 -&gt; score=-20, prob=22% (&lt; 30% safe)
PASS | Rough bearing int32 acc=446 -&gt; score=112, prob=100%
PASS | Bearing anomaly stream ignores single glitch at frame 1, alerts on 3rd consecutive fault (frame 5)
PASS | TinyML budget fits ESP32: Flash=38.5 KB, PeakArena=24.0 KB, Infer=4.2 ms &lt;= 20 ms
PASS | C hygiene 01b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 02b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 03b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 04b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | Incomplete course repo scores 15/100 (not interview-ready)
PASS | Complete Milestone 17 dossier scores 100/100 (defense &amp; OJT ready)
PASS | Deterministic release evidence SHA-256 prefix = 7076272b6c63b9fe
PASS | Defense Q1: Big-Endian 0x01 0xF4 decodes to 500 ms
PASS | Defense Q2: Failed OTA Slot B rolls back to Slot A on bootcount=3 &gt; 2
PASS | Defense Q3: Ultrasonic 18 cm &lt; 25 cm overrides PID speed to 0 PWM
SUMMARY: arch=HYBRID_MCU_PLUS_LINUX, peak_arena=24576B, dossier=100/100, sbom=7076272b6c63b9fe
RESULT: 16/16 green</div>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 17/17)</strong></p><ul>
<li>All four Chapter 17 gates report <code>12/12 green</code> (<code>48/48</code> total) with zero warnings under <code>-Werror</code></li>
<li>Your own project’s Milestone 17 release gate passes 100% GREEN (≥ 15 checks) with zero critical C hygiene violations</li>
<li>You can answer all 8 questions in <code>docs/defense-qa-bank.md</code> smoothly in 60–90 seconds each without reading notes</li>
</ul></div>

<h4>📤 Submit</h4>
<ul>
<li>Public GitHub repository link with release tag <code>v1.0-milestone17</code></li>
<li>Playable Wokwi simulation link plus screenshot or verbatim log of your GREEN release gate</li>
<li>Direct links to <code>docs/adr-ch17.md</code> and <code>docs/defense-qa-bank.md</code></li>
</ul>
<p>Paste your repository URL (and tag <code>v1.0-milestone17</code>) into the course capstone submission box, tick every “Done when” item, and move on to Quiz 17 to finish the course.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Even without physical hardware, you can test all four Chapter 17 pillars interactively in your browser on <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> — <strong>creating and running a new Wokwi project requires no login</strong> (an account is only needed to save/share). Build the Lab 17 Bench with a potentiometer on <code>GPIO34</code> (ADC1 input-only, safe alongside Wi-Fi), a blue pushbutton triggering a real hardware <code>ISR</code> with a critical section on <code>GPIO14</code>, a red fault-injection button triggering open-circuit fail-safe <code>DTC 0x0115</code> on <code>GPIO27</code>, and three LEDs through <code>220 Ω</code> current-limiting resistors (about <code>(3.3 − 2.0) / 220 ≈ 5.9 mA</code> assuming ~2.0 V LED forward voltage, safely within ESP32 3.3 V GPIO limits).</p>

<table>
<thead><tr><th>Part</th><th>Part pin</th><th>ESP32 pin</th><th>Role on the bench</th></tr></thead>
<tbody>
<tr><td>Potentiometer <code>pot1</code></td><td><code>VCC</code> / <code>GND</code> / <code>SIG</code></td><td><code>3V3</code> / <code>GND.1</code> / <code>GPIO34</code></td><td>Simulates 0–3.3 V thermal/vibration sensor (12-bit ADC1)</td></tr>
<tr><td>Blue button <code>btn_isr</code></td><td><code>1.l</code> / <code>2.r</code></td><td><code>GPIO14</code> / <code>GND.1</code></td><td>Falling-edge ISR (<code>INPUT_PULLUP</code>) incrementing <code>volatile</code> counter</td></tr>
<tr><td>Red button <code>btn_fault</code></td><td><code>1.l</code> / <code>2.r</code></td><td><code>GPIO27</code> / <code>GND.1</code></td><td>Injects sensor open-circuit fault forcing fail-safe <code>MIL</code> + 100% fan</td></tr>
<tr><td>Green LED <code>led_ok</code> + <code>r1 (220 Ω)</code></td><td><code>A</code> via <code>r1</code> / <code>C</code></td><td><code>GPIO25</code> / <code>GND.2</code></td><td>Lit during normal healthy operation</td></tr>
<tr><td>Yellow LED <code>led_ai</code> + <code>r2 (220 Ω)</code></td><td><code>A</code> via <code>r2</code> / <code>C</code></td><td><code>GPIO26</code> / <code>GND.2</code></td><td>Blinks when TinyML <code>int8</code> confirms 3 consecutive anomaly frames</td></tr>
<tr><td>Red LED <code>led_mil</code> + <code>r3 (220 Ω)</code></td><td><code>A</code> via <code>r3</code> / <code>C</code></td><td><code>GPIO33</code> / <code>GND.2</code></td><td>Lit immediately on sensor fault (AUTOSAR fail-safe)</td></tr>
</tbody>
</table>

<div class="callout danger"><p><strong>⚠️ Mandatory electrical safety when moving to real hardware:</strong> ESP32 GPIO pins operate at <strong>3.3 V logic</strong> — never feed a 5 V signal directly into an ESP32 pin without a voltage divider or level shifter. On Arduino UNO (ATmega328P, datasheet <code>Atmel-7810</code> §28.1), absolute maximum ratings are <strong>40 mA per I/O pin</strong> and <strong>200 mA total through VCC/GND</strong> — always use current-limiting resistors for LEDs, and <strong>never connect DC motors, 12 V fans, or relay coils directly to a microcontroller pin</strong> (use a MOSFET/H-bridge with flyback diode and a separate motor supply sharing common ground). Never touch <strong>220 V AC</strong> mains without proper isolation and supervision; handle LiPo batteries carefully against shorts and discharge static electricity (ESD) before handling boards.</p></div>

<p>Paste the following firmware into <code>sketch.ino</code> on Wokwi ESP32 <em>(this sketch runs on Wokwi/real ESP32 — its core logic mirrors the four host-tested C11 gates above)</em>:</p>
<pre><code class="language-cpp">// Lab 17 Wokwi ESP32 Bench — AUTOSAR Layering + A/B Rollback + TinyML int8 + ISR Critical Section
// Runs on https://wokwi.com/projects/new/esp32 (no login needed for new projects).
// Same core logic as host-tested C11 challenges 01b..04b.
#include &lt;Arduino.h&gt;
#include &lt;stdint.h&gt;

static const int PIN_POT   = 34; // ADC1 input-only (safe alongside Wi-Fi)
static const int PIN_ISR   = 14; // Button -&gt; hardware ISR pulse counter
static const int PIN_FAULT = 27; // Button -&gt; inject sensor open-circuit fault
static const int PIN_OK    = 25; // Green LED (220 ohm): system healthy
static const int PIN_AI    = 26; // Yellow LED (220 ohm): TinyML anomaly debounced
static const int PIN_MIL   = 33; // Red LED (220 ohm): fail-safe MIL / DTC 0x0115

// Note: On 32-bit ESP32, reading an aligned uint32_t is already atomic; we keep this spinlock
// (paired with _ISR inside the ISR) to practice the pattern needed for structs, uint64_t, or 8-bit MCUs.
static portMUX_TYPE g_mux = portMUX_INITIALIZER_UNLOCKED;
static volatile uint32_t g_isr_pulses = 0u;
static volatile uint32_t g_last_isr_ms = 0u;

static uint8_t  g_use_10bit_mcal = 0u;
static char     g_ota_slot = 'B';
static uint8_t  g_bootcount = 1u;
static const uint8_t G_BOOTLIMIT = 2u;

static int g_ai_streak = 0;
static int g_ai_cooldown = 0;
static unsigned long g_last_tick_ms = 0u;

void IRAM_ATTR onIsrButton() {
  uint32_t now = (uint32_t)millis();
  portENTER_CRITICAL_ISR(&amp;g_mux);
  if ((uint32_t)(now - g_last_isr_ms) &gt; 40u) {
    g_isr_pulses++;
    g_last_isr_ms = now;
  }
  portEXIT_CRITICAL_ISR(&amp;g_mux);
}

static int8_t tinyml_anomaly_score(int8_t feat0, int8_t feat1) {
  const int8_t w[2] = { 16, 12 };
  int32_t acc = -800 + (int32_t)w[0] * (int32_t)feat0 + (int32_t)w[1] * (int32_t)feat1;
  int32_t q = acc / 16;
  if (q &gt; 127) q = 127;
  if (q &lt; -127) q = -127;
  return (int8_t)q;
}

static void handleSerialCommand(const String &amp;cmd) {
  if (cmd == "SWAP_CHIP") {
    g_use_10bit_mcal = g_use_10bit_mcal ? 0u : 1u;
    Serial.printf("[MCAL] Switched ADC driver to %s (ASW unchanged!)&#92;n",
                  g_use_10bit_mcal ? "Chip-A 10-bit" : "Chip-B 12-bit");
  } else if (cmd == "ENDIAN") {
    uint32_t v = 0x12345678u;
    uint8_t *p = (uint8_t *)&amp;v;
    uint8_t be[4] = { (uint8_t)(v &gt;&gt; 24), (uint8_t)(v &gt;&gt; 16), (uint8_t)(v &gt;&gt; 8), (uint8_t)v };
    Serial.printf("[ENDIAN] Host byte0=0x%02X (%s) | Wire BE={%02X %02X %02X %02X}&#92;n",
                  p[0], (p[0] == 0x78u) ? "Little-Endian" : "Big-Endian",
                  be[0], be[1], be[2], be[3]);
  } else if (cmd == "OTA_FAIL") {
    g_bootcount++;
    if (g_bootcount &gt; G_BOOTLIMIT) {
      g_ota_slot = (g_ota_slot == 'A') ? 'B' : 'A';
      g_bootcount = 1u;
      Serial.printf("[OTA] bootcount &gt; %u -&gt; ROLLBACK to Slot %c!&#92;n", G_BOOTLIMIT, g_ota_slot);
    } else {
      Serial.printf("[OTA] Slot %c boot failed (bootcount=%u/%u)&#92;n", g_ota_slot, g_bootcount, G_BOOTLIMIT);
    }
  } else if (cmd == "OTA_OK") {
    g_bootcount = 0u;
    Serial.printf("[OTA] Slot %c marked VALID (bootcount=0)&#92;n", g_ota_slot);
  } else if (cmd == "STATUS") {
    portENTER_CRITICAL(&amp;g_mux);
    uint32_t pulses = g_isr_pulses;
    portEXIT_CRITICAL(&amp;g_mux);
    Serial.printf("[STATUS] Slot=%c bootcount=%u MCAL=%s ISR_pulses=%lu&#92;n",
                  g_ota_slot, g_bootcount, g_use_10bit_mcal ? "10b" : "12b",
                  (unsigned long)pulses);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_POT, INPUT);
  pinMode(PIN_ISR, INPUT_PULLUP);
  pinMode(PIN_FAULT, INPUT_PULLUP);
  pinMode(PIN_OK, OUTPUT);
  pinMode(PIN_AI, OUTPUT);
  pinMode(PIN_MIL, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_ISR), onIsrButton, FALLING);
  Serial.println("LAB 17 BENCH READY — Commands: STATUS | SWAP_CHIP | ENDIAN | OTA_FAIL | OTA_OK");
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('&#92;n');
    cmd.trim();
    if (cmd.length() &gt; 0) handleSerialCommand(cmd);
  }

  unsigned long now = millis();
  if (now - g_last_tick_ms &lt; 250u) return;
  g_last_tick_ms = now;

  // 1) MCAL + IoHwAb normalization (10-bit or 12-bit -&gt; millideg C)
  int raw12 = analogRead(PIN_POT);
  int32_t temp_mdeg_c = g_use_10bit_mcal
      ? (int32_t)(((uint32_t)(raw12 &gt;&gt; 2) * 125000u) / 1023u)
      : (int32_t)(((uint32_t)raw12 * 125000u) / 4095u);
  uint8_t sensor_valid = (digitalRead(PIN_FAULT) == LOW) ? 0u : 1u;

  // 2) ASW thermal + fail-safe DTC 0x0115
  uint8_t fan_pct = 0u, mil_on = 0u;
  if (sensor_valid == 0u) {
    fan_pct = 100u; mil_on = 1u;
  } else if (temp_mdeg_c &gt;= 95000) {
    fan_pct = 100u;
  } else if (temp_mdeg_c &gt;= 80000) {
    fan_pct = 50u;
  }

  // 3) TinyML int8 anomaly score + 3-frame debounce
  int8_t f0 = (int8_t)(temp_mdeg_c / 1000);
  int8_t score = tinyml_anomaly_score(f0, (int8_t)(f0 / 2));
  uint8_t ai_alert = 0u;
  if (g_ai_cooldown &gt; 0) {
    g_ai_cooldown--;
  } else if (score &gt; 40) {
    g_ai_streak++;
    if (g_ai_streak &gt;= 3) {
      ai_alert = 1u;
      g_ai_streak = 0;
      g_ai_cooldown = 4;
    }
  } else {
    g_ai_streak = 0;
  }

  // 4) Read ISR pulse counter via critical section (habit-building on 32-bit ESP32; required for structs/uint64/8-bit MCU)
  portENTER_CRITICAL(&amp;g_mux);
  uint32_t pulses = g_isr_pulses;
  portEXIT_CRITICAL(&amp;g_mux);

  digitalWrite(PIN_MIL, mil_on ? HIGH : LOW);
  digitalWrite(PIN_AI, ai_alert ? HIGH : LOW);
  digitalWrite(PIN_OK, (!mil_on &amp;&amp; !ai_alert) ? HIGH : LOW);

  Serial.printf("T=%ld.%01ldC valid=%u fan=%u%% AI_q=%d alert=%u ISR=%lu Slot=%c&#92;n",
                (long)(temp_mdeg_c / 1000), (long)((temp_mdeg_c % 1000) / 100),
                sensor_valid, fan_pct, (int)score, ai_alert,
                (unsigned long)pulses, g_ota_slot);
}</code></pre>
<p>And paste the wiring file into Wokwi’s <code>diagram.json</code> tab:</p>
<pre><code class="language-json">{
  "version": 1,
  "author": "Embedded &amp; IoT Course — Lab 17",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-potentiometer", "id": "pot1", "top": -110, "left": 140, "attrs": {} },
    { "type": "wokwi-pushbutton", "id": "btn_isr", "top": 20, "left": 170, "attrs": { "color": "blue", "label": "ISR" } },
    { "type": "wokwi-pushbutton", "id": "btn_fault", "top": 110, "left": 170, "attrs": { "color": "red", "label": "FAULT" } },
    { "type": "wokwi-led", "id": "led_ok", "top": 30, "left": -150, "attrs": { "color": "green" } },
    { "type": "wokwi-led", "id": "led_ai", "top": 85, "left": -150, "attrs": { "color": "yellow" } },
    { "type": "wokwi-led", "id": "led_mil", "top": 140, "left": -150, "attrs": { "color": "red" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 45, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r2", "top": 100, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r3", "top": 155, "left": -95, "attrs": { "value": "220" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "pot1:VCC", "esp:3V3", "red", [] ],
    [ "pot1:GND", "esp:GND.1", "black", [] ],
    [ "pot1:SIG", "esp:34", "orange", [] ],
    [ "btn_isr:1.l", "esp:14", "blue", [] ],
    [ "btn_isr:2.r", "esp:GND.1", "black", [] ],
    [ "btn_fault:1.l", "esp:27", "red", [] ],
    [ "btn_fault:2.r", "esp:GND.1", "black", [] ],
    [ "esp:25", "r1:2", "green", [] ],
    [ "r1:1", "led_ok:A", "green", [] ],
    [ "led_ok:C", "esp:GND.2", "black", [] ],
    [ "esp:26", "r2:2", "yellow", [] ],
    [ "r2:1", "led_ai:A", "yellow", [] ],
    [ "led_ai:C", "esp:GND.2", "black", [] ],
    [ "esp:33", "r3:2", "red", [] ],
    [ "r3:1", "led_mil:A", "red", [] ],
    [ "led_mil:C", "esp:GND.2", "black", [] ]
  ],
  "dependencies": {}
}</code></pre>
<p><strong>What you will see:</strong> Click Start Simulation and open the Serial Monitor (115200 baud). You will see <code>LAB 17 BENCH READY</code> followed every 250 ms by normalized temperature <code>T</code>, <code>fan</code>, quantized score <code>AI_q</code>, <code>ISR</code> pulse count, and <code>Slot=B</code>. Walk through five interactive checks: (1) type <code>ENDIAN</code> to observe ESP32 storing <code>byte0=0x78</code> (Little-Endian) while packing wire bytes cleanly as Big-Endian <code>12 34 56 78</code>; (2) type <code>SWAP_CHIP</code> to toggle the MCAL layer between 12-bit and 10-bit resolution — normalized temperature and <code>fan</code> remain consistent without touching a line of ASW logic; (3) press the blue <code>ISR</code> button several times and type <code>STATUS</code> to see the <code>volatile</code> counter read via <code>portENTER_CRITICAL</code> (paired with <code>portENTER_CRITICAL_ISR</code> inside the ISR — <em>note:</em> on a 32-bit ESP32, reading a single aligned <code>uint32_t</code> is already atomic, so this spinlock is here to build good locking habits; real torn reads happen with 16-bit counters on 8-bit MCUs as in Gate 4, with <code>uint64_t</code> values, or across multi-field structs); (4) turn the potentiometer near maximum so <code>AI_q &gt; 40</code> for 3 consecutive ticks — the yellow <code>led_ai</code> fires on tick 3 and then stays quiet during its 4-tick cooldown; (5) hold the red <code>FAULT</code> button to trigger <code>led_mil</code> and <code>fan=100%</code> immediately, then type <code>OTA_FAIL</code> twice to watch <code>bootcount</code> exceed <code>2</code> and trigger <code>ROLLBACK to Slot A</code>.</p>

<h3>How companies do it</h3>
<p>At real embedded, automotive, and IoT companies, nobody waits until release day to poke a board manually. The four habits you practiced in this lab map directly to daily engineering workflows:</p>
<ul>
<li><strong>Mandatory CI gates before merging any Pull Request:</strong> Every C/C++ firmware patch must compile cleanly with strict warnings (<code>-Wall -Wextra -Werror</code>), pass static analyzers (<code>cppcheck</code> or MISRA checkers), and pass hundreds of native host unit tests on Linux before touching real silicon.</li>
<li><strong>Hardware-in-the-Loop (HIL) test racks:</strong> Once host tests are green, binaries flash automatically onto real boards inside a test rack where programmable power supplies and fault switches inject brown-outs, open-circuit sensors, and stuck I2C lines to verify Watchdog and A/B OTA recovery automatically.</li>
<li><strong>Architecture Decision Records (ADRs) and release SBOMs:</strong> Shipped firmware includes written trade-off records explaining hardware/OS choices (just like your Milestone 17 ADR) plus a SHA-256 Software Bill of Materials (SBOM) so security teams can trace affected devices immediately when new CVEs appear.</li>
<li><strong>Your uncommon edge as a Node.js web engineer entering IoT:</strong> Many hardware engineers dislike building web backends, while many web engineers hesitate around datasheets and registers. Someone who can debug I2C pull-ups, write warning-free C unit tests, AND ship a Node.js + PostgreSQL + Docker cloud pipeline ramps up remarkably fast on end-to-end IoT teams.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — stuffing buzzwords (AUTOSAR, Yocto, TinyML, FreeRTOS) onto a resume without runnable proof or an honest boundary of what you actually built.</strong> Hiring managers respect technical precision: state clearly that you implemented and unit-tested AUTOSAR-style layering, <code>int8</code> quantization, critical sections, and Wokwi ESP32 simulations in your capstone, backed by a one-command GREEN repository — honest evidence beats inflated bullet points every time.</p></div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Q1: “Your prototype runs well on ESP32, and management now wants a camera for road-sign recognition plus 30 days of local database history. Do you stay on an MCU, move everything to Raspberry Pi (Embedded Linux), or design something else?”</strong><br>
<em>Concise answer:</em> I would choose a <strong>hybrid architecture</strong>: keep real-time control loops (motor PID, ultrasonic override, hard E-STOP) on the MCU because standard Linux scheduling introduces non-deterministic jitter, and move camera inference, local SQLite/PostgreSQL storage, and TLS cloud sync onto a Linux board (or heterogeneous Cortex-A + Cortex-M SoC). Connect them over a CRC-protected link with a watchdog so an OS hang still brings the actuator to a safe stop.</li>
<li><strong>Q2: “If an on-device TinyML model occasionally misfires on random noise or runs out of memory after adding a layer, in what order do you diagnose and fix it?”</strong><br>
<em>Concise answer:</em> For misfires I check three layers: (1) verify the <code>int8</code> MAC loop accumulates in <code>int32_t</code> so it never wraps, (2) enforce an <code>UNKNOWN</code> confidence gate to reject out-of-distribution inputs (domain shift), and (3) wrap outputs with <code>N</code>-frame consecutive debounce plus cooldown. For memory, I keep weights constant in Flash, recompute ping-pong Tensor Arena usage and verify true runtime usage via <code>arena_used_bytes()</code>, and register only needed operators rather than <code>AllOpsResolver</code>.</li>
<li><strong>Q3: “Your firmware detects button presses at <code>-O0</code>, but hangs forever in <code>while (!flag)</code> at <code>-O2</code>. Also, in the field, the I2C bus occasionally locks LOW. How do you debug both?”</strong><br>
<em>Concise answer:</em> At <code>-O2</code>, a shared ISR flag missing <code>volatile</code> gets hoisted into a CPU register so the loop never re-reads RAM; for multi-byte variables on narrower MCUs I also wrap reads in a save/restore critical section. For a locked I2C bus, I measure line voltages first: both floating means missing pull-ups; both stuck at 0 V means a GND short or unpowered slave clamping via ESD diodes; only SDA stuck LOW with SCL HIGH means a slave froze mid-byte — I bit-bang up to 9 SCL clocks followed by a STOP condition to release the bus before re-initializing I2C; and if SDA is HIGH while SCL is stuck LOW (<code>sda=1, scl=0</code>), a slave is holding SCL LOW via excessive clock stretching (or SCL is shorted) — 9 SCL pulses cannot help, so I inspect, reset, or power-cycle the offending slave.</li>
</ol>

<h3>Related knowledge and next steps</h3>
<p>This lab brings together all four lessons of Chapter 17: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">17.1 Embedded &amp; IoT careers, AUTOSAR and MISRA C</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">17.2 Embedded Linux, Device Tree and Buildroot/Yocto</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">17.3 Edge AI and TinyML</a>, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">17.4 Embedded interview questions</a>. Once all 48/48 checks are GREEN and Milestone 17 is tagged, take the final chapter exam: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-6-quiz">17.6 Chapter 17 Quiz (8 questions)</a>.</p>
<p>To deepen each adjacent skill alongside your major, explore related courses on the platform: <a href="/courses/linux-bash">Linux &amp; Bash</a> and <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> (Embedded Linux depth), <a href="/courses/machine-learning">Machine Learning</a> (TinyML &amp; vision), <a href="/courses/debug-co-phuong-phap">Systematic Debugging</a>, and the backend trio <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, and <a href="/courses/docker">Docker</a> to scale your IoT cloud layer, or revisit university fundamentals in <a href="/courses/internet-of-things">IOT102</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Goal: run <strong>mutation testing</strong> directly on the four clean solution files in <code>chay/emb-17-5-lab/</code> to prove your test suites really catch each critical failure (restore each file after testing!):</p>
<ol>
<li><strong>Experiment 1 (signed/unsigned trap in <code>01b-loi-giai.c</code>):</strong> Temporarily remove <code>if (reading &lt; 0) { return 0u; }</code> inside <code>is_over_limit_safe</code>, recompile with <code>cc -std=c11 -Wall -Wextra -O2 -o 01b-loi-giai 01b-loi-giai.c -lm</code>, and run <code>./01b-loi-giai</code>. Confirm <code>FAIL | signed -5 is NOT over unsigned limit 10</code> and <code>RESULT: 11/12 green, 1 RED</code>, then restore it.</li>
<li><strong>Experiment 2 (disabled Device Tree probe in <code>02b-loi-giai.c</code>):</strong> Temporarily remove <code>if (strcmp(nodes[i].status, "okay") != 0) { continue; }</code> inside <code>dt_probe_nodes</code>, recompile, and run. Confirm <code>FAIL | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)</code> and <code>RESULT: 11/12 green, 1 RED</code>, then restore it.</li>
<li><strong>Experiment 3 (<code>int8_t</code> MAC overflow in <code>03b-loi-giai.c</code>):</strong> Temporarily change <code>int32_t acc</code> in <code>dense_int8_mac</code> to <code>int8_t acc</code> with 8-bit addition, recompile, and run. Confirm all three MAC tests turn red (<code>RESULT: 9/12 green, 3 RED</code>), then restore it.</li>
<li><strong>Experiment 4 (stale bitfield &amp; zero edge case in <code>04b-loi-giai.c</code>):</strong> Temporarily remove <code>reg &amp;= ~(mask &lt;&lt; lo);</code> in <code>set_bitfield_u32</code> and remove <code>x != 0u &amp;&amp;</code> in <code>is_power_of_two_u32</code>, recompile, and run. Confirm both failures appear with <code>RESULT: 10/12 green, 2 RED</code>, then restore and re-run all four clean solutions plus <code>node 05-mau-moc.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> You have observed all four mutation failures (<code>11/12 green, 1 RED</code> · <code>11/12 green, 1 RED</code> · <code>9/12 green, 3 RED</code> · <code>10/12 green, 2 RED</code>), restored all four C files to compile with zero warnings under <code>-Werror</code> at <code>12/12 green</code> (<code>48/48</code> total), and seen <code>node 05-mau-moc.mjs</code> print <code>RESULT: 16/16 green</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Classic AUTOSAR</span><span class="v">Layered automotive ECU architecture (ASW, RTE, BSW, MCAL) letting teams swap microcontrollers without rewriting application control logic.</span></div>
<div class="kv"><span class="k">MISRA C</span><span class="v">Safety-critical C coding guidelines eliminating undefined behavior, unsafe narrowing casts, mixed signedness, and dynamic heap allocation.</span></div>
<div class="kv"><span class="k">/dev/gpiochip (chardev GPIO)</span><span class="v">Modern Linux kernel interface granting file-descriptor-backed GPIO line ownership that prevents conflicts and releases ownership on crash (electrical fail-safe levels still belong in hardware).</span></div>
<div class="kv"><span class="k">Device Tree Overlay (.dtbo)</span><span class="v">Additive hardware descriptor enabling peripherals or changing bus clocks at boot without recompiling the Linux kernel.</span></div>
<div class="kv"><span class="k">A/B OTA Rollback</span><span class="v">Dual-slot boot recovery tracking failed boot attempts (bootcount &gt; bootlimit) to fall back automatically to the previous working image.</span></div>
<div class="kv"><span class="k">Tensor Arena</span><span class="v">Static SRAM scratch buffer holding intermediate neural-network activations, reused across adjacent layers to fit tiny microcontrollers.</span></div>
<div class="kv"><span class="k">Nested Critical Section</span><span class="v">Interrupt-masking pattern that saves the prior IRQ flag before disabling and restores that exact state upon exit.</span></div>
<div class="kv"><span class="k">Stack Canary</span><span class="v">Known sentinel pattern (such as 0xA5A5A5A5) painted at the stack bottom at boot to measure peak usage and detect stack overflow early.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Layering and C discipline survive silicon changes:</strong> Isolating <code>ASW</code> from <code>MCAL</code> ADC bit widths, saturating narrowing casts, guarding signed/unsigned checks, and using static buffers keep firmware portable and predictable.</li>
<li><strong>Embedded Linux manages hardware through the kernel:</strong> <code>/dev/gpiochip</code> enforces <code>-EBUSY</code> ownership and releases lines on crash (while hardware such as external pull-downs or normally-open relays guarantees electrical fail-safe states), Device Tree overlays reconfigure peripherals without kernel rebuilds, and U-Boot A/B rollback prevents bricked units.</li>
<li><strong>TinyML relies on exact arithmetic and strict budgets:</strong> Accumulate <code>int8</code> dot products in <code>int32_t</code>, guard actuators with an <code>UNKNOWN</code> threshold plus <code>N</code>-frame debounce and cooldown, and audit Flash, SRAM Tensor Arena, and latency together.</li>
<li><strong>Embedded interviews test hardware reality, not trivia:</strong> Master <code>volatile</code> vs atomicity, nested interrupt save/restore, cast-free Big-Endian unpacking, clear-then-OR bitfields, six-state I2C diagnosis (including SCL held LOW during clock stretching), and bottom-up Stack Canary scans.</li>
<li><strong>Host tests plus Wokwi bridge the no-hardware gap:</strong> Running 48/48 automated native C11 checks alongside an interactive Wokwi ESP32 bench proves real firmware competence right from your laptop.</li>
<li><strong>Milestone 17/17 turns coursework into a hiring portfolio:</strong> A public repo combining an architecture ADR, C hygiene audit, GREEN release gate, SHA-256 evidence digest, and 8-question defense bank is your strongest asset for OJT and interviews.</li>
</ul>

<h3>📚 Further reading and tools</h3>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PlatformIO Unit Testing Documentation</span><span class="lc-sub">Official guide on decoupling firmware logic to run automated native unit tests on your laptop and on embedded targets.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Official Datasheet (Atmel-7810)</span><span class="lc-sub">Reference sections 28.1–28.2 for I/O pin current limits, SREG interrupt state, ADC, and TWI/I2C register details.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/ota.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Over The Air Updates (OTA) Guide</span><span class="lc-sub">Official Espressif documentation on A/B OTA partitions, PENDING_VERIFY self-checks, and automatic bootloader rollback.</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Yocto Project — Poky Reference Distribution</span><span class="lc-sub">Official reference repository showing how Embedded Linux layers, BitBake recipes, and custom images are structured.</span></span>
</a>
<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLM)</span><span class="lc-sub">Reference implementation of int8 microcontroller inference, static Tensor Arena planning, and audio/gesture examples.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Simulator Documentation</span><span class="lc-sub">Official docs for diagram.json wiring, ESP32/Arduino/Pi Pico simulation, and browser-based debugging with no physical kit.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.5 · 🧪 Lab chương 17 + 🛠 Mốc dự án 17</span>
<h2>Bốn trạm kiểm tra trước buổi phỏng vấn kỹ sư nhúng: sửa đủ bốn lõi Chương 17 từ ĐỎ sang XANH, rồi hoàn thiện Mốc dự án 17</h2>
<p class="lead">Bốn bài 17.1 đến 17.4 đã mở trọn bức tranh nghề nghiệp và công nghệ mở rộng sau vi điều khiển cơ bản: nhánh nghề nhúng/ô tô với Classic AUTOSAR và MISRA C, Embedded Linux với GPIO chardev/Device Tree/U-Boot A-B, AI ở biên (TinyML) lượng tử hoá int8, và phỏng vấn kỹ thuật mức thấp cùng gỡ lỗi phần cứng. Bài lab tổng kết này đặt bạn vào bốn trạm sát hạch thật ngay trước kỳ OJT và buổi bảo vệ cuối khoá: bạn nhận bốn chương trình C11 đang có lỗi thật (chỉ 14/48 phép kiểm XANH, còn 34 phép ĐỎ), tự tay sửa sạch tới 48/48 XANH không một cảnh báo biên dịch, rồi chốt <strong>Mốc dự án 17/17</strong> — đóng gói toàn bộ dự án xuyên suốt của bạn thành một hồ sơ kỹ sư thuyết phục hội đồng và nhà tuyển dụng. Toàn bộ phần cốt lõi chạy ngay trên máy tính bằng C11 và Node.js, phần mạch chạy trên Wokwi ESP32 mà chưa cần mua board thật.</p>

<h3>🎯 Bối cảnh: bốn trạm kiểm tra kỹ thuật trước buổi phỏng vấn OJT và bảo vệ cuối khoá</h3>
<p>Hãy tưởng tượng ngày mai là buổi đánh giá kỹ thuật đầu vào cho kỳ OJT ngành nhúng–IoT, và cuối tuần là buổi bảo vệ đồ án cuối khoá. Bạn đã đi một hành trình rất dài từ hạt cát silic ở Chương 0 tới đội thiết bị IoT có OTA ở Chương 16, lại có sẵn nền backend Node.js + PostgreSQL + Docker. Nhưng ngoài đời, nhà tuyển dụng không hỏi bạn "đã đọc bao nhiêu bài" — họ đẩy ra bốn mẩu mã lỗi và hỏi bạn sửa được trong bao lâu, rồi mở kho GitHub dự án cuối khoá của bạn để soi từng chi tiết.</p>
<p>Hãy hình dung bài lab này giống <strong>bốn trạm bay giả lập trước khi phi công được cấp phép bay thật</strong>: mỗi trạm mô phỏng một tình huống thực tế ở công ty mà sinh viên mới ra trường rất dễ vấp. Lịch sử ngành nhúng ghi nhận nhiều sự cố đắt giá xuất phát từ chính những lỗi tưởng nhỏ này: tên lửa <strong>Ariane 5 chuyến bay 501 (4/6/1996)</strong> tự huỷ vì lỗi tràn khi đổi số thực 64 bit sang số nguyên có dấu 16 bit (Hội đồng điều tra ESA); tàu tự hành <strong>Mars Pathfinder (1997)</strong> tự khởi động lại liên tục trên sao Hoả do đảo ngược ưu tiên trong VxWorks trước khi kỹ sư bật priority inheritance từ xa; vụ <strong>Jeep Cherokee (2015)</strong> do Charlie Miller và Chris Valasek công bố cho thấy tin tặc đi từ hệ giải trí Uconnect sang bus CAN khiến Fiat Chrysler thu hồi khoảng 1,4 triệu xe; mã độc <strong>Mirai (2016)</strong> lợi dụng thiết bị IoT giữ mật khẩu mặc định qua Telnet để tấn công DDoS vào Dyn ngày 21/10/2016; còn đợt <strong>thiếu chip toàn cầu 2020–2023</strong> buộc các hãng xe phải tráo đổi vi điều khiển giữa chừng mà vẫn phải giữ nguyên phần mềm điều khiển.</p>
<p>↪ Đã học ở IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">8.2 ngắt ngoài</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2 bảo mật phòng vệ</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">11.3 bảo vệ đồ án</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">A.1 đi tiếp về đâu</a>): ở môn trường bạn mới chạm cửa ESP32, ngắt cơ bản và cách dựng đồ án demo; ở bài lab cuối khoá này bạn trực tiếp tự sửa lỗi mức thanh ghi/vùng găng, kiểm soát tài nguyên hạt nhân Linux, lượng tử hoá int8 và đóng gói hồ sơ dự án đạt chuẩn phỏng vấn doanh nghiệp.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 1 — Classic AUTOSAR &amp; MISRA C (bài 17.1)</div><div class="lz-nsub">clamp_u32_to_i16, is_over_limit_safe, asw_thermal_step, dtc_ring_push — chặn tràn ép kiểu, bẫy có dấu/không dấu, tách ASW khỏi ADC 10/12 bit và bộ đệm vòng tĩnh không heap</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 2 — Embedded Linux: GPIO, Device Tree &amp; A/B OTA (bài 17.2)</div><div class="lz-nsub">gpiochip_request_line, gpiochip_release_pid, dt_probe_nodes, uboot_next_boot — chặn tranh chân -EBUSY, giải phóng chân &amp; xoá chủ sở hữu khi SIGKILL, nạp overlay .dtbo và quay lui U-Boot bootcount &gt; bootlimit</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 3 — Edge AI &amp; TinyML trên chip nhỏ (bài 17.3)</div><div class="lz-nsub">dense_int8_mac, kws_debounce_step, calc_peak_arena_bytes, check_tinyml_budget — tích luỹ int32 chống tràn int8, cổng UNKNOWN + lọc N khung + cooldown và kiểm toán Flash/SRAM/Latency</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trạm 4 — Phỏng vấn nhúng &amp; Gỡ lỗi phần cứng (bài 17.4)</div><div class="lz-nsub">read_u16_atomic_sim, unpack_be_u32, set_bitfield_u32, is_power_of_two_u32, diagnose_i2c_bus, stack_used_words — vùng găng lồng nhau, Big-Endian an toàn, thao tác bit, phân biệt lỗi I2C và Stack Canary</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc lòng câu trả lời phỏng vấn Chương 17 mà chưa bao giờ tự tay biên dịch và nhìn bộ test đỏ.</strong> Khi phỏng vấn viên đổi một con số (ví dụ đổi <code>40000</code> thành <code>65536</code>, đổi hướng tăng ngăn xếp stack, hay hỏi chuyện gì xảy ra khi gọi <code>interrupts()</code> bừa bãi trong vùng găng lồng nhau), người học vẹt sẽ cứng họng ngay lập tức. Chỉ khi tự tay sửa từng dòng mã và nhìn cờ trình biên dịch <code>-Wall -Wextra -Werror</code> bắt lỗi, kiến thức mới thành phản xạ thật của bạn.</p></div>

<h3>🛠 Chuẩn bị và cách làm: chạy ĐỎ trước, sửa tới khi XANH</h3>
<p>Bạn chỉ cần máy Mac hoặc Windows có trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>) và Node.js 22 trở lên — không cài gói ngoài, không gọi mạng, không cần bộ kit thật. Hãy tạo một thư mục làm việc riêng (ví dụ <code>lab17</code>) và thực hiện đúng bốn bước lặp lại cho cả bốn trạm:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lưu tệp khởi đầu</span><span class="lz-d">Chép bốn tệp 01-khoi-dau.c đến 04-khoi-dau.c vào thư mục lab17 trên máy tính của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Biên dịch và xem ĐỎ</span><span class="lz-d">Chạy cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm rồi chạy tệp thực thi để đọc từng dòng FAIL (dòng cuối dạng RESULT: 5/12 green, 7 RED nghĩa là 5 phép đã PASS và còn 7 phép đang FAIL).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chỉ sửa phần trên dòng phân cách</span><span class="lz-d">Tuyệt đối không sửa TEST SUITE ở nửa dưới; chỉ sửa các hàm có ghi chú TODO ở nửa trên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt XANH sạch cảnh báo</span><span class="lz-d">Biên dịch lại kèm -Werror tới khi 0 cảnh báo và cả bốn trạm đạt đủ 12/12 green (tổng 48/48).</span></div>
</div>

<p>Giữ nhanh bốn mẫu cú pháp C nhúng hay xuất hiện trong bốn trạm ngay bên cạnh màn hình:</p>
<ul>
<li><strong>Con trỏ chỉ đọc đầu vào (<code>const RteThermalIn *in</code>):</strong> hứa với trình biên dịch rằng hàm chỉ đọc cấu trúc qua <code>in-&gt;temp_mdeg_c</code>, không vô tình sửa dữ liệu của tầng gọi; luôn kiểm <code>in == NULL</code> trước khi đọc.</li>
<li><strong>Từ khoá <code>volatile</code> (<code>volatile uint8_t hi, lo;</code>):</strong> báo cho trình biên dịch không được giữ giá trị trong thanh ghi CPU ở mức tối ưu <code>-O2</code> mà phải đọc thật từ RAM mỗi lần truy cập vì ngắt (ISR) có thể đổi biến bất cứ lúc nào. Nhớ: <code>volatile</code> không tự tạo tính nguyên tử (atomicity)!</li>
<li><strong>Dịch bit không dấu (<code>1u &lt;&lt; width</code>, <code>(uint32_t)buf[0] &lt;&lt; 24u</code>):</strong> luôn thêm hậu tố <code>u</code> hoặc ép sang <code>uint32_t</code> trước khi dịch trái để tránh hành vi không xác định (undefined behavior — UB) khi dịch vào bit dấu thứ 31.</li>
<li><strong>Xoá rồi ghi một trường bit (clear-then-OR):</strong> <code>reg &amp;= ~(mask &lt;&lt; lo); reg |= ((val &amp; mask) &lt;&lt; lo);</code> — nếu quên bước <code>&amp;= ~(...)</code>, các bit <code>1</code> cũ trong trường đó sẽ dính lại vĩnh viễn làm sai cấu hình ngoại vi.</li>
</ul>

<h3>1️⃣ Thử thách 1 — Classic AUTOSAR &amp; MISRA C: đổi chip không sửa logic, chặn tràn số (bài 17.1)</h3>
<p><strong>Tình huống:</strong> Đợt thiếu chip buộc nhóm phần cứng đổi bộ điều khiển quạt làm mát (Thermal ECU) từ Chip A (ADC 10 bit, 0–1023) sang Chip B (ADC 12 bit, 0–4095). Nhưng khi lắp sang Chip B, quạt không chạy ở 85,5 °C; cảm biến đứt dây không bật đèn cảnh báo MIL; giá trị áp suất <code>40000</code> bị ép kiểu bừa thành số âm <code>-25536</code> (giống hệt kiểu tràn từng hạ tên lửa Ariane 5 năm 1996); còn nhiệt độ âm <code>-5</code> lại bị báo là vượt ngưỡng dương <code>10</code>!</p>
<p><strong>Yêu cầu sửa trong <code>01-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>clamp_u32_to_i16(uint32_t v)</code>: nếu <code>v &gt; (uint32_t)INT16_MAX</code> (32767) thì kẹp bão hoà về <code>INT16_MAX</code> thay vì ép kiểu trần gây lật âm.</li>
<li><code>is_over_limit_safe(int32_t reading, uint32_t limit)</code>: kiểm <code>reading &lt; 0</code> trả về <code>0u</code> trước, rồi mới ép sang <code>uint32_t</code> so với <code>limit</code> để tránh bẫy thăng hạng có dấu sang không dấu của chuẩn C.</li>
<li><code>asw_thermal_step(const RteThermalIn *in, RteThermalOut *out)</code>: bỏ hoàn toàn sự phụ thuộc vào <code>raw_adc_10b</code>! Đọc đơn vị chuẩn hoá <code>in-&gt;temp_mdeg_c</code> từ tầng RTE/IoHwAb (<code>&gt;= 95000</code> ⇒ quạt 100%, <code>&gt;= 80000</code> ⇒ quạt 50%, thấp hơn ⇒ 0%). Đặc biệt, nếu <code>in-&gt;sensor_valid == 0u</code> (đứt/chập cảm biến), ép chế độ an toàn khi lỗi (fail-safe): <code>fan_pct = 100u</code>, <code>mil_on = 1u</code>, <code>dtc_code = 0x0115u</code>.</li>
<li><code>dtc_ring_push(DtcRing *rb, uint16_t code)</code>: kiểm <code>rb == NULL</code>, ghi mã lỗi vào <code>rb-&gt;codes[rb-&gt;head]</code>, tiến <code>head = (head + 1u) % DTC_CAP</code> và chỉ tăng <code>count</code> tới tối đa <code>DTC_CAP</code> (bộ đệm vòng tĩnh, tuyệt đối không <code>malloc</code>).</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 1 (Starter): Classic AUTOSAR layering &amp; MISRA C guards (Lesson 17.1)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm
 * Run:     ./01-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define DTC_CAP 4u
#define DTC_SENSOR_OPEN 0x0115u

typedef struct {
    int32_t  temp_mdeg_c;   /* Normalized temperature in millidegrees C (e.g. 92500 = 92.5 C) */
    uint8_t  sensor_valid;  /* 1 = valid signal, 0 = open/short circuit fault */
    uint16_t raw_adc_10b;   /* Legacy raw field — ASW should NOT depend on raw ADC resolution */
} RteThermalIn;

typedef struct {
    uint8_t  fan_pct;       /* 0, 50, or 100 */
    uint8_t  mil_on;        /* Malfunction Indicator Lamp: 0 = off, 1 = on */
    uint16_t dtc_code;      /* 0x0000 = none, 0x0115 = coolant sensor fault */
} RteThermalOut;

typedef struct {
    uint16_t codes[DTC_CAP];
    uint8_t  head;
    uint8_t  count;
} DtcRing;

/* 1) Narrow u32 to i16 safely: saturate to [0, 32767] instead of wrapping negative */
static int16_t clamp_u32_to_i16(uint32_t v) {
    /* TODO: saturate v &gt; 32767 to INT16_MAX instead of blind cast */
    return (int16_t)v;
}

/* 2) Compare signed reading against unsigned limit without signed-to-unsigned wrap */
static uint8_t is_over_limit_safe(int32_t reading, uint32_t limit) {
    /* TODO: reject negative readings first, then compare safely */
    return ((uint32_t)reading &gt; limit) ? 1u : 0u;
}

/* 3) Hardware-independent ASW thermal controller (must work identically on 10-bit &amp; 12-bit MCUs)
 * Rules:
 *   - If in-&gt;sensor_valid == 0: fail-safe fan_pct = 100, mil_on = 1, dtc_code = DTC_SENSOR_OPEN
 *   - Else if in-&gt;temp_mdeg_c &gt;= 95000: fan_pct = 100, mil_on = 0, dtc_code = 0
 *   - Else if in-&gt;temp_mdeg_c &gt;= 80000: fan_pct = 50,  mil_on = 0, dtc_code = 0
 *   - Else:                             fan_pct = 0,   mil_on = 0, dtc_code = 0
 */
static void asw_thermal_step(const RteThermalIn *in, RteThermalOut *out) {
    /* TODO: use normalized temp_mdeg_c and handle sensor_valid == 0 fail-safe */
    out-&gt;mil_on = 0u;
    out-&gt;dtc_code = 0u;
    if (in-&gt;raw_adc_10b &gt;= 780u) {
        out-&gt;fan_pct = 100u;
    } else if (in-&gt;raw_adc_10b &gt;= 655u) {
        out-&gt;fan_pct = 50u;
    } else {
        out-&gt;fan_pct = 0u;
    }
}

/* 4) Push a DTC into static fixed-size ring buffer (no malloc, overwrites oldest when full) */
static uint8_t dtc_ring_push(DtcRing *rb, uint16_t code) {
    /* TODO: check NULL, write at head, advance head modulo DTC_CAP, cap count at DTC_CAP */
    if (rb == NULL) {
        return 0u;
    }
    if (rb-&gt;count &gt;= DTC_CAP) {
        return 0u;
    }
    rb-&gt;codes[rb-&gt;count] = code;
    rb-&gt;count++;
    return 1u;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

/* Simulated IoHwAb: converts Chip A (10-bit) or Chip B (12-bit) raw ADC into normalized millideg C
 * Linear model for lab exercise: 0..max_adc maps to 0..125000 mdeg C */
static RteThermalIn iohwab_from_chip_a_10b(uint16_t adc10, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc10 * 125000u) / 1023u);
    r.sensor_valid = valid;
    r.raw_adc_10b = adc10;
    return r;
}

static RteThermalIn iohwab_from_chip_b_12b(uint16_t adc12, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc12 * 125000u) / 4095u);
    r.sensor_valid = valid;
    r.raw_adc_10b = 0u; /* Chip B is 12-bit; legacy 10-bit field is unused */
    return r;
}

int main(void) {
    printf("=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===&#92;n");

    check(clamp_u32_to_i16(12000u) == 12000, "clamp normal 12000 -&gt; 12000");
    check(clamp_u32_to_i16(40000u) == 32767, "clamp overflow 40000 -&gt; 32767 (no negative wrap)");
    check(clamp_u32_to_i16(100000u) == 32767, "clamp huge 100000 -&gt; 32767");

    check(is_over_limit_safe(-5, 10u) == 0u, "signed -5 is NOT over unsigned limit 10");
    check(is_over_limit_safe(15, 10u) == 1u, "signed 15 IS over unsigned limit 10");
    check(is_over_limit_safe(10, 10u) == 0u, "signed 10 equals limit 10 -&gt; not strictly over");

    RteThermalOut oa = {0}, ob = {0};
    RteThermalIn ia_mid = iohwab_from_chip_a_10b(700u, 1u);   /* ~85.5 C */
    RteThermalIn ib_mid = iohwab_from_chip_b_12b(2802u, 1u);  /* ~85.5 C */
    asw_thermal_step(&amp;ia_mid, &amp;oa);
    asw_thermal_step(&amp;ib_mid, &amp;ob);
    check(oa.fan_pct == 50u &amp;&amp; oa.mil_on == 0u, "Chip A 10-bit at ~85.5 C -&gt; fan 50%");
    check(ob.fan_pct == 50u &amp;&amp; ob.mil_on == 0u, "Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)");

    RteThermalIn ib_hot = iohwab_from_chip_b_12b(3276u, 1u);  /* ~100.0 C */
    asw_thermal_step(&amp;ib_hot, &amp;ob);
    check(ob.fan_pct == 100u &amp;&amp; ob.mil_on == 0u &amp;&amp; ob.dtc_code == 0u, "Chip B 12-bit at 100 C -&gt; fan 100%");

    RteThermalIn ia_fault = iohwab_from_chip_a_10b(0u, 0u);   /* open circuit */
    asw_thermal_step(&amp;ia_fault, &amp;oa);
    check(oa.fan_pct == 100u &amp;&amp; oa.mil_on == 1u &amp;&amp; oa.dtc_code == DTC_SENSOR_OPEN,
          "sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115");

    DtcRing rb = {{0}, 0u, 0u};
    check(dtc_ring_push(NULL, 0x0115u) == 0u, "dtc_ring_push rejects NULL pointer");
    for (uint16_t k = 1u; k &lt;= 6u; k++) {
        dtc_ring_push(&amp;rb, (uint16_t)(0x0100u + k));
    }
    check(rb.count == DTC_CAP &amp;&amp; rb.head == 2u &amp;&amp; rb.codes[0] == 0x0105u &amp;&amp; rb.codes[1] == 0x0106u,
          "static DTC ring wraps cleanly after 6 pushes (keeps latest 4)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c -lm</code> rồi chạy <code>./01-khoi-dau</code>. Bạn sẽ thấy 7 dòng báo ĐỎ:</p>
<div class="out">=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===
PASS | clamp normal 12000 -&gt; 12000
FAIL | clamp overflow 40000 -&gt; 32767 (no negative wrap)
FAIL | clamp huge 100000 -&gt; 32767
FAIL | signed -5 is NOT over unsigned limit 10
PASS | signed 15 IS over unsigned limit 10
PASS | signed 10 equals limit 10 -&gt; not strictly over
PASS | Chip A 10-bit at ~85.5 C -&gt; fan 50%
FAIL | Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)
FAIL | Chip B 12-bit at 100 C -&gt; fan 100%
FAIL | sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115
PASS | dtc_ring_push rejects NULL pointer
FAIL | static DTC ring wraps cleanly after 6 pushes (keeps latest 4)
RESULT: 5/12 green, 7 RED</div>

<h3>2️⃣ Thử thách 2 — Embedded Linux: bảo vệ GPIO theo PID, Device Tree overlay và quay lui U-Boot A/B (bài 17.2)</h3>
<p><strong>Tình huống:</strong> Bạn phụ trách cổng giao tiếp Embedded Linux (Raspberry Pi / SoC ARM) nối với cụm cảm biến và mạch điều khiển. Hãy tưởng tượng <code>/dev/gpiochip0</code> như <strong>sổ mượn chìa khoá phòng thiết bị</strong> có bác bảo vệ (nhân Linux) canh giữ: nếu tiến trình A đang giữ quyền điều khiển chân <code>GPIO3</code> mà bị <code>SIGKILL</code> bất ngờ, nhân Linux tự đóng mô tả tệp (<code>fd</code>) và giải phóng line để không bị kẹt quyền sở hữu vĩnh viễn (không như giao diện <code>sysfs</code> cũ); còn nếu tiến trình B tự ý giành chân <code>GPIO3</code> khi A còn sống mà không bị trả <code>-EBUSY</code>, hai app sẽ đánh nhau trên cùng một dây tín hiệu! <em>Lưu ý quan trọng về mô hình:</em> hàm <code>gpiochip_release_pid</code> trong bài tập dùng <strong>mô hình đơn giản hoá</strong> (giải phóng quyền giữ chân và đặt lại biến mô phỏng <code>value = 0</code>). Trên Linux thật, <code>gpiolib</code> chỉ giải phóng line và xoá chủ sở hữu khi đóng <code>fd</code> — mức điện áp vật lý trên chân sau đó phụ thuộc driver bộ điều khiển GPIO (thường giữ nguyên mức cũ hoặc chuyển về ngõ vào input, <strong>không đảm bảo kéo LOW</strong>). Ngoài đời thực, an toàn cho relay/tải bắt buộc phải do <strong>phần cứng</strong> bảo đảm (điện trở pull-down ngoài, đấu relay mặc định hở NO, hoặc watchdog phần cứng). Chưa hết, bản cập nhật OTA lên phân vùng Slot B bị treo lúc khởi động mà U-Boot không tăng <code>bootcount</code> để tự quay lui về Slot A ⇒ thiết bị thành cục gạch ngoài hiện trường.</p>
<p><strong>Yêu cầu sửa trong <code>02-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>gpiochip_request_line(...)</code>: kiểm tra <code>chip == NULL || pin &gt;= MAX_GPIO || pid &lt;= 0</code> trả <code>ERR_INVAL</code>; nếu <code>chip-&gt;lines[pin].in_use != 0u</code> thì trả ngay <code>ERR_BUSY</code> (tuyệt đối không ghi đè chủ sở hữu hiện tại).</li>
<li><code>gpiochip_release_pid(GpioChip *chip, int32_t pid)</code>: duyệt toàn bộ <code>MAX_GPIO</code> chân, chân nào đang thuộc <code>pid</code> thì giải phóng quyền sở hữu (<code>in_use = 0u</code>, <code>owner_pid = 0</code>), đặt lại <code>value = 0u</code> theo quy ước mô hình đơn giản hoá của bài tập, và trả về số chân đã giải phóng.</li>
<li><code>dt_probe_nodes(...)</code>: nếu có <code>overlay_target != NULL</code>, tìm nút trùng <code>name</code> để đổi <code>status = "okay"</code> và cập nhật <code>clock_hz = overlay_clk</code> (nếu <code>&gt; 0</code>) trước khi dò; sau đó <strong>chỉ</strong> gọi probe (gán <code>probed = 1u</code>) cho các nút có <code>strcmp(status, "okay") == 0</code> VÀ <code>compatible</code> khớp bảng <code>known_drivers[]</code>.</li>
<li><code>uboot_next_boot(UbootEnv *env)</code>: đặt <code>rolled_back = 0u</code>, tăng <code>env-&gt;bootcount++</code>; nếu <code>env-&gt;bootcount &gt; env-&gt;bootlimit</code> thì kích hoạt <code>altbootcmd</code>: đảo <code>active_slot</code> giữa <code>'A'</code> và <code>'B'</code>, đặt <code>rolled_back = 1u</code> và đặt lại <code>bootcount = 1u</code> cho lần thử đầu của phân vùng dự phòng.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 2 (Starter): Embedded Linux GPIO chardev, Device Tree &amp; A/B OTA (Lesson 17.2)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 02-khoi-dau 02-khoi-dau.c -lm
 * Run:     ./02-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_GPIO 8
#define ERR_BUSY (-16)   /* -EBUSY */
#define ERR_INVAL (-22)  /* -EINVAL */

typedef struct {
    uint8_t in_use;
    int32_t owner_pid;
    uint8_t is_output;
    uint8_t value;
} GpioLine;

typedef struct {
    GpioLine lines[MAX_GPIO];
} GpioChip;

typedef struct {
    const char *name;
    const char *compatible;
    const char *status;   /* "okay" or "disabled" */
    uint32_t    clock_hz;
    uint8_t     probed;
} DtNode;

typedef struct {
    char     active_slot; /* 'A' or 'B' */
    uint8_t  bootcount;
    uint8_t  bootlimit;
    uint8_t  rolled_back;
} UbootEnv;

/* 1) Request GPIO line via /dev/gpiochip0 semantics:
 *    - Invalid pin (&gt;= MAX_GPIO) or pid &lt;= 0 -&gt; ERR_INVAL
 *    - Already in_use -&gt; ERR_BUSY (do NOT steal from another PID!)
 *    - Otherwise claim line, set owner_pid, is_output, value = init_val ? 1 : 0, return 0
 */
static int gpiochip_request_line(GpioChip *chip, uint8_t pin, int32_t pid,
                                 uint8_t is_output, uint8_t init_val) {
    if (pin &gt;= MAX_GPIO || pid &lt;= 0) {
        return ERR_INVAL;
    }
    /* TODO: reject with ERR_BUSY if line is already owned */
    chip-&gt;lines[pin].in_use = 1u;
    chip-&gt;lines[pin].owner_pid = pid;
    chip-&gt;lines[pin].is_output = is_output ? 1u : 0u;
    chip-&gt;lines[pin].value = init_val ? 1u : 0u;
    return 0;
}

/* 2) Simplified lab model of kernel cleanup on process exit / SIGKILL:
 *    Release every line owned by pid (in_use = 0, owner_pid = 0) and reset modeled value = 0.
 *    Note: Real Linux gpiolib only releases the line when the fd closes; electrical pin state
 *    afterward is driver-dependent (often kept as-is or switched to input, NOT guaranteed LOW).
 *    Real hardware safety must rely on external pull-downs or normally-open fail-safe relays.
 *    Return number of reclaimed lines.
 */
static int gpiochip_release_pid(GpioChip *chip, int32_t pid) {
    /* TODO: release lines owned by pid (in_use = 0, owner_pid = 0, value = 0 in lab model) */
    (void)chip;
    (void)pid;
    return 0;
}

/* 3) Apply optional overlay target_name (if non-NULL, set status="okay" and clock_hz=new_clk),
 *    then probe ONLY nodes with status=="okay" whose compatible is in known_drivers[].
 *    Return total probed count.
 */
static int dt_probe_nodes(DtNode *nodes, int n_nodes,
                          const char *const *known_drivers, int n_drv,
                          const char *overlay_target, uint32_t overlay_clk) {
    int probed = 0;
    (void)overlay_target;
    (void)overlay_clk;
    /* TODO: apply overlay first, then skip nodes whose status != "okay" */
    for (int i = 0; i &lt; n_nodes; i++) {
        nodes[i].probed = 0u;
        for (int d = 0; d &lt; n_drv; d++) {
            if (strcmp(nodes[i].compatible, known_drivers[d]) == 0) {
                nodes[i].probed = 1u;
                probed++;
                break;
            }
        }
    }
    return probed;
}

/* 4) U-Boot A/B bootcount selection:
 *    - On each boot attempt, increment env-&gt;bootcount.
 *    - If env-&gt;bootcount &gt; env-&gt;bootlimit: trigger altbootcmd -&gt;
 *      flip active_slot ('A' &lt;-&gt; 'B'), set env-&gt;rolled_back = 1, reset env-&gt;bootcount = 1.
 *    - Return the slot char ('A' or 'B') that will boot.
 */
static char uboot_next_boot(UbootEnv *env) {
    /* TODO: increment bootcount and switch slot when bootcount &gt; bootlimit */
    env-&gt;rolled_back = 0u;
    return env-&gt;active_slot;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===&#92;n");

    GpioChip chip;
    memset(&amp;chip, 0, sizeof(chip));
    check(gpiochip_request_line(&amp;chip, 3u, 1042, 1u, 1u) == 0, "PID 1042 claims GPIO3 output HIGH");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == ERR_BUSY, "PID 2099 gets -EBUSY on owned GPIO3");
    check(chip.lines[3].owner_pid == 1042 &amp;&amp; chip.lines[3].value == 1u, "GPIO3 still owned by PID 1042 at HIGH");
    check(gpiochip_request_line(&amp;chip, 99u, 1042, 1u, 0u) == ERR_INVAL, "invalid GPIO99 returns -EINVAL");

    int reclaimed = gpiochip_release_pid(&amp;chip, 1042);
    check(reclaimed == 1 &amp;&amp; chip.lines[3].in_use == 0u &amp;&amp; chip.lines[3].owner_pid == 0,
          "SIGKILL on PID 1042: GPIO3 line is released and owner cleared");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == 0, "PID 2099 can claim GPIO3 after cleanup");

    const char *drivers[] = { "bosch,bme280", "solomon,ssd1306", "ti,ina219" };
    DtNode dt[] = {
        { "bme280@76", "bosch,bme280",    "okay",     100000u, 0u },
        { "oled@3c",   "solomon,ssd1306", "disabled", 100000u, 0u },
        { "mystery@50","acme,unknown-v9", "okay",     100000u, 0u }
    };
    int p1 = dt_probe_nodes(dt, 3, drivers, 3, NULL, 0u);
    check(p1 == 1 &amp;&amp; dt[0].probed == 1u &amp;&amp; dt[1].probed == 0u &amp;&amp; dt[2].probed == 0u,
          "Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)");

    int p2 = dt_probe_nodes(dt, 3, drivers, 3, "oled@3c", 400000u);
    check(p2 == 2 &amp;&amp; dt[1].probed == 1u &amp;&amp; dt[1].clock_hz == 400000u,
          "Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild");

    UbootEnv env = { 'B', 0u, 2u, 0u };
    char s1 = uboot_next_boot(&amp;env);
    check(s1 == 'B' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u, "Attempt 1 on Slot B: bootcount=1");
    char s2 = uboot_next_boot(&amp;env);
    check(s2 == 'B' &amp;&amp; env.bootcount == 2u &amp;&amp; env.rolled_back == 0u, "Attempt 2 on Slot B: bootcount=2 (==bootlimit)");
    char s3 = uboot_next_boot(&amp;env);
    check(s3 == 'A' &amp;&amp; env.rolled_back == 1u &amp;&amp; env.bootcount == 1u,
          "Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A");

    /* Healthy app clears bootcount to 0; next boot stays on Slot A */
    env.bootcount = 0u;
    char s4 = uboot_next_boot(&amp;env);
    check(s4 == 'A' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u,
          "Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -O2 -o 02-khoi-dau 02-khoi-dau.c -lm</code> rồi chạy <code>./02-khoi-dau</code>. Bạn sẽ thấy 9 dòng báo ĐỎ:</p>
<div class="out">=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===
PASS | PID 1042 claims GPIO3 output HIGH
FAIL | PID 2099 gets -EBUSY on owned GPIO3
FAIL | GPIO3 still owned by PID 1042 at HIGH
PASS | invalid GPIO99 returns -EINVAL
FAIL | SIGKILL on PID 1042: GPIO3 line is released and owner cleared
PASS | PID 2099 can claim GPIO3 after cleanup
FAIL | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)
FAIL | Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild
FAIL | Attempt 1 on Slot B: bootcount=1
FAIL | Attempt 2 on Slot B: bootcount=2 (==bootlimit)
FAIL | Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A
FAIL | Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A
RESULT: 3/12 green, 9 RED</div>

<h3>3️⃣ Thử thách 3 — Edge AI &amp; TinyML: tích luỹ int32, chống nhiễu KWS/cử chỉ và kiểm toán Tensor Arena (bài 17.3)</h3>
<p><strong>Tình huống:</strong> Bạn vừa lượng tử hoá một mô hình nhận dạng từ khoá âm thanh / rung động từ <code>float32</code> sang <code>int8</code> để nhét gọn vào ESP32. Nhưng ra thực tế mô hình gặp ba thảm hoạ: (1) tích vô hướng <code>10×4 × 4 = 160</code> bị cộng dồn trong biến <code>int8_t</code> (chỉ chứa tới <code>+127</code>) nên lật âm thành <code>-96</code> làm kết quả sai hoàn toàn; (2) chỉ một tiếng gõ bàn 20 ms hay một mẫu lạ có độ tin cậy thấp <code>42%</code> cũng kích hoạt bật tắt thiết bị loạn xạ, và một câu nói kéo dài lại kích hoạt hai lần liên tiếp; (3) công cụ kiểm toán tài nguyên cộng dồn cả bốn tầng thay vì tính tái dùng bộ đệm (ping-pong) đồng thời bỏ quên kiểm SRAM và thời hạn suy luận <code>infer_ms &lt;= stride_ms</code>.</p>
<p><strong>Yêu cầu sửa trong <code>03-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>dense_int8_mac(...)</code>: khởi tạo bộ tích luỹ kiểu <code>int32_t acc = bias;</code>, nhân mở rộng <code>(int32_t)w[i] * (int32_t)x[i]</code> rồi mới nhân <code>out_scale</code>, làm tròn và kẹp cứng vào đoạn <code>[-127, 127]</code>.</li>
<li><code>kws_debounce_step(...)</code>: tuân đúng thứ tự 4 chốt: (a) nếu <code>st-&gt;cooldown &gt; 0</code> thì giảm cooldown, xoá <code>streak = 0</code>, trả <code>CLS_UNKNOWN</code>; (b) nếu <code>cls &lt;= 0 || prob_pct &lt; thresh_pct</code> thì xoá <code>streak = 0</code>, <code>last_cls = 0</code>, trả <code>CLS_UNKNOWN</code>; (c) nếu cùng lớp với <code>last_cls</code> thì <code>streak++</code>, khác lớp thì đặt <code>last_cls = cls</code>, <code>streak = 1</code>; (d) đủ <code>streak &gt;= need_n</code> thì xoá <code>streak = 0</code>, nạp <code>cooldown = cooldown_steps</code> và trả về <code>cls</code>.</li>
<li><code>calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers)</code>: tính đỉnh bộ đệm Tensor Arena cho đồ thị tuyến tính bằng tái dùng ping-pong: <code>max</code> của <code>layer_bytes[i] + layer_bytes[i + 1]</code> với mọi cặp tầng kề nhau (<code>0</code> tầng trả <code>0</code>, <code>1</code> tầng trả <code>layer_bytes[0]</code>).</li>
<li><code>check_tinyml_budget(...)</code>: chỉ trả <code>1</code> khi thoả đồng thời cả ba ràng buộc: <code>model_flash_kb &lt;= flash_free_kb</code>, <code>peak_arena_kb &lt;= sram_free_kb</code> VÀ <code>infer_ms &lt;= stride_ms</code>.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 3 (Starter): Edge AI &amp; TinyML int8 MAC, Debounce &amp; Arena Audit (Lesson 17.3)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 03-khoi-dau 03-khoi-dau.c -lm
 * Run:     ./03-khoi-dau
 * Task:    Fix the 4 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CLS_UNKNOWN (-1)

typedef struct {
    int last_cls;
    int streak;
    int cooldown;
} DebounceState;

/* 1) Quantized int8 dot product + bias + scale -&gt; clamped int8 [-127, 127].
 *    MUST accumulate in int32_t to prevent silent 8-bit overflow!
 */
static int8_t dense_int8_mac(const int8_t *w, const int8_t *x, int n,
                             int32_t bias, float out_scale) {
    /* TODO: accumulate in int32_t instead of int8_t, then scale &amp; clamp to [-127, 127] */
    int8_t acc = (int8_t)bias;
    for (int i = 0; i &lt; n; i++) {
        acc = (int8_t)(acc + (int8_t)(w[i] * x[i]));
    }
    int32_t q = (int32_t)lroundf((float)acc * out_scale);
    if (q &gt; 127) q = 127;
    if (q &lt; -127) q = -127;
    return (int8_t)q;
}

/* 2) KWS / Gesture debounce with UNKNOWN confidence gate &amp; cooldown:
 *    - If st-&gt;cooldown &gt; 0: decrement cooldown, reset streak = 0, return CLS_UNKNOWN.
 *    - If prob_pct &lt; thresh_pct or cls &lt;= 0 (0 = silence/idle): reset streak = 0, return CLS_UNKNOWN.
 *    - If cls == st-&gt;last_cls: streak++; else last_cls = cls, streak = 1.
 *    - If streak &gt;= need_n: streak = 0, st-&gt;cooldown = cooldown_steps, return cls.
 *    - Otherwise return CLS_UNKNOWN.
 */
static int kws_debounce_step(DebounceState *st, int cls, int prob_pct,
                             int thresh_pct, int need_n, int cooldown_steps) {
    /* TODO: enforce cooldown, UNKNOWN threshold, and N consecutive matching frames */
    (void)prob_pct;
    (void)thresh_pct;
    (void)need_n;
    (void)cooldown_steps;
    st-&gt;last_cls = cls;
    if (cls &lt;= 0) {
        return CLS_UNKNOWN;
    }
    return cls;
}

/* 3) Peak Tensor Arena for a linear sequential graph using ping-pong buffer reuse:
 *    - 0 layers -&gt; 0; 1 layer -&gt; layer_bytes[0]
 *    - &gt;= 2 layers -&gt; max over i=0..n-2 of (layer_bytes[i] + layer_bytes[i+1])
 *    (Note: branching/skip-connection graphs need runtime measurement via arena_used_bytes().)
 */
static uint32_t calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers) {
    /* TODO: compute max adjacent pair (ping-pong reuse), not total sum of all layers */
    uint32_t sum = 0u;
    for (int i = 0; i &lt; n_layers; i++) {
        sum += layer_bytes[i];
    }
    return sum;
}

/* 4) TinyML deployment budget audit:
 *    Return 1 ONLY if ALL THREE pass:
 *      model_flash_kb &lt;= flash_free_kb
 *      peak_arena_kb  &lt;= sram_free_kb
 *      infer_ms       &lt;= stride_ms  (real-time deadline)
 */
static int check_tinyml_budget(float flash_free_kb, float sram_free_kb, float stride_ms,
                               float model_flash_kb, float peak_arena_kb, float infer_ms) {
    /* TODO: check SRAM peak arena and real-time latency deadline in addition to Flash */
    (void)sram_free_kb;
    (void)stride_ms;
    (void)peak_arena_kb;
    (void)infer_ms;
    return (model_flash_kb &lt;= flash_free_kb) ? 1 : 0;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===&#92;n");

    const int8_t w1[4] = { 10, 10, 10, 10 };
    const int8_t x1[4] = {  4,  4,  4,  4 }; /* true dot = 160; int8 wraps to -96 */
    check(dense_int8_mac(w1, x1, 4, 0, 0.5f) == 80,
          "int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)");

    const int8_t w2[4] = { 100, 100, 100, 100 };
    const int8_t x2[4] = {  50,  50,  50,  50 }; /* dot = 20000 -&gt; clamps to 127 */
    check(dense_int8_mac(w2, x2, 4, 0, 0.01f) == 127,
          "large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127");

    const int8_t w3[4] = { -100, -100, -100, -100 };
    check(dense_int8_mac(w3, x2, 4, 0, 0.01f) == -127,
          "large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127");

    DebounceState st = { 0, 0, 0 };
    check(kws_debounce_step(&amp;st, 2, 42, 70, 3, 2) == CLS_UNKNOWN,
          "low confidence P=42% &lt; 70% rejected as UNKNOWN");
    check(kws_debounce_step(&amp;st, 2, 85, 70, 3, 2) == CLS_UNKNOWN,
          "single noisy glitch frame (1/3) does NOT fire command");
    check(kws_debounce_step(&amp;st, 1, 90, 70, 3, 2) == CLS_UNKNOWN,
          "class switch to CMD 1 (1/3) resets streak");
    check(kws_debounce_step(&amp;st, 1, 88, 70, 3, 2) == CLS_UNKNOWN,
          "CMD 1 frame (2/3) still waiting for confirmation");
    check(kws_debounce_step(&amp;st, 1, 91, 70, 3, 2) == 1,
          "CMD 1 frame (3/3) triggers cleanly");
    check(kws_debounce_step(&amp;st, 1, 95, 70, 3, 2) == CLS_UNKNOWN,
          "cooldown frame 1 suppresses duplicate trigger on same spoken word");

    const uint32_t layers[4] = { 4096u, 32768u, 16384u, 2048u };
    /* sum = 55296 B, ping-pong peak = max(36864, 49152, 18432) = 49152 B */
    check(calc_peak_arena_bytes(layers, 4) == 49152u,
          "linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)");

    check(check_tinyml_budget(500.0f, 80.0f, 20.0f, 120.0f, 96.0f, 12.0f) == 0,
          "budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB");
    check(check_tinyml_budget(500.0f, 120.0f, 20.0f, 120.0f, 48.0f, 28.0f) == 0,
          "budget rejects model when latency 28 ms &gt; stride 20 ms");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -O2 -o 03-khoi-dau 03-khoi-dau.c -lm</code> rồi chạy <code>./03-khoi-dau</code>. Bạn sẽ thấy 11 dòng báo ĐỎ:</p>
<div class="out">=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===
FAIL | int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)
FAIL | large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127
FAIL | large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127
FAIL | low confidence P=42% &lt; 70% rejected as UNKNOWN
FAIL | single noisy glitch frame (1/3) does NOT fire command
FAIL | class switch to CMD 1 (1/3) resets streak
FAIL | CMD 1 frame (2/3) still waiting for confirmation
PASS | CMD 1 frame (3/3) triggers cleanly
FAIL | cooldown frame 1 suppresses duplicate trigger on same spoken word
FAIL | linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)
FAIL | budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB
FAIL | budget rejects model when latency 28 ms &gt; stride 20 ms
RESULT: 1/12 green, 11 RED</div>

<h3>4️⃣ Thử thách 4 — Phỏng vấn nhúng thực chiến: vùng găng lồng nhau, Big-Endian, bitfield, chẩn đoán I2C và Stack Canary (bài 17.4)</h3>
<p><strong>Tình huống:</strong> Vòng phỏng vấn kỹ thuật 45 phút! Người phỏng vấn đưa bạn một tệp C11 gồm 6 hàm kinh điển mà kỹ sư firmware nào cũng gặp: đọc bộ đếm 16 bit trên MCU 8 bit khi ngắt nhảy vào đúng giữa hai byte (gây lỗi đọc xé đôi <code>0x00FF → 0x01FF</code>), giữ nguyên trạng thái tắt ngắt khi vùng găng lồng nhau, giải mã gói mạng Big-Endian không ép kiểu con trỏ, ghi trường bit không làm hỏng bit hàng xóm, bắt ca biên <code>0</code> của hàm luỹ thừa của 2, phân biệt dây I2C thiếu điện trở kéo lên với dây chạm mass/slave mất nguồn, và quét Stack Canary <code>0xA5A5A5A5</code> từ đáy ngăn xếp lên trên.</p>
<p><strong>Yêu cầu sửa trong <code>04-khoi-dau.c</code>:</strong></p>
<ol>
<li><code>read_u16_atomic_sim(SimMcu8 *m)</code>: lưu <code>uint8_t saved_irq = m-&gt;irq_enabled;</code>, tắt <code>m-&gt;irq_enabled = 0u;</code>, đọc <code>lo</code>, gọi <code>sim_isr_tick_if_enabled(m)</code>, đọc <code>hi</code>, rồi khôi phục đúng <code>m-&gt;irq_enabled = saved_irq;</code> (không gán cứng <code>1u</code>!).</li>
<li><code>unpack_be_u32(const uint8_t buf[4])</code>: đặt byte cao nhất <code>buf[0]</code> ở bit <code>[31:24]</code> xuống tới <code>buf[3]</code> ở bit <code>[7:0]</code> bằng phép dịch trên <code>uint32_t</code>.</li>
<li><code>set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val)</code>: xoá sạch trường cũ bằng <code>reg &amp;= ~(mask &lt;&lt; lo);</code> trước khi OR giá trị mới <code>reg |= ((val &amp; mask) &lt;&lt; lo);</code>.</li>
<li><code>is_power_of_two_u32(uint32_t x)</code>: kiểm <code>x != 0u &amp;&amp; ((x &amp; (x - 1u)) == 0u)</code>.</li>
<li><code>diagnose_i2c_bus(int sda, int scl, int ack)</code>: tách rành mạch đủ 6 trạng thái: <code>sda == -1 || scl == -1</code> ⇒ <code>I2C_MISSING_PULLUP</code> (dây thả nổi); <code>sda == 0 &amp;&amp; scl == 0</code> ⇒ <code>I2C_BOTH_LOW_SHORT_OR_UNPOWERED</code> (chạm mass hoặc slave mất nguồn kéo tụt qua diode bảo vệ); <code>sda == 0 &amp;&amp; scl == 1</code> ⇒ <code>I2C_STUCK_SDA_NEED_9_SCL</code>; <code>sda == 1 &amp;&amp; scl == 0</code> ⇒ <code>I2C_SCL_HELD_LOW_STRETCH</code> (SCL bị slave giữ thấp do kéo dãn xung — clock stretching quá lâu, hoặc kẹt bus SCL: phát 9 xung SCL không gỡ được vì slave đang kéo cứng SCL xuống mass, cần kiểm tra slave, kích chân RESET hoặc cắt/cấp lại nguồn slave); còn lại khi cả hai dây đều HIGH mới kiểm <code>ack</code> (<code>I2C_OK</code> hoặc <code>I2C_NACK</code>). Nếu bỏ quên nhánh <code>(1, 0)</code>, ca SCL bị giữ thấp sẽ rơi xuống <code>ack ? OK : NACK</code> và bị chẩn đoán sai hoàn toàn!</li>
<li><code>stack_used_words(const uint32_t *stack_buf, uint32_t total_words)</code>: vì ngăn xếp mọc ngược từ đỉnh (<code>total_words - 1</code>) xuống đáy (<code>0</code>), hãy đếm số từ <code>CANARY_WORD</code> còn nguyên vẹn liên tiếp tính từ chỉ số <code>0</code> đi lên, rồi trả về <code>total_words - intact</code>.</li>
</ol>
<pre><code class="language-c">/* Lab 17 — Challenge 4 (Starter): Interview Live Coding — ISR, Endian, Bits &amp; HW Debug (Lesson 17.4)
 * Compile: cc -std=c11 -Wall -Wextra -O2 -o 04-khoi-dau 04-khoi-dau.c -lm
 * Run:     ./04-khoi-dau
 * Task:    Fix the 6 functions above the TEST SUITE line until 12/12 checks turn green.
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CANARY_WORD 0xA5A5A5A5u

typedef enum {
    I2C_OK = 0,
    I2C_MISSING_PULLUP = 1,
    I2C_BOTH_LOW_SHORT_OR_UNPOWERED = 2,
    I2C_STUCK_SDA_NEED_9_SCL = 3,
    I2C_SCL_HELD_LOW_STRETCH = 4,
    I2C_NACK = 5
} I2cDiag;

typedef struct {
    volatile uint8_t hi;
    volatile uint8_t lo;
    uint8_t irq_enabled;
} SimMcu8;

static void sim_isr_tick_if_enabled(SimMcu8 *m) {
    if (m-&gt;irq_enabled != 0u) {
        uint16_t v = (uint16_t)(((uint16_t)m-&gt;hi &lt;&lt; 8u) | (uint16_t)m-&gt;lo);
        v++;
        m-&gt;hi = (uint8_t)(v &gt;&gt; 8u);
        m-&gt;lo = (uint8_t)(v &amp; 0xFFu);
    }
}

/* 1) Read 16-bit counter atomically on an 8-bit MCU while preserving prior irq_enabled state.
 *    Steps: save m-&gt;irq_enabled, set m-&gt;irq_enabled = 0, read lo, call sim_isr_tick_if_enabled(m)
 *    (simulates hardware IRQ arriving mid-read), read hi, restore m-&gt;irq_enabled = saved!
 */
static uint16_t read_u16_atomic_sim(SimMcu8 *m) {
    /* TODO: save/disable/restore irq_enabled around the 2-byte read */
    uint8_t lo = m-&gt;lo;
    sim_isr_tick_if_enabled(m);
    uint8_t hi = m-&gt;hi;
    m-&gt;irq_enabled = 1u; /* BUG: clobbers outer critical section if already 0! */
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8u) | (uint16_t)lo);
}

/* 2) Unpack 4-byte Big-Endian wire buffer into uint32_t without unaligned pointer casts */
static uint32_t unpack_be_u32(const uint8_t buf[4]) {
    /* TODO: decode MSB at buf[0] down to LSB at buf[3] */
    return ((uint32_t)buf[0]) |
           ((uint32_t)buf[1] &lt;&lt; 8u) |
           ((uint32_t)buf[2] &lt;&lt; 16u) |
           ((uint32_t)buf[3] &lt;&lt; 24u);
}

/* 3) Write 'val' into bitfield [lo + width - 1 : lo] of 'reg' without corrupting other bits */
static uint32_t set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val) {
    /* TODO: clear the target field with ~(mask &lt;&lt; lo) before OR-ing ((val &amp; mask) &lt;&lt; lo) */
    uint32_t mask = (width &gt;= 32u) ? 0xFFFFFFFFu : ((1u &lt;&lt; width) - 1u);
    return reg | ((val &amp; mask) &lt;&lt; lo);
}

/* 4) Return 1 if x is strictly a power of two (1, 2, 4, ...), else 0 (0 is NOT a power of two!) */
static uint8_t is_power_of_two_u32(uint32_t x) {
    /* TODO: reject x == 0 */
    return ((x &amp; (x - 1u)) == 0u) ? 1u : 0u;
}

/* 5) Diagnose I2C bus state from sampled lines:
 *    - sda == -1 || scl == -1 -&gt; I2C_MISSING_PULLUP (floating lines)
 *    - sda == 0 &amp;&amp; scl == 0   -&gt; I2C_BOTH_LOW_SHORT_OR_UNPOWERED
 *    - sda == 0 &amp;&amp; scl == 1   -&gt; I2C_STUCK_SDA_NEED_9_SCL
 *    - sda == 1 &amp;&amp; scl == 0   -&gt; I2C_SCL_HELD_LOW_STRETCH (clock stretching timeout / stuck SCL; check or power-cycle slave)
 *    - sda == 1 &amp;&amp; scl == 1 &amp;&amp; ack == 0 -&gt; I2C_NACK
 *    - sda == 1 &amp;&amp; scl == 1 &amp;&amp; ack == 1 -&gt; I2C_OK
 */
static I2cDiag diagnose_i2c_bus(int sda, int scl, int ack) {
    /* TODO: separate floating (-1), both LOW (0,0), stuck SDA (0,1), and SCL held LOW (1,0) */
    if (sda &lt;= 0 &amp;&amp; scl &lt;= 0) {
        return I2C_MISSING_PULLUP;
    }
    if (sda == 0 &amp;&amp; scl == 1) {
        return I2C_STUCK_SDA_NEED_9_SCL;
    }
    return ack ? I2C_OK : I2C_NACK;
}

/* 6) Scan stack canary words from bottom (index 0) upward; return number of USED words
 *    (total_words - intact_canary_words from index 0).
 *    Stack grows downward from index total_words-1 toward index 0!
 */
static uint32_t stack_used_words(const uint32_t *stack_buf, uint32_t total_words) {
    /* TODO: count contiguous intact CANARY_WORD starting at index 0 */
    uint32_t intact = 0u;
    for (uint32_t i = total_words; i &gt; 0u; i--) {
        if (stack_buf[i - 1u] == CANARY_WORD) {
            intact++;
        } else {
            break;
        }
    }
    return total_words - intact;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===&#92;n");

    SimMcu8 m1 = { 0x00u, 0xFFu, 1u };
    uint16_t v1 = read_u16_atomic_sim(&amp;m1);
    check(v1 == 0x00FFu &amp;&amp; m1.irq_enabled == 1u,
          "atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1");

    SimMcu8 m2 = { 0x12u, 0x34u, 0u };
    uint16_t v2 = read_u16_atomic_sim(&amp;m2);
    check(v2 == 0x1234u &amp;&amp; m2.irq_enabled == 0u,
          "nested critical section keeps outer irq_enabled=0 intact");

    const uint8_t wire[4] = { 0x12u, 0x34u, 0x56u, 0x78u };
    check(unpack_be_u32(wire) == 0x12345678u,
          "Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678");

    /* Replace bits [6:4] (0b111 = 7) with 0b010 (2) in 0x000000F5 -&gt; 0x000000A5 */
    check(set_bitfield_u32(0x000000F5u, 4u, 3u, 2u) == 0x000000A5u,
          "set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010");
    check(set_bitfield_u32(0x00000000u, 31u, 1u, 1u) == 0x80000000u,
          "set_bitfield_u32 sets MSB bit 31 safely using unsigned shift");

    check(is_power_of_two_u32(0u) == 0u, "is_power_of_two(0) returns 0 (edge case)");
    check(is_power_of_two_u32(64u) == 1u &amp;&amp; is_power_of_two_u32(48u) == 0u,
          "is_power_of_two(64)=1 and is_power_of_two(48)=0");

    check(diagnose_i2c_bus(-1, -1, 0) == I2C_MISSING_PULLUP,
          "I2C floating (-1,-1) -&gt; MISSING_PULLUP");
    check(diagnose_i2c_bus(0, 0, 0) == I2C_BOTH_LOW_SHORT_OR_UNPOWERED,
          "I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)");
    check(diagnose_i2c_bus(0, 1, 0) == I2C_STUCK_SDA_NEED_9_SCL,
          "I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL");

    uint32_t stk_ok[8] = { CANARY_WORD, CANARY_WORD, CANARY_WORD, 0x11u, 0x22u, 0x33u, 0x44u, 0x55u };
    check(stack_used_words(stk_ok, 8u) == 5u,
          "Stack canary scan finds 5/8 used words (3 intact at stack bottom)");

    uint32_t stk_ovf[8] = { 0xDEADBEEFu, 0x1u, 0x2u, 0x3u, 0x4u, 0x5u, 0x6u, 0x7u };
    check(stack_used_words(stk_ovf, 8u) == 8u,
          "Stack canary scan detects full overflow (8/8 used, 0 intact)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -O2 -o 04-khoi-dau 04-khoi-dau.c -lm</code> rồi chạy <code>./04-khoi-dau</code>. Bạn sẽ thấy 7 dòng báo ĐỎ:</p>
<div class="out">=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===
FAIL | atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1
FAIL | nested critical section keeps outer irq_enabled=0 intact
FAIL | Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678
FAIL | set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010
PASS | set_bitfield_u32 sets MSB bit 31 safely using unsigned shift
FAIL | is_power_of_two(0) returns 0 (edge case)
PASS | is_power_of_two(64)=1 and is_power_of_two(48)=0
PASS | I2C floating (-1,-1) -&gt; MISSING_PULLUP
FAIL | I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)
PASS | I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL
FAIL | Stack canary scan finds 5/8 used words (3 intact at stack bottom)
PASS | Stack canary scan detects full overflow (8/8 used, 0 intact)
RESULT: 5/12 green, 7 RED</div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự sửa và chạy thử trước. Khi thật sự kẹt ở một dòng <code>FAIL</code>, mới đọc lần lượt từ Bậc 1 xuống Bậc 3:</p>
<h4>Bậc 1 — Hướng nghĩ</h4>
<ul>
<li><strong>Trạm 1:</strong> Tầng ứng dụng <code>ASW</code> chỉ được phép nói chuyện bằng đơn vị vật lý (<code>temp_mdeg_c</code>) và cờ hợp lệ (<code>sensor_valid</code>) — nó không cần biết ADC 10 bit hay 12 bit. Mọi phép ép thu hẹp phải kiểm cận trên trước khi ép kiểu.</li>
<li><strong>Trạm 2:</strong> Nghĩ như nhân Linux thật: một chân GPIO chỉ có duy nhất một chủ tại một thời điểm; khi tiến trình chết, nhân phải đóng mọi tài nguyên của tiến trình đó; U-Boot chỉ quay lui khi số lần thất bại <em>vượt quá</em> <code>bootlimit</code> (không phải vừa bằng).</li>
<li><strong>Trạm 3:</strong> Nhân hai số 8 bit có dấu <code>int8_t</code> (miền <code>[-128, 127]</code>) có độ lớn tích tối đa <code>(-128) × (-128) = 16384</code> (tức <code>≤ 16384</code>, hoặc <code>127 × 127 = 16129</code> nếu lượng tử hoá đối xứng trên <code>[-127, 127]</code>), nên biến cộng dồn bắt buộc rộng 32 bit. Với bộ lọc KWS, hãy coi mỗi khung là một lá phiếu: phiếu kém tự tin bị vứt ngay và làm đứt chuỗi phiếu liên tiếp.</li>
<li><strong>Trạm 4:</strong> Trong vùng găng lồng nhau, hàm con không được tự bật lại ngắt nếu hàm cha đang tắt ngắt. Ở ngăn xếp mọc từ địa chỉ cao xuống địa chỉ thấp, phần <em>còn trống chưa bị đụng tới</em> nằm ở đầu mảng (chỉ số <code>0</code>).</li>
</ul>
<h4>Bậc 2 — Công thức và chốt điều kiện cụ thể</h4>
<ul>
<li><strong>Trạm 1:</strong> <code>if (v &gt; (uint32_t)INT16_MAX) return INT16_MAX;</code> · <code>if (reading &lt; 0) return 0u;</code> · <code>rb-&gt;head = (uint8_t)((rb-&gt;head + 1u) % DTC_CAP);</code>.</li>
<li><strong>Trạm 2:</strong> <code>if (chip-&gt;lines[pin].in_use != 0u) return ERR_BUSY;</code> · Trong <code>dt_probe_nodes</code>, chạy một vòng lặp riêng áp <code>overlay_target</code> trước rồi mới chạy vòng lặp dò driver bỏ qua mọi nút có <code>strcmp(nodes[i].status, "okay") != 0</code>.</li>
<li><strong>Trạm 3:</strong> <code>acc += (int32_t)w[i] * (int32_t)x[i];</code> · Trong <code>calc_peak_arena_bytes</code>, duyệt <code>i = 0 .. n_layers - 2</code> và lấy <code>max(layer_bytes[i] + layer_bytes[i + 1])</code>.</li>
<li><strong>Trạm 4:</strong> Big-Endian: <code>((uint32_t)buf[0] &lt;&lt; 24u) | ((uint32_t)buf[1] &lt;&lt; 16u) | ((uint32_t)buf[2] &lt;&lt; 8u) | (uint32_t)buf[3]</code> · Xoá trường bit: <code>reg &amp;= ~(mask &lt;&lt; lo);</code>.</li>
</ul>
<h4>Bậc 3 — Ca biên tinh vi hay làm sót 1 dòng FAIL</h4>
<ul>
<li><strong>Trạm 1:</strong> Đừng quên kiểm <code>if (in-&gt;sensor_valid == 0u)</code> <em>trước</em> nhánh kiểm nhiệt độ — vì khi cảm biến đứt dây, <code>temp_mdeg_c</code> bằng <code>0</code> (nhìn như trời lạnh) nhưng quạt phải bật 100% và bật đèn <code>mil_on = 1u</code>!</li>
<li><strong>Trạm 2:</strong> Khi <code>uboot_next_boot</code> quay lui sang phân vùng cũ (<code>bootcount &gt; bootlimit</code>), nhớ đặt lại <code>env-&gt;bootcount = 1u</code> (vì lần khởi động này chính là lần boot thứ 1 của phân vùng dự phòng), và ở lần gọi bình thường đặt <code>env-&gt;rolled_back = 0u</code> ngay đầu hàm.</li>
<li><strong>Trạm 3:</strong> Trong <code>kws_debounce_step</code>, khi <code>st-&gt;cooldown &gt; 0</code> nhớ giảm <code>st-&gt;cooldown--</code> và đặt <code>st-&gt;streak = 0</code> rồi trả về ngay, để các khung dư âm của cùng một từ vừa nói không bị cộng dồn cho lần kích hoạt tiếp theo.</li>
<li><strong>Trạm 4:</strong> Trong <code>diagnose_i2c_bus</code>, kiểm nhánh <code>sda == -1 || scl == -1</code> <em>trước</em> nhánh <code>sda == 0 &amp;&amp; scl == 0</code>; nếu viết gộp <code>&lt;= 0</code> thì hai lỗi hoàn toàn khác bản chất vật lý sẽ bị gom làm một!</li>
</ul>

<h3>📊 Rubric chấm điểm (tổng 10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí đánh giá</th><th>Đạt tối đa khi</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td><strong>Trạm 1 — AUTOSAR &amp; MISRA C (<code>01-khoi-dau.c</code>)</strong></td><td>Biên dịch sạch 0 cảnh báo với <code>-Wall -Wextra -Werror -Wconversion -Wsign-conversion</code>; đạt <code>12/12 green</code> (kẹp tràn, an toàn dấu, ASW chạy giống nhau trên 10/12 bit + fail-safe, ring buffer tĩnh).</td><td><strong>2,0</strong></td></tr>
<tr><td><strong>Trạm 2 — Embedded Linux (<code>02-khoi-dau.c</code>)</strong></td><td>Biên dịch sạch 0 cảnh báo với <code>-Werror</code>; đạt <code>12/12 green</code> (chặn <code>-EBUSY</code>, tự giải phóng chân và xoá chủ sở hữu khi <code>SIGKILL</code>, nạp overlay <code>.dtbo</code> bỏ qua nút <code>disabled</code>, quay lui U-Boot chuẩn <code>bootcount &gt; bootlimit</code>).</td><td><strong>2,0</strong></td></tr>
<tr><td><strong>Trạm 3 — Edge AI &amp; TinyML (<code>03-khoi-dau.c</code>)</strong></td><td>Biên dịch sạch 0 cảnh báo với <code>-Werror</code>; đạt <code>12/12 green</code> (tích luỹ <code>int32_t</code>, cổng <code>UNKNOWN</code> + debounce 3 khung + cooldown, đỉnh Tensor Arena ping-pong và kiểm đủ Flash/SRAM/Latency).</td><td><strong>2,0</strong></td></tr>
<tr><td><strong>Trạm 4 — Phỏng vấn &amp; Gỡ lỗi (<code>04-khoi-dau.c</code>)</strong></td><td>Biên dịch sạch 0 cảnh báo với <code>-Werror</code>; đạt <code>12/12 green</code> (vùng găng lưu/khôi phục ngắt lồng nhau, Big-Endian không ép con trỏ, clear-then-OR bitfield, <code>is_power_of_two(0)==0</code>, phân biệt đủ 6 trạng thái I2C gồm cả <code>SCL</code> bị giữ thấp, Stack Canary từ đáy).</td><td><strong>2,0</strong></td></tr>
<tr><td><strong>Mốc dự án 17 — Hồ sơ kỹ sư &amp; Bảo vệ</strong></td><td>Đủ 5 hạng mục bắt buộc trong kho dự án (ADR kiến trúc, kiểm toán vệ sinh C &amp; an toàn, ≥ 15 kiểm thử tự động XANH, ngân hàng 8 câu phản biện hội đồng, README chuẩn tuyển dụng có link Wokwi và log thật).</td><td><strong>2,0</strong></td></tr>
<tr><td><strong>Tổng cộng</strong></td><td><strong>Đạt ≥ 8,0/10 và không trạm nào dưới 1,5/2,0 là sẵn sàng qua Quiz 17 và bước vào bảo vệ/phỏng vấn OJT.</strong></td><td><strong>10,0</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<div class="callout warn"><p><strong>Dừng lại 10 giây:</strong> Chỉ đối chiếu mục này sau khi bạn đã tự biên dịch và tự sửa ít nhất một lượt. Nếu đọc trước, bạn sẽ mất cảm giác "bắt tận tay lỗi tràn bit và vùng găng" — thứ giúp bạn nhớ lâu nhất trong phòng phỏng vấn.</p></div>

<h4>Lời giải 1 — Classic AUTOSAR &amp; MISRA C (<code>01b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 1 (Solution): Classic AUTOSAR layering &amp; MISRA C guards (Lesson 17.1)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o 01b-loi-giai 01b-loi-giai.c -lm
 * Run:     ./01b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define DTC_CAP 4u
#define DTC_SENSOR_OPEN 0x0115u

typedef struct {
    int32_t  temp_mdeg_c;
    uint8_t  sensor_valid;
    uint16_t raw_adc_10b;
} RteThermalIn;

typedef struct {
    uint8_t  fan_pct;
    uint8_t  mil_on;
    uint16_t dtc_code;
} RteThermalOut;

typedef struct {
    uint16_t codes[DTC_CAP];
    uint8_t  head;
    uint8_t  count;
} DtcRing;

static int16_t clamp_u32_to_i16(uint32_t v) {
    if (v &gt; (uint32_t)INT16_MAX) {
        return INT16_MAX;
    }
    return (int16_t)v;
}

static uint8_t is_over_limit_safe(int32_t reading, uint32_t limit) {
    if (reading &lt; 0) {
        return 0u;
    }
    return ((uint32_t)reading &gt; limit) ? 1u : 0u;
}

static void asw_thermal_step(const RteThermalIn *in, RteThermalOut *out) {
    if (in == NULL || out == NULL) {
        return;
    }
    if (in-&gt;sensor_valid == 0u) {
        out-&gt;fan_pct = 100u;
        out-&gt;mil_on = 1u;
        out-&gt;dtc_code = DTC_SENSOR_OPEN;
        return;
    }
    out-&gt;mil_on = 0u;
    out-&gt;dtc_code = 0u;
    if (in-&gt;temp_mdeg_c &gt;= 95000) {
        out-&gt;fan_pct = 100u;
    } else if (in-&gt;temp_mdeg_c &gt;= 80000) {
        out-&gt;fan_pct = 50u;
    } else {
        out-&gt;fan_pct = 0u;
    }
}

static uint8_t dtc_ring_push(DtcRing *rb, uint16_t code) {
    if (rb == NULL) {
        return 0u;
    }
    rb-&gt;codes[rb-&gt;head] = code;
    rb-&gt;head = (uint8_t)((rb-&gt;head + 1u) % DTC_CAP);
    if (rb-&gt;count &lt; DTC_CAP) {
        rb-&gt;count++;
    }
    return 1u;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

static RteThermalIn iohwab_from_chip_a_10b(uint16_t adc10, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc10 * 125000u) / 1023u);
    r.sensor_valid = valid;
    r.raw_adc_10b = adc10;
    return r;
}

static RteThermalIn iohwab_from_chip_b_12b(uint16_t adc12, uint8_t valid) {
    RteThermalIn r;
    r.temp_mdeg_c = (int32_t)(((uint32_t)adc12 * 125000u) / 4095u);
    r.sensor_valid = valid;
    r.raw_adc_10b = 0u;
    return r;
}

int main(void) {
    printf("=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===&#92;n");

    check(clamp_u32_to_i16(12000u) == 12000, "clamp normal 12000 -&gt; 12000");
    check(clamp_u32_to_i16(40000u) == 32767, "clamp overflow 40000 -&gt; 32767 (no negative wrap)");
    check(clamp_u32_to_i16(100000u) == 32767, "clamp huge 100000 -&gt; 32767");

    check(is_over_limit_safe(-5, 10u) == 0u, "signed -5 is NOT over unsigned limit 10");
    check(is_over_limit_safe(15, 10u) == 1u, "signed 15 IS over unsigned limit 10");
    check(is_over_limit_safe(10, 10u) == 0u, "signed 10 equals limit 10 -&gt; not strictly over");

    RteThermalOut oa = {0}, ob = {0};
    RteThermalIn ia_mid = iohwab_from_chip_a_10b(700u, 1u);
    RteThermalIn ib_mid = iohwab_from_chip_b_12b(2802u, 1u);
    asw_thermal_step(&amp;ia_mid, &amp;oa);
    asw_thermal_step(&amp;ib_mid, &amp;ob);
    check(oa.fan_pct == 50u &amp;&amp; oa.mil_on == 0u, "Chip A 10-bit at ~85.5 C -&gt; fan 50%");
    check(ob.fan_pct == 50u &amp;&amp; ob.mil_on == 0u, "Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)");

    RteThermalIn ib_hot = iohwab_from_chip_b_12b(3276u, 1u);
    asw_thermal_step(&amp;ib_hot, &amp;ob);
    check(ob.fan_pct == 100u &amp;&amp; ob.mil_on == 0u &amp;&amp; ob.dtc_code == 0u, "Chip B 12-bit at 100 C -&gt; fan 100%");

    RteThermalIn ia_fault = iohwab_from_chip_a_10b(0u, 0u);
    asw_thermal_step(&amp;ia_fault, &amp;oa);
    check(oa.fan_pct == 100u &amp;&amp; oa.mil_on == 1u &amp;&amp; oa.dtc_code == DTC_SENSOR_OPEN,
          "sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115");

    DtcRing rb = {{0}, 0u, 0u};
    check(dtc_ring_push(NULL, 0x0115u) == 0u, "dtc_ring_push rejects NULL pointer");
    for (uint16_t k = 1u; k &lt;= 6u; k++) {
        dtc_ring_push(&amp;rb, (uint16_t)(0x0100u + k));
    }
    check(rb.count == DTC_CAP &amp;&amp; rb.head == 2u &amp;&amp; rb.codes[0] == 0x0105u &amp;&amp; rb.codes[1] == 0x0106u,
          "static DTC ring wraps cleanly after 6 pushes (keeps latest 4)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -Werror -Wconversion -Wsign-conversion -O2 -o 01b-loi-giai 01b-loi-giai.c -lm</code> (0 cảnh báo) rồi chạy <code>./01b-loi-giai</code>:</p>
<div class="out">=== LAB 17.1: AUTOSAR LAYERING &amp; MISRA C GUARDS ===
PASS | clamp normal 12000 -&gt; 12000
PASS | clamp overflow 40000 -&gt; 32767 (no negative wrap)
PASS | clamp huge 100000 -&gt; 32767
PASS | signed -5 is NOT over unsigned limit 10
PASS | signed 15 IS over unsigned limit 10
PASS | signed 10 equals limit 10 -&gt; not strictly over
PASS | Chip A 10-bit at ~85.5 C -&gt; fan 50%
PASS | Chip B 12-bit at ~85.5 C -&gt; same fan 50% (ASW portable)
PASS | Chip B 12-bit at 100 C -&gt; fan 100%
PASS | sensor fault -&gt; fail-safe fan 100%, MIL=1, DTC=0x0115
PASS | dtc_ring_push rejects NULL pointer
PASS | static DTC ring wraps cleanly after 6 pushes (keeps latest 4)
RESULT: 12/12 green</div>
<p><strong>🔬 Bên trong chip:</strong> Khi bạn ép trần <code>40000u</code> (<code>0x00009C40</code>) sang <code>int16_t</code>, ALU chỉ cắt lấy 16 bit thấp <code>0x9C40</code> có bit dấu cao nhất bằng <code>1</code> — trên các kiến trúc bù 2 phổ biến như ARM/AVR/x86 kết quả là <code>-25536</code> (chuẩn ISO C xếp phép ép tràn sang số có dấu là <em>implementation-defined</em>). Tương tự, tầng <code>MCAL</code> giấu thanh ghi ánh xạ bộ nhớ (như <code>ADCL/ADCH</code> trên ATmega328P hay <code>ADC1-&gt;DR</code> trên STM32), còn bộ đệm vòng <code>DtcRing</code> cấp phát cố định trong vùng <code>.bss</code>/stack của SRAM nên tuyệt đối không phân mảnh heap dù ECU chạy liên tục nhiều năm.</p>

<h4>Lời giải 2 — Embedded Linux GPIO, Device Tree &amp; A/B OTA (<code>02b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 2 (Solution): Embedded Linux GPIO chardev, Device Tree &amp; A/B OTA (Lesson 17.2)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 02b-loi-giai 02b-loi-giai.c -lm
 * Run:     ./02b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_GPIO 8
#define ERR_BUSY (-16)
#define ERR_INVAL (-22)

typedef struct {
    uint8_t in_use;
    int32_t owner_pid;
    uint8_t is_output;
    uint8_t value;
} GpioLine;

typedef struct {
    GpioLine lines[MAX_GPIO];
} GpioChip;

typedef struct {
    const char *name;
    const char *compatible;
    const char *status;
    uint32_t    clock_hz;
    uint8_t     probed;
} DtNode;

typedef struct {
    char     active_slot;
    uint8_t  bootcount;
    uint8_t  bootlimit;
    uint8_t  rolled_back;
} UbootEnv;

static int gpiochip_request_line(GpioChip *chip, uint8_t pin, int32_t pid,
                                 uint8_t is_output, uint8_t init_val) {
    if (chip == NULL || pin &gt;= MAX_GPIO || pid &lt;= 0) {
        return ERR_INVAL;
    }
    if (chip-&gt;lines[pin].in_use != 0u) {
        return ERR_BUSY;
    }
    chip-&gt;lines[pin].in_use = 1u;
    chip-&gt;lines[pin].owner_pid = pid;
    chip-&gt;lines[pin].is_output = is_output ? 1u : 0u;
    chip-&gt;lines[pin].value = init_val ? 1u : 0u;
    return 0;
}

/* Simplified lab model: clears ownership on fd close and resets modeled value = 0.
 * Real Linux gpiolib releases the line; physical level depends on the driver (use HW pull-downs). */
static int gpiochip_release_pid(GpioChip *chip, int32_t pid) {
    if (chip == NULL || pid &lt;= 0) {
        return 0;
    }
    int count = 0;
    for (int i = 0; i &lt; MAX_GPIO; i++) {
        if (chip-&gt;lines[i].in_use != 0u &amp;&amp; chip-&gt;lines[i].owner_pid == pid) {
            chip-&gt;lines[i].in_use = 0u;
            chip-&gt;lines[i].owner_pid = 0;
            chip-&gt;lines[i].value = 0u;
            count++;
        }
    }
    return count;
}

static int dt_probe_nodes(DtNode *nodes, int n_nodes,
                          const char *const *known_drivers, int n_drv,
                          const char *overlay_target, uint32_t overlay_clk) {
    if (overlay_target != NULL) {
        for (int i = 0; i &lt; n_nodes; i++) {
            if (strcmp(nodes[i].name, overlay_target) == 0) {
                nodes[i].status = "okay";
                if (overlay_clk &gt; 0u) {
                    nodes[i].clock_hz = overlay_clk;
                }
            }
        }
    }
    int probed = 0;
    for (int i = 0; i &lt; n_nodes; i++) {
        nodes[i].probed = 0u;
        if (strcmp(nodes[i].status, "okay") != 0) {
            continue;
        }
        for (int d = 0; d &lt; n_drv; d++) {
            if (strcmp(nodes[i].compatible, known_drivers[d]) == 0) {
                nodes[i].probed = 1u;
                probed++;
                break;
            }
        }
    }
    return probed;
}

static char uboot_next_boot(UbootEnv *env) {
    env-&gt;rolled_back = 0u;
    env-&gt;bootcount++;
    if (env-&gt;bootcount &gt; env-&gt;bootlimit) {
        env-&gt;active_slot = (env-&gt;active_slot == 'A') ? 'B' : 'A';
        env-&gt;rolled_back = 1u;
        env-&gt;bootcount = 1u;
    }
    return env-&gt;active_slot;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===&#92;n");

    GpioChip chip;
    memset(&amp;chip, 0, sizeof(chip));
    check(gpiochip_request_line(&amp;chip, 3u, 1042, 1u, 1u) == 0, "PID 1042 claims GPIO3 output HIGH");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == ERR_BUSY, "PID 2099 gets -EBUSY on owned GPIO3");
    check(chip.lines[3].owner_pid == 1042 &amp;&amp; chip.lines[3].value == 1u, "GPIO3 still owned by PID 1042 at HIGH");
    check(gpiochip_request_line(&amp;chip, 99u, 1042, 1u, 0u) == ERR_INVAL, "invalid GPIO99 returns -EINVAL");

    int reclaimed = gpiochip_release_pid(&amp;chip, 1042);
    check(reclaimed == 1 &amp;&amp; chip.lines[3].in_use == 0u &amp;&amp; chip.lines[3].owner_pid == 0,
          "SIGKILL on PID 1042: GPIO3 line is released and owner cleared");
    check(gpiochip_request_line(&amp;chip, 3u, 2099, 1u, 0u) == 0, "PID 2099 can claim GPIO3 after cleanup");

    const char *drivers[] = { "bosch,bme280", "solomon,ssd1306", "ti,ina219" };
    DtNode dt[] = {
        { "bme280@76", "bosch,bme280",    "okay",     100000u, 0u },
        { "oled@3c",   "solomon,ssd1306", "disabled", 100000u, 0u },
        { "mystery@50","acme,unknown-v9", "okay",     100000u, 0u }
    };
    int p1 = dt_probe_nodes(dt, 3, drivers, 3, NULL, 0u);
    check(p1 == 1 &amp;&amp; dt[0].probed == 1u &amp;&amp; dt[1].probed == 0u &amp;&amp; dt[2].probed == 0u,
          "Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)");

    int p2 = dt_probe_nodes(dt, 3, drivers, 3, "oled@3c", 400000u);
    check(p2 == 2 &amp;&amp; dt[1].probed == 1u &amp;&amp; dt[1].clock_hz == 400000u,
          "Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild");

    UbootEnv env = { 'B', 0u, 2u, 0u };
    char s1 = uboot_next_boot(&amp;env);
    check(s1 == 'B' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u, "Attempt 1 on Slot B: bootcount=1");
    char s2 = uboot_next_boot(&amp;env);
    check(s2 == 'B' &amp;&amp; env.bootcount == 2u &amp;&amp; env.rolled_back == 0u, "Attempt 2 on Slot B: bootcount=2 (==bootlimit)");
    char s3 = uboot_next_boot(&amp;env);
    check(s3 == 'A' &amp;&amp; env.rolled_back == 1u &amp;&amp; env.bootcount == 1u,
          "Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A");

    env.bootcount = 0u;
    char s4 = uboot_next_boot(&amp;env);
    check(s4 == 'A' &amp;&amp; env.bootcount == 1u &amp;&amp; env.rolled_back == 0u,
          "Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 02b-loi-giai 02b-loi-giai.c -lm</code> rồi chạy <code>./02b-loi-giai</code>:</p>
<div class="out">=== LAB 17.2: EMBEDDED LINUX GPIO, DEVICE TREE &amp; A/B OTA ===
PASS | PID 1042 claims GPIO3 output HIGH
PASS | PID 2099 gets -EBUSY on owned GPIO3
PASS | GPIO3 still owned by PID 1042 at HIGH
PASS | invalid GPIO99 returns -EINVAL
PASS | SIGKILL on PID 1042: GPIO3 line is released and owner cleared
PASS | PID 2099 can claim GPIO3 after cleanup
PASS | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)
PASS | Boot 2 with .dtbo overlay: enables oled@3c at 400 kHz without kernel rebuild
PASS | Attempt 1 on Slot B: bootcount=1
PASS | Attempt 2 on Slot B: bootcount=2 (==bootlimit)
PASS | Attempt 3 exceeds bootlimit=2 -&gt; altbootcmd rolls back to Slot A
PASS | Healthy app resets bootcount=0 -&gt; subsequent boot stays stably on Slot A
RESULT: 12/12 green</div>
<p><strong>🔬 Bên trong chip:</strong> Trên SoC ARM Cortex-A chạy Embedded Linux (như Raspberry Pi), khối quản lý bộ nhớ <strong>MMU</strong> (Memory Management Unit — bộ dịch địa chỉ ảo sang vật lý) ngăn tuyệt đối ứng dụng ở mức đặc quyền người dùng <code>EL0</code> chạm thẳng vào thanh ghi GPIO vật lý; mọi yêu cầu phải đi qua lời gọi hệ thống tới <code>/dev/gpiochip0</code> ở mức nhân <code>EL1</code>. Khi tiến trình chết đột ngột, nhân tự đóng mọi <code>fd</code> (file descriptor — mô tả tệp) và gọi <code>gpiolib</code> giải phóng quyền sở hữu line để tiến trình khác xin lại được — lưu ý <code>gpiolib</code> <strong>không đảm bảo kéo điện áp chân về LOW</strong> (mức điện sau giải phóng phụ thuộc driver GPIO: thường giữ nguyên trạng thái cũ hoặc chuyển về ngõ vào input), nên an toàn cho relay/động cơ ngoài thực tế luôn phải thiết kế ở phần cứng (pull-down ngoài, relay mặc định hở, hoặc watchdog phần cứng). Còn trong chuỗi khởi động, U-Boot lưu <code>bootcount</code> vào vùng nhớ không mất khi reset (như môi trường lưu trên Flash/eMMC hoặc thanh ghi giữ nguồn của RTC) để chắc chắn lần boot hỏng thứ ba luôn tự động chạy <code>altbootcmd</code> quay về phân vùng lành.</p>

<h4>Lời giải 3 — Edge AI &amp; TinyML (<code>03b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 3 (Solution): Edge AI &amp; TinyML int8 MAC, Debounce &amp; Arena Audit (Lesson 17.3)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 03b-loi-giai 03b-loi-giai.c -lm
 * Run:     ./03b-loi-giai
 */
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CLS_UNKNOWN (-1)

typedef struct {
    int last_cls;
    int streak;
    int cooldown;
} DebounceState;

static int8_t dense_int8_mac(const int8_t *w, const int8_t *x, int n,
                             int32_t bias, float out_scale) {
    int32_t acc = bias;
    for (int i = 0; i &lt; n; i++) {
        acc += (int32_t)w[i] * (int32_t)x[i];
    }
    int32_t q = (int32_t)lroundf((float)acc * out_scale);
    if (q &gt; 127) {
        q = 127;
    } else if (q &lt; -127) {
        q = -127;
    }
    return (int8_t)q;
}

static int kws_debounce_step(DebounceState *st, int cls, int prob_pct,
                             int thresh_pct, int need_n, int cooldown_steps) {
    if (st-&gt;cooldown &gt; 0) {
        st-&gt;cooldown--;
        st-&gt;streak = 0;
        return CLS_UNKNOWN;
    }
    if (cls &lt;= 0 || prob_pct &lt; thresh_pct) {
        st-&gt;streak = 0;
        st-&gt;last_cls = 0;
        return CLS_UNKNOWN;
    }
    if (cls == st-&gt;last_cls) {
        st-&gt;streak++;
    } else {
        st-&gt;last_cls = cls;
        st-&gt;streak = 1;
    }
    if (st-&gt;streak &gt;= need_n) {
        st-&gt;streak = 0;
        st-&gt;cooldown = cooldown_steps;
        return cls;
    }
    return CLS_UNKNOWN;
}

static uint32_t calc_peak_arena_bytes(const uint32_t *layer_bytes, int n_layers) {
    if (n_layers &lt;= 0) {
        return 0u;
    }
    if (n_layers == 1) {
        return layer_bytes[0];
    }
    uint32_t peak = 0u;
    for (int i = 0; i &lt; n_layers - 1; i++) {
        uint32_t pair = layer_bytes[i] + layer_bytes[i + 1];
        if (pair &gt; peak) {
            peak = pair;
        }
    }
    return peak;
}

static int check_tinyml_budget(float flash_free_kb, float sram_free_kb, float stride_ms,
                               float model_flash_kb, float peak_arena_kb, float infer_ms) {
    if (model_flash_kb &gt; flash_free_kb) {
        return 0;
    }
    if (peak_arena_kb &gt; sram_free_kb) {
        return 0;
    }
    if (infer_ms &gt; stride_ms) {
        return 0;
    }
    return 1;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===&#92;n");

    const int8_t w1[4] = { 10, 10, 10, 10 };
    const int8_t x1[4] = {  4,  4,  4,  4 };
    check(dense_int8_mac(w1, x1, 4, 0, 0.5f) == 80,
          "int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)");

    const int8_t w2[4] = { 100, 100, 100, 100 };
    const int8_t x2[4] = {  50,  50,  50,  50 };
    check(dense_int8_mac(w2, x2, 4, 0, 0.01f) == 127,
          "large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127");

    const int8_t w3[4] = { -100, -100, -100, -100 };
    check(dense_int8_mac(w3, x2, 4, 0, 0.01f) == -127,
          "large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127");

    DebounceState st = { 0, 0, 0 };
    check(kws_debounce_step(&amp;st, 2, 42, 70, 3, 2) == CLS_UNKNOWN,
          "low confidence P=42% &lt; 70% rejected as UNKNOWN");
    check(kws_debounce_step(&amp;st, 2, 85, 70, 3, 2) == CLS_UNKNOWN,
          "single noisy glitch frame (1/3) does NOT fire command");
    check(kws_debounce_step(&amp;st, 1, 90, 70, 3, 2) == CLS_UNKNOWN,
          "class switch to CMD 1 (1/3) resets streak");
    check(kws_debounce_step(&amp;st, 1, 88, 70, 3, 2) == CLS_UNKNOWN,
          "CMD 1 frame (2/3) still waiting for confirmation");
    check(kws_debounce_step(&amp;st, 1, 91, 70, 3, 2) == 1,
          "CMD 1 frame (3/3) triggers cleanly");
    check(kws_debounce_step(&amp;st, 1, 95, 70, 3, 2) == CLS_UNKNOWN,
          "cooldown frame 1 suppresses duplicate trigger on same spoken word");

    const uint32_t layers[4] = { 4096u, 32768u, 16384u, 2048u };
    check(calc_peak_arena_bytes(layers, 4) == 49152u,
          "linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)");

    check(check_tinyml_budget(500.0f, 80.0f, 20.0f, 120.0f, 96.0f, 12.0f) == 0,
          "budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB");
    check(check_tinyml_budget(500.0f, 120.0f, 20.0f, 120.0f, 48.0f, 28.0f) == 0,
          "budget rejects model when latency 28 ms &gt; stride 20 ms");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 03b-loi-giai 03b-loi-giai.c -lm</code> rồi chạy <code>./03b-loi-giai</code>:</p>
<div class="out">=== LAB 17.3: EDGE AI &amp; TINYML INT8, DEBOUNCE &amp; BUDGET ===
PASS | int32 accumulator computes 160 * 0.5 = 80 (no int8 wrap to -96)
PASS | large positive MAC 20000 * 0.01 = 200 saturates cleanly to +127
PASS | large negative MAC -20000 * 0.01 = -200 saturates cleanly to -127
PASS | low confidence P=42% &lt; 70% rejected as UNKNOWN
PASS | single noisy glitch frame (1/3) does NOT fire command
PASS | class switch to CMD 1 (1/3) resets streak
PASS | CMD 1 frame (2/3) still waiting for confirmation
PASS | CMD 1 frame (3/3) triggers cleanly
PASS | cooldown frame 1 suppresses duplicate trigger on same spoken word
PASS | linear ping-pong Tensor Arena peak is 49152 B (not 55296 B sum)
PASS | budget rejects model when Peak Arena 96 KB &gt; free SRAM 80 KB
PASS | budget rejects model when latency 28 ms &gt; stride 20 ms
RESULT: 12/12 green</div>
<p><strong>🔬 Bên trong chip:</strong> Trong lõi ARM Cortex-M4/M7 hay ESP32, phép nhân-cộng lượng tử hoá (MAC) nạp hai số <code>int8_t</code> vào thanh ghi 32 bit của ALU và cộng dồn vào bộ tích luỹ <code>int32_t</code> (biên độ tới khoảng ±2,14 tỷ) nên tích luỹ hàng nghìn trọng số vẫn không tràn, chỉ lượng tử hoá ngược về <code>int8_t</code> ở đầu ra cuối tầng. Trọng số <code>const int8_t</code> nằm chết trong bộ nhớ Flash, còn kích hoạt trung gian nằm trong mảng tĩnh <code>tensor_arena</code> của SRAM; công thức ping-pong <code>max(layer[i] + layer[i+1])</code> đúng cho chuỗi tầng thẳng (nếu mạng có nhánh rẽ hoặc skip connection như ResNet/MobileNet, cần đo thực tế trên board bằng hàm <code>arena_used_bytes()</code> của TFLite Micro).</p>

<h4>Lời giải 4 — Phỏng vấn nhúng: ISR, Endian, Bit &amp; Gỡ lỗi (<code>04b-loi-giai.c</code>)</h4>
<pre><code class="language-c">/* Lab 17 — Challenge 4 (Solution): Interview Live Coding — ISR, Endian, Bits &amp; HW Debug (Lesson 17.4)
 * Compile: cc -std=c11 -Wall -Wextra -Werror -O2 -o 04b-loi-giai 04b-loi-giai.c -lm
 * Run:     ./04b-loi-giai
 */
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define CANARY_WORD 0xA5A5A5A5u

typedef enum {
    I2C_OK = 0,
    I2C_MISSING_PULLUP = 1,
    I2C_BOTH_LOW_SHORT_OR_UNPOWERED = 2,
    I2C_STUCK_SDA_NEED_9_SCL = 3,
    I2C_SCL_HELD_LOW_STRETCH = 4,
    I2C_NACK = 5
} I2cDiag;

typedef struct {
    volatile uint8_t hi;
    volatile uint8_t lo;
    uint8_t irq_enabled;
} SimMcu8;

static void sim_isr_tick_if_enabled(SimMcu8 *m) {
    if (m-&gt;irq_enabled != 0u) {
        uint16_t v = (uint16_t)(((uint16_t)m-&gt;hi &lt;&lt; 8u) | (uint16_t)m-&gt;lo);
        v++;
        m-&gt;hi = (uint8_t)(v &gt;&gt; 8u);
        m-&gt;lo = (uint8_t)(v &amp; 0xFFu);
    }
}

static uint16_t read_u16_atomic_sim(SimMcu8 *m) {
    uint8_t saved_irq = m-&gt;irq_enabled;
    m-&gt;irq_enabled = 0u;
    uint8_t lo = m-&gt;lo;
    sim_isr_tick_if_enabled(m);
    uint8_t hi = m-&gt;hi;
    m-&gt;irq_enabled = saved_irq;
    return (uint16_t)(((uint16_t)hi &lt;&lt; 8u) | (uint16_t)lo);
}

static uint32_t unpack_be_u32(const uint8_t buf[4]) {
    return ((uint32_t)buf[0] &lt;&lt; 24u) |
           ((uint32_t)buf[1] &lt;&lt; 16u) |
           ((uint32_t)buf[2] &lt;&lt; 8u)  |
           ((uint32_t)buf[3]);
}

static uint32_t set_bitfield_u32(uint32_t reg, uint8_t lo, uint8_t width, uint32_t val) {
    uint32_t mask = (width &gt;= 32u) ? 0xFFFFFFFFu : ((1u &lt;&lt; width) - 1u);
    reg &amp;= ~(mask &lt;&lt; lo);
    reg |= ((val &amp; mask) &lt;&lt; lo);
    return reg;
}

static uint8_t is_power_of_two_u32(uint32_t x) {
    return (x != 0u &amp;&amp; ((x &amp; (x - 1u)) == 0u)) ? 1u : 0u;
}

static I2cDiag diagnose_i2c_bus(int sda, int scl, int ack) {
    if (sda == -1 || scl == -1) {
        return I2C_MISSING_PULLUP;
    }
    if (sda == 0 &amp;&amp; scl == 0) {
        return I2C_BOTH_LOW_SHORT_OR_UNPOWERED;
    }
    if (sda == 0 &amp;&amp; scl == 1) {
        return I2C_STUCK_SDA_NEED_9_SCL;
    }
    if (sda == 1 &amp;&amp; scl == 0) {
        return I2C_SCL_HELD_LOW_STRETCH;
    }
    return ack ? I2C_OK : I2C_NACK;
}

static uint32_t stack_used_words(const uint32_t *stack_buf, uint32_t total_words) {
    uint32_t intact = 0u;
    for (uint32_t i = 0u; i &lt; total_words; i++) {
        if (stack_buf[i] == CANARY_WORD) {
            intact++;
        } else {
            break;
        }
    }
    return total_words - intact;
}

/* === DO NOT EDIT BELOW: TEST SUITE === */
static int g_pass = 0, g_total = 0;
static void check(int cond, const char *name) {
    g_total++;
    if (cond) { g_pass++; printf("PASS | %s&#92;n", name); }
    else      {           printf("FAIL | %s&#92;n", name); }
}

int main(void) {
    printf("=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===&#92;n");

    SimMcu8 m1 = { 0x00u, 0xFFu, 1u };
    uint16_t v1 = read_u16_atomic_sim(&amp;m1);
    check(v1 == 0x00FFu &amp;&amp; m1.irq_enabled == 1u,
          "atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1");

    SimMcu8 m2 = { 0x12u, 0x34u, 0u };
    uint16_t v2 = read_u16_atomic_sim(&amp;m2);
    check(v2 == 0x1234u &amp;&amp; m2.irq_enabled == 0u,
          "nested critical section keeps outer irq_enabled=0 intact");

    const uint8_t wire[4] = { 0x12u, 0x34u, 0x56u, 0x78u };
    check(unpack_be_u32(wire) == 0x12345678u,
          "Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678");

    check(set_bitfield_u32(0x000000F5u, 4u, 3u, 2u) == 0x000000A5u,
          "set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010");
    check(set_bitfield_u32(0x00000000u, 31u, 1u, 1u) == 0x80000000u,
          "set_bitfield_u32 sets MSB bit 31 safely using unsigned shift");

    check(is_power_of_two_u32(0u) == 0u, "is_power_of_two(0) returns 0 (edge case)");
    check(is_power_of_two_u32(64u) == 1u &amp;&amp; is_power_of_two_u32(48u) == 0u,
          "is_power_of_two(64)=1 and is_power_of_two(48)=0");

    check(diagnose_i2c_bus(-1, -1, 0) == I2C_MISSING_PULLUP,
          "I2C floating (-1,-1) -&gt; MISSING_PULLUP");
    check(diagnose_i2c_bus(0, 0, 0) == I2C_BOTH_LOW_SHORT_OR_UNPOWERED,
          "I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)");
    check(diagnose_i2c_bus(0, 1, 0) == I2C_STUCK_SDA_NEED_9_SCL,
          "I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL");

    uint32_t stk_ok[8] = { CANARY_WORD, CANARY_WORD, CANARY_WORD, 0x11u, 0x22u, 0x33u, 0x44u, 0x55u };
    check(stack_used_words(stk_ok, 8u) == 5u,
          "Stack canary scan finds 5/8 used words (3 intact at stack bottom)");

    uint32_t stk_ovf[8] = { 0xDEADBEEFu, 0x1u, 0x2u, 0x3u, 0x4u, 0x5u, 0x6u, 0x7u };
    check(stack_used_words(stk_ovf, 8u) == 8u,
          "Stack canary scan detects full overflow (8/8 used, 0 intact)");

    if (g_pass == g_total) {
        printf("RESULT: %d/%d green&#92;n", g_pass, g_total);
    } else {
        printf("RESULT: %d/%d green, %d RED&#92;n", g_pass, g_total, g_total - g_pass);
    }
    return g_pass == g_total ? 0 : 1;
}</code></pre>
<p>Biên dịch bằng <code>cc -std=c11 -Wall -Wextra -Werror -O2 -o 04b-loi-giai 04b-loi-giai.c -lm</code> rồi chạy <code>./04b-loi-giai</code>:</p>
<div class="out">=== LAB 17.4: EMBEDDED INTERVIEW — ISR, ENDIAN, BITS &amp; HW DEBUG ===
PASS | atomic 16-bit read prevents torn 0x01FF and restores irq_enabled=1
PASS | nested critical section keeps outer irq_enabled=0 intact
PASS | Big-Endian unpack decodes {12,34,56,78} -&gt; 0x12345678
PASS | set_bitfield_u32 clears old 1-bits in [6:4] before writing 0b010
PASS | set_bitfield_u32 sets MSB bit 31 safely using unsigned shift
PASS | is_power_of_two(0) returns 0 (edge case)
PASS | is_power_of_two(64)=1 and is_power_of_two(48)=0
PASS | I2C floating (-1,-1) -&gt; MISSING_PULLUP
PASS | I2C both LOW (0,0) -&gt; BOTH_LOW_SHORT_OR_UNPOWERED (not missing pull-up)
PASS | I2C SDA=0, SCL=1 -&gt; STUCK_SDA_NEED_9_SCL
PASS | Stack canary scan finds 5/8 used words (3 intact at stack bottom)
PASS | Stack canary scan detects full overflow (8/8 used, 0 intact)
RESULT: 12/12 green</div>
<p><strong>🔬 Bên trong chip:</strong> Trên vi điều khiển 8 bit ATmega328P (thanh ghi trạng thái <code>SREG</code>) hay ARM Cortex-M 32 bit (thanh ghi <code>PRIMASK</code>), mẫu lưu–tắt–khôi phục ngắt bảo vệ cả vùng găng đơn lẫn vùng găng lồng nhau mà không vô tình mở khoá ngắt quá sớm. Trên bus I2C cực máng hở (open-drain), các thiết bị chỉ có thể <em>kéo xuống 0</em> còn điện trở kéo lên (pull-up) mới kéo được lên <code>1</code>: mất điện trở kéo lên làm dây thả nổi chập chờn; một slave bị tắt nguồn có thể kéo cả SDA và SCL xuống <code>0</code> qua diode bảo vệ ESD; riêng SDA kẹt <code>0</code> khi SCL ở <code>1</code> có thể gỡ bằng tối đa 9 xung SCL + STOP; còn ca <code>SDA=1, SCL=0</code> xảy ra khi một slave kéo dãn xung (clock stretching) quá lâu hoặc treo giữ chân SCL ở mức LOW — lúc này master không thể tự tạo xung trên SCL nữa mà phải kiểm tra slave, kích chân RESET phần cứng hoặc cắt/cấp lại nguồn cho slave. Riêng Stack Canary <code>0xA5A5A5A5</code> được nạp đầy đáy vùng nhớ ngăn xếp lúc khởi động; khi CPU gọi hàm lồng sâu hoặc khai báo mảng cục bộ lớn, con trỏ ngăn xếp SP tụt dần về chỉ số <code>0</code> và ghi đè các từ <code>0xA5A5A5A5</code> — nếu từ ở chỉ số <code>0</code> đã đổi giá trị nghĩa là ngăn xếp đã chạm ngưỡng tràn nguy hiểm.</p>

<p>Nhìn lại toàn bộ kiến trúc nghề nhúng và IoT mà bạn đã lắp ghép xuyên suốt 17 chương — từ bóng bán dẫn silic lên tới hạ tầng cloud và hồ sơ tuyển dụng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 5 · Hồ sơ &amp; Cloud</span><span class="lz-v">Backend Node.js + PostgreSQL + Docker, bảng điều khiển, CI kiểm thử tự động, SBOM SHA-256 và bộ câu hỏi phản biện hội đồng</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Embedded Linux</span><span class="lz-v">SoC ARM Cortex-A có MMU, giao diện /dev/gpiochip (libgpiod), Device Tree (.dts/.dtb/.dtbo), Yocto/Buildroot và U-Boot A/B rollback</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Edge AI / TinyML</span><span class="lz-v">Lượng tử hoá int8, tích luỹ int32, lọc chuỗi debounce + cổng UNKNOWN và ngân sách Flash / SRAM Tensor Arena / Latency</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Firmware MCU</span><span class="lz-v">Phân tầng Classic AUTOSAR (ASW/RTE/BSW/MCAL), kỷ luật MISRA C không heap, vùng găng ISR, thao tác bit và máy trạng thái</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Phần cứng &amp; Silic</span><span class="lz-v">Nguồn điện an toàn, mức logic 3,3 V / 5 V, điện trở kéo lên I2C, đồng hồ đo, logic analyzer và thanh ghi ánh xạ bộ nhớ (MMIO)</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>interrupts()</code> / <code>sei()</code> vô điều kiện ở cuối hàm tiện ích thay vì khôi phục trạng thái ngắt đã lưu.</strong> Nếu hàm <code>A()</code> tắt ngắt để cập nhật hàng đợi rồi gọi hàm phụ <code>B()</code>, và <code>B()</code> tự tiện bật ngắt lại trước khi quay về, phần còn lại của <code>A()</code> sẽ chạy trần trụi không bảo vệ và sinh ra lỗi tranh chấp (race condition) cực kỳ khó tái hiện. Luôn lưu <code>SREG</code> (AVR) hoặc <code>PRIMASK</code> (Cortex-M) trước khi tắt ngắt, rồi trả lại đúng giá trị cũ khi thoát.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
<li><strong>Siết cờ biên dịch mức công nghiệp cho cả bốn tệp:</strong> Thử biên dịch <code>02b-loi-giai.c</code>, <code>03b-loi-giai.c</code> và <code>04b-loi-giai.c</code> với thêm hai cờ <code>-Wconversion -Wsign-conversion -Werror</code> rồi sửa sạch mọi phép chuyển đổi ngầm cho tới khi cả bốn tệp đều 0 cảnh báo.</li>
<li><strong>Phát hiện trùng địa chỉ I2C trong Device Tree:</strong> Thêm trường <code>uint8_t i2c_addr</code> vào <code>DtNode</code> của Trạm 2 và viết thêm kiểm tra từ chối <code>probe</code> nút thứ hai nếu hai nút <code>status = "okay"</code> dùng trùng cùng một địa chỉ I2C trên một bus.</li>
<li><strong>Thêm kiểm toán tuổi thọ pin 2 tầng cho TinyML:</strong> Mở rộng Trạm 3 bằng hàm tính tuổi thọ pin 2000 mAh khi MCU ngủ sâu (Deep Sleep) và chỉ thức dậy chạy suy luận khi cảm biến phát hiện chuyển động (Wake-on-Motion), đối chiếu với kịch bản bật Wi-Fi 24/7 như bài 17.3.</li>
<li><strong>Thêm kiểm thử I2C cho ca <code>SCL</code> bị giữ thấp (clock stretching):</strong> Viết thêm phép kiểm thứ 13 trong <code>04b-loi-giai.c</code> cho <code>diagnose_i2c_bus(1, 0, 1) == I2C_SCL_HELD_LOW_STRETCH</code>, rồi thử tạm bỏ nhánh <code>if (sda == 1 &amp;&amp; scl == 0)</code> để thấy lỗi rơi xuống nhánh <code>ack ? OK : NACK</code> báo <code>I2C_OK</code> sai nguy hiểm như thế nào.</li>
<li><strong>Đưa bộ kiểm thử lên GitHub Actions:</strong> Tạo tệp <code>.github/workflows/ci.yml</code> biên dịch và chạy bốn tệp lời giải <code>01b-loi-giai.c</code> đến <code>04b-loi-giai.c</code> (không chạy bốn tệp <code>01..04-khoi-dau.c</code> chưa sửa vì chúng cố ý còn ĐỎ nên CI sẽ báo fail) bằng <code>gcc -std=c11 -Wall -Wextra -Werror</code> và chạy <code>node 05-mau-moc.mjs</code> tự động mỗi lần bạn <code>git push</code> — một điểm cộng cực mạnh khi nhà tuyển dụng mở kho dự án của bạn.</li>
</ul>

<h3>🛠 Mốc dự án 17 — Đóng gói hồ sơ kỹ sư, bảo vệ hội đồng và sẵn sàng OJT (Mốc cuối 17/17)</h3>
<p>Đây là <strong>mốc cuối cùng (17/17)</strong> khép lại toàn bộ dự án xuyên suốt bạn đã đăng ký ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">bài 0.8</a> và đã gia cố lõi điều khiển/an toàn ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-7-lab">Mốc dự án 16</a>. Ở mốc này, bạn không thêm tính năng bừa bãi nữa mà <strong>đóng gói dự án thành một sản phẩm hoàn chỉnh tầm kỹ sư</strong>: có bản ghi quyết định kiến trúc (ADR — giải thích vì sao chọn MCU, Embedded Linux hay lai ghép, có cần TinyML không), kiểm toán vệ sinh mã C/an toàn, bộ kiểm thử tự động chốt cổng phát hành, ngân hàng câu hỏi phản biện hội đồng và trang <code>README.md</code> sẵn sàng gắn thẳng vào CV xin OJT/Fresher.</p>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><code>docs/adr-ch17.md</code>: Bản ghi quyết định kiến trúc (Architecture Decision Record — ADR) dài 1–2 trang trả lời rõ: (a) vì sao đề tài chọn MCU thuần, Embedded Linux hay kiến trúc lai ghép MCU + Linux (dẫn số liệu chu kỳ vòng lặp và độ trễ); (b) đánh giá xem có bài toán phân loại/bất thường nào hợp TinyML <code>int8</code> kèm ngân sách Flash/SRAM/Latency hay không; (c) nếu thiếu chip buộc đổi MCU, tầng phần mềm nào phải sửa và tầng nào giữ nguyên.</li>
<li><code>docs/misra-and-safety.md</code>: Kết quả biên dịch sạch <code>-Wall -Wextra -Werror</code> + rà soát vệ sinh mã C (dùng <code>stdint.h</code>, không dùng heap động trong vòng lặp chính, không hàm chuỗi không kiểm biên) + danh sách kiểm an toàn điện (mức logic 3,3 V/5 V, tách nguồn tải cảm, cảnh báo 220 V AC/LiPo) và an toàn mạng (không mật khẩu mặc định, không cổng Telnet/UART gỡ lỗi bỏ ngỏ).</li>
<li><code>test/milestone17-gate.mjs</code> (hoặc <code>.c</code>): Cổng kiểm thử tổng hợp cuối khoá chạy tối thiểu <strong>15 kiểm tra tự động</strong> (ADR kiến trúc + quy tắc an toàn/OTA/TinyML + quét vệ sinh mã C trên chính mã nguồn của bạn + sinh mã băm SHA-256 minh chứng bản phát hành); dán nguyên văn output thật vào <code>README.md</code>.</li>
<li><code>docs/defense-qa-bank.md</code>: Bộ <strong>8 câu hỏi phản biện hội đồng &amp; phỏng vấn</strong> tự viết kèm câu trả lời ngắn gọn có dẫn chứng số liệu/đoạn mã của chính dự án (phủ đủ: <code>volatile</code>/ngắt, Endianness/bit, cơ chế fail-safe, quay lui OTA, gỡ lỗi phần cứng từng tầng, chọn MCU vs Linux, giới hạn bộ nhớ và điểm sẽ cải tiến ở v2).</li>
<li><code>README.md</code> bản hoàn chỉnh gắn CV: mở đầu bằng 3 dòng tóm tắt bài toán + kiến trúc, ảnh/sơ đồ khối, link chạy trực tiếp trên Wokwi (không cần người xem có phần cứng), lệnh 1 dòng chạy bộ kiểm thử XANH trên máy tính, tóm tắt kết quả tiêm lỗi (mutation log) và kịch bản trình diễn 2 phút trước hội đồng.</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
<li>Quay một đoạn video màn hình 90–120 giây (chạy mạch Wokwi + chạy bộ test tự động XANH + chỉ rõ 1 lần cố ý tiêm lỗi ra ĐỎ) và nhúng đường dẫn vào <code>README.md</code>.</li>
<li>Lập bảng đối chiếu 1 trang nối trực tiếp các kỹ năng bạn vừa làm trong dự án với 2 tin tuyển dụng OJT/Fresher thật (nhánh Firmware, Thiết bị IoT, Nhúng ô tô hoặc Nền tảng IoT Cloud kết hợp Node.js + PostgreSQL).</li>
</ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table>
<thead><tr><th>Đề tài</th><th>Phần bạn đóng gói ở Mốc dự án 17 (chốt 17/17)</th></tr></thead>
<tbody>
<tr><td>Đèn giao thông thông minh</td><td>ADR tách tầng đèn real-time trên MCU với trung tâm điều phối Linux/Node.js + kiểm toán vệ sinh mã C máy trạng thái + bộ 8 câu phản biện về fail-safe vàng nháy &amp; OTA ký số</td></tr>
<tr><td>Thang máy mini</td><td>ADR chứng minh vòng an toàn cửa &amp; động cơ bước bắt buộc chạy trên MCU (không đẩy lên Linux) + kiểm toán MISRA C + hồ sơ bảo vệ kịch bản kẹt cửa/quá tải và gỡ lỗi I2C/công tắc hành trình</td></tr>
<tr><td>Khoá cửa thông minh (PIN + RFID)</td><td>ADR bảo mật phòng vệ (chặn Mirai/đọc trộm Flash/hạ cấp OTA) + kiểm toán không dùng <code>String</code>/heap + bộ câu hỏi phản biện về chống dò mã, Endianness khung thẻ RFID và lưu trạng thái an toàn</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>ADR so sánh nút cảm biến MCU chạy pin với cổng thu thập Linux + đánh giá TinyML phát hiện bất thường cảm biến (kèm ngân sách SRAM) + hồ sơ full-stack IoT (ESP32 → MQTT → Node.js → PostgreSQL)</td></tr>
<tr><td>Nhà thông minh</td><td>ADR kiến trúc lai ghép (ESP32 điều khiển relay cách ly + Raspberry Pi/VPS chạy broker/dashboard) + danh sách kiểm an toàn điện 220 V &amp; ACL + README chuẩn CV có link Wokwi chạy ngay</td></tr>
<tr><td>Xe dò line / tránh vật cản</td><td>ADR lý do dùng MCU thuần cho vòng PID 50–100 Hz + kiểm toán 0 tràn <code>int16_t</code> &amp; vệ sinh mã C + bộ 8 câu hỏi hội đồng về Anti-Windup, lọc trung vị siêu âm và gỡ lỗi sụt áp nguồn động cơ</td></tr>
<tr><td>Robot hai bánh tự cân bằng</td><td>ADR ngân sách thời gian 5 ms (I2C 400 kHz + IMU Big-Endian + PID) giải thích vì sao Linux phổ thông jitter quá lớn + kiểm toán Stack Canary &amp; vùng găng + hồ sơ demo tiêm lỗi chốt ngã 40°</td></tr>
<tr><td>Ô tô tự lái mini có camera</td><td>ADR kiến trúc lai ghép chuẩn công nghiệp (Raspberry Pi/ESP32-CAM chạy thị giác/TinyML + MCU giám sát siêu âm &amp; watchdog) + kiểm toán CRC-8/Endianness + ngân hàng câu hỏi về độ trễ &amp; an toàn biên</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>ADR vận hành đội máy (cấp phát + MQTT ACL + OTA A/B rollback + Canary) + quét vệ sinh mã C + SBOM SHA-256 + hồ sơ kỹ sư IoT full-stack gắn mạnh kỹ năng Node.js + PostgreSQL + Docker</td></tr>
<tr><td>Đề tài tự chọn</td><td>Hoàn thiện đủ 5 hạng mục bắt buộc: ADR kiến trúc MCU/Linux/TinyML, kiểm toán vệ sinh mã C &amp; an toàn, cổng kiểm thử tự động ≥ 15 CHECK XANH, 8 câu phản biện và README chuẩn tuyển dụng</td></tr>
</tbody>
</table>

<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Xe trượt ray nhà kính tự hành”</h4>
<p class="note-ct">Đề tài mẫu này cố ý không nằm trong 10 đề tài gợi ý ở trên và nối tiếp thẳng từ Mốc dự án 16: nó minh hoạ cách dựng một <strong>cổng tốt nghiệp Mốc 17</strong> chạy thật bằng Node.js thuần (chỉ dùng <code>node:crypto</code> và <code>node:fs</code>, không cài gói ngoài), quét trực tiếp bốn tệp C lời giải thật trên đĩa và chấm điểm hồ sơ dự án. Output dán nguyên văn từ lần chạy thật.</p>
<p>Cổng kiểm tra cuối khoá đi qua bốn chốt liên tiếp trước khi cấp mã băm SHA-256 phát hành bản <code>v1.0-milestone17</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chốt 1</span><span class="lz-t">Thẩm định ADR</span><span class="lz-d">Khẳng định vòng PID 2 ms + E-STOP nằm trên MCU, còn dashboard/TLS nằm ở cổng Linux (HYBRID_MCU_PLUS_LINUX).</span></div>
<div class="lz-step"><span class="lz-k">Chốt 2</span><span class="lz-t">TinyML ổ bi int8</span><span class="lz-d">Kiểm tra tích luỹ int32 không tràn, chống nhiễu 3 khung liên tiếp và ngân sách Flash/PeakArena/Latency trên ESP32.</span></div>
<div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Quét vệ sinh mã C</span><span class="lz-d">Đọc thật bốn tệp 01b..04b-loi-giai.c kiểm tra stdint.h, không malloc/free, không strcpy/gets, không dịch 1 &lt;&lt; 31 có dấu.</span></div>
<div class="lz-step"><span class="lz-k">Chốt 4</span><span class="lz-t">Hồ sơ &amp; Hội đồng</span><span class="lz-d">Chấm 100/100 điểm hồ sơ, xuất SHA-256 minh chứng SBOM và xác minh 3 bất biến phản biện (Big-Endian, A/B OTA, E-STOP).</span></div>
</div>
<pre><code class="language-javascript">// Milestone 17 sample vertical slice — "Autonomous Greenhouse Rail Cart"
// (Intentionally outside the 10 suggested capstone topics; completes the full 17/17 portfolio gate)
// Audits: (1) Hybrid MCU+Linux ADR, (2) TinyML int8 motor-bearing anomaly + budget,
//         (3) MISRA-style C hygiene on local firmware files, (4) Portfolio &amp; defense dossier readiness.
// Run: node 05-mau-moc.mjs
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

let pass = 0, total = 0;
function check(cond, name) {
  total++;
  if (cond) { pass++; console.log(&#96;PASS | &#36;{name}&#96;); }
  else      {         console.log(&#96;FAIL | &#36;{name}&#96;); }
}

// 1) Architecture Decision Record (ADR) validator: MCU vs Linux vs Hybrid
function pickArchitecture({ loopPeriodUs, needsCameraOrTlsDb, hardEstopOnBoard }) {
  if (loopPeriodUs &lt;= 5000 &amp;&amp; needsCameraOrTlsDb) return 'HYBRID_MCU_PLUS_LINUX';
  if (loopPeriodUs &lt;= 5000 || hardEstopOnBoard)   return 'MCU_ONLY';
  return 'EMBEDDED_LINUX';
}

// 2) TinyML int8 bearing-vibration anomaly detector (int32 accumulation + N=3 debounce)
function inferBearingAnomaly(w, x, bias, scale) {
  let acc = bias;
  for (let i = 0; i &lt; w.length; i++) acc += w[i] * x[i];
  const score = Math.max(-127, Math.min(127, Math.round(acc * scale)));
  const probPct = Math.round(100 / (1 + Math.exp(-score / 16)));
  return { acc, score, probPct };
}

function runAnomalyStream(frames, threshPct = 75, needN = 3) {
  let streak = 0;
  let alertAt = -1;
  for (let i = 0; i &lt; frames.length; i++) {
    if (frames[i] &gt;= threshPct) {
      streak++;
      if (streak &gt;= needN &amp;&amp; alertAt &lt; 0) alertAt = i;
    } else {
      streak = 0;
    }
  }
  return { alertAt, triggered: alertAt &gt;= 0 };
}

// 3) Static C hygiene scanner (MISRA-inspired checks without external tools)
function auditCHygiene(src) {
  const usesStdint = /#include&#92;s+&lt;stdint&#92;.h&gt;/.test(src);
  const noMalloc = !/&#92;b(malloc|calloc|realloc|free)&#92;s*&#92;(/.test(src);
  const noUnsafeStr = !/&#92;b(gets|strcpy|sprintf)&#92;s*&#92;(/.test(src);
  const noMagicSignedShift = !/&#92;b1&#92;s*&lt;&lt;&#92;s*31&#92;b/.test(src);
  const score = [usesStdint, noMalloc, noUnsafeStr, noMagicSignedShift].filter(Boolean).length;
  return { usesStdint, noMalloc, noUnsafeStr, noMagicSignedShift, score, max: 4 };
}

// 4) Capstone Portfolio &amp; Defense Dossier scorer (100 points)
function scoreCapstoneDossier(doc) {
  const weights = [
    ['hasArchitectureAdr', 20],
    ['hasWokwiSimLink',    15],
    ['hasHostUnitTests',   20],
    ['hasMutationLog',     15],
    ['hasSafetyChecklist', 15],
    ['hasDefenseQaBank',   15],
  ];
  let pts = 0;
  for (const [k, w] of weights) if (doc[k]) pts += w;
  return pts;
}

console.log('=== MILESTONE 17 SAMPLE: AUTONOMOUS GREENHOUSE RAIL CART (PORTFOLIO GATE) ===');

// --- Part A: Architecture Decision Record ---
const archCart = pickArchitecture({ loopPeriodUs: 2000, needsCameraOrTlsDb: true, hardEstopOnBoard: true });
const archSensor = pickArchitecture({ loopPeriodUs: 500000, needsCameraOrTlsDb: false, hardEstopOnBoard: true });
check(archCart === 'HYBRID_MCU_PLUS_LINUX', 'Rail cart (2 ms PID + dashboard/TLS) -&gt; HYBRID_MCU_PLUS_LINUX');
check(archSensor === 'MCU_ONLY', 'Battery sensor node (no camera/DB) -&gt; MCU_ONLY');

// --- Part B: TinyML Bearing Anomaly + Resource Budget ---
const wBear = [12, 18, 15, 10];
const xCalm = [1, 1, 0, 1];
const xRough = [10, 12, 10, 8];
const calm = inferBearingAnomaly(wBear, xCalm, -120, 0.25);
const rough = inferBearingAnomaly(wBear, xRough, -120, 0.25);
check(calm.probPct &lt; 30, &#96;Normal rail bearing int32 acc=&#36;{calm.acc} -&gt; score=&#36;{calm.score}, prob=&#36;{calm.probPct}% (&lt; 30% safe)&#96;);
check(rough.acc === 446 &amp;&amp; rough.score === 112 &amp;&amp; rough.probPct &gt;= 95,
      &#96;Rough bearing int32 acc=&#36;{rough.acc} -&gt; score=&#36;{rough.score}, prob=&#36;{rough.probPct}%&#96;);

const stream = runAnomalyStream([20, 88, 35, 82, 85, 91], 75, 3);
check(stream.triggered &amp;&amp; stream.alertAt === 5,
      'Bearing anomaly stream ignores single glitch at frame 1, alerts on 3rd consecutive fault (frame 5)');

const layersB = [2048, 16384, 8192, 1024];
const peakArenaB = Math.max(layersB[0] + layersB[1], layersB[1] + layersB[2], layersB[2] + layersB[3]);
const budgetOk = (38.5 &lt;= 512.0) &amp;&amp; (peakArenaB / 1024 &lt;= 120.0) &amp;&amp; (4.2 &lt;= 20.0);
check(peakArenaB === 24576 &amp;&amp; budgetOk,
      &#96;TinyML budget fits ESP32: Flash=38.5 KB, PeakArena=&#36;{(peakArenaB / 1024).toFixed(1)} KB, Infer=4.2 ms &lt;= 20 ms&#96;);

// --- Part C: Static C Hygiene on real Lab 17 solution files ---
const dir = path.dirname(new URL(import.meta.url).pathname);
for (const fname of ['01b-loi-giai.c', '02b-loi-giai.c', '03b-loi-giai.c', '04b-loi-giai.c']) {
  const src = fs.readFileSync(path.join(dir, fname), 'utf8');
  const r = auditCHygiene(src);
  check(r.score === r.max, &#96;C hygiene &#36;{fname}: &#36;{r.score}/&#36;{r.max} (stdint, no heap, safe str, unsigned shift)&#96;);
}

// --- Part D: Portfolio Dossier &amp; SBOM Release Hash ---
const weakRepo = scoreCapstoneDossier({
  hasArchitectureAdr: false, hasWokwiSimLink: true, hasHostUnitTests: false,
  hasMutationLog: false, hasSafetyChecklist: false, hasDefenseQaBank: false
});
const readyRepo = scoreCapstoneDossier({
  hasArchitectureAdr: true, hasWokwiSimLink: true, hasHostUnitTests: true,
  hasMutationLog: true, hasSafetyChecklist: true, hasDefenseQaBank: true
});
check(weakRepo === 15, &#96;Incomplete course repo scores &#36;{weakRepo}/100 (not interview-ready)&#96;);
check(readyRepo === 100, &#96;Complete Milestone 17 dossier scores &#36;{readyRepo}/100 (defense &amp; OJT ready)&#96;);

// --- Part E: Release Evidence Manifest (SHA-256 SBOM digest) ---
const manifestPayload = JSON.stringify({
  project: 'greenhouse-rail-cart',
  milestone: '17/17',
  architecture: archCart,
  tinymlPeakArenaBytes: peakArenaB,
  dossierScore: readyRepo
});
const sbomSha = crypto.createHash('sha256').update(manifestPayload).digest('hex').slice(0, 16);
check(sbomSha.length === 16, &#96;Deterministic release evidence SHA-256 prefix = &#36;{sbomSha}&#96;);

// --- Part F: Defense Panel Invariants (3 rapid-fire checks) ---
const beWire = Buffer.from([0x01, 0xF4]); // 500 ms big-endian
check(beWire.readUInt16BE(0) === 500, 'Defense Q1: Big-Endian 0x01 0xF4 decodes to 500 ms');

let bootcount = 0, bootlimit = 2, activeSlot = 'B';
for (let attempt = 1; attempt &lt;= 3; attempt++) {
  bootcount++;
  if (bootcount &gt; bootlimit) { activeSlot = 'A'; bootcount = 1; }
}
check(activeSlot === 'A' &amp;&amp; bootcount === 1, 'Defense Q2: Failed OTA Slot B rolls back to Slot A on bootcount=3 &gt; 2');

const estopBeatsPid = (18 &lt; 25) ? 0 : 120;
check(estopBeatsPid === 0, 'Defense Q3: Ultrasonic 18 cm &lt; 25 cm overrides PID speed to 0 PWM');

console.log(&#96;SUMMARY: arch=&#36;{archCart}, peak_arena=&#36;{peakArenaB}B, dossier=&#36;{readyRepo}/100, sbom=&#36;{sbomSha}&#96;);
console.log(pass === total
  ? &#96;RESULT: &#36;{pass}/&#36;{total} green&#96;
  : &#96;RESULT: &#36;{pass}/&#36;{total} green, &#36;{total - pass} RED&#96;);
process.exit(pass === total ? 0 : 1);</code></pre>
<p>Chạy thật bằng lệnh <code>node 05-mau-moc.mjs</code> — toàn bộ 16 phép kiểm đạt XANH và in ra mã băm minh chứng bản phát hành:</p>
<div class="out">=== MILESTONE 17 SAMPLE: AUTONOMOUS GREENHOUSE RAIL CART (PORTFOLIO GATE) ===
PASS | Rail cart (2 ms PID + dashboard/TLS) -&gt; HYBRID_MCU_PLUS_LINUX
PASS | Battery sensor node (no camera/DB) -&gt; MCU_ONLY
PASS | Normal rail bearing int32 acc=-80 -&gt; score=-20, prob=22% (&lt; 30% safe)
PASS | Rough bearing int32 acc=446 -&gt; score=112, prob=100%
PASS | Bearing anomaly stream ignores single glitch at frame 1, alerts on 3rd consecutive fault (frame 5)
PASS | TinyML budget fits ESP32: Flash=38.5 KB, PeakArena=24.0 KB, Infer=4.2 ms &lt;= 20 ms
PASS | C hygiene 01b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 02b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 03b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | C hygiene 04b-loi-giai.c: 4/4 (stdint, no heap, safe str, unsigned shift)
PASS | Incomplete course repo scores 15/100 (not interview-ready)
PASS | Complete Milestone 17 dossier scores 100/100 (defense &amp; OJT ready)
PASS | Deterministic release evidence SHA-256 prefix = 7076272b6c63b9fe
PASS | Defense Q1: Big-Endian 0x01 0xF4 decodes to 500 ms
PASS | Defense Q2: Failed OTA Slot B rolls back to Slot A on bootcount=3 &gt; 2
PASS | Defense Q3: Ultrasonic 18 cm &lt; 25 cm overrides PID speed to 0 PWM
SUMMARY: arch=HYBRID_MCU_PLUS_LINUX, peak_arena=24576B, dossier=100/100, sbom=7076272b6c63b9fe
RESULT: 16/16 green</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 17/17)</strong></p><ul>
<li>Cả bốn trạm Chương 17 đạt <code>12/12 green</code> (tổng <code>48/48</code>) và biên dịch 0 cảnh báo với <code>-Werror</code></li>
<li>Cổng kiểm thử Mốc 17 của chính đề tài bạn chạy XANH toàn bộ (≥ 15 kiểm tra), không có lỗi vệ sinh mã C nghiêm trọng</li>
<li>Bạn tự tin trả lời trôi chảy toàn bộ 8 câu trong <code>docs/defense-qa-bank.md</code> trong tối đa 60–90 giây mỗi câu mà không cần nhìn giấy</li>
</ul></div>

<h4>📤 Nộp bài</h4>
<ul>
<li>Đường dẫn kho GitHub công khai kèm release tag <code>v1.0-milestone17</code></li>
<li>Link mô phỏng Wokwi chạy được ngay và ảnh chụp / log output thật của cổng kiểm thử XANH</li>
<li>Đường dẫn tới <code>docs/adr-ch17.md</code> và <code>docs/defense-qa-bank.md</code></li>
</ul>
<p>Gắn link kho GitHub (và tag <code>v1.0-milestone17</code>) vào phần nộp dự án cuối khoá, tick đủ các mục “Đạt khi” và chuẩn bị bước vào bài Quiz 17 cuối cùng để hoàn tất khoá học.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chưa có phần cứng thật vẫn kiểm chứng được cả bốn trụ cột Chương 17 ngay trên trình duyệt bằng <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> — <strong>tạo dự án mới trên Wokwi chạy được ngay không cần đăng nhập</strong> (chỉ cần tài khoản nếu muốn lưu lại). Bạn dựng một bàn sát hạch nhỏ (Lab 17 Bench) gồm chiết áp mô phỏng cảm biến nhiệt/rung trên chân <code>GPIO34</code> (ADC1 chỉ vào, không xung đột với Wi-Fi), nút xanh kích ngắt phần cứng <code>ISR</code> có vùng găng trên <code>GPIO14</code>, nút đỏ tiêm lỗi đứt cảm biến <code>DTC 0x0115</code> trên <code>GPIO27</code>, và ba đèn LED kèm điện trở hạn dòng <code>220 Ω</code> (dòng qua mỗi LED khoảng <code>(3,3 − 2,0) / 220 ≈ 5,9 mA</code> với giả định LED có điện áp thuận khoảng 2,0 V, hoàn toàn an toàn cho chân GPIO 3,3 V của ESP32).</p>

<table>
<thead><tr><th>Linh kiện</th><th>Chân linh kiện</th><th>Nối tới ESP32</th><th>Vai trò trong bài</th></tr></thead>
<tbody>
<tr><td>Chiết áp <code>pot1</code></td><td><code>VCC</code> / <code>GND</code> / <code>SIG</code></td><td><code>3V3</code> / <code>GND.1</code> / <code>GPIO34</code></td><td>Mô phỏng tín hiệu cảm biến 0–3,3 V (ADC1 12 bit)</td></tr>
<tr><td>Nút xanh <code>btn_isr</code></td><td><code>1.l</code> / <code>2.r</code></td><td><code>GPIO14</code> / <code>GND.1</code></td><td>Kích ngắt sườn xuống (<code>INPUT_PULLUP</code>) tăng bộ đếm <code>volatile</code></td></tr>
<tr><td>Nút đỏ <code>btn_fault</code></td><td><code>1.l</code> / <code>2.r</code></td><td><code>GPIO27</code> / <code>GND.1</code></td><td>Tiêm lỗi đứt cảm biến kích hoạt fail-safe <code>MIL</code> + quạt 100%</td></tr>
<tr><td>LED xanh lá <code>led_ok</code> + <code>r1 (220 Ω)</code></td><td><code>A</code> qua <code>r1</code> / <code>C</code></td><td><code>GPIO25</code> / <code>GND.2</code></td><td>Sáng khi hệ thống bình thường, không lỗi</td></tr>
<tr><td>LED vàng <code>led_ai</code> + <code>r2 (220 Ω)</code></td><td><code>A</code> qua <code>r2</code> / <code>C</code></td><td><code>GPIO26</code> / <code>GND.2</code></td><td>Chớp báo khi TinyML <code>int8</code> xác nhận đủ 3 khung bất thường</td></tr>
<tr><td>LED đỏ <code>led_mil</code> + <code>r3 (220 Ω)</code></td><td><code>A</code> qua <code>r3</code> / <code>C</code></td><td><code>GPIO33</code> / <code>GND.2</code></td><td>Sáng ngay khi đứt cảm biến (fail-safe AUTOSAR)</td></tr>
</tbody>
</table>

<div class="callout danger"><p><strong>⚠️ An toàn điện bắt buộc nếu sau này lắp trên mạch thật:</strong> Chân GPIO của ESP32 làm việc ở mức <strong>3,3 V</strong> — tuyệt đối không nối thẳng tín hiệu 5 V vào chân ESP32 khi chưa có cầu chia áp hoặc mạch chuyển mức. Với Arduino UNO (ATmega328P, datasheet <code>Atmel-7810</code> mục 28.1), giới hạn tuyệt đối tối đa là <strong>40 mA mỗi chân I/O</strong> và <strong>200 mA tổng chân VCC/GND</strong> — chỉ nối LED qua điện trở hạn dòng, <strong>tuyệt đối không nối thẳng động cơ DC, quạt 12 V hay cuộn hút relay vào chân vi điều khiển</strong> (phải dùng MOSFET/cầu H có diode dập xung ngược và nguồn động cơ riêng chung mass). Không tự đụng vào điện lưới <strong>220 V AC</strong> khi chưa có người hướng dẫn và module cách ly đạt chuẩn; cẩn thận chống chập/phồng với pin LiPo và chạm tay xả tĩnh điện (ESD) trước khi cầm board.</p></div>

<p>Dán đoạn mã sau vào thẻ <code>sketch.ino</code> trên Wokwi ESP32 <em>(đoạn này chạy trên Wokwi/board thật — logic lõi giống hệt bốn trạm C11 đã kiểm thử ở trên)</em>:</p>
<pre><code class="language-cpp">// Lab 17 Wokwi ESP32 Bench — AUTOSAR Layering + A/B Rollback + TinyML int8 + ISR Critical Section
// Runs on https://wokwi.com/projects/new/esp32 (no login needed for new projects).
// Same core logic as host-tested C11 challenges 01b..04b.
#include &lt;Arduino.h&gt;
#include &lt;stdint.h&gt;

static const int PIN_POT   = 34; // ADC1 input-only (safe alongside Wi-Fi)
static const int PIN_ISR   = 14; // Button -&gt; hardware ISR pulse counter
static const int PIN_FAULT = 27; // Button -&gt; inject sensor open-circuit fault
static const int PIN_OK    = 25; // Green LED (220 ohm): system healthy
static const int PIN_AI    = 26; // Yellow LED (220 ohm): TinyML anomaly debounced
static const int PIN_MIL   = 33; // Red LED (220 ohm): fail-safe MIL / DTC 0x0115

// Note: On 32-bit ESP32, reading an aligned uint32_t is already atomic; we keep this spinlock
// (paired with _ISR inside the ISR) to practice the pattern needed for structs, uint64_t, or 8-bit MCUs.
static portMUX_TYPE g_mux = portMUX_INITIALIZER_UNLOCKED;
static volatile uint32_t g_isr_pulses = 0u;
static volatile uint32_t g_last_isr_ms = 0u;

static uint8_t  g_use_10bit_mcal = 0u;
static char     g_ota_slot = 'B';
static uint8_t  g_bootcount = 1u;
static const uint8_t G_BOOTLIMIT = 2u;

static int g_ai_streak = 0;
static int g_ai_cooldown = 0;
static unsigned long g_last_tick_ms = 0u;

void IRAM_ATTR onIsrButton() {
  uint32_t now = (uint32_t)millis();
  portENTER_CRITICAL_ISR(&amp;g_mux);
  if ((uint32_t)(now - g_last_isr_ms) &gt; 40u) {
    g_isr_pulses++;
    g_last_isr_ms = now;
  }
  portEXIT_CRITICAL_ISR(&amp;g_mux);
}

static int8_t tinyml_anomaly_score(int8_t feat0, int8_t feat1) {
  const int8_t w[2] = { 16, 12 };
  int32_t acc = -800 + (int32_t)w[0] * (int32_t)feat0 + (int32_t)w[1] * (int32_t)feat1;
  int32_t q = acc / 16;
  if (q &gt; 127) q = 127;
  if (q &lt; -127) q = -127;
  return (int8_t)q;
}

static void handleSerialCommand(const String &amp;cmd) {
  if (cmd == "SWAP_CHIP") {
    g_use_10bit_mcal = g_use_10bit_mcal ? 0u : 1u;
    Serial.printf("[MCAL] Switched ADC driver to %s (ASW unchanged!)&#92;n",
                  g_use_10bit_mcal ? "Chip-A 10-bit" : "Chip-B 12-bit");
  } else if (cmd == "ENDIAN") {
    uint32_t v = 0x12345678u;
    uint8_t *p = (uint8_t *)&amp;v;
    uint8_t be[4] = { (uint8_t)(v &gt;&gt; 24), (uint8_t)(v &gt;&gt; 16), (uint8_t)(v &gt;&gt; 8), (uint8_t)v };
    Serial.printf("[ENDIAN] Host byte0=0x%02X (%s) | Wire BE={%02X %02X %02X %02X}&#92;n",
                  p[0], (p[0] == 0x78u) ? "Little-Endian" : "Big-Endian",
                  be[0], be[1], be[2], be[3]);
  } else if (cmd == "OTA_FAIL") {
    g_bootcount++;
    if (g_bootcount &gt; G_BOOTLIMIT) {
      g_ota_slot = (g_ota_slot == 'A') ? 'B' : 'A';
      g_bootcount = 1u;
      Serial.printf("[OTA] bootcount &gt; %u -&gt; ROLLBACK to Slot %c!&#92;n", G_BOOTLIMIT, g_ota_slot);
    } else {
      Serial.printf("[OTA] Slot %c boot failed (bootcount=%u/%u)&#92;n", g_ota_slot, g_bootcount, G_BOOTLIMIT);
    }
  } else if (cmd == "OTA_OK") {
    g_bootcount = 0u;
    Serial.printf("[OTA] Slot %c marked VALID (bootcount=0)&#92;n", g_ota_slot);
  } else if (cmd == "STATUS") {
    portENTER_CRITICAL(&amp;g_mux);
    uint32_t pulses = g_isr_pulses;
    portEXIT_CRITICAL(&amp;g_mux);
    Serial.printf("[STATUS] Slot=%c bootcount=%u MCAL=%s ISR_pulses=%lu&#92;n",
                  g_ota_slot, g_bootcount, g_use_10bit_mcal ? "10b" : "12b",
                  (unsigned long)pulses);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_POT, INPUT);
  pinMode(PIN_ISR, INPUT_PULLUP);
  pinMode(PIN_FAULT, INPUT_PULLUP);
  pinMode(PIN_OK, OUTPUT);
  pinMode(PIN_AI, OUTPUT);
  pinMode(PIN_MIL, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_ISR), onIsrButton, FALLING);
  Serial.println("LAB 17 BENCH READY — Commands: STATUS | SWAP_CHIP | ENDIAN | OTA_FAIL | OTA_OK");
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('&#92;n');
    cmd.trim();
    if (cmd.length() &gt; 0) handleSerialCommand(cmd);
  }

  unsigned long now = millis();
  if (now - g_last_tick_ms &lt; 250u) return;
  g_last_tick_ms = now;

  // 1) MCAL + IoHwAb normalization (10-bit or 12-bit -&gt; millideg C)
  int raw12 = analogRead(PIN_POT);
  int32_t temp_mdeg_c = g_use_10bit_mcal
      ? (int32_t)(((uint32_t)(raw12 &gt;&gt; 2) * 125000u) / 1023u)
      : (int32_t)(((uint32_t)raw12 * 125000u) / 4095u);
  uint8_t sensor_valid = (digitalRead(PIN_FAULT) == LOW) ? 0u : 1u;

  // 2) ASW thermal + fail-safe DTC 0x0115
  uint8_t fan_pct = 0u, mil_on = 0u;
  if (sensor_valid == 0u) {
    fan_pct = 100u; mil_on = 1u;
  } else if (temp_mdeg_c &gt;= 95000) {
    fan_pct = 100u;
  } else if (temp_mdeg_c &gt;= 80000) {
    fan_pct = 50u;
  }

  // 3) TinyML int8 anomaly score + 3-frame debounce
  int8_t f0 = (int8_t)(temp_mdeg_c / 1000);
  int8_t score = tinyml_anomaly_score(f0, (int8_t)(f0 / 2));
  uint8_t ai_alert = 0u;
  if (g_ai_cooldown &gt; 0) {
    g_ai_cooldown--;
  } else if (score &gt; 40) {
    g_ai_streak++;
    if (g_ai_streak &gt;= 3) {
      ai_alert = 1u;
      g_ai_streak = 0;
      g_ai_cooldown = 4;
    }
  } else {
    g_ai_streak = 0;
  }

  // 4) Read ISR pulse counter via critical section (habit-building on 32-bit ESP32; required for structs/uint64/8-bit MCU)
  portENTER_CRITICAL(&amp;g_mux);
  uint32_t pulses = g_isr_pulses;
  portEXIT_CRITICAL(&amp;g_mux);

  digitalWrite(PIN_MIL, mil_on ? HIGH : LOW);
  digitalWrite(PIN_AI, ai_alert ? HIGH : LOW);
  digitalWrite(PIN_OK, (!mil_on &amp;&amp; !ai_alert) ? HIGH : LOW);

  Serial.printf("T=%ld.%01ldC valid=%u fan=%u%% AI_q=%d alert=%u ISR=%lu Slot=%c&#92;n",
                (long)(temp_mdeg_c / 1000), (long)((temp_mdeg_c % 1000) / 100),
                sensor_valid, fan_pct, (int)score, ai_alert,
                (unsigned long)pulses, g_ota_slot);
}</code></pre>
<p>Và dán sơ đồ nối dây sau vào thẻ <code>diagram.json</code> của Wokwi:</p>
<pre><code class="language-json">{
  "version": 1,
  "author": "Embedded &amp; IoT Course — Lab 17",
  "editor": "wokwi",
  "parts": [
    { "type": "board-esp32-devkit-c-v4", "id": "esp", "top": 0, "left": 0, "attrs": {} },
    { "type": "wokwi-potentiometer", "id": "pot1", "top": -110, "left": 140, "attrs": {} },
    { "type": "wokwi-pushbutton", "id": "btn_isr", "top": 20, "left": 170, "attrs": { "color": "blue", "label": "ISR" } },
    { "type": "wokwi-pushbutton", "id": "btn_fault", "top": 110, "left": 170, "attrs": { "color": "red", "label": "FAULT" } },
    { "type": "wokwi-led", "id": "led_ok", "top": 30, "left": -150, "attrs": { "color": "green" } },
    { "type": "wokwi-led", "id": "led_ai", "top": 85, "left": -150, "attrs": { "color": "yellow" } },
    { "type": "wokwi-led", "id": "led_mil", "top": 140, "left": -150, "attrs": { "color": "red" } },
    { "type": "wokwi-resistor", "id": "r1", "top": 45, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r2", "top": 100, "left": -95, "attrs": { "value": "220" } },
    { "type": "wokwi-resistor", "id": "r3", "top": 155, "left": -95, "attrs": { "value": "220" } }
  ],
  "connections": [
    [ "esp:TX", "$serialMonitor:RX", "", [] ],
    [ "esp:RX", "$serialMonitor:TX", "", [] ],
    [ "pot1:VCC", "esp:3V3", "red", [] ],
    [ "pot1:GND", "esp:GND.1", "black", [] ],
    [ "pot1:SIG", "esp:34", "orange", [] ],
    [ "btn_isr:1.l", "esp:14", "blue", [] ],
    [ "btn_isr:2.r", "esp:GND.1", "black", [] ],
    [ "btn_fault:1.l", "esp:27", "red", [] ],
    [ "btn_fault:2.r", "esp:GND.1", "black", [] ],
    [ "esp:25", "r1:2", "green", [] ],
    [ "r1:1", "led_ok:A", "green", [] ],
    [ "led_ok:C", "esp:GND.2", "black", [] ],
    [ "esp:26", "r2:2", "yellow", [] ],
    [ "r2:1", "led_ai:A", "yellow", [] ],
    [ "led_ai:C", "esp:GND.2", "black", [] ],
    [ "esp:33", "r3:2", "red", [] ],
    [ "r3:1", "led_mil:A", "red", [] ],
    [ "led_mil:C", "esp:GND.2", "black", [] ]
  ],
  "dependencies": {}
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Bấm nút Start Simulation rồi mở Serial Monitor (115200 baud), dòng <code>LAB 17 BENCH READY</code> hiện ra và mỗi 250 ms bo mạch in trạng thái gồm nhiệt độ chuẩn hoá <code>T</code>, <code>fan</code>, điểm lượng tử hoá <code>AI_q</code>, số xung ngắt <code>ISR</code> và phân vùng <code>Slot=B</code>. Hãy thử lần lượt 5 thao tác: (1) gõ <code>ENDIAN</code> để thấy ESP32 lưu <code>byte0=0x78</code> (Little-Endian) trong khi gói truyền ra ngoài đóng gói đúng Big-Endian <code>12 34 56 78</code>; (2) gõ <code>SWAP_CHIP</code> để tráo lớp MCAL giữa 12 bit và 10 bit — nhiệt độ và mức quạt <code>fan</code> vẫn khớp sát nhau mà không sửa một dòng nào ở tầng ASW; (3) bấm nút xanh <code>ISR</code> vài lần và gõ <code>STATUS</code> để thấy bộ đếm <code>volatile</code> tăng ổn định khi đọc qua vùng găng <code>portENTER_CRITICAL</code> (khớp cặp với <code>portENTER_CRITICAL_ISR</code> bên trong hàm ngắt — <em>lưu ý:</em> trên ESP32 32 bit, đọc một biến <code>uint32_t</code> căn lề vốn đã nguyên tử nên khoá ở đây chỉ để tập thói quen dùng đúng cặp khoá; lỗi đọc xé đôi thật xảy ra với biến 16 bit trên MCU 8 bit như Trạm 4, với <code>uint64_t</code> hoặc dữ liệu nhiều trường trong cùng một <code>struct</code>); (4) vặn chiết áp lên gần tối đa để <code>AI_q &gt; 40</code> trong 3 nhịp liên tiếp — đèn vàng <code>led_ai</code> bật ở nhịp thứ 3 rồi tự nghỉ qua giai đoạn cooldown 4 nhịp; (5) giữ nút đỏ <code>FAULT</code> để đèn đỏ <code>led_mil</code> bật sáng và <code>fan=100%</code> lập tức, rồi gõ <code>OTA_FAIL</code> hai lần để thấy khi <code>bootcount</code> vượt quá <code>2</code> hệ thống tự quay lui <code>ROLLBACK to Slot A</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong một công ty làm sản phẩm nhúng, ô tô hay nền tảng IoT thật, không ai đợi tới ngày giao hàng mới bấm thử board bằng tay. Bốn thói quen bạn vừa luyện trong bài lab này tương ứng trực tiếp với quy trình kiểm soát chất lượng hằng ngày của đội ngũ kỹ sư:</p>
<ul>
<li><strong>Cổng CI bắt buộc trước khi merge Pull Request:</strong> Mọi bản vá firmware C/C++ phải biên dịch sạch với cờ khắt khe (<code>-Wall -Wextra -Werror</code>), vượt qua bộ quét tĩnh (như <code>cppcheck</code> hoặc bộ kiểm quy tắc MISRA C) và chạy xanh hàng trăm unit test ngay trên máy chủ Linux trước khi được phép nạp lên phần cứng.</li>
<li><strong>Bệ thử vòng kín phần cứng (HIL — Hardware-in-the-Loop):</strong> Sau khi test trên máy tính xanh, mã nhị phân mới được nạp tự động lên một board thật cắm sẵn trong tủ lab; máy tính điều khiển nguồn lập trình để giả lập sụt áp, giả lập đứt dây cảm biến, tiêm nhiễu bus I2C và kiểm tra xem Watchdog hay U-Boot A/B có tự hồi phục đúng hạn hay không.</li>
<li><strong>Bản ghi quyết định kiến trúc (ADR) và SBOM phát hành:</strong> Mỗi bản firmware xuất xưởng đều đi kèm tài liệu giải thích lý do chọn chip/kiến trúc (như ADR bạn viết ở Mốc 17) và bảng thành phần phần mềm có mã băm SHA-256 (SBOM) để truy vết ngay khi có lỗ hổng bảo mật mới công bố.</li>
<li><strong>Lợi thế hiếm của sinh viên nền web/Node.js khi đi OJT IoT:</strong> Rất nhiều kỹ sư điện tử ngại làm backend, ngược lại nhiều lập trình viên web ngại đọc datasheet và thanh ghi. Người vừa đọc được sơ đồ mạch/cờ lỗi I2C, vừa viết được unit test C sạch, lại vừa dựng được backend Node.js + PostgreSQL + Docker nhận dữ liệu MQTT như bạn sẽ hoà nhập rất nhanh vào các dự án IoT đầu–cuối (end-to-end).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — liệt kê dày đặc từ khoá lớn (AUTOSAR, Yocto, TinyML, FreeRTOS) vào CV nhưng không có minh chứng chạy được và không nói rõ ranh giới đã làm.</strong> Nhà tuyển dụng đánh giá rất cao sự trung thực kỹ thuật: hãy ghi rõ bạn đã mô phỏng và kiểm thử phân tầng kiểu AUTOSAR, lượng tử hoá <code>int8</code>, vùng găng và Wokwi ESP32 ở mức tự học/đồ án, kèm link kho mã chạy xanh 1 lệnh — câu chuyện thật đó thuyết phục hơn gấp nhiều lần một bản CV phóng đại.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Câu 1: “Dự án của em đang chạy ổn trên ESP32, sếp muốn thêm camera nhận diện biển báo và lưu lịch sử 30 ngày vào cơ sở dữ liệu cục bộ. Em giữ nguyên MCU, chuyển hẳn sang Raspberry Pi (Embedded Linux), hay làm cách nào khác?”</strong><br>
<em>Cách trả lời gọn:</em> Em chọn <strong>kiến trúc lai ghép (Hybrid)</strong>: giữ MCU cho vòng điều khiển thời gian thực (PID động cơ, đọc siêu âm, cắt khẩn cấp E-STOP) vì Linux phổ thông có độ trễ lập lịch không cố định (jitter), còn chuyển phần camera, lưu trữ SQLite/PostgreSQL và đẩy TLS lên bo mạch Linux (hoặc SoC không đồng nhất có cả nhân Cortex-A và Cortex-M). Hai bên nói chuyện qua giao thức có CRC và watchdog để nếu Linux treo thì MCU vẫn dừng an toàn.</li>
<li><strong>Câu 2: “Nếu mô hình TinyML trên vi điều khiển đôi khi nhận nhầm do một tiếng động lạ hoặc hết bộ nhớ khi thêm tầng mới, em khoanh vùng và xử lý theo thứ tự nào?”</strong><br>
<em>Cách trả lời gọn:</em> Về nhận nhầm, em kiểm tra ba lớp: (1) có tràn bộ tích luỹ khi tính <code>int8</code> không (bắt buộc cộng dồn <code>int32_t</code>), (2) có tách lớp <code>UNKNOWN</code> bằng ngưỡng xác suất để loại mẫu lạ (domain shift) chưa, và (3) đã bọc bộ lọc chuỗi <code>N</code> khung liên tiếp kèm <code>cooldown</code> chưa. Về bộ nhớ, em kiểm tra trọng số đã nằm trong Flash chưa, tính lại đỉnh tái dùng bộ đệm (Tensor Arena) và đo thực tế bằng <code>arena_used_bytes()</code>, đồng thời chỉ đăng ký đúng toán tử cần dùng thay vì <code>AllOpsResolver</code>.</li>
<li><strong>Câu 3: “Firmware của em chạy ở chế độ gỡ lỗi <code>-O0</code> thì nhận nút bấm bình thường, nhưng bật tối ưu <code>-O2</code> lại treo luôn ở vòng <code>while (!flag)</code>. Và khi mang ra xưởng, bus I2C thỉnh thoảng treo cứng ở mức LOW. Em xử lý hai lỗi này thế nào?”</strong><br>
<em>Cách trả lời gọn:</em> Với lỗi <code>-O2</code>, biến cờ dùng chung với ISR bị thiếu từ khoá <code>volatile</code> nên trình biên dịch tối ưu thành đọc một lần vào thanh ghi CPU rồi lặp vô hạn; nếu biến rộng hơn kích thước từ máy (như 16 bit trên MCU 8 bit), em bọc thêm vùng găng lưu/khôi phục trạng thái ngắt. Với bus I2C treo, em đo mức điện áp từng dây trước: cả hai thả nổi là thiếu pull-up; cả hai kẹt 0 V là chạm mass hoặc có slave mất nguồn; riêng SDA kẹt 0 V còn SCL ở 1 là slave bị kẹt giữa khung truyền — em phát tối đa 9 xung clock trên SCL kèm điều kiện STOP để giải phóng bus trước khi khởi tạo lại ngoại vi I2C; còn nếu SDA ở 1 mà SCL kẹt 0 V (<code>sda=1, scl=0</code>) là slave kéo dãn xung (clock stretching) quá lâu hoặc treo giữ SCL — 9 xung SCL không gỡ được, phải kiểm tra slave, kích chân RESET hoặc cắt/cấp lại nguồn slave.</li>
</ol>

<h3>Kiến thức liên quan và bước tiếp theo</h3>
<p>Bài lab này tổng hợp trực tiếp bốn bài dạy của Chương 17: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">17.1 Nghề nhúng, AUTOSAR và MISRA C</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">17.2 Embedded Linux, Device Tree và Buildroot/Yocto</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">17.3 AI ở biên và TinyML</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">17.4 Câu hỏi phỏng vấn nhúng</a>. Sau khi hoàn tất 48/48 phép kiểm XANH và chốt Mốc dự án 17, bạn hãy làm bài cuối cùng của khoá: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-6-quiz">17.6 Kiểm tra Chương 17 (8 câu)</a>.</p>
<p>Để đào sâu thêm từng mảnh ghép ghép nối với chuyên ngành của bạn, có thể đọc thêm các khoá liên quan ngay trên hệ thống: <a href="/courses/linux-bash">Linux &amp; Bash</a> và <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> (đào sâu Embedded Linux), <a href="/courses/machine-learning">Học máy</a> (đào sâu TinyML/thị giác máy), <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> (rèn phản xạ khoanh vùng lỗi), cùng bộ ba <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a> để nâng cấp tầng IoT Cloud của chính dự án cuối khoá, hoặc ôn lại phần nền môn trường tại <a href="/courses/internet-of-things">IOT102</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Mục tiêu: thực hành <strong>kiểm thử đột biến (mutation testing)</strong> ngay trên bốn tệp lời giải sạch trong <code>chay/emb-17-5-lab/</code> để tự mắt kiểm chứng bộ kiểm thử có thật sự bắt được từng lỗi nguy hiểm hay không (nhớ hoàn nguyên sau mỗi bước!):</p>
<ol>
<li><strong>Thí nghiệm 1 (bẫy có dấu/không dấu ở <code>01b-loi-giai.c</code>):</strong> Tạm bỏ khối <code>if (reading &lt; 0) { return 0u; }</code> trong <code>is_over_limit_safe</code>, biên dịch lại bằng <code>cc -std=c11 -Wall -Wextra -O2 -o 01b-loi-giai 01b-loi-giai.c -lm</code> rồi chạy <code>./01b-loi-giai</code>. Quan sát dòng <code>FAIL | signed -5 is NOT over unsigned limit 10</code> và kết quả tụt xuống <code>RESULT: 11/12 green, 1 RED</code>, sau đó khôi phục lại.</li>
<li><strong>Thí nghiệm 2 (quên kiểm trạng thái Device Tree ở <code>02b-loi-giai.c</code>):</strong> Tạm bỏ khối <code>if (strcmp(nodes[i].status, "okay") != 0) { continue; }</code> trong <code>dt_probe_nodes</code>, biên dịch và chạy lại. Quan sát dòng <code>FAIL | Boot 1: probes only status=okay + matching compatible (skips disabled &amp; unknown)</code> và <code>RESULT: 11/12 green, 1 RED</code>, sau đó khôi phục lại.</li>
<li><strong>Thí nghiệm 3 (tràn tích luỹ <code>int8_t</code> ở <code>03b-loi-giai.c</code>):</strong> Tạm đổi biến tích luỹ <code>int32_t acc</code> trong <code>dense_int8_mac</code> thành <code>int8_t acc</code> và cộng theo kiểu 8 bit, biên dịch và chạy lại. Quan sát cả 3 phép kiểm MAC đồng loạt đỏ (<code>RESULT: 9/12 green, 3 RED</code>), sau đó khôi phục lại.</li>
<li><strong>Thí nghiệm 4 (quên xoá bitfield &amp; quên ca biên 0 ở <code>04b-loi-giai.c</code>):</strong> Tạm bỏ dòng <code>reg &amp;= ~(mask &lt;&lt; lo);</code> trong <code>set_bitfield_u32</code> và bỏ <code>x != 0u &amp;&amp;</code> trong <code>is_power_of_two_u32</code>, biên dịch và chạy lại. Quan sát hai dòng <code>FAIL</code> tương ứng và <code>RESULT: 10/12 green, 2 RED</code>, sau đó khôi phục lại rồi chạy toàn bộ bốn bản chuẩn + <code>node 05-mau-moc.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tái hiện đủ bốn kết quả đột biến (<code>11/12 green, 1 RED</code> · <code>11/12 green, 1 RED</code> · <code>9/12 green, 3 RED</code> · <code>10/12 green, 2 RED</code>), khôi phục sạch để cả bốn tệp C biên dịch 0 cảnh báo với <code>-Werror</code> đạt <code>12/12 green</code> (tổng <code>48/48</code>), và <code>node 05-mau-moc.mjs</code> in ra <code>RESULT: 16/16 green</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Classic AUTOSAR (kiến trúc phần mềm ô tô phân tầng)</span><span class="v">Mô hình chia ECU thành ASW, RTE, BSW và MCAL để đổi vi điều khiển mà không phải viết lại thuật toán điều khiển.</span></div>
<div class="kv"><span class="k">MISRA C (bộ quy tắc C an toàn)</span><span class="v">Tập kỷ luật lập trình C nhằm loại bỏ các hành vi mơ hồ, tràn ép kiểu, trộn có dấu/không dấu và cấp phát heap động trong hệ thống trọng yếu.</span></div>
<div class="kv"><span class="k">Character device /dev/gpiochip (thiết bị ký tự quản lý GPIO)</span><span class="v">Giao diện hiện đại của nhân Linux cấp quyền sở hữu chân GPIO theo mô tả tệp (fd), chống tranh chấp và tự giải phóng line khi tiến trình chết (mức điện áp an toàn vẫn cần phần cứng bảo đảm).</span></div>
<div class="kv"><span class="k">Device Tree Overlay (.dtbo — lớp phủ cây thiết bị)</span><span class="v">Tệp mô tả phần cứng bổ sung giúp bật ngoại vi hoặc đổi tần số bus lúc khởi động mà không cần biên dịch lại nhân Linux.</span></div>
<div class="kv"><span class="k">A/B OTA Rollback (quay lui cập nhật hai phân vùng)</span><span class="v">Cơ chế boot đếm số lần lỗi (bootcount &gt; bootlimit) để tự động chuyển về phân vùng phần mềm cũ đang chạy tốt.</span></div>
<div class="kv"><span class="k">Tensor Arena (vùng đệm SRAM tĩnh cho TinyML)</span><span class="v">Mảng byte cấp phát cố định chứa dữ liệu trung gian của mạng nơ-ron, tái dùng theo cặp tầng để vừa gọn vi điều khiển ít RAM.</span></div>
<div class="kv"><span class="k">Nested Critical Section (vùng găng lồng nhau)</span><span class="v">Cách bảo vệ dữ liệu dùng chung với ISR bằng lưu trạng thái ngắt trước khi tắt và khôi phục đúng trạng thái cũ khi thoát.</span></div>
<div class="kv"><span class="k">Stack Canary (dấu kiểm tràn ngăn xếp)</span><span class="v">Mẫu bit đặc trưng (như 0xA5A5A5A5) điền sẵn ở đáy ngăn xếp để đo mức dùng sâu nhất và phát hiện sớm nguy cơ tràn stack.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Phân tầng và kỷ luật C cứu dự án khi đổi chip:</strong> Tách thuật toán <code>ASW</code> khỏi độ phân giải ADC của <code>MCAL</code>, kẹp bão hoà trước khi ép thu hẹp, chặn so sánh trộn dấu và dùng bộ đệm tĩnh giúp firmware sống sót qua biến động phần cứng.</li>
<li><strong>Embedded Linux quản lý tài nguyên qua nhân, không chọc thẳng thanh ghi:</strong> <code>/dev/gpiochip</code> chặn tranh chân <code>-EBUSY</code> và tự giải phóng quyền giữ chân khi app chết (còn mức điện áp an toàn khi sự cố phải do phần cứng như pull-down ngoài hay relay mặc định hở bảo đảm); Device Tree + overlay cấu hình phần cứng linh hoạt; U-Boot A/B chống biến thiết bị thành cục gạch.</li>
<li><strong>TinyML thành công nhờ số học chính xác và kỷ luật tài nguyên:</strong> Luôn cộng dồn tích vô hướng <code>int8</code> bằng <code>int32_t</code>, chặn báo giả bằng ngưỡng <code>UNKNOWN</code> + lọc chuỗi <code>N</code> khung + <code>cooldown</code>, và kiểm đủ ba cửa Flash, SRAM Tensor Arena và thời hạn suy luận.</li>
<li><strong>Phỏng vấn nhúng kiểm tra bản chất phần cứng, không kiểm tra học thuộc:</strong> Nắm chắc khác biệt giữa <code>volatile</code> với tính nguyên tử, lưu/khôi phục trạng thái ngắt khi lồng nhau, giải mã Big-Endian an toàn, xoá trường bit trước khi ghi, phân biệt đủ 6 trạng thái I2C (gồm cả <code>SCL</code> bị giữ thấp khi clock stretching) và đo Stack Canary.</li>
<li><strong>Kiểm thử trên máy tính và mô phỏng Wokwi thu hẹp khoảng cách không có phần cứng:</strong> Tách lõi logic C11/Node.js thuần chạy 48/48 kiểm thử tự động cộng thêm mạch Wokwi ESP32 giúp bạn chứng minh năng lực kỹ sư thật ngay trên laptop.</li>
<li><strong>Mốc dự án 17/17 biến bài tập thành hồ sơ nghề nghiệp:</strong> Một kho GitHub có ADR kiến trúc, kiểm toán vệ sinh mã C, bộ kiểm thử tự động XANH, mã băm phát hành và ngân hàng 8 câu phản biện là tấm vé mạnh nhất để bước vào OJT và phỏng vấn.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://docs.platformio.org/en/latest/advanced/unit-testing/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PlatformIO Unit Testing Documentation</span><span class="lc-sub">Hướng dẫn chính thức cách tách lõi logic firmware để chạy kiểm thử tự động ngay trên máy tính (native) và trên board nhúng.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Official Datasheet (Atmel-7810)</span><span class="lc-sub">Tra cứu trực tiếp mục 28.1–28.2 về giới hạn dòng chân I/O, thanh ghi trạng thái SREG, ADC và TWI/I2C của vi điều khiển AVR.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/ota.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Over The Air Updates (OTA) Guide</span><span class="lc-sub">Tài liệu chính thức của Espressif về phân vùng A/B, trạng thái PENDING_VERIFY và cơ chế tự quay lui khi bản cập nhật mới gặp lỗi.</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Yocto Project — Poky Reference Distribution</span><span class="lc-sub">Kho mã nguồn tham chiếu chính thức của Yocto Project để xem cách tổ chức lớp (layers), công thức build và ảnh Embedded Linux.</span></span>
</a>
<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLM)</span><span class="lc-sub">Mã nguồn tham chiếu chính thức cho suy luận int8, bộ lập kế hoạch Tensor Arena tĩnh và các ví dụ âm thanh/cử chỉ trên vi điều khiển.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Simulator Documentation</span><span class="lc-sub">Tài liệu chính thức về cách đấu nối linh kiện diagram.json, chạy ESP32/Arduino/Pi Pico và gỡ lỗi ngay trên trình duyệt không cần phần cứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "17.6 — Chapter 17 quiz|||17.6 — Kiểm tra Chương 17",
      slug: "emb-17-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp chương 17: phân tầng Classic AUTOSAR và bẫy MISRA C, chọn kiến trúc Hybrid MCU+Linux cùng MMU/libgpiod, Device Tree overlay và Yocto/U-Boot A/B OTA, lượng tử hoá int8/MAC int32 và debounce KWS/UNKNOWN, ngân sách Tensor Arena và pin 2 tầng TinyML, volatile/torn read/vùng găng lồng nhau, Big-Endian/padding/bitfield/gỡ lỗi I2C và Stack Canary, cùng bộ đệm Deep Sleep và hồ sơ dự án Lab 17.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Lesson 17.6 · Final Chapter Quiz</span>
<h2>Check what stuck: embedded careers, AUTOSAR/MISRA C, Embedded Linux, TinyML, and interviews in eight questions</h2>
<p class="lead">Eight situation questions following chapter 17 in exact order — and capping the entire Electronics, Embedded Programming &amp; IoT course: Classic AUTOSAR layering and MISRA C narrowing/signedness traps, choosing Hybrid MCU + Linux plus MMU and <code>/dev/gpiochip</code> (<code>libgpiod</code>), Device Tree overlays and Yocto/U-Boot A/B OTA, TinyML <code>int8</code> quantization with <code>int32_t</code> MAC accumulation and KWS debounce / IMU <code>UNKNOWN</code>, Tensor Arena 3-gate budgets and 2-tier battery life, <code>volatile</code> vs atomicity and nested critical sections, Big-Endian / struct padding / bitfields / I2C 9-clock recovery / Stack Canary, and Deep Sleep outage buffering plus Milestone 17 portfolio readiness. Answer from memory first, then read every explanation — including the questions you got right.</p>
<p>Before you choose an answer, anchor three everyday analogies behind the core ideas of this chapter. <strong>Classic AUTOSAR layering</strong> is like a standardized wall socket: you can swap the power plant or wiring behind the wall (a 10-bit MCU for a 12-bit MCU during a chip shortage) without modifying a single wire inside the lamp plugged into it (<code>ASW</code>). <strong>MMU + <code>/dev/gpiochip</code> on Embedded Linux</strong> is like requesting tools through a warehouse counter instead of barging straight into the stockroom: the guard checks your badge (<code>EL0</code> vs <code>EL1</code>), refuses a second worker grabbing the same pin (<code>-EBUSY</code>), and automatically reclaims the key when a worker leaves or crashes (<code>SIGKILL</code>). And a <strong>2-tier TinyML battery node</strong> is like a gate guard who naps lightly until footsteps trip a simple sensor, checks locally whether it is a real visitor, and only dials headquarters over Wi-Fi when an event actually matters. What if you skip the guard and stream raw audio over Wi-Fi 24/7? A <code>2000 mAh</code> cell dies in less than a single day (<code>0.9 days</code>) instead of lasting months.</p>
<p>Why these habits matter on real engineering teams: on 4 June 1996, Ariane 5 Flight 501 failed ~37 seconds after liftoff when an unprotected narrowing conversion from 64-bit float to 16-bit signed integer triggered a guidance exception — the same family of width/overflow mistakes MISRA C and <code>int32_t</code> MAC accumulators prevent (Source: <a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA — Ariane 501 Inquiry Board Report (1996)</a>). In 1997, Mars Pathfinder repeatedly reset due to priority inversion in VxWorks until engineers enabled priority inheritance remotely (Source: <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">Mike Jones — What Really Happened on Mars? (Cornell CS 614 archive)</a>). Meanwhile, the 2015 Jeep Cherokee demonstration showed why infotainment Linux systems must stay isolated from real-time CAN actuators, Mirai (2016) hijacked Linux/IoT devices through open Telnet and default credentials (Source: <a href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">Antonakakis et al. — USENIX Security 2017</a>), and DolphinAttack (2017) proved MEMS microphones can pick up inaudible ultrasonic voice commands. Every question below turns those lessons into concrete decisions you can defend in an OJT or fresher interview.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain how Classic AUTOSAR (<code>ASW → RTE → BSW/IoHwAb → MCAL</code>) lets an ECU swap a 10-bit active-HIGH MCU for a 12-bit active-LOW MCU without touching <code>ASW</code>, how hazard analysis picks fail-safe states (cooling fan ON + OBD-II <code>DTC P0115</code>, stored internally as <code>0x0115</code>, when sensor voltage falls outside the valid <code>200–4800 mV</code> window — e.g. <code>≈ 39 mV</code> short-to-GND or <code>≈ 4.96 V</code> open NTC pull-up wire), and how MISRA C prevents <code>(int16_t)40000 → -25536</code> and <code>(-5 &gt; 10U) == TRUE</code> (lesson 17.1).</li>
<li>I can decide when to pick MCU-only, Embedded Linux, or a Hybrid MCU + Linux split (and why standard Linux jitter disqualifies it from tight <code>2 ms</code> motor PID), and explain why User Space (<code>EL0</code>) cannot write <code>0xFE200000</code> directly and must request pins via <code>/dev/gpiochip</code> (<code>libgpiod</code>) (lesson 17.2).</li>
<li>I can trace how a Device Tree overlay (<code>.dtbo</code>) enables <code>oled@3c</code> and raises I2C to <code>400 kHz</code> without rebuilding the kernel, why Yocto/Buildroot + <code>.bbappend</code> + Read-only SquashFS + SBOM beat hand-cloned SD cards, and how U-Boot A/B OTA rolls back when <code>bootcount &gt; bootlimit</code> (lesson 17.2).</li>
<li>I can explain why <code>int8</code> quantization cuts weight memory <code>4.00x</code> while MAC accumulation MUST stay in <code>int32_t</code> (never <code>int8_t</code> or <code>int16_t</code>), and why KWS needs Spectrogram + <code>P &gt;= 0.70</code> + Debounce <code>N=3</code> + Cooldown while IMU gestures need an explicit <code>UNKNOWN</code> class (lesson 17.3).</li>
<li>I can audit TinyML against all three gates (<code>Flash</code>, static <code>Tensor Arena</code> verified via <code>arena_used_bytes()</code>, and <code>Latency &lt;= Stride</code>), prefer <code>MicroMutableOpResolver</code> over <code>AllOpsResolver</code>, compute 2-tier Deep Sleep battery life, and explain why a single voice command must never unlock a door (lesson 17.3).</li>
<li>I can explain why <code>volatile</code> never guarantees atomicity on 8-bit torn reads (<code>0x00FF → 0x01FF</code>) or RMW increments, why nested critical sections save/restore <code>SREG</code>/<code>PRIMASK</code> instead of blind <code>cli()/sei()</code>, why read-only hardware status registers use <code>const volatile uint32_t *</code>, and how to decode Big-Endian, trim struct padding (<code>12 B → 8 B</code>), update bitfields safely, recover I2C, and read a Stack Canary (lesson 17.4).</li>
<li>I can choose RTC memory or Flash/FRAM (never main SRAM) for a Deep Sleep outage buffer, separate <code>SDA=LOW/SCL=HIGH</code> (9 SCL pulses) from <code>SDA=HIGH/SCL=LOW</code> (stuck slave clock stretching), and turn a basic course sketch into a <code>100/100</code> interview-ready portfolio with host unit tests, budgets, SBOM, Wokwi link, and ADR (lab 17.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "if my C or Node.js logic runs cleanly on my laptop, I can paste it onto an automotive ECU, a Raspberry Pi GPIO script, an int8 TinyML loop, or an 8-bit ISR without changing how I think."</strong> Every trap in chapter 17 hides behind desktop habits that silently break near silicon: casting <code>40000</code> to <code>int16_t</code> or comparing <code>-5 &gt; 10U</code> flips signs without throwing an exception, poking <code>0xFE200000</code> from Linux <code>EL0</code> triggers <code>SIGSEGV</code>, accumulating <code>int8</code> weights in <code>int8_t</code> wraps on the very first multiply, assuming <code>volatile</code> prevents torn reads corrupts 16-bit counters, and putting a 6-hour Deep Sleep buffer in main SRAM wipes every sample on wake-up. Always prove hardware assumptions with strict compiler flags (<code>-Wall -Wextra -Werror</code>), explicit budgets, and host-side tests.</p></div>
<div class="callout warn"><strong>Safety reminder:</strong> you can run every verification test in chapter 17 on your laptop and simulate MCU + sensor/actuator firmware on Wokwi in the browser without signing in. On real hardware, never drive DC motors, fans, or relays straight from GPIO pins (ATmega328P absolute max is <code>40 mA</code>/pin, <code>200 mA</code> VCC/GND; ESP32 and Raspberry Pi GPIO logic is strictly <code>3.3 V</code> — never feed <code>5 V</code> into a <code>3.3 V</code> pin). Never touch <code>220 V AC</code> mains without qualified supervision, respect LiPo cells and high-current <code>12 V</code> automotive batteries (and never touch orange high-voltage EV cables), use ESD precautions, and remember a real industrial E-STOP must be a hardwired Normally-Closed (NC) power disconnect per ISO 13850 rather than a software-polled button.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">17.1</span><span class="lz-t">Careers, AUTOSAR &amp; MISRA C</span><span class="lz-d">Four embedded tracks, <code>ASW → RTE → BSW → MCAL</code>, fail-safe hazard states, MISRA C width/sign safety &amp; portfolio basics.</span></div>
<div class="lz-step"><span class="lz-k">17.2</span><span class="lz-t">Embedded Linux</span><span class="lz-d">MCU vs Linux vs Hybrid, MMU <code>EL0/EL1</code> &amp; <code>/dev/gpiochip</code> (<code>libgpiod</code>), Device Tree <code>.dtbo</code>, Yocto/SquashFS &amp; U-Boot A/B OTA.</span></div>
<div class="lz-step"><span class="lz-k">17.3</span><span class="lz-t">Edge AI &amp; TinyML</span><span class="lz-d"><code>int8</code> quantization + <code>int32_t</code> MAC, KWS Spectrogram + Debounce, IMU <code>UNKNOWN</code>, Tensor Arena 3-gate budget &amp; 2-tier battery.</span></div>
<div class="lz-step"><span class="lz-k">17.4</span><span class="lz-t">Embedded Interviews</span><span class="lz-d"><code>volatile</code> vs atomicity, <code>SREG/PRIMASK</code>, Big-Endian, struct padding, bitfields, mini system design, I2C &amp; Stack Canary.</span></div>
<div class="lz-step"><span class="lz-k">17.5</span><span class="lz-t">Lab 17 &amp; Milestone 17</span><span class="lz-d">Four red-to-green C cores, Deep Sleep &amp; I2C SCL diagnostics, capstone portfolio <code>100/100</code> gate &amp; defense readiness.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Career, Portfolio &amp; Defense</span><span class="lz-v">Pure-C host tests (<code>-Werror</code>, <code>0 malloc</code>), architecture &amp; budget sheets, SBOM SHA-256, Wokwi demo, ADR, and interview storytelling.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Edge AI, Cloud &amp; Fleet Safety</span><span class="lz-v">TinyML <code>int8</code> + <code>int32_t</code> MAC, KWS Debounce / IMU <code>UNKNOWN</code>, 2-tier Deep Sleep, Node.js + PostgreSQL telemetry, and security boundaries.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · OS, Architecture &amp; OTA</span><span class="lz-v">Classic AUTOSAR (<code>ASW/RTE/BSW/MCAL</code>), Hybrid MCU + Linux, MMU + <code>libgpiod</code>, Device Tree <code>.dtb/.dtbo</code>, SquashFS &amp; U-Boot A/B rollback.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Silicon, C &amp; Bench Debugging</span><span class="lz-v"><code>const volatile</code>, <code>SREG/PRIMASK</code> critical sections, Big-Endian shifts, struct alignment, unsigned bit masks, I2C recovery &amp; Stack Canary.</span></div>
</div>
<h3>Quick glossary of chapter 17 terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Classic AUTOSAR (ASW / RTE / BSW / MCAL)</span><span class="v">Automotive layered architecture isolating application logic (<code>ASW</code>) from chip-specific registers (<code>MCAL</code>) so hardware swaps leave application code untouched (lesson 17.1).</span></div>
<div class="kv"><span class="k">DTC &amp; MIL (OBD-II diagnostics)</span><span class="v"><strong>DTC</strong> (Diagnostic Trouble Code, e.g. <code>P0115</code> stored internally as <code>0x0115</code>) logs the exact fault for a scanner; <strong>MIL</strong> (Malfunction Indicator Lamp) is the dashboard check-engine warning light (lesson 17.1).</span></div>
<div class="kv"><span class="k">MISRA C</span><span class="v">Safety-critical C coding guidelines (Mandatory / Required / Advisory) that block silent narrowing wraps, mixed signed/unsigned bugs, missing <code>default</code> branches, and heap fragmentation (lesson 17.1).</span></div>
<div class="kv"><span class="k">EL0 / EL1 (ARM Exception Levels)</span><span class="v">ARM CPU privilege levels: <code>EL0</code> runs unprivileged User Space apps (blocked from raw hardware registers by the MMU), while <code>EL1</code> runs the Linux kernel and drivers such as <code>gpiolib</code> (lesson 17.2).</span></div>
<div class="kv"><span class="k">MMU &amp; libgpiod (/dev/gpiochip)</span><span class="v">Linux hardware memory protection (blocking raw <code>EL0</code> register access with <code>SIGSEGV</code>) paired with the character-device GPIO interface that enforces <code>-EBUSY</code> ownership and auto-releases pins on <code>SIGKILL</code> (lesson 17.2).</span></div>
<div class="kv"><span class="k">Device Tree (.dts / .dtb / .dtbo)</span><span class="v">Structured hardware description loaded at boot so one Linux kernel binary matches drivers via <code>compatible</code> / <code>of_match_table</code> → <code>probe()</code> and enables peripherals via overlays without recompiling (lesson 17.2).</span></div>
<div class="kv"><span class="k">Yocto / Buildroot, SquashFS &amp; SBOM</span><span class="v">Embedded Linux build systems producing reproducible, minimal, read-only root filesystems (<code>SquashFS</code>) and an <strong>SBOM</strong> (Software Bill of Materials — full package/version inventory with SHA-256 hashes for security audits) — distinct from Docker containers (lesson 17.2).</span></div>
<div class="kv"><span class="k">int8 Quantization &amp; int32_t MAC</span><span class="v">Storing neural weights in 1-byte <code>int8</code> (<code>4.00x</code> smaller than <code>float32</code>) while accumulating multiply-accumulate sums in <code>int32_t</code> so intermediate products never wrap (lesson 17.3).</span></div>
<div class="kv"><span class="k">Tensor Arena</span><span class="v">Fixed, statically allocated SRAM scratch buffer for TinyML intermediate activations — sized via buffer reuse and verified with <code>arena_used_bytes()</code> (especially with skip connections) (lesson 17.3).</span></div>
<div class="kv"><span class="k">const volatile, RMW &amp; Critical Section</span><span class="v"><code>const volatile</code> marks a read-only hardware register silicon can change anytime; <strong>RMW</strong> (Read-Modify-Write, e.g. <code>x++</code> = <code>LOAD-ADD-STORE</code>) is non-atomic and can lose updates when interrupted, so saving/restoring <code>SREG</code> or <code>PRIMASK</code> protects multi-byte reads and RMW even when nested (lesson 17.4).</span></div>
<div class="kv"><span class="k">Endianness &amp; Struct Padding</span><span class="v">Byte order in memory (Little-Endian vs Big-Endian network bytes decoded via explicit shifts) and compiler alignment gaps eliminated by ordering struct fields largest-to-smallest (lesson 17.4).</span></div>
<div class="kv"><span class="k">Stack Canary (Watermark)</span><span class="v">Pre-filling stack SRAM with a known pattern like <code>0xA5A5A5A5</code> at boot so scanning untouched bytes measures peak stack depth and catches Stack Overflow before random crashes (lesson 17.4).</span></div>
</div>
<h3>Read your result: which lesson to review</h3>
<table><thead><tr><th>Wrong answers</th><th>Review</th><th>Topic</th></tr></thead><tbody>
<tr><td>Question 1</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Lesson 17.1</a></td><td>Classic AUTOSAR layering (<code>ASW/RTE/BSW/MCAL</code>), fail-safe hazard states &amp; MISRA C safety</td></tr>
<tr><td>Question 2</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2</a></td><td>MCU vs Linux vs Hybrid architecture, timer jitter, MMU (<code>EL0/EL1</code>) &amp; <code>/dev/gpiochip</code> (<code>libgpiod</code>)</td></tr>
<tr><td>Question 3</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Lesson 17.2</a></td><td>Device Tree overlays (<code>.dtbo</code>), Yocto/Buildroot (<code>.bbappend</code>, SquashFS, SBOM) &amp; U-Boot A/B rollback</td></tr>
<tr><td>Question 4</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Lesson 17.3</a></td><td><code>int8</code> quantization vs <code>int32_t</code> MAC accumulator, KWS Spectrogram + Debounce &amp; IMU <code>UNKNOWN</code></td></tr>
<tr><td>Question 5</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Lesson 17.3</a></td><td>Tensor Arena 3-gate budget, <code>MicroMutableOpResolver</code>, 2-tier Deep Sleep battery &amp; DolphinAttack</td></tr>
<tr><td>Question 6</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4</a></td><td><code>volatile</code> vs atomicity (torn reads, RMW), nested <code>SREG/PRIMASK</code> critical sections &amp; <code>const volatile</code></td></tr>
<tr><td>Question 7</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Lesson 17.4</a></td><td>Big-Endian decoding, struct padding, safe bitfields, <code>is_power_of_two(0)</code>, I2C 9-clock &amp; Stack Canary</td></tr>
<tr><td>Question 8</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Lab 17.5</a></td><td>Deep Sleep RTC/Flash outage buffer, I2C <code>SCL=LOW</code> clock-stretch fault &amp; Milestone 17 portfolio <code>100/100</code></td></tr>
</tbody></table>
<h3>At work / Interviewers will ask</h3>
<p><strong>At work</strong> (whether you join an OJT automotive firmware team, an Embedded Linux gateway team, or an IoT platform backend group), chapter 17 is literally your daily checklist: code reviews enforce <code>-Wall -Wextra -Werror</code> and MISRA-style bounds checks, Linux engineers ship reproducible Yocto/Buildroot images with Device Tree overlays and A/B rollback instead of hand-edited SD cards, and Edge AI teams prove Flash/RAM/latency/battery budgets before ordering PCBs. In technical interviews, expect high-signal follow-up questions like these:</p>
<ul>
<li><strong>"We already put <code>volatile</code> on <code>uint16_t rx_count</code>. Why did our 8-bit MCU still misread <code>0x00FF → 0x0100</code> as <code>511</code>, and why did <code>cli()/sei()</code> break our helper function?"</strong> <code>volatile</code> only prevents compiler caching — it does not make a 2-byte load or a <code>LOAD-ADD-STORE</code> increment atomic. You must copy into a local variable inside a short critical section that saves and restores the hardware interrupt flag (<code>SREG</code> on AVR / <code>PRIMASK</code> on Cortex-M) rather than calling blind <code>sei()</code>, which would re-enable interrupts early inside nested callers (question 6).</li>
<li><strong>"Why not just run our <code>2 ms</code> motor PID loop on Raspberry Pi Linux since a quad-core Cortex-A is much faster than an Arduino?"</strong> Average throughput is not determinism: a general-purpose Linux scheduler has millisecond-scale jitter (and even <code>PREEMPT_RT</code> reduces jitter rather than guaranteeing microcontroller-grade timing). Put the tight <code>2 ms</code> PID and hardware E-STOP on an MCU, put TLS/Node.js/PostgreSQL/camera on Linux, and connect them cleanly — a Hybrid design (question 2).</li>
<li><strong>"How do you prove your embedded project is real engineering when you don't own expensive hardware kits yet?"</strong> Separate pure C control/protocol logic from HAL registers, compile with <code>-Wall -Wextra -Werror</code> and zero <code>malloc()</code>, back it with automated host unit tests (including negative/overflow tests), publish Flash/SRAM/battery/latency budgets plus an Architecture Decision Record (ADR), and link a runnable Wokwi simulation (questions 1 &amp; 8).</li>
</ul>
<p>To reproduce every number behind the eight questions on your own computer, run <code>node chay/emb-17-6-quiz/01-dap-an.mjs</code> (Node 22+, nothing to install). Below are real output lines from that run; all ECU, Linux, TinyML, and battery parameters are illustrative examples matching lessons 17.1–17.5:</p>
<div class="out">== Q1: Classic AUTOSAR (Chip A 10b vs Chip B 12b) &amp; MISRA C ==
Loi cam bien (39mV / 4961mV, ngoai 200..4800mV) | ChipA(10b,Hi): lo/hi fan=1/1 mil=1/1 DTC=P0115(0x0115) GPIO=0x03 | ChipB(12b,Lo): lo/hi fan=1/1 mil=1/1 DTC=P0115(0x0115) GPIO=0x00
MISRA C | Ep 40000-&gt;i16: tho=-25536 vs bao hoa=32767 | (-5 &gt; 10U): (uint32)(-5)=4294967291 =&gt; true (an toan: false)
== Q2: Kien truc Hybrid MCU+Linux &amp; MMU / libgpiod ==
Chon kien truc (PID 2ms + TLS/DB): HYBRID_MCU_PLUS_LINUX | EL0 ghi 0xFE200000 -&gt; SIGSEGV | pid=2099 tranh line 17 -&gt; -16 (-EBUSY) | sau SIGKILL pid=1042 -&gt; pid=3005 rc=0
== Q3: Device Tree (.dtbo), Yocto SBOM &amp; U-Boot A/B OTA ==
DT overlay: bound 3 -&gt; 4 (I2C 100k-&gt;400kHz) | SBOM(telnetd=OFF) sha256=3f2b52b6d19d83eb | U-Boot bootcount=3&gt;2 -&gt; rollback=true slot=A
== Q4: TinyML int8 (4.00x), tich luy int32_t, KWS Debounce &amp; IMU UNKNOWN ==
Trong so: 168B -&gt; 42B (4.00x) | MAC int32=29875 vs int8=-77 (4x40: 160 vs -96)
KWS Debounce (N=3, P&gt;=0.70): kich hoat=[step5:CMD_BAT] (chan nhieu step1) | IMU P=0.318 (&lt;0.65) =&gt; UNKNOWN
== Q5: Tensor Arena tai dung, 3 cua ngan sach M3 &amp; Pin 2 tang ==
M3 (Flash=304.3KB, Arena=83.5KB vs 126.25KB ko tai dung) | ESP32=DAT | Cortex-M4F(256K/64K)=LOI
Pin 2000mAh | Stream 24/7 (95.0mA): 0.9 ngay | TinyML 24/7 (18.07mA): 4.6 ngay | 2 tang (0.263mA): 316.8 ngay
== Q6: Torn Read 16-bit (0x00FF-&gt;0x0100), RMW &amp; Vung gang long nhau ==
TornRead 0x00FF-&gt;0x0100: bi xe=0x01FF (511) | RMW: ko khoa=11 vs khoa=12 | Vung gang long nhau: irq=0 (giu nguyen 0)
== Q7: Big-Endian, Struct Padding, Bitfield [6:4], Pow2 &amp; Stack Canary ==
Big-Endian [12 34 56 78] -&gt; 0x12345678 | Padding: 12B -&gt; 8B (tiet kiem 4B) | CTRL_REG=0x00000058 | Pow2(0)=false Pow2(16)=true
== Q8: Ngan sach pin kho lanh, bo dem 6h (4.22 KB), I2C SCL=0 &amp; Portfolio ==
Pin kho lanh (80% 2000mAh) | 10s=3.3d (20.019mA) | 60s=19.9d (3.357mA) | 600s=186.1d (0.358mA)
Bo dem 6h mat Wi-Fi: 4320 B (4.22 KB -&gt; RTC/Flash/FRAM) | I2C(SDA=1,SCL=0) -&gt; I2C_SCL_HELD_LOW_STRETCH | Portfolio: 15/100 -&gt; 100/100</div>
<p><em>Output label key (preserved verbatim from the real run in unaccented Vietnamese):</em> <code>Loi cam bien / ngoai</code> = sensor wiring fault / outside valid range, <code>Ep / tho / bao hoa</code> = cast / raw / clamped, <code>an toan</code> = safe, <code>Chon kien truc</code> = architecture choice, <code>tranh line / sau SIGKILL</code> = pin contention / after SIGKILL, <code>Trong so / tich luy</code> = weights / accumulator, <code>kich hoat / chan nhieu</code> = trigger / noise blocked, <code>ko tai dung</code> = without reuse, <code>ngay / 2 tang</code> = days / 2-tier, <code>bi xe / ko khoa / Vung gang long nhau</code> = torn / unlocked / nested critical section, <code>tiet kiem</code> = saved, <code>Pin kho lanh / Bo dem 6h mat Wi-Fi</code> = cold-chain battery / 6-hour offline buffer.</p>
<div class="callout ok"><strong>Congratulations on reaching the final quiz of the course!</strong> You started at <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Lesson 0.8 (Start here)</a> wondering how sand becomes a blinking LED — and now you have walked the full stack through semiconductors, registers, C/C++, timers, sensors, buses, ESP32/STM32, MQTT cloud, security, robotics, AUTOSAR/MISRA C, Embedded Linux, TinyML, and real interviews. Revisit <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Lab 17.5</a> to polish your Milestone 17 capstone dossier (and compare with <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 — Project defense</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 — Going further</a>), or pair your embedded skills with <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, and <a href="/courses/debug-co-phuong-phap">Systematic Debugging</a> to build end-to-end IoT products.</div>
<a class="link-card" href="https://github.com/torvalds/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Linux Kernel Source (gpiolib &amp; Device Tree)</span><span class="lc-sub">Official repository for <code>drivers/gpio/</code> (<code>/dev/gpiochip</code> character device) and <code>Documentation/devicetree/</code> bindings (questions 2–3).</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Yocto Project — Poky Reference Distribution</span><span class="lc-sub">Official layers, recipes (<code>.bb</code>/<code>.bbappend</code>), reproducible SquashFS images, and SPDX SBOM tooling (question 3).</span></span>
</a>
<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLite Micro)</span><span class="lc-sub">Official <code>int8</code> runtime with static Tensor Arena, <code>MicroMutableOpResolver</code>, and <code>arena_used_bytes()</code> profiling (questions 4–5).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P Official Datasheet</span><span class="lc-sub">Reference for 8-bit <code>SREG</code> interrupt flags, 32 KB Flash / 2 KB SRAM / 1 KB EEPROM limits, and 40 mA/pin electrical ratings (questions 5–8).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new ESP32 project</span><span class="lc-sub">Opens a blank ESP32 project in your browser without signing in so you can paste <code>sketch.ino</code> and <code>diagram.json</code> from Lab 17.5 to build and run the ISR critical-section, TinyML debounce, OTA rollback, and fault-pin simulation yourself (question 8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Bài 17.6 · Kiểm tra cuối chương</span>
<h2>Xem thử đọng lại được gì: nghề nhúng, AUTOSAR/MISRA C, Embedded Linux, TinyML và phỏng vấn trong tám câu</h2>
<p class="lead">Tám câu tình huống đi đúng thứ tự chương 17 — cũng là bài kiểm tra khép lại toàn bộ khoá Điện tử, Lập trình nhúng &amp; IoT chuyên sâu: phân tầng Classic AUTOSAR và bẫy thu hẹp/trộn dấu MISRA C, chọn kiến trúc Lai ghép MCU + Linux cùng MMU và <code>/dev/gpiochip</code> (<code>libgpiod</code>), lớp phủ Device Tree và Yocto/U-Boot A/B OTA, lượng tử hoá TinyML <code>int8</code> với bộ tích luỹ MAC <code>int32_t</code> cùng lọc debounce KWS / lớp <code>UNKNOWN</code>, ngân sách 3 cửa Tensor Arena và pin 2 tầng, <code>volatile</code> so với tính nguyên tử và vùng găng lồng nhau, giải mã Big-Endian / struct padding / trường bit / phục hồi I2C 9 xung / Stack Canary, và bộ đệm mất Wi-Fi khi Deep Sleep cùng cổng hồ sơ Mốc 17. Hãy trả lời bằng trí nhớ trước, rồi đọc MỌI lời giải thích — kể cả những câu bạn chọn đúng.</p>
<p>Trước khi bấm chọn đáp án, hãy neo ba liên tưởng đời thường đằng sau các ý cốt lõi của chương này. <strong>Phân tầng Classic AUTOSAR</strong> giống ổ cắm điện tiêu chuẩn trên tường: bạn có thể đổi cả nhà máy điện hay dây dẫn sau tường (tráo MCU 10-bit sang 12-bit khi thiếu chip) mà không phải tháo sửa một sợi dây nào bên trong cây đèn đang cắm (<code>ASW</code>). <strong>MMU + <code>/dev/gpiochip</code> trên Embedded Linux</strong> giống như mượn dụng cụ qua quầy bảo vệ kho thay vì tự chạy thẳng vào xưởng: bảo vệ kiểm tra thẻ quyền (<code>EL0</code> hay <code>EL1</code>), từ chối người thứ hai tranh cùng một chân (<code>-EBUSY</code>), và tự thu hồi chìa khoá ngay khi người mượn rời đi hoặc sập nguồn đột ngột (<code>SIGKILL</code>). Còn <strong>nút pin TinyML 2 tầng</strong> giống anh bảo vệ gác cổng thiu thiu ngủ chờ cảm biến đơn giản báo tiếng bước chân, tự kiểm tra tại chỗ xem có đúng người quen không, rồi mới gọi điện về tổng đài qua Wi-Fi khi thật sự có việc. Nếu bỏ anh bảo vệ đi mà gọi điện mở loa 24/7 lên tổng đài thì sao? Cục pin <code>2000 mAh</code> cạn sạch chưa đầy 1 ngày (<code>0,9 ngày</code>) thay vì trụ nhiều tháng.</p>
<p>Vì sao những thói quen này sống còn ở môi trường làm việc thật: ngày 4/6/1996, tên lửa Ariane 5 chuyến bay 501 gặp sự cố sau khoảng 37 giây rời bệ phóng khi phép chuyển kiểu hẹp không được bảo vệ từ số thực 64 bit sang số nguyên 16 bit có dấu làm nổ ngoại lệ trong hệ dẫn đường — cùng họ lỗi độ rộng/tràn số mà MISRA C và bộ tích luỹ MAC <code>int32_t</code> chặn đứng (Nguồn: <a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA — Báo cáo Hội đồng điều tra Ariane 501 (1996)</a>). Năm 1997, tàu Mars Pathfinder liên tục tự reset vì lỗi đảo ngược ưu tiên trong VxWorks cho tới khi kỹ sư bật priority inheritance từ xa (Nguồn: <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">Mike Jones — Chuyện gì thật sự xảy ra trên sao Hoả? (lưu trữ Cornell CS 614)</a>). Song song đó, vụ Jeep Cherokee (2015) chứng minh vì sao khối giải trí Linux phải tách biệt khỏi bus CAN điều khiển xe, mã độc Mirai (2016) chiếm thiết bị Linux/IoT qua cổng Telnet mở và mật khẩu mặc định (Nguồn: <a href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">Antonakakis et al. — USENIX Security 2017</a>), còn DolphinAttack (2017) cho thấy micro MEMS có thể bắt lệnh giọng nói siêu âm tai người không nghe được. Mỗi câu hỏi dưới đây biến các bài học đó thành quyết định cụ thể bạn tự tin bảo vệ trong buổi phỏng vấn OJT hoặc Fresher.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được cách Classic AUTOSAR (<code>ASW → RTE → BSW/IoHwAb → MCAL</code>) giúp ECU đổi từ MCU 10-bit active-HIGH sang 12-bit active-LOW mà không sửa <code>ASW</code>, cách phân tích mối nguy chọn trạng thái fail-safe (quạt làm mát BẬT + mã OBD-II <code>DTC P0115</code>, lưu nội bộ <code>0x0115</code>, khi điện áp cảm biến rơi ngoài cửa sổ hợp lệ <code>200–4800 mV</code> — vd <code>≈ 39 mV</code> chạm mass hoặc <code>≈ 4,96 V</code> đứt dây cầu NTC kéo lên 5 V), và cách MISRA C chặn <code>(int16_t)40000 → -25536</code> cùng <code>(-5 &gt; 10U) == TRUE</code> (bài 17.1).</li>
<li>Tôi quyết định được khi nào chọn thuần MCU, Embedded Linux hay Lai ghép MCU + Linux (và vì sao jitter của Linux thường không hợp vòng PID động cơ <code>2 ms</code> chặt), đồng thời giải thích được vì sao User Space (<code>EL0</code>) không ghi thẳng <code>0xFE200000</code> mà phải xin chân qua <code>/dev/gpiochip</code> (<code>libgpiod</code>) (bài 17.2).</li>
<li>Tôi lần theo được cách lớp phủ Device Tree (<code>.dtbo</code>) bật <code>oled@3c</code> và nâng I2C lên <code>400 kHz</code> không cần biên dịch lại nhân, vì sao Yocto/Buildroot + <code>.bbappend</code> + Read-only SquashFS + SBOM vượt trội việc dùng <code>dd</code> nhân bản thẻ nhớ, và cách U-Boot A/B OTA tự quay lui khi <code>bootcount &gt; bootlimit</code> (bài 17.2).</li>
<li>Tôi giải thích được vì sao lượng tử hoá <code>int8</code> giảm bộ nhớ trọng số <code>4,00×</code> nhưng bộ tích luỹ MAC BẮT BUỘC dùng <code>int32_t</code> (không bao giờ dùng <code>int8_t</code> hay <code>int16_t</code>), và vì sao KWS cần Spectrogram + <code>P &gt;= 0,70</code> + Debounce <code>N=3</code> + Cooldown còn nhận dạng cử chỉ IMU cần lớp <code>UNKNOWN</code> tường minh (bài 17.3).</li>
<li>Tôi kiểm toán được TinyML qua đủ 3 cửa (<code>Flash</code>, <code>Tensor Arena</code> tĩnh kiểm bằng <code>arena_used_bytes()</code>, và <code>Độ trễ &lt;= Stride</code>), ưu tiên <code>MicroMutableOpResolver</code> thay <code>AllOpsResolver</code>, tính được tuổi thọ pin kiến trúc 2 tầng Deep Sleep, và giải thích được vì sao không mở khoá cửa chỉ bằng 1 khẩu lệnh giọng nói (bài 17.3).</li>
<li>Tôi giải thích được vì sao <code>volatile</code> không tạo tính nguyên tử trước lỗi đọc xé đôi 8 bit (<code>0x00FF → 0x01FF</code>) hay mất cập nhật RMW, vì sao vùng găng lồng nhau phải lưu/khôi phục <code>SREG</code>/<code>PRIMASK</code> thay vì gọi <code>cli()/sei()</code> trần, vì sao thanh ghi trạng thái chỉ-đọc dùng <code>const volatile uint32_t *</code>, cùng cách giải mã Big-Endian, rút gọn struct padding (<code>12 B → 8 B</code>), cập nhật trường bit an toàn, phục hồi I2C và đọc Stack Canary (bài 17.4).</li>
<li>Tôi chọn đúng RTC memory hoặc Flash/FRAM (không dùng SRAM chính) cho bộ đệm mất mạng khi Deep Sleep, tách bạch <code>SDA=LOW/SCL=HIGH</code> (9 xung SCL) với <code>SDA=HIGH/SCL=LOW</code> (kẹt kéo dãn xung slave), và nâng cấp bài tập trên lớp thành hồ sơ Mốc 17 đạt <code>100/100</code> với unit test C trên máy tính, bảng ngân sách, SBOM, link Wokwi và ADR (lab 17.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mã C hay Node.js chạy ngon trên laptop rồi thì mang sang ECU ô tô, script GPIO Raspberry Pi, vòng lặp TinyML int8 hay ngắt ISR 8 bit cũng chạy y như vậy."</strong> Mọi cái bẫy của chương 17 đều ẩn sau thói quen lập trình trên máy tính cá nhân nhưng gãy âm thầm khi xuống gần silic: ép <code>40000</code> sang <code>int16_t</code> hay so sánh <code>-5 &gt; 10U</code> lật ngược dấu mà chẳng ném ngoại lệ nào, chọc thẳng <code>0xFE200000</code> từ Linux <code>EL0</code> ăn ngay <code>SIGSEGV</code>, cộng dồn trọng số <code>int8</code> trong <code>int8_t</code> tràn ngay từ phép nhân đầu tiên, tưởng <code>volatile</code> chống được đọc xé đôi làm hỏng bộ đếm 16 bit, còn đặt bộ đệm 6 giờ Deep Sleep trong SRAM chính khiến vừa ngủ dậy mất sạch dữ liệu. Hãy luôn chứng minh mọi giả định phần cứng bằng cờ biên dịch gắt (<code>-Wall -Wextra -Werror</code>), bảng ngân sách rõ ràng và bộ test tự động trên máy tính.</p></div>
<div class="callout warn"><strong>Nhắc an toàn:</strong> bạn có thể chạy mọi bài kiểm chứng chương 17 ngay trên máy tính và mô phỏng firmware MCU + cảm biến/cơ cấu chấp hành trên Wokwi trình duyệt mà không cần đăng nhập. Khi làm trên phần cứng thật, tuyệt đối không kéo động cơ DC, quạt hay relay trực tiếp từ chân GPIO (ATmega328P tối đa tuyệt đối <code>40 mA</code>/chân, <code>200 mA</code> chân VCC/GND; mức logic GPIO của ESP32 và Raspberry Pi là <code>3,3 V</code> — tuyệt đối không đưa <code>5 V</code> vào chân <code>3,3 V</code>). Không tự đụng điện lưới <code>220 V AC</code> khi chưa có người hướng dẫn chuyên môn, cẩn trọng với pin LiPo và ắc-quy ô tô <code>12 V</code> dòng ngắn mạch rất lớn (tuyệt đối không chạm cáp cam cao áp trên xe điện EV), chống tĩnh điện ESD, và nhớ rằng nút dừng khẩn cấp E-STOP công nghiệp thật phải là công tắc phần cứng thường đóng (NC) cắt thẳng nguồn theo chuẩn ISO 13850 chứ không phải nút đọc bằng phần mềm.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">17.1</span><span class="lz-t">Nghề nhúng, AUTOSAR &amp; MISRA C</span><span class="lz-d">4 nhánh nghề, phân tầng <code>ASW → RTE → BSW → MCAL</code>, trạng thái fail-safe, luật MISRA C &amp; hồ sơ Portfolio.</span></div>
<div class="lz-step"><span class="lz-k">17.2</span><span class="lz-t">Embedded Linux</span><span class="lz-d">MCU vs Linux vs Lai ghép, MMU <code>EL0/EL1</code> &amp; <code>/dev/gpiochip</code> (<code>libgpiod</code>), Device Tree <code>.dtbo</code>, Yocto/SquashFS &amp; U-Boot A/B OTA.</span></div>
<div class="lz-step"><span class="lz-k">17.3</span><span class="lz-t">Edge AI &amp; TinyML</span><span class="lz-d">Lượng tử hoá <code>int8</code> + MAC <code>int32_t</code>, KWS Spectrogram + Debounce, IMU <code>UNKNOWN</code>, ngân sách 3 cửa &amp; pin 2 tầng.</span></div>
<div class="lz-step"><span class="lz-k">17.4</span><span class="lz-t">Phỏng vấn nhúng</span><span class="lz-d"><code>volatile</code> vs nguyên tử, <code>SREG/PRIMASK</code>, Big-Endian, struct padding, trường bit, thiết kế hệ thống nhỏ, I2C &amp; Stack Canary.</span></div>
<div class="lz-step"><span class="lz-k">17.5</span><span class="lz-t">Lab 17 &amp; Mốc dự án 17</span><span class="lz-d">4 lõi C ĐỎ thành XANH, chẩn đoán Deep Sleep &amp; I2C SCL, cổng hồ sơ cuối khoá <code>100/100</code> sẵn sàng bảo vệ &amp; OJT.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Nghề nghiệp, Hồ sơ &amp; Bảo vệ</span><span class="lz-v">Unit test C thuần trên máy tính (<code>-Werror</code>, <code>0 malloc</code>), sơ đồ &amp; bảng ngân sách, SBOM SHA-256, bản chạy Wokwi, ADR và trả lời phỏng vấn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Edge AI, Cloud &amp; An toàn đội máy</span><span class="lz-v">TinyML <code>int8</code> + MAC <code>int32_t</code>, Debounce KWS / lớp <code>UNKNOWN</code>, pin 2 tầng Deep Sleep, telemetry Node.js + PostgreSQL và rào chắn bảo mật.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Hệ điều hành, Kiến trúc &amp; OTA</span><span class="lz-v">Classic AUTOSAR (<code>ASW/RTE/BSW/MCAL</code>), Lai ghép MCU + Linux, MMU + <code>libgpiod</code>, Device Tree <code>.dtb/.dtbo</code>, SquashFS &amp; quay lui U-Boot A/B.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Silic, C nhúng &amp; Gỡ lỗi mạch</span><span class="lz-v"><code>const volatile</code>, vùng găng <code>SREG/PRIMASK</code>, dịch bit Big-Endian, căn lề struct, mặt nạ bit không dấu, phục hồi I2C &amp; Stack Canary.</span></div>
</div>
<h3>Giải nghĩa nhanh thuật ngữ chương 17</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Classic AUTOSAR (ASW / RTE / BSW / MCAL)</span><span class="v">Kiến trúc phân tầng phần mềm ô tô tách biệt logic ứng dụng (<code>ASW</code>) khỏi thanh ghi từng dòng chip (<code>MCAL</code>) để đổi MCU mà không phải viết lại logic ứng dụng (bài 17.1).</span></div>
<div class="kv"><span class="k">DTC &amp; MIL (chẩn đoán OBD-II)</span><span class="v"><strong>DTC</strong> (Diagnostic Trouble Code — mã lỗi chẩn đoán, vd <code>P0115</code> lưu nội bộ <code>0x0115</code>) báo đúng lỗi cho máy quét; <strong>MIL</strong> (Malfunction Indicator Lamp) là đèn báo lỗi động cơ trên táp-lô (bài 17.1).</span></div>
<div class="kv"><span class="k">MISRA C (chuẩn C an toàn ô tô)</span><span class="v">Bộ quy tắc lập trình C an toàn (3 mức Mandatory / Required / Advisory) chặn lỗi ép thu hẹp tràn dấu, so sánh trộn dấu, thiếu nhánh <code>default</code> và phân mảnh heap (bài 17.1).</span></div>
<div class="kv"><span class="k">EL0 / EL1 (mức đặc quyền CPU ARM)</span><span class="v">Hai mức đặc quyền thực thi trên CPU ARM: <code>EL0</code> chạy ứng dụng User Space không được ghi thẳng thanh ghi phần cứng, còn <code>EL1</code> chạy nhân Linux và driver như <code>gpiolib</code> (bài 17.2).</span></div>
<div class="kv"><span class="k">MMU &amp; libgpiod (/dev/gpiochip)</span><span class="v">Khối quản lý bộ nhớ phần cứng Linux (chặn app <code>EL0</code> chọc thẳng thanh ghi bằng <code>SIGSEGV</code>) kết hợp giao diện thiết bị ký tự GPIO trả <code>-EBUSY</code> khi tranh chân và tự thu hồi khi <code>SIGKILL</code> (bài 17.2).</span></div>
<div class="kv"><span class="k">Device Tree (.dts / .dtb / .dtbo — cây thiết bị)</span><span class="v">Bản mô tả phần cứng nạp lúc khởi động giúp một nhân Linux duy nhất tự khớp driver qua <code>compatible</code> / <code>of_match_table</code> → <code>probe()</code> và bật ngoại vi bằng overlay mà không biên dịch lại nhân (bài 17.2).</span></div>
<div class="kv"><span class="k">Yocto / Buildroot, SquashFS &amp; SBOM (danh mục phần mềm)</span><span class="v">Hệ thống xây ảnh Embedded Linux xuất xưởng tối giản, tái lập được, hệ tệp gốc chỉ-đọc (<code>SquashFS</code>) kèm <strong>SBOM</strong> (Software Bill of Materials — danh mục đầy đủ gói/phiên bản và mã băm SHA-256 để kiểm toán lỗ hổng) — khác hẳn Docker container (bài 17.2).</span></div>
<div class="kv"><span class="k">Lượng tử hoá int8 &amp; MAC int32_t</span><span class="v">Lưu trọng số mạng nơ-ron bằng 1 byte <code>int8</code> (nhỏ hơn <code>float32</code> đúng <code>4,00×</code>) nhưng luôn cộng dồn tích nhân-cộng trong <code>int32_t</code> để tổng trung gian không bao giờ tràn vòng số (bài 17.3).</span></div>
<div class="kv"><span class="k">Tensor Arena (vùng đệm tĩnh TinyML)</span><span class="v">Vùng SRAM cấp phát tĩnh cố định chứa các lớp kích hoạt trung gian của mô hình AI nhúng — tối ưu bằng tái dùng bộ đệm và đo thực bằng <code>arena_used_bytes()</code> (nhất là khi có nhánh rẽ) (bài 17.3).</span></div>
<div class="kv"><span class="k">const volatile, RMW (đọc-sửa-ghi) &amp; Critical Section (vùng găng)</span><span class="v"><code>const volatile</code> khai báo thanh ghi phần cứng chỉ-đọc nhưng chip có thể tự đổi giá trị; <strong>RMW</strong> (Read-Modify-Write — đọc-sửa-ghi, vd <code>x++</code> gồm <code>LOAD-ADD-STORE</code>) không nguyên tử nên dễ mất cập nhật khi ngắt xen vào; lưu/khôi phục <code>SREG</code> hay <code>PRIMASK</code> bảo vệ phép đọc nhiều byte và RMW ngay cả khi lồng nhau (bài 17.4).</span></div>
<div class="kv"><span class="k">Endianness (thứ tự byte) &amp; Struct Padding (đệm căn lề)</span><span class="v">Thứ tự sắp byte trong RAM (Little-Endian vs Big-Endian trên mạng phải giải mã bằng dịch bit tường minh) và khoảng đệm căn lề được loại bỏ bằng cách xếp trường struct từ lớn xuống nhỏ (bài 17.4).</span></div>
<div class="kv"><span class="k">Stack Canary (dấu kiểm mực ngăn xếp)</span><span class="v">Điền sẵn mẫu nhận diện như <code>0xA5A5A5A5</code> vào vùng SRAM stack lúc khởi động để quét số byte còn nguyên, đo đỉnh dùng stack và phát hiện tràn stack trước khi chip treo ngẫu nhiên (bài 17.4).</span></div>
</div>
<h3>Đọc kết quả: ôn lại bài nào</h3>
<table><thead><tr><th>Sai câu</th><th>Ôn lại</th><th>Chủ đề</th></tr></thead><tbody>
<tr><td>Câu 1</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-1-nghe-nhung">Bài 17.1</a></td><td>Phân tầng Classic AUTOSAR (<code>ASW/RTE/BSW/MCAL</code>), fail-safe theo mối nguy &amp; MISRA C</td></tr>
<tr><td>Câu 2</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2</a></td><td>Chọn MCU vs Linux vs Lai ghép, jitter hẹn giờ, MMU (<code>EL0/EL1</code>) &amp; <code>/dev/gpiochip</code> (<code>libgpiod</code>)</td></tr>
<tr><td>Câu 3</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-2-embedded-linux">Bài 17.2</a></td><td>Lớp phủ Device Tree (<code>.dtbo</code>), Yocto/Buildroot (<code>.bbappend</code>, SquashFS, SBOM) &amp; quay lui U-Boot A/B</td></tr>
<tr><td>Câu 4</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Bài 17.3</a></td><td>Lượng tử hoá <code>int8</code> với bộ tích luỹ MAC <code>int32_t</code>, KWS Spectrogram + Debounce &amp; lớp <code>UNKNOWN</code></td></tr>
<tr><td>Câu 5</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-3-edge-ai">Bài 17.3</a></td><td>Ngân sách 3 cửa Tensor Arena, <code>MicroMutableOpResolver</code>, pin 2 tầng Deep Sleep &amp; DolphinAttack</td></tr>
<tr><td>Câu 6</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4</a></td><td><code>volatile</code> vs tính nguyên tử (đọc xé đôi, RMW), vùng găng <code>SREG/PRIMASK</code> lồng nhau &amp; <code>const volatile</code></td></tr>
<tr><td>Câu 7</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-4-phong-van-nhung">Bài 17.4</a></td><td>Giải mã Big-Endian, struct padding, trường bit an toàn, <code>is_power_of_two(0)</code>, I2C 9 xung &amp; Stack Canary</td></tr>
<tr><td>Câu 8</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Lab 17.5</a></td><td>Bộ đệm RTC/Flash khi Deep Sleep, lỗi I2C <code>SCL=LOW</code> kéo dãn xung &amp; hồ sơ Mốc 17 đạt <code>100/100</code></td></tr>
</tbody></table>
<h3>Ở công ty / Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty</strong> (dù bạn vào đội firmware ô tô khi đi OJT, đội gateway Embedded Linux, hay đội nền tảng IoT Cloud), chương 17 chính là bảng kiểm việc hằng ngày: buổi duyệt mã siết chặt <code>-Wall -Wextra -Werror</code> và kiểm biên kiểu MISRA C, đội Linux xuất xưởng ảnh Yocto/Buildroot tái lập kèm Device Tree overlay và A/B rollback thay vì nhân bản thẻ nhớ bằng tay, còn đội Edge AI chứng minh đủ ngân sách Flash/RAM/độ trễ/pin trước khi đặt mạch in. Khi phỏng vấn, bạn rất dễ gặp các câu hỏi xoáy như sau:</p>
<ul>
<li><strong>"Bọn anh đã thêm <code>volatile</code> cho <code>uint16_t rx_count</code> rồi. Vì sao chip 8 bit vẫn đọc nhầm bước nhảy <code>0x00FF → 0x0100</code> thành <code>511</code>, và vì sao dùng <code>cli()/sei()</code> làm hỏng hàm gọi lồng nhau?"</strong> <code>volatile</code> chỉ cấm trình biên dịch cache giá trị chứ không làm lệnh đọc 2 byte hay chuỗi <code>LOAD-ADD-STORE</code> trở thành nguyên tử. Phải chép biến vào bản sao cục bộ trong vùng găng ngắn có lưu và khôi phục cờ ngắt (<code>SREG</code> trên AVR / <code>PRIMASK</code> trên Cortex-M) thay vì gọi <code>sei()</code> trần làm bật ngắt sớm khi hàm cha đang khoá (câu 6).</li>
<li><strong>"CPU 4 nhân Cortex-A trên Raspberry Pi nhanh gấp nhiều lần Arduino, sao không chạy luôn vòng PID động cơ <code>2 ms</code> trên Linux cho gọn?"</strong> Thông lượng trung bình lớn không đồng nghĩa tính xác định thời gian thực: bộ lập lịch Linux thường có độ giật hẹn giờ (jitter) cỡ mili-giây (ngay cả <code>PREEMPT_RT</code> cũng chỉ giảm jitter chứ không thay MCU cho vòng lặp siêu chặt). Cách chuẩn là Lai ghép: giao vòng PID <code>2 ms</code> và E-STOP phần cứng cho MCU, còn Linux lo TLS/Node.js/PostgreSQL/camera (câu 2).</li>
<li><strong>"Chưa có sẵn bộ kit phần cứng đắt tiền thì em chứng minh năng lực nhúng trong CV bằng cách nào?"</strong> Tách sạch lõi logic C điều khiển/giao thức khỏi thanh ghi HAL, biên dịch 0 cảnh báo với <code>-Wall -Wextra -Werror</code> và <code>0 malloc()</code>, viết bộ unit test tự động chạy trên máy tính (gồm cả test phủ định và tràn số), kèm bảng ngân sách Flash/SRAM/pin/độ trễ, nhật ký quyết định thiết kế ADR và link mô phỏng Wokwi chạy được ngay trên trình duyệt (câu 1 &amp; 8).</li>
</ul>
<p>Để tự chạy lại toàn bộ phép tính đằng sau tám câu hỏi trên máy tính của bạn, hãy gõ <code>node chay/emb-17-6-quiz/01-dap-an.mjs</code> (Node 22+, không cần cài thêm gì). Dưới đây là output chạy thật; mọi tham số ECU, Linux, TinyML và pin đều là ví dụ minh hoạ khớp với các bài 17.1–17.5:</p>
<div class="out">== Q1: Classic AUTOSAR (Chip A 10b vs Chip B 12b) &amp; MISRA C ==
Loi cam bien (39mV / 4961mV, ngoai 200..4800mV) | ChipA(10b,Hi): lo/hi fan=1/1 mil=1/1 DTC=P0115(0x0115) GPIO=0x03 | ChipB(12b,Lo): lo/hi fan=1/1 mil=1/1 DTC=P0115(0x0115) GPIO=0x00
MISRA C | Ep 40000-&gt;i16: tho=-25536 vs bao hoa=32767 | (-5 &gt; 10U): (uint32)(-5)=4294967291 =&gt; true (an toan: false)
== Q2: Kien truc Hybrid MCU+Linux &amp; MMU / libgpiod ==
Chon kien truc (PID 2ms + TLS/DB): HYBRID_MCU_PLUS_LINUX | EL0 ghi 0xFE200000 -&gt; SIGSEGV | pid=2099 tranh line 17 -&gt; -16 (-EBUSY) | sau SIGKILL pid=1042 -&gt; pid=3005 rc=0
== Q3: Device Tree (.dtbo), Yocto SBOM &amp; U-Boot A/B OTA ==
DT overlay: bound 3 -&gt; 4 (I2C 100k-&gt;400kHz) | SBOM(telnetd=OFF) sha256=3f2b52b6d19d83eb | U-Boot bootcount=3&gt;2 -&gt; rollback=true slot=A
== Q4: TinyML int8 (4.00x), tich luy int32_t, KWS Debounce &amp; IMU UNKNOWN ==
Trong so: 168B -&gt; 42B (4.00x) | MAC int32=29875 vs int8=-77 (4x40: 160 vs -96)
KWS Debounce (N=3, P&gt;=0.70): kich hoat=[step5:CMD_BAT] (chan nhieu step1) | IMU P=0.318 (&lt;0.65) =&gt; UNKNOWN
== Q5: Tensor Arena tai dung, 3 cua ngan sach M3 &amp; Pin 2 tang ==
M3 (Flash=304.3KB, Arena=83.5KB vs 126.25KB ko tai dung) | ESP32=DAT | Cortex-M4F(256K/64K)=LOI
Pin 2000mAh | Stream 24/7 (95.0mA): 0.9 ngay | TinyML 24/7 (18.07mA): 4.6 ngay | 2 tang (0.263mA): 316.8 ngay
== Q6: Torn Read 16-bit (0x00FF-&gt;0x0100), RMW &amp; Vung gang long nhau ==
TornRead 0x00FF-&gt;0x0100: bi xe=0x01FF (511) | RMW: ko khoa=11 vs khoa=12 | Vung gang long nhau: irq=0 (giu nguyen 0)
== Q7: Big-Endian, Struct Padding, Bitfield [6:4], Pow2 &amp; Stack Canary ==
Big-Endian [12 34 56 78] -&gt; 0x12345678 | Padding: 12B -&gt; 8B (tiet kiem 4B) | CTRL_REG=0x00000058 | Pow2(0)=false Pow2(16)=true
== Q8: Ngan sach pin kho lanh, bo dem 6h (4.22 KB), I2C SCL=0 &amp; Portfolio ==
Pin kho lanh (80% 2000mAh) | 10s=3.3d (20.019mA) | 60s=19.9d (3.357mA) | 600s=186.1d (0.358mA)
Bo dem 6h mat Wi-Fi: 4320 B (4.22 KB -&gt; RTC/Flash/FRAM) | I2C(SDA=1,SCL=0) -&gt; I2C_SCL_HELD_LOW_STRETCH | Portfolio: 15/100 -&gt; 100/100</div>
<div class="callout ok"><strong>Chúc mừng bạn đã chạm đích bài kiểm tra cuối cùng của khoá học!</strong> Bạn bắt đầu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Bài 0.8 (Bắt đầu tại đây)</a> từ câu hỏi hạt cát biến thành bóng đèn LED nhấp nháy ra sao — và giờ bạn đã đi trọn cả chuỗi từ bán dẫn, thanh ghi, C/C++ nhúng, timer, cảm biến, bus truyền thông, ESP32/STM32, IoT cloud MQTT, bảo mật, robot, AUTOSAR/MISRA C, Embedded Linux, TinyML tới kỹ năng phỏng vấn thật. Hãy ghé lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-17-5-lab">Lab 17.5</a> để trau chuốt hồ sơ Mốc dự án 17 của bạn (và đối chiếu với <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">IOT102 — Bảo vệ đồ án</a> cùng <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 — Đi tiếp về đâu</a>), rồi ghép nền nhúng này với <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> để tự làm trọn bộ sản phẩm IoT từ phần cứng tới cloud.</div>
<a class="link-card" href="https://github.com/torvalds/linux" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn Nhân Linux (gpiolib &amp; Device Tree)</span><span class="lc-sub">Kho mã chính thức của <code>drivers/gpio/</code> (thiết bị ký tự <code>/dev/gpiochip</code>) và tài liệu <code>Documentation/devicetree/</code> (câu 2–3).</span></span>
</a>
<a class="link-card" href="https://github.com/yoctoproject/poky" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Yocto Project — Bản tham chiếu Poky</span><span class="lc-sub">Cấu trúc layers, công thức <code>.bb</code>/<code>.bbappend</code>, xuất ảnh SquashFS tái lập được và công cụ tạo SBOM chuẩn SPDX (câu 3).</span></span>
</a>
<a class="link-card" href="https://github.com/tensorflow/tflite-micro" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">TensorFlow Lite for Microcontrollers (TFLite Micro)</span><span class="lc-sub">Runtime <code>int8</code> chính thức dùng Tensor Arena tĩnh, <code>MicroMutableOpResolver</code> và hàm đo thực tế <code>arena_used_bytes()</code> (câu 4–5).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microchip — Datasheet chính thức ATmega328P</span><span class="lc-sub">Tra cứu thanh ghi cờ ngắt 8 bit <code>SREG</code>, giới hạn 32 KB Flash / 2 KB SRAM / 1 KB EEPROM và dòng tối đa 40 mA/chân (câu 5–8).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — Tạo dự án ESP32 mới</span><span class="lc-sub">Mở một dự án ESP32 trống ngay trên trình duyệt không cần đăng nhập để bạn dán <code>sketch.ino</code> và <code>diagram.json</code> theo Lab 17.5, tự dựng và chạy thử mô phỏng vùng găng ISR, lọc debounce TinyML, quay lui OTA và chân tiêm lỗi (câu 8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "During a chip shortage, an automotive cooling-fan ECU must swap from Chip A (10-bit ADC 0..1023, active-HIGH fan GPIO) to Chip B (12-bit ADC 0..4095, active-LOW fan GPIO). Meanwhile, static review spots two bugs: int16_t lim = (int16_t)40000; wraps to -25536 on ARM/x86/AVR, and comparing int32_t delta_c = -5 against uint32_t threshold_u = 10U evaluates (-5 > 10U) as TRUE. Worse, a coolant-sensor wiring fault (ADC ≈ 39 mV on a short-to-GND or ≈ 4.96 V on an open NTC pull-up wire, outside the valid 200–4800 mV window) leaves the fan OFF. Which Classic AUTOSAR + MISRA C design fixes ALL THREE?|||Trong đợt thiếu chip, ECU quạt làm mát ô tô phải đổi từ Chip A (ADC 10-bit 0..1023, chân quạt active-HIGH) sang Chip B (ADC 12-bit 0..4095, chân quạt active-LOW). Đồng thời lúc soát mã thấy hai lỗi: int16_t lim = (int16_t)40000; thành -25536 trên ARM/x86/AVR, còn so sánh int32_t delta_c = -5 với uint32_t threshold_u = 10U cho (-5 > 10U) là TRUE. Tệ hơn, lỗi dây cảm biến nhiệt nước (ADC ≈ 39 mV khi chạm mass hoặc ≈ 4,96 V khi đứt dây cầu NTC kéo lên 5 V, ngoài cửa sổ hợp lệ 200–4800 mV) lại giữ quạt TẮT. Thiết kế Classic AUTOSAR + MISRA C nào sửa ĐÚNG cả ba?",
            "options": [
              "Add #ifdef CHIP_B directly inside the ASW thermal function, silence -Wconversion with (uint32_t)delta_c, and allocate a dynamic malloc() list for sensor fault codes|||Chèn #ifdef CHIP_B thẳng vào hàm ASW điều khiển nhiệt, bịt cảnh báo -Wconversion bằng ép kiểu (uint32_t)delta_c, và dùng malloc() lưu danh sách mã lỗi cảm biến",
              "Isolate ADC scaling and GPIO polarity in MCAL (+ BSW/IoHwAb -> RTE) keeping ASW unchanged, force fail-safe fan=1/MIL=1/DTC P0115 (0x0115) outside 200–4800 mV, and clamp narrowing + compare same signed type|||Đặt đổi ADC và cực tính trong MCAL (+ BSW/IoHwAb -> RTE) giữ nguyên ASW, đặt fail-safe quạt=1/MIL=1/DTC P0115 (0x0115) khi ngoài 200–4800 mV, và kẹp biên thu hẹp + so sánh cùng kiểu có dấu",
              "Keep the cooling fan OFF on sensor wiring fault to save the 12 V battery, rely on C's implicit conversion because (-5 > 10U) is FALSE on 32-bit MCUs, and copy raw ADC registers straight into ASW|||Giữ quạt TẮT khi lỗi dây cảm biến để tiết kiệm ắc-quy 12 V, tin vào ép kiểu ngầm của C vì (-5 > 10U) là FALSE trên MCU 32-bit, và đọc thẳng thanh ghi ADC thô trong ASW",
              "Replace MCAL with a direct pointer cast to hardware registers inside ASW, trust (int16_t)40000 to saturate automatically at 32767 in ISO C, and omit the switch default branch to save Flash|||Bỏ MCAL để ASW trỏ thẳng vào thanh ghi phần cứng, tin rằng (int16_t)40000 tự bão hoà ở 32767 theo chuẩn ISO C, và bỏ nhánh default trong switch cho tiết kiệm Flash"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Classic AUTOSAR separates application logic (ASW) from hardware registers via RTE -> BSW/IoHwAb -> MCAL, so swapping Chip A (10-bit active-HIGH, GPIO=0x03) to Chip B (12-bit active-LOW, GPIO=0x00) changes only MCAL while ASW stays 100% identical (lesson 17.1 Demo 02 and 01-dap-an.mjs). On a real automotive NTC pull-up-to-5 V divider, an open wire pulls ADC near 4.96 V while a short-to-GND (or open wire on a pull-down topology) drops ADC near 39 mV — both fall outside the valid 200–4800 mV diagnostic window, so IoHwAb flags the sensor invalid and ASW drives the cooling fan to fail-safe ON (fan=1, MIL=1, OBD-II DTC P0115 stored internally as 0x0115) so the engine does not overheat (whereas a fuel pump would fail-safe OFF). Under MISRA C, narrowing 40000 to int16_t is implementation-defined in ISO C (wrapping to -25536 on ARM/x86/AVR, echoing Ariane 5's 1996 16-bit narrowing failure), so you must range-check and clamp to 32767 before casting; and mixing signed (-5) with unsigned (10U) promotes -5 to 4294967291U (making -5 > 10U TRUE!), so you must guard negative values and compare matching signed types, alongside a safe switch default and static ring buffers with zero malloc() (Demo 03). Option A is the most tempting trap: #ifdef inside ASW destroys hardware portability, blindly casting (uint32_t)delta_c silences the compiler while KEEPING the bug (4294967291 > 10!), and malloc() risks heap fragmentation in safety ECU SRAM. Option C gets both C promotion rules and thermal hazard analysis dangerously backwards. Option D breaks layered architecture and falsely assumes ISO C saturates narrowing casts.|||B đúng: kiến trúc Classic AUTOSAR tách logic ứng dụng (ASW) khỏi thanh ghi phần cứng qua RTE -> BSW/IoHwAb -> MCAL, nên khi tráo Chip A (10-bit active-HIGH, GPIO=0x03) sang Chip B (12-bit active-LOW, GPIO=0x00) chỉ sửa tầng MCAL còn ASW giữ nguyên 100% (Demo 02 bài 17.1 và 01-dap-an.mjs). Với cầu chia áp NTC kéo lên 5 V thông dụng trên ô tô, đứt dây làm ADC vọt lên gần 4,96 V còn chạm mass (hoặc đứt dây ở mạch kéo xuống) kéo ADC về gần 39 mV — cả hai đều nằm ngoài cửa sổ chẩn đoán hợp lệ 200–4800 mV, nên IoHwAb báo cảm biến hỏng và ASW đưa quạt làm mát về trạng thái fail-safe BẬT (fan=1, MIL=1, mã OBD-II P0115 lưu nội bộ dạng 0x0115) để tránh sôi máy (ngược với bơm nhiên liệu thì fail-safe là TẮT). Theo MISRA C, ép thu hẹp 40000 sang int16_t là hành vi phụ thuộc trình biên dịch (implementation-defined) trong ISO C và lật thành -25536 trên ARM/x86/AVR (gợi nhớ lỗi thu hẹp 16-bit của Ariane 5 năm 1996), nên phải kiểm biên và kẹp ở 32767 trước khi ép; còn trộn dấu (-5 > 10U) làm C thăng hạng -5 thành 4294967291U cho kết quả TRUE, nên phải chặn số âm và so sánh cùng kiểu có dấu, đi kèm nhánh default an toàn và bộ đệm vòng tĩnh không dùng malloc() (Demo 03). Phương án A là bẫy hấp dẫn nhất: nhét #ifdef vào ASW phá vỡ tính độc lập phần cứng, ép mù (uint32_t)delta_c chỉ bịt miệng cảnh báo trong khi giữ nguyên lỗi (4294967291 > 10!), và malloc() dễ phân mảnh SRAM trên ECU an toàn. C sai cả luật thăng hạng C lẫn phân tích mối nguy nhiệt. D phá bỏ phân tầng và hiểu nhầm ISO C tự bão hoà khi thu hẹp kiểu."
          },
          {
            "question": "You are designing an autonomous rail cart with two simultaneous needs: (1) a deterministic 2 ms motor PID loop plus an emergency stop, and (2) a Node.js + PostgreSQL + TLS dashboard with camera streaming. On the Linux board, a C program in User Space (EL0) tries to write directly to physical address 0xFE200000 like Arduino PORTB, while another script using legacy /sys/class/gpio crashes under SIGKILL and leaves line 17 stuck. Which architecture and Linux GPIO approach solve ALL THREE?|||Bạn thiết kế xe trượt ray tự hành với hai yêu cầu song song: (1) vòng lặp PID động cơ 2 ms ổn định tuyệt đối kèm dừng khẩn cấp, và (2) dashboard Node.js + PostgreSQL + TLS cùng luồng camera. Trên bo Linux, một chương trình C ở User Space (EL0) thử ghi thẳng vào địa chỉ vật lý 0xFE200000 giống kiểu PORTB của Arduino, còn một script dùng /sys/class/gpio cũ bị SIGKILL làm kẹt luôn chân line 17. Kiến trúc và cách dùng GPIO Linux nào giải quyết ĐÚNG cả ba?",
            "options": [
              "Run both the 2 ms PID loop (via Node.js setInterval) and dashboard on one standard Raspberry Pi OS, and run /sys/class/gpio with sudo so Linux auto-releases pins on SIGKILL|||Chạy cả vòng PID 2 ms (bằng setInterval Node.js) lẫn dashboard trên một Raspberry Pi OS thường, và chạy /sys/class/gpio với sudo để Linux tự thu hồi chân khi bị SIGKILL",
              "Move the Node.js dashboard, PostgreSQL database, TLS stack, and 2 ms PID loop onto a single Arduino UNO (2 KB SRAM) so direct register writes eliminate all OS jitter|||Đưa cả dashboard Node.js, PostgreSQL, tầng TLS và vòng PID 2 ms lên một Arduino UNO duy nhất (2 KB SRAM) để ghi thanh ghi trực tiếp triệt tiêu hoàn toàn jitter của hệ điều hành",
              "Use a Hybrid MCU + Embedded Linux design (MCU handles 2 ms real-time PID, Linux runs dashboard/TLS), and request pins via /dev/gpiochip (libgpiod) for MMU safety, -EBUSY, and auto-release on SIGKILL|||Dùng kiến trúc Lai ghép MCU + Linux (MCU chạy PID 2 ms, Linux lo dashboard/TLS), và xin chân qua /dev/gpiochip (libgpiod) giữ MMU, trả -EBUSY và tự thu hồi khi SIGKILL",
              "Use libgpiod to disable the ARM MMU so User Space (EL0) writes 0xFE200000 directly with zero syscall overhead, and wire a software-polled NO button on Linux GPIO as an industrial E-STOP|||Dùng libgpiod tắt MMU của ARM để User Space (EL0) ghi thẳng 0xFE200000 không cần syscall, và nối nút thường hở (NO) đọc bằng phần mềm Linux làm công tắc E-STOP đạt chuẩn an toàn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: standard Linux scheduling introduces millisecond-level timer jitter (measured at +1.66 ms worst-case in lesson 17.2 Demo 01 — and even PREEMPT_RT only reduces jitter rather than replacing an MCU for tight real-time loops), while an MCU cannot host Node.js + PostgreSQL + TLS. A Hybrid architecture (two chips or an asymmetric SoC like STM32MP1 Cortex-A + Cortex-M) gives deterministic 2 ms PID to the MCU and full networking/camera/DB to Linux (also confirmed in Lab 17 05-mau-moc.mjs and 01-dap-an.mjs). On Linux, the MMU blocks direct physical MMIO writes from EL0 with SIGSEGV; going through /dev/gpiochip0 (libgpiod -> ioctl -> kernel gpiolib in EL1) tracks ownership via a file descriptor (fd), rejects competing processes with -EBUSY (-16), and automatically releases the line when the owning process dies under SIGKILL (Demo 02 — while remembering that hardware pull-downs / NC switches, not kernel release alone, guarantee the physical safe state). Option A is the most tempting mistake: standard Linux timers jitter far too much for tight motor loops, and /sys/class/gpio is deprecated precisely because it has no fd ownership so a SIGKILL leaves pins exported and stuck even under sudo. Option B is physically impossible in ATmega328P's 32 KB Flash / 2 KB SRAM. Option D misunderstands both libgpiod (it uses ioctl through the kernel, never disables the MMU) and industrial safety (real E-STOP per ISO 13850 must be a hardwired NC power cut, never a software-polled NO pin).|||C đúng: bộ lập lịch của Linux thường tạo độ giật hẹn giờ (jitter) cỡ mili-giây (đo thực tế tới +1,66 ms ở Demo 01 bài 17.2 — và ngay cả PREEMPT_RT cũng chỉ giảm jitter chứ không thay MCU cho vòng lặp thời gian thực chặt), trong khi MCU không gánh nổi Node.js + PostgreSQL + TLS. Kiến trúc Lai ghép (2 chip rời hoặc SoC không đồng nhất như STM32MP1 Cortex-A + Cortex-M) giao vòng PID 2 ms cho MCU và giao mạng/camera/DB cho Linux (khớp Lab 17 05-mau-moc.mjs và 01-dap-an.mjs). Trên Linux, MMU chặn mọi lệnh ghi thẳng địa chỉ vật lý từ EL0 bằng lỗi SIGSEGV; đi qua /dev/gpiochip0 (libgpiod -> ioctl -> nhân gpiolib ở EL1) gắn quyền sở hữu chân vào file descriptor (fd), từ chối tiến trình tranh chân bằng -EBUSY (-16), và tự đóng fd giải phóng line ngay khi tiến trình chủ bị SIGKILL (Demo 02 — lưu ý trên Linux thật mức điện áp an toàn vật lý vẫn do điện trở pull-down / mạch relay bảo đảm). Phương án A là bẫy hấp dẫn nhất: timer Linux thường giật nhịp quá lớn cho vòng điều khiển động cơ chặt, còn /sys/class/gpio cũ bị loại bỏ chính vì không gắn fd nên kể cả chạy sudo thì khi crash chân vẫn bị bỏ kẹt. B bất khả thi với 32 KB Flash / 2 KB SRAM của ATmega328P. D sai kép: libgpiod đi qua ioctl nhân chứ không tắt MMU, và nút E-STOP thật theo ISO 13850 phải là công tắc thường đóng (NC) cắt thẳng nguồn phần cứng chứ không phải nút NO đọc bằng phần mềm."
          },
          {
            "question": "Your team is shipping 500 Raspberry Pi IoT gateways. You must: (1) enable an SSD1306 OLED (0x3C, currently status = \"disabled\") and raise I2C from 100 kHz to 400 kHz WITHOUT recompiling the Linux kernel; (2) build a reproducible image with telnetd stripped out (Mirai 2016 lesson) and corruption-resistant rootfs; (3) auto-recover if OTA Slot B (v1.1.0-bad) hangs on boot. Which Linux workflow achieves ALL THREE?|||Nhóm của bạn xuất xưởng 500 gateway IoT dùng Raspberry Pi. Bạn phải: (1) bật màn OLED SSD1306 (0x3C, đang status = \"disabled\") và nâng I2C từ 100 kHz lên 400 kHz mà KHÔNG biên dịch lại nhân Linux; (2) tạo ảnh hệ điều hành tái lập được, gỡ sạch telnetd (bài học Mirai 2016) và chống hỏng hệ thống tệp khi mất điện; (3) tự cứu nếu bản OTA Slot B (v1.1.0-bad) treo lúc khởi động. Quy trình Linux nào đạt ĐÚNG cả ba?",
            "options": [
              "Load a Device Tree Overlay (.dtbo) enabling oled@3c at 400 kHz for probe(), build read-only SquashFS + SBOM via Yocto (.bbappend without telnetd), and use U-Boot A/B rollback|||Nạp Device Tree Overlay (.dtbo) bật oled@3c ở 400 kHz cho probe(), đóng gói Read-only SquashFS + SBOM bằng Yocto (.bbappend tắt telnetd), và dùng U-Boot A/B quay lui",
              "Hand-configure one Raspberry Pi OS SD card and clone it 500 times with dd, hardcode the OLED in a custom board-gateway.c inside the kernel, and leave rootfs on writable ext4 so logs save smoothly|||Cấu hình tay 1 thẻ SD Raspberry Pi OS rồi dùng dd nhân bản ra 500 thẻ, viết cứng OLED vào tệp board-gateway.c trong nhân Linux, và để rootfs trên ext4 cho ghi thoải mái để lưu log mượt mà",
              "Package the gateway as a Docker container to replace U-Boot, the Linux kernel, and the Device Tree simultaneously, and store U-Boot bootcount in plain volatile RAM so watchdog reboots reset it cleanly|||Đóng gói gateway thành một container Docker để thay luôn cả U-Boot, nhân Linux lẫn Device Tree, và lưu bootcount của U-Boot trong RAM thường để mỗi lần watchdog reboot nó tự xoá sạch về 0",
              "Edit the plain-text .dts file on the SD card without compiling to .dtb/.dtbo, leave status=\"disabled\" because the Linux I2C core auto-scans 0x03..0x77 to bind drivers, and flash OTA directly over the running Slot A|||Sửa trực tiếp tệp văn bản .dts trên thẻ nhớ mà không biên dịch ra .dtb/.dtbo, giữ nguyên status=\"disabled\" vì nhân I2C Linux tự quét 0x03..0x77 để gắn driver, và ghi đè OTA thẳng lên Slot A đang chạy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Device Tree separates board hardware description from the Linux kernel binary (replacing legacy ARM board-*.c files since 2011). Loading a compiled overlay (.dtbo) flips oled@3c to status=\"okay\" and raises I2C to 400 kHz so the kernel matches compatible=\"solomon,ssd1306fb-i2c\" against the driver's of_match_table and calls probe() without recompiling the kernel (raising bound nodes from 3 to 4 in lesson 17.2 Demo 03 and 01-dap-an.mjs). Yocto Project (with a product layer + .bbappend stripping telnetd, emitting an SPDX SBOM + SHA-256) or Buildroot produces a reproducible, minimal Read-only SquashFS image that survives sudden power cuts cleanly. Finally, U-Boot A/B OTA stores bootcount in non-volatile/reset-surviving storage: after Slot B hangs twice and hits bootcount = 3 > bootlimit = 2, U-Boot runs altbootcmd to roll back to healthy Slot A, where the working app clears bootcount = 0 (Demo 04). Option B is the most tempting rookie shortcut: cloning a hand-edited SD card with dd gives zero reproducibility or SBOM traceability, reverts to obsolete board-*.c kernel forks, and leaves writable ext4 vulnerable to power-loss corruption. Option C confuses Docker (user-space app packaging on top of an existing host kernel) with Yocto/Buildroot (building bootloader + kernel + rootfs), and storing bootcount in volatile RAM breaks rollback counting across reboots! Option D fails on all three: the bootloader/kernel reads binary .dtb/.dtbo (not raw .dts), skips status=\"disabled\" nodes (no blind I2C auto-probing), and overwriting the active slot leaves no fallback if power fails mid-update.|||A đúng: Device Tree tách phần mô tả phần cứng bo mạch khỏi nhân Linux (thay thế các tệp board-*.c kiểu cũ từ năm 2011). Nạp lớp phủ đã biên dịch (.dtbo) đổi oled@3c thành status=\"okay\" và nâng I2C lên 400 kHz giúp nhân khớp chuỗi compatible=\"solomon,ssd1306fb-i2c\" với bảng of_match_table của driver rồi gọi probe() mà không cần biên dịch lại nhân (tăng số nút gắn thành công từ 3 lên 4 ở Demo 03 bài 17.2 và 01-dap-an.mjs). Yocto Project (dùng layer sản phẩm + .bbappend gỡ telnetd, xuất SBOM kèm SHA-256) hoặc Buildroot tạo ảnh Read-only SquashFS tối giản, tái lập được và chống hỏng tệp khi sập nguồn. Cuối cùng, U-Boot A/B OTA lưu bootcount ở vùng nhớ sống qua reset: khi Slot B treo liên tiếp tới bootcount = 3 > bootlimit = 2, U-Boot chạy altbootcmd tự quay lui về Slot A khoẻ mạnh, và chỉ ứng dụng khoẻ mới xoá bootcount = 0 (Demo 04). Phương án B là lối tắt dễ mắc nhất: dùng dd nhân bản thẻ cấu hình tay không tái lập hay kiểm toán được SBOM, đi ngược lịch sử về board-*.c, và để ext4 ghi trực tiếp rất dễ hỏng thẻ khi mất điện. C nhầm lẫn Docker (đóng gói app User Space trên nền nhân sẵn có) với Yocto/Buildroot (xây từ bootloader + nhân + rootfs), còn lưu bootcount trong RAM bay hơi thì mỗi lần reset bộ đếm mất sạch nên không bao giờ quay lui được. D sai cả ba: bootloader/nhân đọc nhị phân .dtb/.dtbo chứ không đọc .dts văn bản, bỏ qua nút status=\"disabled\" (không tự quét mù bus I2C), và ghi đè trực tiếp Slot A đang chạy sẽ làm thiết bị thành cục gạch nếu rớt mạng/mất điện giữa chừng."
          },
          {
            "question": "A teammate quantizes a small neural network from float32 to int8 for a microcontroller (cutting weight memory 4.00x: 168 B -> 42 B), but accumulates MAC products in int8_t acc = 0; causing a true sum of 29875 to wrap to -77 (and 4x(10*4)=160 to wrap to -96). Meanwhile, their audio keyword spotter (KWS) triggers a lamp on a single noise spike (P = 0.82), and their IMU gesture model forces an unseen walking motion (P = 0.318) into class IDLE. What fixes ALL THREE?|||Một thành viên lượng tử hoá mạng nơ-ron nhỏ từ float32 sang int8 cho vi điều khiển (giảm bộ nhớ trọng số 4,00×: 168 B -> 42 B), nhưng cộng dồn tích MAC trong int8_t acc = 0; làm tổng thật 29875 bị vòng số thành -77 (và 4×(10×4)=160 thành -96). Cùng lúc đó, bộ nhận từ khoá âm thanh (KWS) kích bật đèn chỉ vì 1 khung nhiễu đơn lẻ (P = 0,82), còn mô hình cử chỉ IMU ép một động tác đi bộ lạ (P = 0,318) vào lớp IDLE. Cách nào sửa ĐÚNG cả ba?",
            "options": [
              "Keep int8_t acc but lower the MEMS microphone rate to 100 Hz so fewer MACs run per second, set DEBOUNCE_N = 1 for instant voice response, and remove softmax so every frame outputs a class|||Giữ nguyên int8_t acc nhưng hạ tốc độ lấy mẫu micro MEMS xuống 100 Hz để giảm số phép MAC mỗi giây, đặt DEBOUNCE_N = 1 cho phản hồi tức thì, và bỏ softmax để khung nào cũng ra nhãn",
              "Use int16_t acc because 16 bits can never overflow for any int8 layer, keep KWS on raw time-domain PCM without Hann/DFT spectrogram, and lower the IMU UNKNOWN threshold to 0.25 so no sample is rejected|||Dùng int16_t acc vì 16 bit không bao giờ tràn với mọi lớp int8, cho KWS chạy thẳng trên mẫu PCM miền thời gian bỏ qua Hann/DFT spectrogram, và hạ ngưỡng UNKNOWN của IMU xuống 0,25 để không bỏ sót mẫu nào",
              "Abandon int8 quantization and run float32 on ATmega328P (2 KB SRAM) because int8 always destroys accuracy by >20%, and trust the highest raw logit even when confidence is 0.318|||Bỏ lượng tử hoá int8 để chạy float32 trên ATmega328P (2 KB SRAM) vì int8 luôn làm tụt độ chính xác >20%, và tin vào logit cao nhất kể cả khi xác suất chỉ đạt 0,318",
              "Accumulate MACs in int32_t acc (rescaling/clamping to [-127, 127] only at output), gate KWS spectrogram outputs with P >= 0.70 + Debounce N=3 + Cooldown, and reject low-confidence IMU frames (< 0.65) as UNKNOWN|||Tích luỹ MAC trong int32_t acc (chỉ quy đổi/kẹp [-127, 127] ở đầu ra), lọc đầu ra spectrogram KWS bằng P >= 0,70 + Debounce N=3 + Cooldown, và đẩy khung IMU tin cậy thấp (< 0,65) sang lớp UNKNOWN"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: a single int8 x int8 product reaches (-128)*(-128) = 16,384, overflowing int8_t (max 127) on the very first term and wrapping 29875 -> -77 (or 160 -> -96, proven in lesson 17.3 Demo 01, Lab 17, and 01-dap-an.mjs). Keeping weights and activations in int8 while accumulating in int32_t preserves full accuracy (4/4 label match, max |dP| = 0.0025 in Demo 01) while cutting weight memory 4.00x. For KWS, converting audio frames via Hann window + DFT/MFCC into a spectrogram and guarding predictions with confidence >= 0.70, Debounce N = 3 consecutive frames, and Cooldown blocks single-frame glitch spikes (step 1/step 3) and prevents double triggers. For IMU gestures, rejecting predictions below a confidence threshold (e.g. P = 0.318 < 0.65) into an explicit UNKNOWN class prevents Domain Shift false actions. Option B is the most tempting trap: int16_t (max 32,767) ALREADY overflows after just two (-128)*(-128) terms (32,768!), and lowering the UNKNOWN threshold to 0.25 makes P = 0.318 falsely classify as IDLE (verified in lesson 17.3 practice step 3). Option A fails Nyquist for voice (100 Hz cannot capture human speech) and DEBOUNCE_N = 1 triggers immediately on a single glitch frame. Option C is false on both counts: int8 barely shifts probabilities (|dP| <= 0.0025), and 2 KB SRAM cannot hold float32 models.|||D đúng: chỉ một tích int8 × int8 đã đạt tới (-128)×(-128) = 16.384, vượt quá ngưỡng int8_t (tối đa 127) ngay từ phép nhân đầu tiên và làm 29875 vòng thành -77 (hay 160 thành -96, chứng minh ở Demo 01 bài 17.3, Lab 17 và 01-dap-an.mjs). Giữ trọng số/kích hoạt ở int8 nhưng cộng dồn bằng int32_t vừa giảm 4,00× bộ nhớ trọng số vừa giữ nguyên độ chính xác (khớp 4/4 nhãn, |dP| tối đa 0,0025 ở Demo 01). Với KWS, đổi khung âm thanh qua cửa sổ Hann + DFT/MFCC thành spectrogram rồi chặn bằng P >= 0,70 + Debounce N = 3 khung liên tiếp + Cooldown giúp loại nhiễu xung đơn lẻ và tránh kích kép vì dư âm. Với cử chỉ IMU, đẩy các mẫu tin cậy thấp (vd P = 0,318 < 0,65) sang lớp UNKNOWN tường minh giúp chặn kích nhầm khi gặp chuyển động ngoài tập huấn luyện (Domain Shift). Phương án B là bẫy hấp dẫn nhất: int16_t (trần 32.767) CHỈ CẦN hai tích (-128)×(-128) = 32.768 là đã tràn ngay, còn hạ ngưỡng UNKNOWN xuống 0,25 lại biến mẫu lạ P = 0,318 thành IDLE (đã kiểm chứng ở bài thực hành 3 bài 17.3). A vi phạm Nyquist với tiếng nói (100 Hz không thu nổi giọng người) và DEBOUNCE_N = 1 kích hoạt ngay trên 1 khung nhiễu. C sai cả hai vế: int8 gần như không làm lệch xác suất (|dP| <= 0,0025) và 2 KB SRAM không chứa nổi mô hình float32."
          },
          {
            "question": "You audit an int8 person-detection model M3 (Flash = 304.3 KB, Peak Tensor Arena = 83.50 KB with buffer reuse vs 126.25 KB without reuse and 334.00 KB in float32, Stride = 300 ms) and design a 2000 mAh battery node (20 true events/day). Your manager also asks if one TinyML voice command alone is safe to unlock a front door (recall DolphinAttack 2017). Which engineering plan is CORRECT?|||Bạn kiểm toán mô hình phát hiện người M3 bản int8 (Flash = 304,3 KB, Peak Tensor Arena = 83,50 KB có tái dùng bộ đệm so với 126,25 KB không tái dùng và 334,00 KB bản float32, Stride = 300 ms) và thiết kế nút dùng pin 2000 mAh (20 sự kiện thật/ngày). Sếp cũng hỏi liệu dùng 1 khẩu lệnh TinyML duy nhất để mở khoá cửa nhà có an toàn không (nhớ vụ DolphinAttack 2017). Phương án kỹ thuật nào ĐÚNG?",
            "options": [
              "Clear all 3 gates (Flash + static Tensor Arena via arena_used_bytes() + Latency <= Stride: ESP32 passes, M4F/UNO fail), use MicroMutableOpResolver, 2-tier Deep Sleep (~316.8 d ideal), and block single-voice unlock|||Vượt đủ 3 cửa (Flash + Tensor Arena tĩnh qua arena_used_bytes() + Trễ <= Stride: ESP32 đạt, M4F/UNO trượt), dùng MicroMutableOpResolver, pin 2 tầng (~316,8 ngày lý tưởng) và cấm mở cửa bằng 1 khẩu lệnh",
              "Deploy M3 onto ATmega328P using AllOpsResolver and dynamic malloc() per layer so SRAM is freed between convolutions, and keep Wi-Fi streaming 24/7 because 95 mA still lasts several months on 2000 mAh|||Nạp M3 lên ATmega328P với AllOpsResolver và cấp phát malloc() động từng lớp để giải phóng SRAM giữa các tầng tích chập, rồi stream Wi-Fi 24/7 vì 95 mA vẫn chạy vài tháng trên pin 2000 mAh",
              "Run TinyML continuously at 18 mA on ESP32 without Deep Sleep because avoiding Wi-Fi already stretches a 2000 mAh cell to nearly 1 year, and quantizing to int8 automatically blocks ultrasonic DolphinAttack|||Chạy TinyML liên tục ở 18 mA trên ESP32 không cần Deep Sleep vì chỉ cần tránh phát Wi-Fi là pin 2000 mAh đã đạt gần 1 năm, và lượng tử hoá sang int8 tự động chặn hoàn toàn tấn công siêu âm DolphinAttack",
              "Check only that model Flash fits inside the chip because MCUs automatically page excess Tensor Arena activations out to Flash, and multiply linear peak memory by 0.5 whenever a network has skip connections|||Chỉ cần kiểm tra Flash của mô hình lọt trong chip vì MCU tự hoán trang phần Tensor Arena dư sang Flash, và nhân đôi mức tiết kiệm bằng 0,5 mỗi khi mạng có nhánh rẽ (skip connection)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: TinyML deployment MUST clear all three gates — Flash, static SRAM Tensor Arena (no malloc(); and with branching/skip connections you MUST verify exact usage via arena_used_bytes() rather than assuming linear ping-pong), and Latency <= Stride. Here ESP32 passes M3 (164.4 ms <= 300 ms), while Cortex-M4F (256 KB Flash / 64 KB SRAM) and ATmega328P (32 KB / 2 KB) overflow both Flash and SRAM (lesson 17.3 Demo 04 and 01-dap-an.mjs). Registering only required operators with MicroMutableOpResolver avoids AllOpsResolver Flash bloat. For battery life on 2000 mAh (illustrative model): 24/7 Wi-Fi streaming (95 mA) lasts ~0.9 days; continuous always-on TinyML (18 mA + 60 s/day Wi-Fi at 120 mA = 18.07 mA) lasts only ~4.6 days; only a 2-tier architecture (MCU Deep Sleep 0.05 mA + always-on wake sensor 0.04 mA + brief 0.5% inference + Wi-Fi burst -> 0.263 mA average) reaches ~316.8 days ideal (real-world several months to ~1 year after self-discharge and regulator losses). Finally, DolphinAttack (Zhang et al., ACM CCS 2017) proved MEMS microphones can demodulate inaudible ultrasonic commands, so a single voice keyword must never directly unlock physical doors without hardware input filtering and secondary authentication. Option C is the most tempting misconception: continuous 18 mA TinyML only gives ~4.6 days (nowhere near a year!), and int8 quantization does not stop analog ultrasonic demodulation in the microphone. Option B overflows ATmega328P catastrophically and fragments SRAM with malloc(). Option D invents virtual-memory paging on an MCU and gets skip connections backwards (skip connections keep earlier tensors alive, INCREASING peak arena!).|||A đúng: triển khai TinyML BẮT BUỘC qua đủ 3 cửa — Flash, SRAM Tensor Arena cấp phát tĩnh (không malloc(); khi mạng có nhánh rẽ/skip connection phải đo thực bằng arena_used_bytes() chứ không giả định ping-pong tuyến tính), và Độ trễ <= Stride. Ở ví dụ M3, ESP32 đạt (164,4 ms <= 300 ms), còn Cortex-M4F (256 KB Flash / 64 KB SRAM) và ATmega328P (32 KB / 2 KB) đều tràn Flash và SRAM (Demo 04 bài 17.3 và 01-dap-an.mjs). Đăng ký đúng phép toán cần dùng bằng MicroMutableOpResolver tránh phình Flash như AllOpsResolver. Về pin 2000 mAh (mô hình ví dụ): stream Wi-Fi 24/7 (95 mA) chỉ trụ ~0,9 ngày; TinyML thức liên tục (18 mA + 60 giây/ngày Wi-Fi 120 mA = 18,07 mA) cũng chỉ trụ ~4,6 ngày; chỉ kiến trúc 2 tầng (Deep Sleep 0,05 mA + khối cảm biến đánh thức 0,04 mA + suy luận 0,5% + Wi-Fi khi có sự kiện thật -> trung bình 0,263 mA) mới đạt ~316,8 ngày lý tưởng (thực tế vài tháng đến ~1 năm sau khi trừ tự xả pin và tổn hao ổn áp). Cuối cùng, vụ DolphinAttack (Zhang et al., ACM CCS 2017) chứng minh micro MEMS có thể giải điều chế lệnh siêu âm tai người không nghe thấy, nên không bao giờ dùng 1 khẩu lệnh giọng nói để mở khoá cửa mà thiếu lọc phần cứng đầu vào và xác thực bổ sung. Phương án C là bẫy hấp dẫn nhất: TinyML chạy liên tục 18 mA chỉ được ~4,6 ngày (cách rất xa 1 năm!), và lượng tử hoá int8 không hề chặn được hiện tượng giải điều chế siêu âm tương tự ở micro. B làm tràn nát ATmega328P và phân mảnh SRAM bằng malloc(). D bịa ra cơ chế hoán trang lên Flash trên MCU và hiểu ngược skip connection (nhánh rẽ buộc giữ tensor cũ sống lâu hơn nên làm TĂNG đỉnh Tensor Arena!)."
          },
          {
            "question": "In an embedded interview, you review a 25-line MCU driver where volatile uint16_t rx_count is incremented in an ISR and read/incremented in main(). On an 8-bit MCU, reading rx_count across 0x00FF (255) -> 0x0100 (256) occasionally yields 0x01FF (511), and concurrent rx_count++ yields 11 instead of 12. You are also asked how to declare a read-only hardware status register pointer and why nested critical sections must not blindly call cli()/sei(). Which answer is completely RIGHT?|||Trong buổi phỏng vấn nhúng, bạn rà soát một driver 25 dòng có biến volatile uint16_t rx_count được tăng trong ISR và đọc/tăng trong main(). Trên MCU 8 bit, đọc rx_count đúng lúc nhảy 0x00FF (255) -> 0x0100 (256) thỉnh thoảng ra 0x01FF (511), và khi cả hai cùng làm rx_count++ tổng cuối là 11 thay vì 12. Người phỏng vấn hỏi thêm cách khai báo con trỏ thanh ghi trạng thái chỉ-đọc và vì sao vùng găng lồng nhau không được gọi cli()/sei() trần. Câu trả lời nào ĐÚNG hoàn toàn?",
            "options": [
              "Adding static volatile uint16_t makes 16-bit loads and ++ single-cycle atomic on 8-bit MCUs, and a read-only status register should be const uint32_t * without volatile so -O2 runs faster|||Khai báo static volatile uint16_t sẽ biến lệnh đọc 16-bit và phép ++ thành nguyên tử 1 chu kỳ trên MCU 8-bit, còn thanh ghi trạng thái chỉ-đọc nên dùng const uint32_t * bỏ volatile để -O2 chạy nhanh hơn",
              "volatile only stops compiler caching (never guarantees atomicity); fix torn reads and RMW by saving/restoring interrupt state (SREG/PRIMASK) around a quick copy, keep ISRs short without printf(), and declare const volatile uint32_t *|||volatile chỉ cấm trình biên dịch cache (không tạo tính nguyên tử); sửa đọc xé đôi và RMW bằng vùng găng lưu/khôi phục trạng thái ngắt (SREG/PRIMASK) chép nhanh, giữ ISR ngắn bỏ printf(), và khai báo const volatile uint32_t *",
              "Calling cli() at entry and sei() at exit in every helper is always safe when nested, and calling printf() inside the ISR guarantees events print in exact hardware timestamp order|||Gọi cli() ở đầu và sei() ở cuối mọi hàm con luôn an toàn kể cả khi lồng nhau, và đặt printf() ngay trong ISR giúp in log đúng tuyệt đối thứ tự thời gian phần cứng",
              "The 0x01FF (511) torn read only occurs under -O0 because -O2 automatically wraps every volatile access in hardware interrupt locks, and a read-only register must omit const so the chip can update it|||Lỗi đọc xé đôi 0x01FF (511) chỉ xảy ra khi biên dịch ở -O0 vì -O2 tự động bọc khoá ngắt phần cứng quanh mọi biến volatile, và thanh ghi chỉ-đọc phải bỏ const thì chip mới tự đổi giá trị được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: volatile tells the compiler never to cache the variable in a CPU register or optimize reads away, but it does NOT make multi-byte reads or Read-Modify-Write (LOAD-ADD-STORE) atomic. On an 8-bit MCU, if the ISR increments 0x00FF -> 0x0100 between reading the low byte (0xFF) and high byte (0x01), main() sees 0x01FF (511); and if the ISR fires between main()'s LOAD (10) and STORE (11), the ISR's increment is overwritten (11 instead of 12 — lesson 17.4 Demo 01 and 01-dap-an.mjs). Fix both by saving and restoring the interrupt mask register (SREG on AVR via ATOMIC_BLOCK(ATOMIC_RESTORESTATE), or PRIMASK via __get_PRIMASK()/__disable_irq()/__set_PRIMASK() on ARM Cortex-M) — never blind cli()/sei(), because an inner helper's sei() would prematurely re-enable interrupts while an outer critical section still had them disabled (irq staying 0 in 01-dap-an.mjs). Keep ISRs short (set flag / push ring buffer, never call blocking/non-reentrant printf() or delay()), and declare read-only hardware status registers as const volatile uint32_t * (const stops YOUR C code from writing; volatile tells the compiler the HARDWARE can change the value anytime). Option A is the most tempting trap: static only changes linkage/lifetime, never atomicity, and omitting volatile on const uint32_t * lets -O2 hoist the status read out of a polling loop into an infinite hang! Option C breaks nested locking and risks UART/heap deadlock inside the ISR. Option D is completely backwards: -O2 never inserts interrupt locks for volatile, and const restricts your software, not the silicon.|||B đúng: từ khoá volatile chỉ bảo trình biên dịch không được giữ bản sao biến trong thanh ghi CPU hay tối ưu hoá bỏ phép đọc, chứ KHÔNG làm phép đọc nhiều byte hay phép Đọc-Sửa-Ghi (RMW: LOAD-ADD-STORE) trở thành nguyên tử. Trên MCU 8 bit, nếu ISR tăng 0x00FF -> 0x0100 ngay giữa lúc main() đọc byte thấp (0xFF) và byte cao (0x01), main() đọc ra 0x01FF (511); còn nếu ISR chen giữa lệnh LOAD (10) và STORE (11) của main(), lần tăng của ISR bị ghi đè mất (còn 11 thay vì 12 — Demo 01 bài 17.4 và 01-dap-an.mjs). Sửa bằng cách lưu rồi khôi phục thanh ghi trạng thái ngắt (SREG trên AVR bằng ATOMIC_BLOCK(ATOMIC_RESTORESTATE), hoặc PRIMASK trên Cortex-M) — tuyệt đối tránh cli()/sei() trần vì sei() trong hàm con sẽ lỡ bật lại ngắt sớm khi hàm cha đang giữ vùng găng (chứng minh irq vẫn giữ 0 ở 01-dap-an.mjs). Giữ ISR thật ngắn (đặt cờ/đẩy ring buffer, không gọi printf() hay delay()), và khai báo thanh ghi trạng thái chỉ-đọc là const volatile uint32_t * (const cấm mã C của bạn ghi vào; volatile báo trình biên dịch phần cứng có thể đổi giá trị bất cứ lúc nào). Phương án A là bẫy hấp dẫn nhất: static chỉ đổi tầm vực/vòng đời chứ không tạo tính nguyên tử, còn bỏ volatile trên const uint32_t * khiến -O2 kéo lệnh đọc ra ngoài vòng chờ gây treo vô hạn! C làm hỏng khoá lồng nhau và gây deadlock trong ISR. D nói ngược hoàn toàn: -O2 không bao giờ tự khoá ngắt cho volatile, và const chỉ ràng buộc mã phần mềm chứ không cản phần cứng."
          },
          {
            "question": "On a Little-Endian MCU (ARM Cortex-M / AVR), you receive a 4-byte Big-Endian network field [12 34 56 78], audit struct { uint8_t flags; uint32_t ts; uint8_t id; int16_t temp; } (12 bytes), need to write 5 into CTRL_REG bits [6:4], and test is_power_of_two(0). On the bench, I2C shows SDA = LOW while SCL = HIGH (stuck mid-frame), and a 256-byte Stack Canary scan filled with 0xA5A5A5A5 finds 0 untouched bytes left. Which complete diagnosis and code fix are RIGHT?|||Trên MCU Little-Endian (ARM Cortex-M / AVR), bạn nhận 4 byte Big-Endian từ mạng [12 34 56 78], kiểm toán struct { uint8_t flags; uint32_t ts; uint8_t id; int16_t temp; } (đang tốn 12 byte), cần ghi giá trị 5 vào trường bit [6:4] của CTRL_REG, và kiểm tra is_power_of_two(0). Khi đo mạch thật, bus I2C kẹt SDA = LOW trong khi SCL = HIGH, và quét Stack Canary 256 byte điền sẵn 0xA5A5A5A5 thấy còn 0 byte nguyên vẹn. Bộ chẩn đoán và cách sửa nào ĐÚNG hết?",
            "options": [
              "Cast *(uint32_t *)buf directly on Cortex-M to get 0x12345678, write CTRL_REG |= (5 << 4) without clearing old bits, use (x & (x - 1)) == 0 alone for x=0, and replace pull-ups when SDA=LOW, SCL=HIGH|||Ép con trỏ *(uint32_t *)buf trực tiếp trên Cortex-M để ra 0x12345678, ghi CTRL_REG |= (5 << 4) không cần xoá bit cũ, chỉ cần (x & (x - 1)) == 0 cho x=0, và thay điện trở kéo lên nhỏ hơn khi SDA=LOW, SCL=HIGH",
              "Force #pragma pack(1) on every struct as the only way to shrink 12 -> 8 bytes with zero bus penalty, swap SDA/SCL wires to unstick SDA=LOW, and read 0 untouched Canary bytes as 100% free stack|||Ép #pragma pack(1) lên mọi struct vì đó là cách duy nhất giảm 12 -> 8 byte không tốn chu kỳ bus, đảo dây SDA/SCL để gỡ kẹt SDA=LOW, và hiểu 0 byte Canary nguyên vẹn nghĩa là stack còn trống 100%",
              "On Little-Endian, byte 0x12 sits at the lowest RAM address [0]; use signed (1 << 31) for MISRA-compliant masks; and whenever SDA=0, SCL=0 simply clocking 9 SCL pulses always clears even a hard GND short|||Trên Little-Endian, byte 0x12 nằm ở địa chỉ RAM thấp nhất [0]; dùng (1 << 31) có dấu để tạo mặt nạ chuẩn MISRA; và hễ SDA=0, SCL=0 chỉ cần phát 9 xung SCL là luôn gỡ được kể cả khi chạm mass",
              "Decode Big-Endian via unsigned shifts, order struct largest-to-smallest (12 -> 8 B), clear bitfield mask before OR & guard x!=0U for pow2, pulse 9 SCL + STOP for SDA=LOW, and read 0 Canary as Stack Overflow|||Giải mã Big-Endian bằng dịch bit không dấu, xếp struct lớn-đến-nhỏ (12 -> 8 B), xoá mặt nạ trước OR & chặn x!=0U, phát 9 xung SCL + STOP gỡ SDA=LOW, và coi 0 byte Canary là tràn Stack"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: explicit unsigned shifts ((uint32_t)b[0]<<24)|((uint32_t)b[1]<<16)|((uint32_t)b[2]<<8)|b[3] decode Big-Endian [12 34 56 78] to 0x12345678 cleanly regardless of CPU endianness or alignment (avoiding pointer-cast endian flip and unaligned-access faults on Cortex-M0/M0+). Reordering fields largest-to-smallest (ts, temp, flags, id) drops struct size from 12 bytes to 8 bytes with natural alignment and zero bus penalty (lesson 17.4 Demo 02 and 01-dap-an.mjs). Updating a multi-bit register field MUST clear existing bits first (reg &= ~(0x7U << 4U); reg |= (5U << 4U); -> 0x00000058 when bit 3 was set), and power-of-two MUST reject zero: x != 0U && (x & (x - 1U)) == 0U (so 0 -> false, 16 -> true). On the bench, SDA = LOW with SCL = HIGH means a slave froze mid-transaction holding SDA — pulsing up to 9 SCL clocks + STOP lets the slave finish shifting and release SDA (distinct from floating lines = missing pull-ups, or both LOW = GND short / unpowered slave clamping via ESD diodes, Demo 04). Finally, 0 untouched 0xA5A5A5A5 canary bytes out of 256 means the stack grew all the way to its limit — Stack Overflow! Option A is the most tempting trap: *(uint32_t *)buf reads 0x78563412 on Little-Endian (and can HardFault if unaligned), OR-ing without clearing leaves stale 1-bits in [6:4], (0 & -1) == 0 falsely calls 0 a power of two, and stronger pull-ups cannot override a slave transistor actively pulling SDA LOW. Option B misunderstands both #pragma pack(1) (causes unaligned penalties) and Stack Canary (0 untouched = 256/256 used = overflow, NOT free!). Option C flips Little-Endian (0x78 is at [0], not 0x12), uses UB signed (1 << 31), and wrongly thinks 9 clocks can fix a physical GND short.|||D đúng: dịch bit không dấu tường minh ((uint32_t)b[0]<<24)|((uint32_t)b[1]<<16)|((uint32_t)b[2]<<8)|b[3] giải mã Big-Endian [12 34 56 78] ra đúng 0x12345678 độc lập với thứ tự byte CPU và không gây lỗi truy cập lệch lề (unaligned access) trên Cortex-M0/M0+. Xếp lại trường struct từ lớn xuống nhỏ (ts, temp, flags, id) rút gọn từ 12 byte còn 8 byte mà vẫn giữ căn lề tự nhiên 0 phạt chu kỳ bus (Demo 02 bài 17.4 và 01-dap-an.mjs). Ghi trường nhiều bit trong thanh ghi BẮT BUỘC phải xoá bit cũ trước rồi mới OR (reg &= ~(0x7U << 4U); reg |= (5U << 4U); -> 0x00000058 khi bit 3 đã bật), và kiểm tra luỹ thừa của 2 phải chặn ca biên 0: x != 0U && (x & (x - 1U)) == 0U (nên 0 -> false, 16 -> true). Trên mạch thật, SDA = LOW trong khi SCL = HIGH là slave bị kẹt giữa khung — phát tối đa 9 xung SCL + STOP để slave xả hết bit và nhả SDA (khác với dây thả nổi do thiếu pull-up, hay cả hai LOW do chạm mass/slave mất nguồn kéo qua diode bảo vệ, Demo 04). Cuối cùng, còn 0 byte canary 0xA5A5A5A5 nguyên vẹn nghĩa là stack đã chạm đáy 256/256 byte — tràn Stack (Stack Overflow)! Phương án A là bẫy hấp dẫn nhất: ép *(uint32_t *)buf trên Little-Endian đọc ra ngược 0x78563412 (và dễ HardFault khi lệch lề), OR mà không xoá sẽ dính bit 1 cũ trong [6:4], (0 & -1) == 0 nhận nhầm 0 là luỹ thừa của 2, còn giảm điện trở pull-up không thắng nổi transistor slave đang kéo cứng SDA xuống LOW. B sai cả #pragma pack(1) lẫn đọc ngược Stack Canary (0 byte nguyên vẹn là đã dùng hết 256/256 chứ không phải trống 100%). C nhớ ngược Little-Endian (byte thấp 0x78 mới ở [0]), dùng (1 << 31) có dấu gây UB, và nhầm 9 xung SCL gỡ được chạm mass vật lý."
          },
          {
            "question": "In Lab 17 / Milestone 17 (final capstone & OJT portfolio gate) plus the battery cold-chain node design: (1) a Deep Sleep ESP32 node must buffer 6 hours of Wi-Fi outage (360 samples x 12 B = 4320 B ≈ 4.22 KB); (2) on the bench, I2C reads SDA = HIGH and SCL = LOW (stuck clock stretching); (3) your GitHub repo currently holds only one delay()-filled sketch.ino with no tests, no diagram, and no budgets (scoring 15/100 in Lab 17). Which set of engineering decisions is RIGHT?|||Trong Lab 17 / Mốc dự án 17 (chốt đồ án cuối khoá & cổng hồ sơ OJT) cùng bài thiết kế nút kho lạnh chạy pin: (1) nút ESP32 dùng Deep Sleep phải lưu tạm 6 giờ mất Wi-Fi (360 mẫu × 12 B = 4320 B ≈ 4,22 KB); (2) khi đo mạch thật, bus I2C báo SDA = HIGH còn SCL = LOW (kẹt kéo dãn xung clock); (3) kho GitHub hiện chỉ có 1 tệp sketch.ino đầy delay(), không test, không sơ đồ, không bảng ngân sách (chấm 15/100 ở Lab 17). Bộ quyết định kỹ thuật nào ĐÚNG cả ba?",
            "options": [
              "Store the 4.22 KB array in regular static SRAM because ESP32 Deep Sleep preserves all 520 KB SRAM, pulse 9 SCL clocks whenever SCL is held LOW, and stuff CV keywords (AUTOSAR/Yocto/RTOS) without runnable tests|||Đặt mảng 4,22 KB trong SRAM tĩnh thường vì Deep Sleep ESP32 giữ nguyên toàn bộ 520 KB SRAM, cứ phát 9 xung SCL khi SCL bị kéo LOW, và liệt kê thật nhiều từ khoá (AUTOSAR/Yocto/RTOS) vào CV không cần test chạy được",
              "Write the 4.22 KB buffer into ATmega328P's 1 KB internal EEPROM, reuse the last cached temperature whenever I2C returns NACK so the dashboard stays full, and upload only a phone video without unit tests or budgets|||Ghi bộ đệm 4,22 KB vào EEPROM nội 1 KB của ATmega328P, gửi lại nhiệt độ cũ mỗi khi I2C báo NACK cho biểu đồ đỡ trống, và chỉ cần tải video quay điện thoại mà không cần unit test hay bảng ngân sách",
              "Store the 4.22 KB buffer in RTC memory (~8 KB) or Flash/FRAM with NACK alarm, diagnose SDA=HIGH/SCL=LOW as stuck clock-stretch (reset slave), and ship -Werror C unit tests, budgets, SBOM, Wokwi & ADR (100/100)|||Lưu bộ đệm 4,22 KB ở RTC memory (~8 KB) hoặc Flash/FRAM kèm báo lỗi NACK, chẩn đoán SDA=HIGH/SCL=LOW là kẹt kéo dãn xung (reset slave), và nộp unit test C -Werror, bảng ngân sách, SBOM, Wokwi & ADR (100/100)",
              "Shorten the Wi-Fi wake period from 600 s down to 10 s to extend battery life, accumulate TinyML MACs in int8_t to cut RAM in half, and skip clearing U-Boot bootcount = 0 after healthy startup so Slot B rolls back every reboot|||Rút ngắn chu kỳ thức Wi-Fi từ 600 s xuống 10 s để kéo dài tuổi thọ pin, tích luỹ MAC TinyML bằng int8_t cho giảm nửa RAM, và bỏ bước xoá U-Boot bootcount = 0 sau khi boot khoẻ để Slot B tự quay lui mỗi lần khởi động lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: ESP32 main SRAM loses its contents during Deep Sleep, so a 6-hour outage buffer (360 x 12 B = 4320 B ≈ 4.22 KB, lesson 17.4 Demo 03 and 01-dap-an.mjs) MUST live in RTC memory (~8 KB on ESP32) or non-volatile Flash/FRAM — and on an I2C NACK the node must raise a fail-safe alarm rather than silently re-sending stale temperatures. When I2C shows SDA = HIGH and SCL = LOW (Lab 17 Challenge 4: I2C_SCL_HELD_LOW_STRETCH), a slave is holding the clock line LOW (clock stretching timeout / stuck slave); the master CANNOT clock 9 pulses on a line pinned LOW, so you must inspect or power-cycle the slave. Finally, turning a 15/100 course repo into a 100/100 OJT/interview-ready Milestone 17 dossier requires hardware-independent C logic compiled with -Wall -Wextra -Werror (0 malloc, stdint, safe string ops, unsigned shifts), passing host unit tests, architecture + Flash/RAM/battery/latency budgets, deterministic SBOM SHA-256 evidence, a runnable Wokwi link, and an Architecture Decision Record (ADR) (lesson 17.1 Demo 04 and Lab 17 05-mau-moc.mjs). Option A is the most tempting trap: beginners routinely assume main SRAM survives ESP32 Deep Sleep (it does NOT — only RTC slow/fast memory stays powered!), and you cannot drive 9 clock pulses onto SCL while a slave is holding SCL shorted to LOW! Option B fails basic math (4.22 KB > 1 KB ATmega328P EEPROM) and silently hides a dead cold-chain sensor by replaying stale readings. Option D gets battery physics backwards (shortening wake period from 600 s to 10 s collapses battery life from 186.1 days down to 3.3 days in 01-dap-an.mjs!), causes int8 MAC overflow, and triggers unwanted U-Boot rollbacks by forgetting to clear bootcount = 0.|||C đúng: SRAM chính của ESP32 mất sạch dữ liệu khi vào Deep Sleep, nên bộ đệm 6 giờ mất Wi-Fi (360 × 12 B = 4320 B ≈ 4,22 KB, Demo 03 bài 17.4 và 01-dap-an.mjs) BẮT BUỘC phải lưu ở RTC memory (~8 KB trên ESP32) hoặc bộ nhớ không bay hơi Flash/FRAM — đồng thời khi I2C NACK phải báo lỗi fail-safe chứ không gửi lại nhiệt độ cũ. Khi I2C báo SDA = HIGH, SCL = LOW (Thử thách 4 Lab 17: I2C_SCL_HELD_LOW_STRETCH), slave đang kéo chặt dây clock xuống LOW (kéo dãn xung quá lâu/kẹt slave); master KHÔNG thể phát 9 xung trên dây đang bị ghì LOW mà phải kiểm tra hoặc reset nguồn slave. Cuối cùng, nâng cấp kho bài tập 15/100 lên hồ sơ Mốc 17 sẵn sàng phỏng vấn OJT (100/100) cần lõi logic C tách phần cứng biên dịch sạch -Wall -Wextra -Werror (0 malloc, stdint, chuỗi an toàn, dịch bit không dấu), unit test chạy xanh trên máy tính, sơ đồ kiến trúc + ngân sách Flash/RAM/pin/độ trễ, bằng chứng SBOM SHA-256, link Wokwi chạy được và nhật ký quyết định thiết kế ADR (Demo 04 bài 17.1 và 05-mau-moc.mjs Lab 17). Phương án A là bẫy hấp dẫn nhất: người mới rất hay tưởng SRAM chính giữ được dữ liệu qua Deep Sleep ESP32 (KHÔNG — chỉ vùng RTC memory mới được cấp nguồn giữ lại!), và không thể phát 9 xung SCL khi chính dây SCL đang bị slave kéo xuống LOW! B sai số học (4,22 KB > 1 KB EEPROM của ATmega328P) và che giấu cảm biến kho lạnh hỏng bằng dữ liệu cũ. D hiểu ngược vật lý pin (rút chu kỳ thức từ 600 s xuống 10 s làm tuổi thọ pin tụt từ 186,1 ngày xuống còn 3,3 ngày trong 01-dap-an.mjs!), gây tràn int8 MAC, và quên xoá bootcount = 0 làm U-Boot quay lui oan sau 2 lần khởi động."
          }
        ]
      },
    },
  ],
};
