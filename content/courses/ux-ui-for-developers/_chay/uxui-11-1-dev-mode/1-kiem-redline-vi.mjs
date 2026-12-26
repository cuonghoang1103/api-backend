// Kiểm tra CSS copy thô từ Figma Dev Mode với CSS dùng token (chỉ dùng thư viện chuẩn của Node).
// Cách chạy: node chay/1-kiem-redline-vi.mjs [spec-before.css spec-after.css ...]
import fs from 'node:fs';

const cssThoFigma = [
  ['position', 'absolute'],
  ['left', '32px'],
  ['top', '124px'],
  ['width', '342px'],
  ['height', '36px'],
  ['padding', '11px 17px'],
  ['border-radius', '7px'],
  ['font-size', '13px'],
  ['background', '#0F6E56'],
  ['color', '#FFFFFF'],
];

const cssDungToken = [
  ['display', 'inline-flex'],
  ['width', '100%'],
  ['min-height', '44px'],
  ['padding', 'var(--space-3) var(--space-4)'],
  ['border', '0'],
  ['border-radius', 'var(--radius-md)'],
  ['font-family', 'inherit'],
  ['font-size', '0.875rem'],
  ['background', 'var(--color-action-bg)'],
  ['color', 'var(--color-action-fg)'],
];

const soViet = (n) => String(n).replace('.', ',');

function docKhaiBaoCss(vanBan) {
  const sach = vanBan
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/:root\s*\{[\s\S]*?\}/g, '');
  const ds = [];
  for (const m of sach.matchAll(/([a-z-]+)\s*:\s*([^;{}]+);/gi)) {
    ds.push([m[1].trim().toLowerCase(), m[2].trim()]);
  }
  return ds;
}

function kiemTra(ten, ds) {
  let lechLuoi = 0;
  let hexTho = 0;
  let boCucCung = 0;
  const chiTiet = [];
  for (const [p, v] of ds) {
    if (p === 'position' && v === 'absolute') { boCucCung++; chiTiet.push('position: absolute'); }
    if ((p === 'left' || p === 'top') && /^-?\d+px$/.test(v)) { boCucCung++; chiTiet.push(`${p}: ${v}`); }
    if (p === 'width' && /^\d+px$/.test(v)) { boCucCung++; chiTiet.push(`chiều rộng cứng ${v}`); }
    if (p === 'height' && /^\d+px$/.test(v)) { boCucCung++; chiTiet.push(`chiều cao cứng ${v}`); }
    if (/#[0-9a-f]{3,8}\b/i.test(v)) { hexTho++; chiTiet.push(`${p}: ${v}`); }
    if (['padding', 'border-radius', 'height', 'gap'].includes(p)) {
      for (const m of v.matchAll(/(\d+)px/g)) {
        const px = Number(m[1]);
        if (px % 4 !== 0) {
          lechLuoi++;
          chiTiet.push(`${p} ${px}px đổi thành ${Math.round(px / 4) * 4}px`);
        }
      }
    }
    if (p === 'font-size' && /^\d+px$/.test(v)) {
      const rem = Number(v.replace('px', '')) / 16;
      chiTiet.push(`font-size ${v} đổi thành ${soViet(rem)}rem`);
    }
  }
  console.log(`${ten}: ${lechLuoi} số lệch thang 4px, ${hexTho} mã màu hex thô, ${boCucCung} thuộc tính bố cục cứng`);
  if (chiTiet.length) console.log('  Chi tiết: ' + chiTiet.join(' | '));
}

const tep = process.argv.slice(2);
if (tep.length) {
  for (const f of tep) {
    kiemTra(f, docKhaiBaoCss(fs.readFileSync(f, 'utf8')));
  }
} else {
  kiemTra('Bản trước (CSS copy thẳng từ Figma)', cssThoFigma);
  kiemTra('Bản sau (CSS dùng token)', cssDungToken);
}
