// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-nhung-iot-chuyen-sau). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-from-sand-to-a-blinking-led.mjs';
import c1 from './s01-electricity-from-zero.mjs';
import c2 from './s02-components.mjs';
import c3 from './s03-semiconductors.mjs';
import c4 from './s04-reading-and-building-circuits.mjs';
import c5 from './s05-inside-a-microcontroller.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
