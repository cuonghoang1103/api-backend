// Tính số lượng variant khi gom hết vào Variant so với tách Property,
// cùng công sửa bo góc trên ứng dụng nhiều màn hình.

const axes = {
  intent: ['primary', 'secondary', 'danger'],
  size: ['sm', 'md', 'lg'],
  state: ['default', 'hover', 'active', 'focus', 'disabled', 'loading'],
  hasLeadingIcon: [false, true],
  hasTrailingIcon: [false, true],
  iconChoice: ['plus', 'check', 'arrow', 'download', 'edit', 'trash', 'search', 'upload'],
  fullWidth: [false, true],
};

const allAsVariants = Object.values(axes).reduce((acc, list) => acc * list.length, 1);
const variantAxesOnly = axes.intent.length * axes.size.length * axes.state.length;
const reductionFactor = allAsVariants / variantAxesOnly;

const screens = 18;
const buttonsPerScreen = 3;
const detachedCopies = screens * buttonsPerScreen;
const componentEdits = 1;

const fmt = (n) => n.toLocaleString('vi-VN');

console.log(`Gom mọi trục vào Variant: ${fmt(allAsVariants)} variant (3 x 3 x 6 x 2 x 2 x 8 x 2)`);
console.log(`Tách Variant và Property: ${fmt(variantAxesOnly)} variant (3 x 3 x 6) + 2 Boolean + 2 Instance swap + 1 Text`);
console.log(`Toàn chiều rộng ở Figma: Auto Layout Fill container trên từng instance (0 variant thêm)`);
console.log(`Mức gọn đi: ít hơn ${fmt(reductionFactor)} lần số variant cần giữ`);
console.log(`Đổi bo góc trên ${screens} màn: ${fmt(detachedCopies)} lần sửa tay (tách rời) so với ${componentEdits} lần (Component Set hoặc biến)`);
