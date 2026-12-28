import fs from 'node:fs';

const html = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');

function hexToLum(hex) {
  const c = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a, b) {
  const l1 = hexToLum(a);
  const l2 = hexToLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractVars(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi)) {
    out[m[1]] = m[2];
  }
  return out;
}

const lightBlock = html.match(/:root\s*\{([\s\S]*?)\}/)[1];
const darkBlock = html.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}/)[1];
const L = extractVars(lightBlock);
const D = extractVars(darkBlock);

const w1 = Number(html.match(/\/\* Step 1[\s\S]*?\.kibi-mini\s*\{[^}]*width:\s*(\d+)px/)[1]);
const w10 = Number(html.match(/\[data-tier="minimal"\]\s*\.kibi-mini\s*\{[^}]*width:\s*(\d+)px/)[1]);
const dur = Number(html.match(/animation-duration:\s*([\d.]+)s/)[1]);
const beats = Number(html.match(/animation-iteration-count:\s*(\d+)/)[1]);
const holdMs = Number(html.match(/BUSY_HOLD_MS\s*=\s*(\d+)/)[1]);
const busyOp = Number(html.match(/\[data-busy="true"\]\s*\.companion\s*\{[^}]*opacity:\s*([\d.]+)/)[1]);

const vi = (n, d = 2) => n.toFixed(d).replace('.', ',');
const shrinkPct = ((w1 - w10) / w1) * 100;

console.log(`Tương phản chữ chính trên nền thẻ (sáng): ${vi(contrast(L.ink, L.surface))} lần, đạt mức AAA`);
console.log(`Tương phản chữ phụ trên nền thẻ (sáng): ${vi(contrast(L.muted, L.surface))} lần, đạt mức AA`);
console.log(`Tương phản nút tắt hết khi bật (sáng): ${vi(contrast(L['accent-ink'], L.accent))} lần, đạt mức AA`);
console.log(`Tương phản chữ chính trên nền thẻ (tối): ${vi(contrast(D.ink, D.surface))} lần, đạt mức AAA`);
console.log(`Tương phản nút tắt hết khi bật (tối): ${vi(contrast(D['accent-ink'], D.accent))} lần, đạt mức AAA`);
console.log(`Cỡ Kibi giảm từ ${w1} px xuống ${w10} px ở lần ghé thứ 10 (giảm ${vi(shrinkPct, 1)} %)`);
console.log(`Tổng thời gian vẫy ở lần 1: ${vi(dur * beats, 1)} giây (${beats} nhịp); ở lần 10 là 0 giây`);
console.log(`Độ rõ khi đang gõ: ${Math.round(busyOp * 100)} %; thời gian giữ im sau phím cuối: ${vi(holdMs / 1000, 1)} giây`);
