// chay/1-vi.mjs — Mô phỏng thứ tự Tab, tabindex dương, phần tử không chạm tới được và nhảy ngược trên dữ liệu khai sẵn.
const truoc = [
  { id: 'logo', tag: 'a', ten: 'Logo trang chủ', focusable: true, tabindex: 0, thuTuNhin: 1 },
  { id: 'nav-courses', tag: 'a', ten: 'Khoá học', focusable: true, tabindex: 0, thuTuNhin: 2 },
  { id: 'nav-blog', tag: 'a', ten: 'Blog', focusable: true, tabindex: 0, thuTuNhin: 3 },
  { id: 'search-btn', tag: 'button', ten: 'nút Tìm kiếm', focusable: true, tabindex: 2, thuTuNhin: 4 },
  { id: 'filter-chip', tag: 'div', ten: 'chip Khoá miễn phí (div)', focusable: false, tabindex: null, thuTuNhin: 5 },
  { id: 'card-enroll', tag: 'button', ten: 'nút Đăng ký', focusable: true, tabindex: 0, thuTuNhin: 7 },
  { id: 'card-save', tag: 'button', ten: 'nút Lưu (CSS order: -1)', focusable: true, tabindex: 0, thuTuNhin: 6 },
];

const sau = [
  { id: 'skip-link', tag: 'a', ten: 'liên kết bỏ qua menu', focusable: true, tabindex: 0, thuTuNhin: 0 },
  { id: 'logo', tag: 'a', ten: 'Logo trang chủ', focusable: true, tabindex: 0, thuTuNhin: 1 },
  { id: 'nav-courses', tag: 'a', ten: 'Khoá học', focusable: true, tabindex: 0, thuTuNhin: 2 },
  { id: 'nav-blog', tag: 'a', ten: 'Blog', focusable: true, tabindex: 0, thuTuNhin: 3 },
  { id: 'search-btn', tag: 'button', ten: 'nút Tìm kiếm', focusable: true, tabindex: 0, thuTuNhin: 4 },
  { id: 'filter-chip', tag: 'button', ten: 'chip Khoá miễn phí', focusable: true, tabindex: 0, thuTuNhin: 5 },
  { id: 'card-save', tag: 'button', ten: 'nút Lưu', focusable: true, tabindex: 0, thuTuNhin: 6 },
  { id: 'card-enroll', tag: 'button', ten: 'nút Đăng ký', focusable: true, tabindex: 0, thuTuNhin: 7 },
];

function doThuTuTab(nhan, ds) {
  const toiDuoc = ds.filter((x) => x.focusable);
  const duong = toiDuoc
    .filter((x) => x.tabindex > 0)
    .sort((a, b) => a.tabindex - b.tabindex);
  const tuNhien = toiDuoc.filter((x) => x.tabindex === 0);
  const luongTab = [...duong, ...tuNhien];

  let nhayNguoc = 0;
  for (let i = 1; i < luongTab.length; i++) {
    if (luongTab[i].thuTuNhin < luongTab[i - 1].thuTuNhin) nhayNguoc++;
  }
  const boSot = ds.filter((x) => !x.focusable).length;
  const loTrinh = luongTab.map((x) => x.ten).join(' → ');

  return [
    `[${nhan}]`,
    `  Điều khiển tới được: ${toiDuoc.length}/${ds.length} | Bỏ sót: ${boSot} | tabindex dương: ${duong.length} | Nhảy giật lùi: ${nhayNguoc}`,
    `  Thứ tự Tab: ${loTrinh}`,
  ].join('\n');
}

console.log(doThuTuTab('Trước khi sửa', truoc));
console.log(doThuTuTab('Sau khi sửa', sau));
