/** Nơi gắn hộp thoại của các trang luyện: trong áo của trang để giữ đúng màu; trang không có áo thì gắn ở <body> như cũ. */
export const noiCong = (): Element => document.querySelector('[data-ao][data-kieu]') ?? document.body;
