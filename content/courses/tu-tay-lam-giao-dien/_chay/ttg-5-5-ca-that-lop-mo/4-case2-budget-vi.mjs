// Ca 2 (làng pixel): quy đổi số đo ra bội số khung 60 Hz
const fmtDec = (n, d) => n.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const budget60 = 1000 / 60;
const layoutLow = 150;
const layoutHigh = 200;
const worstFrame = 324;

console.log(`Ngân sách một khung 60 Hz:       ${fmtDec(budget60, 2)} ms (ngưỡng khung chậm: ${fmtDec(25, 2)} ms)`);
console.log(`Dàn trang giữa cuộn 150–200 ms:  gấp ${fmtDec(layoutLow / budget60, 1)} đến ${fmtDec(layoutHigh / budget60, 1)} lần một khung 60 Hz`);
console.log(`Khung cuộn dài nhất 324 ms:      gấp ${fmtDec(worstFrame / budget60, 1)} lần một khung 60 Hz (đứng hình khoảng ${Math.floor(worstFrame / budget60)} khung)`);
