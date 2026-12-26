// chay/1-breakpoint-vi.mjs
// Tính điểm ngắt theo nội dung: số ký tự ước tính mỗi dòng và số cột thẻ.
// Chỉ dùng Node chuẩn; đầu ra cố định.

const padL = (s, n) => String(s).padStart(n, ' ');
const soVi = (x, le = 1) => x.toFixed(le).replace('.', ',');

const charPx = 7.8;
const minCard = 240;
const gap = 16;

console.log('Khung    Đệm   Nội dung  Ký tự/dòng  Thẻ 240 px  Rộng thẻ');
console.log('---------------------------------------------------------');
for (const vw of [320, 390, 528, 620, 640, 1024, 1280]) {
  const sidePad = vw < 640 ? 16 : 24;
  const content = vw - sidePad * 2;
  const chars = Math.round(content / charPx);
  const cols = Math.max(1, Math.floor((content + gap) / (minCard + gap)));
  const cardW = Math.floor((content - gap * (cols - 1)) / cols);
  const flag = chars > 75 ? ' (vượt 75)' : '';
  console.log(
    `${padL(vw, 4)} px  ${padL(sidePad, 2)} px  ${padL(content, 4)} px   ${padL(chars, 3)} ký tự   ${cols} cột       ${padL(cardW, 4)} px${flag}`
  );
}
console.log(`Ngưỡng 75 ký tự (75 x ${soVi(charPx)} px + 32 px đệm): ${Math.ceil(75 * charPx + 32)} px`);
