// chay/2-kiem-thu-vien-vi.mjs
// Quét thư mục component thật trước và sau khi chuẩn hoá token, prop, tương phản và story.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const baseDir = path.dirname(fileURLToPath(import.meta.url));
const visualPropRe = /^(is)?(blue|red|green|gray|grey|white|black|big|small|large|bold|compact)$/i;
const hexRe = /#[0-9a-f]{3,8}\b/gi;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = relLum(fg);
  const l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function parseTokenPairs(tokensPath) {
  if (!tokensPath || !fs.existsSync(tokensPath)) return [];
  const css = fs.readFileSync(tokensPath, 'utf8');
  const blocks = [...css.matchAll(/(?::root|\[data-theme="dark"\])\s*\{([\s\S]*?)\}/g)];
  const pairs = [];
  for (const b of blocks) {
    const vars = Object.fromEntries(
      [...b[1].matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]])
    );
    for (const [fg, bg] of [
      ['--btn-primary-fg', '--btn-primary-bg'],
      ['--btn-danger-fg', '--btn-danger-bg'],
      ['--text-main', '--surface-subtle'],
      ['--text-main', '--surface-base'],
      ['--ok-fg', '--ok-bg'],
      ['--warn-fg', '--warn-bg'],
      ['--err-fg', '--err-bg'],
    ]) {
      if (vars[fg] && vars[bg]) pairs.push([vars[fg], vars[bg]]);
    }
  }
  return pairs;
}

function auditFolder(label, uiDir, tokensPath = null) {
  const files = fs.readdirSync(uiDir).filter((f) => f.endsWith('.tsx') && !f.endsWith('.stories.tsx')).sort();
  let visualProps = 0;
  let hardcodedHex = 0;
  let storiesPresent = 0;
  let storiesNeeded = 0;
  const colorPairs = parseTokenPairs(tokensPath);

  for (const file of files) {
    const src = fs.readFileSync(path.join(uiDir, file), 'utf8');

    const propNames = [...src.matchAll(/(?:type|interface)\s+\w*Props[^{;]*\{([^}]+)\}/g)]
      .flatMap((b) => [...b[1].matchAll(/(\w+)\??\s*:/g)].map((m) => m[1]));
    visualProps += propNames.filter((p) => visualPropRe.test(p)).length;

    hardcodedHex += (src.match(hexRe) ?? []).length;

    const fgMatch = src.match(/data-fg="(#[0-9a-f]{6})"/i);
    const bgMatch = src.match(/data-bg="(#[0-9a-f]{6})"/i);
    if (fgMatch && bgMatch) colorPairs.push([fgMatch[1], bgMatch[1]]);

    const isInteractive = /<(button|input|select|textarea)\b/.test(src);
    const required = isInteractive
      ? ['Default', 'AllVariants', 'Disabled', 'LongLabel']
      : ['Default', 'AllVariants', 'LongLabel'];
    storiesNeeded += required.length;

    const storyPath = path.join(uiDir, file.replace(/\.tsx$/, '.stories.tsx'));
    if (fs.existsSync(storyPath)) {
      const storySrc = fs.readFileSync(storyPath, 'utf8');
      const exported = new Set([...storySrc.matchAll(/export\s+const\s+(\w+)\b/g)].map((m) => m[1]));
      storiesPresent += required.filter((s) => exported.has(s)).length;
    }
  }

  let contrastFails = 0;
  let minContrast = Infinity;
  for (const [fg, bg] of colorPairs) {
    const ratio = contrast(fg, bg);
    if (ratio < minContrast) minContrast = ratio;
    if (ratio < 4.5) contrastFails++;
  }

  const coverage = Math.round((storiesPresent / storiesNeeded) * 100);
  const minText = minContrast.toFixed(2).replace('.', ',');
  console.log(
    `${label} | prop theo vẻ ngoài: ${String(visualProps).padStart(2)} | mã hex cứng: ${String(hardcodedHex).padStart(2)} | trượt AA: ${contrastFails} (thấp nhất ${minText}:1) | story: ${storiesPresent}/${storiesNeeded} (${coverage}%)`
  );
}

auditFolder('Trước chuẩn hoá', path.join(baseDir, 'mau/before'));
auditFolder('Sau chuẩn hoá  ', path.join(baseDir, 'mau/after/ui'), path.join(baseDir, 'mau/after/styles/tokens.css'));
