// So sánh ba thang cỡ chữ phổ biến từ gốc 16px (bản tiếng Việt)
const BASE = 16;
const ratios = [1.2, 1.25, 1.333];
const steps = [
  { label: 'nhỏ   (-1)', n: -1, lh: '1,50' },
  { label: 'thân  ( 0)', n: 0,  lh: '1,60' },
  { label: 'h3    (+2)', n: 2,  lh: '1,30' },
  { label: 'h2    (+3)', n: 3,  lh: '1,20' },
  { label: 'h1    (+4)', n: 4,  lh: '1,15' },
];

const phay = (s) => s.replace('.', ',');
const fmt = (px) => {
  const rem = phay((px / 16).toFixed(2).replace(/0$/, '').replace(/\.$/, ''));
  return `${String(px).padStart(2)}px (${rem.padStart(4)}rem)`;
};

console.log('Bậc         1,200 (App)     1,250 (Web)     1,333 (Bài dài)  Chiều cao dòng');
for (const st of steps) {
  const cols = ratios.map((r) => fmt(Math.round(BASE * Math.pow(r, st.n))).padEnd(14));
  console.log(`${st.label}  ${cols[0]}  ${cols[1]}  ${cols[2]}   ${st.lh}`);
}
