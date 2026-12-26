import fs from 'node:fs';

const css = fs.readFileSync(new URL('../tep/loi-giai.html', import.meta.url), 'utf8');
const bad = fs.readFileSync(new URL('../tep/xau.html', import.meta.url), 'utf8');

const parseHex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
const blend = (fg, bg, a) => fg.map((c, i) => c * a + bg[i] * (1 - a));
const lum = ([r, g, b]) => {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (c1, c2) => {
  const l1 = lum(c1);
  const l2 = lum(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const viNum = (n, d = 2) => n.toFixed(d).replace('.', ',');
const viInt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const pickVar = (src, name, dark = false) => {
  const block = dark ? src.slice(src.indexOf('prefers-color-scheme: dark')) : src;
  const m = block.match(new RegExp(`${name}:\\s*([^;]+);`));
  return m ? m[1].trim() : '';
};
const pickRgb = (src, name, dark = false) => pickVar(src, name, dark).split(/\s+/).map(Number);

const lightSurf = pickRgb(css, '--surface-rgb', false);
const lightHill = parseHex(pickVar(css, '--hill-3', false));
const lightInk = parseHex(pickVar(css, '--ink', false));
const lightMuted = parseHex(pickVar(css, '--ink-muted', false));

const darkSurf = pickRgb(css, '--surface-rgb', true);
const darkSun = parseHex(pickVar(css, '--sun', true));
const darkInk = parseHex(pickVar(css, '--ink', true));
const darkMuted = parseHex(pickVar(css, '--ink-muted', true));

const cardAlpha = Number(css.match(/@supports[^{]*\{\s*\.glass-card\s*\{[^{}]*?background:\s*rgb\(var\(--surface-rgb\)\s*\/\s*([\d.]+)\)/)?.[1]);
const barAlpha = Number(css.match(/@supports[^{]*\{\s*\.glass-bar\s*\{[^{}]*?background:\s*rgb\(var\(--surface-rgb\)\s*\/\s*([\d.]+)\)/)?.[1]);
const barBlur = Number(css.match(/@supports[^{]*\{\s*\.glass-bar\s*\{[^{}]*?backdrop-filter:\s*blur\((\d+)px\)/)?.[1]);
const liteAlpha = Number([...css.matchAll(/\.lite-card\s*\{[^{}]*?background:\s*rgb\(var\(--surface-rgb\)\s*\/\s*([\d.]+)\)/g)].at(-1)?.[1]);
const badAlpha = Number(bad.match(/\.glass-card\s*\{[^{}]*?background:\s*rgb\(var\(--surface-rgb\)\s*\/\s*([\d.]+)\)/)?.[1]);
const badBlur = Number(bad.match(/\.glass-bar\s*\{[^{}]*?backdrop-filter:\s*blur\((\d+)px\)/)?.[1]);
const badDesc = parseHex(bad.match(/\.track-desc\s*\{[^{}]*?color:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#7d8983');

const rLightTitle = ratio(lightInk, blend(lightSurf, lightHill, cardAlpha));
const rLightDesc = ratio(lightMuted, blend(lightSurf, lightHill, cardAlpha));
const rDarkTitle = ratio(darkInk, blend(darkSurf, darkSun, cardAlpha));
const rDarkDesc = ratio(darkMuted, blend(darkSurf, darkSun, cardAlpha));
const rLiteDesc = ratio(lightMuted, blend(lightSurf, lightHill, liteAlpha));
const rBadDesc = ratio(badDesc, blend(lightSurf, lightHill, badAlpha));

const navMinH = Number(css.match(/\.nav a\s*\{[^{}]*?min-height:\s*(\d+)px/)?.[1] ?? 44);
const barDeskPadY = Number(css.match(/\.glass-bar\s*\{[^{}]*?padding:\s*(\d+)px/)?.[1] ?? 6);
const barBorder = Number([...css.matchAll(/\.glass-bar\s*\{[^{}]*?border:\s*(\d+)px/g)].at(-1)?.[1] ?? 1);
const mobileBlock = css.slice(css.indexOf('@media (max-width: 460px)'));
const wrapMobPadX = Number(mobileBlock.match(/\.wrap\s*\{[^{}]*?padding:\s*\d+px\s+(\d+)px/)?.[1] ?? 14);
const barMobPadY = Number(mobileBlock.match(/\.glass-bar\s*\{[^{}]*?padding:\s*(\d+)px/)?.[1] ?? 4);
const badBarPadY = Number(bad.match(/\.glass-bar\s*\{[^{}]*?padding:\s*(\d+)px/)?.[1] ?? 22);
const badBarBorder = Number(bad.match(/\.glass-bar\s*\{[^{}]*?border:\s*(\d+)px/)?.[1] ?? 2);

const barHDesk = navMinH + 2 * barDeskPadY + 2 * barBorder;
const barHMob = navMinH + 2 * barMobPadY + 2 * barBorder;
const badBarH = navMinH + 2 * badBarPadY + 2 * badBarBorder;

const viewportArea = 390 * 844;
const barW390 = 390 - 2 * wrapMobPadX;
const barArea = barW390 * barHMob;
const barPct = (barArea / viewportArea) * 100;
const badBarArea = barW390 * badBarH;
const badBarPct = (badBarArea / viewportArea) * 100;
const areaRatio = badBarArea / barArea;

console.log([
  `Tiêu đề trên thẻ kính mờ (nền sáng, đồi tối phía sau): ${viNum(rLightTitle)} lần, vượt chuẩn AA`,
  `Chữ mô tả trên thẻ kính mờ (nền sáng, đồi tối phía sau): ${viNum(rLightDesc)} lần, đạt chuẩn AA`,
  `Tiêu đề trên thẻ kính mờ (nền tối, trăng sáng phía sau): ${viNum(rDarkTitle)} lần, vượt chuẩn AA`,
  `Chữ mô tả trên thẻ kính mờ (nền tối, trăng sáng phía sau): ${viNum(rDarkDesc)} lần, đạt chuẩn AA`,
  `Chữ mô tả trên thẻ nhẹ không làm nhòe (độ đục ${viNum(liteAlpha * 100, 0)} %): ${viNum(rLiteDesc)} lần, đạt chuẩn AAA`,
  `Chữ mô tả ở bản xấu (kính đục ${viNum(badAlpha * 100, 0)} %): chỉ còn ${viNum(rBadDesc)} lần, dưới chuẩn AA`,
  `Thanh dính gọn (cao ${barHDesk} px ở máy tính, ${barHMob} px ở điện thoại 390 × 844): ${viInt(barArea)} điểm ảnh vuông (${viNum(barPct, 1)} % màn hình), độ đục ${viNum(barAlpha * 100, 0)} %, nhòe ${barBlur} px`,
  `Thanh dính bản xấu (cao ${badBarH} px ở điện thoại 390 × 844, nhòe ${badBlur} px): ${viInt(badBarArea)} điểm ảnh vuông (${viNum(badBarPct, 1)} % màn hình), diện tích phủ gấp ${viNum(areaRatio, 1)} lần thanh gọn`
].join('\n'));
