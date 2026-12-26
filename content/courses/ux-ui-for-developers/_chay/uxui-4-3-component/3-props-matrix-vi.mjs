// Kiểm tra hợp đồng ánh xạ component từ Figma sang React:
// đếm ma trận variant, rà soát trạng thái bắt buộc và liệt kê prop React.

const figmaButton = {
  name: 'Button',
  variants: {
    intent: ['primary', 'secondary', 'danger'],
    size: ['sm', 'md', 'lg'],
    state: ['default', 'hover', 'active', 'focus', 'disabled', 'loading'],
  },
  properties: [
    { name: 'label',        type: 'Text',          mapping: 'ứng với children: ReactNode' },
    { name: 'showLeading',  type: 'Boolean',       mapping: 'ứng với leadingIcon?: ReactNode' },
    { name: 'leadingIcon',  type: 'Instance swap', mapping: 'gộp chung vào leadingIcon' },
    { name: 'showTrailing', type: 'Boolean',       mapping: 'ứng với trailingIcon?: ReactNode' },
    { name: 'trailingIcon', type: 'Instance swap', mapping: 'gộp chung vào trailingIcon' },
  ],
  instanceLayout: [
    { name: 'Fill container', figma: 'Auto Layout resizing', reactProp: 'fullWidth?: boolean' },
  ],
};

const requiredStates = ['default', 'hover', 'active', 'focus', 'disabled', 'loading'];
const missingStates = requiredStates.filter((s) => !figmaButton.variants.state.includes(s));
const matrixSize = figmaButton.variants.intent.length
  * figmaButton.variants.size.length
  * figmaButton.variants.state.length;

console.log(`Component: ${figmaButton.name}`);
console.log(`Ma trận variant: ${figmaButton.variants.intent.length} intent x ${figmaButton.variants.size.length} cỡ x ${figmaButton.variants.state.length} trạng thái = ${matrixSize}`);
console.log(`Trạng thái bắt buộc bị thiếu: ${missingStates.length === 0 ? 'không có (đủ 6/6)' : missingStates.join(', ')}`);
console.log(`Thuộc tính mở ra ngoài (${figmaButton.properties.length}):`);
for (const p of figmaButton.properties) {
  console.log(`- ${p.name} (${p.type}): ${p.mapping}`);
}
for (const l of figmaButton.instanceLayout) {
  console.log(`Bố cục trên instance: ${l.name} (${l.figma}) ứng với ${l.reactProp}`);
}
