// chay/1-vi.mjs — Tính độ tương phản theo công thức W3C, lưới khoảng cách 4px,
// chiều cao nút bấm và tỉ lệ chữ cho bản gốc và bản đạt chuẩn cuối khoá.

function hexSangRgb(hex) {
  const sach = hex.replace('#', '');
  const n = parseInt(sach, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function doChoiTuongDoi(hex) {
  const [r, g, b] = hexSangRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function tiLeTuongPhan(chu, nen) {
  const l1 = doChoiTuongDoi(chu);
  const l2 = doChoiTuongDoi(nen);
  const cao = Math.max(l1, l2);
  const thap = Math.min(l1, l2);
  return (cao + 0.05) / (thap + 0.05);
}

function soViet(n) {
  return n.toFixed(2).replace('.', ',');
}

function kiemMau(ten, mau) {
  const sangThan = tiLeTuongPhan(mau.sang.chu, mau.sang.nen);
  const sangPhu = tiLeTuongPhan(mau.sang.phu, mau.sang.nen);
  const sangNut = tiLeTuongPhan(mau.sang.chuNut, mau.sang.nenNut);
  const toiThan = tiLeTuongPhan(mau.toi.chu, mau.toi.nen);
  const toiPhu = tiLeTuongPhan(mau.toi.phu, mau.toi.nen);
  const toiNut = tiLeTuongPhan(mau.toi.chuNut, mau.toi.nenNut);
  const thangDat = mau.khoangCachPx.every((px) => px % 4 === 0);
  const nutDat = mau.caoNutPx >= 44;
  const dongDat = mau.doDaiDongCh >= 45 && mau.doDaiDongCh <= 75;
  const tiLeH1 = mau.h1Px / mau.thanPx;
  const chuDat = tiLeH1 >= 1.5;

  const phepKiem = [
    sangThan >= 4.5,
    sangPhu >= 4.5,
    sangNut >= 4.5,
    toiThan >= 4.5,
    toiPhu >= 4.5,
    toiNut >= 4.5,
    thangDat,
    nutDat,
    dongDat,
    chuDat,
  ];
  const dat = phepKiem.filter(Boolean).length;

  console.log(`${ten} (đạt ${dat}/${phepKiem.length} phép kiểm)`);
  console.log(
    `  Tương phản nền sáng: chữ thân ${soViet(sangThan)}:1 | chữ phụ ${soViet(sangPhu)}:1 | nút ${soViet(sangNut)}:1 (ngưỡng AA từ 4,50:1)`
  );
  console.log(
    `  Tương phản nền tối: chữ thân ${soViet(toiThan)}:1 | chữ phụ ${soViet(toiPhu)}:1 | nút ${soViet(toiNut)}:1 (ngưỡng AA từ 4,50:1)`
  );
  console.log(
    `  Khoảng cách bội số 4px: ${mau.khoangCachPx.map((px) => `${px}px`).join(', ')} (${thangDat ? 'đạt' : 'chưa đạt'})`
  );
  console.log(
    `  Vùng bấm và chữ: nút cao ${mau.caoNutPx}px (cần từ 44px) | dòng ${mau.doDaiDongCh}ch (khung 45 đến 75ch) | tiêu đề/chữ thân ${soViet(tiLeH1)} lần`
  );
}

const truoc = {
  sang: { nen: '#ffffff', chu: '#555555', phu: '#999999', nenNut: '#38bdf8', chuNut: '#ffffff' },
  toi: { nen: '#000000', chu: '#b8b8b8', phu: '#525252', nenNut: '#38bdf8', chuNut: '#ffffff' },
  khoangCachPx: [13, 19],
  caoNutPx: 30,
  doDaiDongCh: 96,
  thanPx: 14,
  h1Px: 18,
};

const sau = {
  sang: { nen: '#f7f6f2', chu: '#1d2320', phu: '#59625d', nenNut: '#0f6e56', chuNut: '#ffffff' },
  toi: { nen: '#14181a', chu: '#e9ecea', phu: '#a5afa9', nenNut: '#6fd0ae', chuNut: '#14181a' },
  khoangCachPx: [24, 12, 16],
  caoNutPx: 44,
  doDaiDongCh: 64,
  thanPx: 16,
  h1Px: 28,
};

kiemMau('Bản gốc trước khi sửa', truoc);
console.log('');
kiemMau('Bản đạt chuẩn sau khi sửa', sau);
