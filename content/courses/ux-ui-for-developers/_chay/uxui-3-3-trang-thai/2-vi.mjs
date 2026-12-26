// Ví dụ giả định: tổng hợp bảng kiểm năm trạng thái điền tay cho bốn màn hình.

const STATES = [
  ['empty', 'rỗng'],
  ['loading', 'đang tải'],
  ['error', 'lỗi'],
  ['partial', 'một phần'],
  ['success', 'thành công'],
];

const before = [
  { screen: 'Danh sách khoá học', empty: false, loading: true,  error: false, partial: false, success: true },
  { screen: 'Kết quả tìm kiếm  ', empty: false, loading: false, error: false, partial: false, success: true },
  { screen: 'Mục đã lưu        ', empty: false, loading: false, error: false, partial: false, success: true },
  { screen: 'Đăng ký khoá học  ', empty: true,  loading: true,  error: false, partial: false, success: true },
];

const after = [
  { screen: 'Danh sách khoá học', empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Kết quả tìm kiếm  ', empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Mục đã lưu        ', empty: true,  loading: true,  error: true,  partial: true,  success: true },
  { screen: 'Đăng ký khoá học  ', empty: true,  loading: true,  error: true,  partial: true,  success: true },
];

function summarize(name, rows) {
  let covered = 0;
  const total = rows.length * STATES.length;
  console.log(`=== ${name} ===`);
  for (const row of rows) {
    const missing = STATES.filter(([key]) => !row[key]).map(([, label]) => label);
    const ok = STATES.length - missing.length;
    covered += ok;
    const missText = missing.length ? `thiếu: ${missing.join(', ')}` : 'đủ cả năm trạng thái';
    console.log(`${row.screen}  ${ok}/5  (${missText})`);
  }
  const pct = Math.round((covered / total) * 100);
  console.log(`Tổng cộng: ${covered}/${total} trạng thái (${pct}%)`);
}

summarize('Trước khi rà soát', before);
console.log('');
summarize('Sau khi bổ sung', after);
