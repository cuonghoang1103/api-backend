import { lesson as security } from './sec.mjs';
import { M, T, beRong, hop, ten, lamBo, trang, bia, nv, nen } from './khuon.mjs';

const course = 'Linux & Bash';
const chapters = {
  15: 'Linux on macOS and Windows', 19: 'Working in a real project',
  21: 'Check and fix a computer', 22: 'Tools on your computer',
};
const colors = [M.lam, M.nau, M.luc];

function fit(value, width, size, mono = false) {
  while (beRong(value, size, { mono }) > width) size--;
  if (size < 30) throw Error('Text too wide: ' + value);
  return size;
}

function label(x, y, value, width, size, m, mono = false) {
  return T(x, y, value, { c: fit(value, width, size, mono), m, giua: true, mono });
}

function flow(items) {
  const gap = 570;
  return items.map((item, i) => {
    const [name, detail] = item.split('|');
    const x = 960 + (i - 1) * gap;
    const m = colors[i];
    return (i ? ten(x - 330, 485, x - 237, 485, { m }) : '') +
      hop(x - 220, 292, 440, 385, { n: nen(m), v: m }) +
      hop(x - 220, 292, 440, 128, { n: m }) +
      label(x, 355, name, 400, 47, '#fff') +
      T(x, 540, detail, { c: 45, w: 380, d: 3, giua: true });
  }).join('');
}

function terminal([name, raw, focus, note = '']) {
  const lines = raw.split('\n');
  const size = Math.min(48, ...lines.map(line => fit(line, 1645, 48, true)));
  if (lines.length > 8 || !raw.includes(focus)) throw Error(raw);
  const step = Math.min(83, 376 / lines.length);
  const rows = lines.map((line, i) => {
    const y = 497 + (i - (lines.length - 1) / 2) * step;
    const at = line.indexOf(focus);
    const highlight = at < 0 ? '' : hop(135 + beRong(line.slice(0, at), size, { mono: true }), y - size * .68,
      beRong(focus, size, { mono: true }) + 12, size * 1.38, { n: '#18605e', r: 6 });
    return highlight + T(141, y, line, { c: size, a: 'start', mono: true, giua: true, m: at < 0 ? '#fff' : '#a5ffcf' });
  }).join('');
  return hop(100, 212, 1720, 588, { n: '#172d45' }) +
    hop(100, 212, 1720, 90, { n: '#304a65' }) +
    colors.map((m, i) => '<circle cx="' + (160 + i * 40) + '" cy="257" r="11" fill="' + m + '"/>').join('') +
    label(960, 257, name, 1270, 43, '#fff') + '<g data-lx-code="1">' + rows + '</g>' +
    (note ? label(960, 741, note, 1550, 42, '#ffd09e') : '');
}

export function lesson(key, title, pages) {
  const [, chapter, part] = key.match(/^lx-(15|19|21|22)-(\d+)$/);
  const bai = chapter + '.' + part;
  const meta = { khoa: course, duong: 'courses/linux-bash', chuong: chapters[chapter], bai,
    chang: [['book-open'], ['list'], ['flag']] };
  const items = pages.map(([kind, t, caption, ...args], i) => {
    if (i && fit(t, 1690, 62) !== 62) throw Error(t);
    if (!i) return bia(t, caption, nv('tutor/nghi', 1480, 898, 605, { lat: true }));
    const tip = label(960, 880, caption, 1690, 47, M.nau);
    let body;
    if (kind === 'flow') body = flow(args) + tip;
    else if (kind === 'terminal' || kind === 'question' || kind === 'result') body = terminal(args) + tip;
    else {
      // Reuse only the drawing and caption. Linux supplies its own cover and page frame.
      const { slides } = security('sec-01-1', title, [pages[0], pages[i]]);
      body = slides[1].body.match(/<g data-hinh="1">.*?<\/g>(?=<rect y="994")/s)[0];
      if (kind === 'gate' && /^(Stop|Wait)/.test(args[2])) {
        const colors = new Map([[M.luc, M.do], [M.do, M.luc],
          [nen(M.luc), nen(M.do)], [nen(M.do), nen(M.luc)]]);
        body = body.replace(/#[a-f0-9]{6}/gi, color => colors.get(color) ?? color);
      }
    }
    return trang(t, body, { buoc: Math.ceil(3 * i / (pages.length - 1)) });
  });
  const slides = lamBo(meta, items).map((s, i) => {
    const footer = label(375, 1044, 'cuongthai.com/courses/linux-bash', 665, 36, '#ffe9d6') +
      label(875, 1044, course, 300, 36, '#fff') +
      label(1430, 1044, meta.chuong, 720, 36, '#fff') + label(1850, 1044, String(i + 1), 80, 37, '#fff');
    const body = s.body.replace('font-size="25"', 'font-size="34"')
      .replace(/(<rect y="1008"[^>]*\/>).*?<\/svg>/s, '$1' + footer + '</svg>');
    if (/undefined|NaN|\[object/.test(body) || !body.includes(footer)) throw Error(key + ' ' + i);
    return { ...s, kind: pages[i][0], body };
  });
  return { deck: { key, title, code: 'LX ' + bai, sub: course }, slides };
}
