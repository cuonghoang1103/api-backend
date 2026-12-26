// chay/2-vi.mjs — Mô phỏng lời đọc tên, vai trò và cảnh báo cho nút icon và ảnh trên dữ liệu mẫu.
const danhSach = [
  {
    truongHop: 'Nút icon thiếu nhãn',
    tag: 'button',
    text: '',
    ariaLabel: '',
    alt: null,
    src: null,
  },
  {
    truongHop: 'Nút icon đã đặt nhãn',
    tag: 'button',
    text: '',
    ariaLabel: 'Đóng hộp thoại',
    alt: null,
    src: null,
  },
  {
    truongHop: 'Ảnh thiếu alt',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: null,
    src: '/uploads/IMG_4821_final.webp',
  },
  {
    truongHop: 'Ảnh alt rườm rà',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: 'Hình ảnh bức ảnh sinh viên gõ phím trên máy tính',
    src: '/uploads/typing.webp',
  },
  {
    truongHop: 'Ảnh thông tin gọn',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: 'Sinh viên điền form thanh toán bằng phím Tab',
    src: '/uploads/typing.webp',
  },
  {
    truongHop: 'Ảnh trang trí rỗng',
    tag: 'img',
    text: '',
    ariaLabel: '',
    alt: '',
    src: '/icons/sparkle-divider.svg',
  },
];

function moPhongDoc(el) {
  if (el.tag === 'button') {
    const ten = (el.ariaLabel || el.text).trim();
    if (!ten) return { loiDoc: 'button', ketQua: 'Lỗi (thiếu tên tiếp cận)' };
    return { loiDoc: `${ten}, button`, ketQua: 'Đạt' };
  }
  if (el.tag === 'img') {
    if (el.alt === null) {
      const tep = el.src.split('/').pop();
      return {
        loiDoc: `${tep}, image`,
        ketQua: 'Lỗi (thiếu alt, có thể đọc tên tệp hoặc URL, chỉ đọc "image" hoặc bỏ qua)',
      };
    }
    if (el.alt === '') {
      return { loiDoc: '(bỏ qua trong im lặng)', ketQua: 'Đạt (ẩn hình trang trí)' };
    }
    const lapTu = /^(hình ảnh|ảnh chụp|bức ảnh)\b/i.test(el.alt.trim());
    if (lapTu) {
      return { loiDoc: `${el.alt}, image`, ketQua: 'Cảnh báo (thừa cụm mở đầu "Hình ảnh")' };
    }
    return { loiDoc: `${el.alt}, image`, ketQua: 'Đạt' };
  }
}

for (const el of danhSach) {
  const kq = moPhongDoc(el);
  console.log(`${el.truongHop}: "${kq.loiDoc}" | ${kq.ketQua}`);
}
