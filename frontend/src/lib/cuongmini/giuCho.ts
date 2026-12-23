/**
 * Đổi bề rộng trang (mở hoặc đóng cột CuongMini) mà chỗ người dùng đang đọc vẫn ở nguyên trên màn hình.
 * Chữ xuống dòng khác đi nên chiều cao phía trên đổi; ghim theo phần tử đang ở gần mép trên rồi cuộn bù phần lệch.
 */
export function giuCho(doi: () => void): void {
  const main = document.querySelector<HTMLElement>('.app-main');
  if (!main || window.scrollY < 8) { doi(); return; }
  const r = main.getBoundingClientRect();
  const thay = [100, 150, 200, 260, 330, 400].flatMap((y) => [0.2, 0.4].map((x) => document.elementFromPoint(r.left + r.width * x, y)))
    .filter((e): e is Element => !!e && e !== main && main.contains(e));
  // Ưu tiên phần tử có mép trên đang nhìn thấy: khối bị cắt ngang mép trên mà cao thêm thì phần bên dưới nó sẽ trôi.
  const moc = thay.find((e) => e.getBoundingClientRect().top >= 60) ?? thay[0];
  if (!moc) { doi(); return; }
  const goc = document.documentElement; const cu = goc.style.overflowAnchor; const y = moc.getBoundingClientRect().top;
  goc.style.overflowAnchor = 'none'; doi();
  const lech = moc.getBoundingClientRect().top - y; if (Math.abs(lech) > 1) window.scrollBy({ top: lech, behavior: 'instant' });
  requestAnimationFrame(() => requestAnimationFrame(() => { goc.style.overflowAnchor = cu; }));
}
