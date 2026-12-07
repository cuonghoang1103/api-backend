// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-nhung-iot-chuyen-sau). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-from-sand-to-a-blinking-led.mjs';
import c1 from './s01-electricity-from-zero.mjs';
import c2 from './s02-components.mjs';
import c3 from './s03-semiconductors.mjs';
import c4 from './s04-reading-and-building-circuits.mjs';
import c5 from './s05-inside-a-microcontroller.mjs';
import c6 from './s06-embedded-c-and-c.mjs';
import c7 from './s07-timers-interrupts-and-low-power.mjs';
import c8 from './s08-the-analog-world.mjs';
import c9 from './s09-sensors-and-actuators.mjs';
import c10 from './s10-communication-buses.mjs';
import c11 from './s11-esp32-and-wireless.mjs';
import c12 from './s12-stm32-and-professional-embedded.mjs';
import c13 from './s13-iot-cloud.mjs';
import c14 from './s14-iot-security-and-reliability.mjs';
import c15 from './s15-project-ladder-i-from-basic-to-intermedi.mjs';
import c16 from './s16-project-ladder-ii-robots-and-self-drivin.mjs';
import c17 from './s17-careers-and-next-steps.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13, 14: c14, 15: c15, 16: c16, 17: c17 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
