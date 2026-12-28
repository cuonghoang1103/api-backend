import fs from 'node:fs';
import zlib from 'node:zlib';

const ugly = fs.readFileSync('tep/xau.html', 'utf8');
const sol = fs.readFileSync('tep/mau.html', 'utf8');

const stripCmt = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const getSvg = (html) => (stripCmt(html).match(/<svg[\s\S]*?<\/svg>/g) ?? []).join('\n');
const countShapes = (svg) => (svg.match(/<(path|rect|circle|ellipse|use)\b/g) ?? []).length;

const svgUgly = getSvg(ugly);
const svgSol = getSvg(sol);
const rawUgly = Buffer.byteLength(svgUgly, 'utf8');
const rawSol = Buffer.byteLength(svgSol, 'utf8');
const gzUgly = zlib.gzipSync(svgUgly).length;
const gzSol = zlib.gzipSync(svgSol).length;

const frameUgly = (ugly.match(/<g id="stage-frame-group"[\s\S]*?<\/g>/) ?? [''])[0];
const frameSol = (sol.match(/<path id="stage-frame"[^>]*\/>/) ?? [''])[0];
const rawFrameUgly = Buffer.byteLength(frameUgly, 'utf8');
const rawFrameSol = Buffer.byteLength(frameSol, 'utf8');

const lin = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const contrast = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const enInt = (n) => n.toLocaleString('en-US');
const cutPct = (a, b) => (((a - b) / a) * 100).toFixed(1);

const cShellUgly = contrast('#223b34', '#13191b');
const cShellSol = contrast('#529482', '#13191b');
const cShellLight = contrast('#3e7365', '#efeee7');
const cIcoUgly = contrast('#1b2420', '#192022');
const cIcoSol = contrast('#eaf0ed', '#192022');

console.log([
  `Corner frame before merging (4 paths, 4 decimal places): ${enInt(rawFrameUgly)} bytes`,
  `Corner frame after trimming and merging (1 path): ${enInt(rawFrameSol)} bytes (${cutPct(rawFrameUgly, rawFrameSol)}% smaller)`,
  `All inline SVGs in the ugly version: ${enInt(rawUgly)} raw bytes, ${enInt(gzUgly)} gzipped bytes, ${countShapes(svgUgly)} shape nodes`,
  `All inline SVGs in the final solution: ${enInt(rawSol)} raw bytes (${cutPct(rawUgly, rawSol)}% smaller), ${enInt(gzSol)} gzipped bytes (${cutPct(gzUgly, gzSol)}% smaller), ${countShapes(svgSol)} shape nodes`,
  `Lit Kibi shell on light stage: ${cShellLight.toFixed(2)}:1, clears the 3:1 graphics target`,
  `Hardcoded Kibi shell on dark stage (ugly version): ${cShellUgly.toFixed(2)}:1, sinks into the background`,
  `Lifted Kibi shell on dark stage (solution): ${cShellSol.toFixed(2)}:1, stands cleanly off the stage`,
  `Hardcoded icon stroke on dark card: ${cIcoUgly.toFixed(2)}:1, nearly invisible`,
  `currentColor icon stroke on dark card: ${cIcoSol.toFixed(2)}:1, exceeds AAA contrast`,
  `Symmetry around x = 160: eyes at 136 and 184 (24 units from center), ears at 76 and 230 (inner edge 70 units from center)`,
].join('\n'));
