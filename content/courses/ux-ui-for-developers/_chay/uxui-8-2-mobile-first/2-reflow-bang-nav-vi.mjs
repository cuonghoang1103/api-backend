// chay/2-reflow-bang-nav-vi.mjs
// Đo độ tràn ngang ở khung xem hẹp (gồm mốc WCAG 1.4.10 Reflow 320 CSS px)
// cho thanh điều hướng, bảng 5 cột và phép tính phóng to trình duyệt.

const pad = (s, n) => String(s).padEnd(n, ' ');
const padL = (s, n) => String(s).padStart(n, ' ');

// 1. Điều hướng điện thoại: logo 80 px + 6 liên kết (84 px/mục + 12 px khe) + 32 px đệm
const logoW = 80;
const desktopLinks = 6;
const linkMinW = 84;
const navGap = 12;
const navPad = 32;
const desktopNavNeeded = logoW + desktopLinks * linkMinW + desktopLinks * navGap + navPad;

console.log('Kiểm bề rộng điều hướng (logo 80 px + 6 mục x 84 px + khe + 32 px đệm = ' + desktopNavNeeded + ' px):');
for (const vw of [320, 390, 640, 768]) {
  const overflow = Math.max(0, desktopNavNeeded - vw);
  const tab4W = Math.floor(vw / 4);
  const tab6W = Math.floor(vw / 6);
  const navStatus = overflow > 0 ? `tràn +${overflow} px` : 'vừa khít';
  console.log(
    `  ${padL(vw, 4)} px  logo + 6 mục: ${pad(navStatus, 13)} | 4 tab đáy: ${padL(tab4W, 3)} px/ô | 6 tab đáy: ${padL(tab6W, 3)} px/ô`
  );
}

// 2. Bảng dữ liệu 5 cột (tổng tối thiểu 640 px)
// Cột: Mã đơn (96) + Khách hàng (160) + Khoá học (176) + Trạng thái (100) + Tổng tiền (108) = 640 px
const colWidths = [96, 160, 176, 100, 108];
const tableMinW = colWidths.reduce((a, b) => a + b, 0);

console.log('');
console.log('Bảng 5 cột (tối thiểu ' + tableMinW + ' px) trong khung có 32 px đệm ngang:');
for (const vw of [320, 390, 768]) {
  const inner = vw - 32;
  const pageOverflowBroken = Math.max(0, tableMinW - inner);
  const priorityColsW = colWidths[0] + colWidths[2] + colWidths[4]; // 380 px
  const priorityOverflow = Math.max(0, priorityColsW - inner);
  const brokenStr = pageOverflowBroken > 0 ? `+${padL(pageOverflowBroken, 3)} px` : '   0 px';
  const prioStr = priorityOverflow > 0 ? `+${padL(priorityOverflow, 2)} px` : '  0 px';
  console.log(
    `  ${padL(vw, 4)} px (lòng ${padL(inner, 3)} px)  bảng trần: tràn ${brokenStr} | khung cuộn: tràn 0 px | thẻ xếp dọc: 0 px | 3 cột ưu tiên: tràn ${prioStr}`
  );
}

// 3. Phép tính WCAG 1.4.10 Reflow khi phóng to cửa sổ 1280 px
console.log('');
console.log('Bề rộng CSS thực tế khi phóng to cửa sổ máy tính 1280 px:');
for (const zoom of [100, 200, 300, 400]) {
  const cssPx = Math.round(1280 / (zoom / 100));
  const note = zoom === 400 ? ' (mốc WCAG 1.4.10 AA Reflow)' : '';
  console.log(`  1280 px ở mức phóng ${padL(zoom, 3)}% còn ${padL(cssPx, 4)} CSS px${note}`);
}
