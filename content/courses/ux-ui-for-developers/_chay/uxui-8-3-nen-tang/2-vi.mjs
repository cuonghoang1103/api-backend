// chay/2-vi.mjs — So sánh bố cục web căn giữa và khung desktop 3 ngăn ở 1440x900 (tiếng Việt)
const viewport = { w: 1440, h: 900 };

const webLayout = {
  name: 'Bố cục web trong cửa sổ desktop',
  usedWidth: 760,
  chromeTop: 72 + 56,
  chromeBottom: 24,
  rowHeight: 84,
  panes: 1,
};

const desktopLayout = {
  name: 'Khung làm việc desktop 3 ngăn',
  usedWidth: 240 + 520 + 680,
  chromeTop: 44,
  chromeBottom: 28,
  rowHeight: 36,
  panes: 3,
};

const pad = (s, n) => String(s).padEnd(n);
const rpad = (s, n) => String(s).padStart(n);
const viNum = (s) => String(s).replace('.', ',');

console.log(`Khung nhìn: ${viewport.w}x${viewport.h} px`);
console.log('Giả định: dòng web cao 84 px (header và hero 128 px, chân trang 24 px), dòng desktop cao 36 px (thanh công cụ 44 px, trạng thái 28 px)');
console.log(
  pad('Bố cục', 32) +
  rpad('Đang dùng', 10) +
  rpad('Bỏ trống', 9) +
  rpad('Cao DS', 8) +
  rpad('Cao dòng', 9) +
  rpad('Số dòng', 8) +
  rpad('Số ngăn', 8)
);

const results = [];
for (const l of [webLayout, desktopLayout]) {
  const emptyPct = viNum((((viewport.w - l.usedWidth) / viewport.w) * 100).toFixed(1));
  const listH = viewport.h - l.chromeTop - l.chromeBottom;
  const rows = Math.floor(listH / l.rowHeight);
  results.push({ ...l, emptyPct, listH, rows });
  console.log(
    pad(l.name, 32) +
    rpad(`${l.usedWidth} px`, 10) +
    rpad(`${emptyPct}%`, 9) +
    rpad(`${listH} px`, 8) +
    rpad(`${l.rowHeight} px`, 9) +
    rpad(rows, 8) +
    rpad(l.panes, 8)
  );
}

const ratio = viNum((results[1].rows / results[0].rows).toFixed(1));
console.log(`Tỉ lệ số dòng hiển thị: gấp ${ratio} lần trong khung đầu (phần lớn nhờ dòng cao 36 px thay vì 84 px), lại mở sẵn sidebar và ngăn chi tiết cùng lúc.`);
