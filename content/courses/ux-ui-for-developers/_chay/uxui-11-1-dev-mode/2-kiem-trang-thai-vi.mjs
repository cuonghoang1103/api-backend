// Kiểm tra đặc tả bàn giao thành phần: trạng thái, độ tương phản WCAG, vùng bấm và ghi chú.
const TRANG_THAI = ['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading', 'error'];
const GHI_CHU = ['overflow', 'keyboard', 'errorRecovery', 'responsive'];

const soViet = (n) => n.toFixed(2).replace('.', ',');

const doSang = (hex) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const tiLe = (a, b) => (Math.max(doSang(a), doSang(b)) + 0.05) / (Math.min(doSang(a), doSang(b)) + 0.05);

const banDacTa = [
  {
    ten: 'Bản trước (bản vẽ tĩnh)',
    trangThai: ['default', 'disabled'],
    capMau: [
      ['Nút chính', '#ffffff', '#0f6e56', 4.5],
      ['Chữ lỗi', '#e57373', '#ffffff', 4.5],
      ['Chữ gợi ý', '#9ca3af', '#ffffff', 4.5],
      ['Vòng focus', '#cbd5e1', '#ffffff', 3.0],
    ],
    vungBam: [['Nút chính', 342, 36], ['Nút đóng', 20, 20]],
    ghiChu: [],
  },
  {
    ten: 'Bản sau (sẵn sàng dựng code)',
    trangThai: TRANG_THAI,
    capMau: [
      ['Nút chính', '#ffffff', '#0f6e56', 4.5],
      ['Chữ lỗi', '#b42318', '#ffffff', 4.5],
      ['Chữ gợi ý', '#525866', '#ffffff', 4.5],
      ['Vòng focus', '#0f6e56', '#ffffff', 3.0],
    ],
    vungBam: [['Nút chính', 342, 44], ['Nút đóng', 44, 44]],
    ghiChu: GHI_CHU,
  },
];

for (const s of banDacTa) {
  const thieuTT = TRANG_THAI.length - s.trangThai.length;
  const thieuGC = GHI_CHU.length - s.ghiChu.length;
  const kqMau = s.capMau.map(([k, fg, bg, min]) => {
    const r = tiLe(fg, bg);
    return { k, r, dat: r >= min };
  });
  const kqVung = s.vungBam.map(([k, w, h]) => ({
    k,
    w,
    h,
    dat: w >= 44 && h >= 44,
    nhan: w >= 44 && h >= 44 ? 'đạt' : w >= 24 && h >= 24 ? 'chưa đạt 44px chạm tay' : 'trượt mức tối thiểu 24px',
  }));
  const choHo = thieuTT + thieuGC + kqMau.filter((x) => !x.dat).length + kqVung.filter((x) => !x.dat).length;
  console.log(`${s.ten}: ${choHo === 0 ? 'sẵn sàng dựng code (0 chỗ hở)' : `bị chặn với ${choHo} chỗ hở`}`);
  console.log(`  Trạng thái ${s.trangThai.length}/${TRANG_THAI.length}, ghi chú ${s.ghiChu.length}/${GHI_CHU.length}`);
  console.log('  Tương phản: ' + kqMau.map((x) => `${x.k} ${soViet(x.r)}:1 (${x.dat ? 'đạt' : 'trượt'})`).join(', '));
  console.log('  Vùng bấm: ' + kqVung.map((x) => `${x.k} ${x.w}×${x.h}px (${x.nhan})`).join(', '));
}
