// Audits a Figma-to-React component contract: verifies property mapping,
// checks for missing interactive states, and reports the React API.

const figmaButton = {
  name: 'Button',
  variants: {
    intent: ['primary', 'secondary', 'danger'],
    size: ['sm', 'md', 'lg'],
    state: ['default', 'hover', 'active', 'focus', 'disabled', 'loading'],
  },
  properties: [
    { name: 'label',        type: 'TEXT',          default: 'Save changes',    reactProp: 'children: ReactNode' },
    { name: 'showLeading',  type: 'BOOLEAN',       default: false,             reactProp: 'leadingIcon?: ReactNode' },
    { name: 'leadingIcon',  type: 'INSTANCE_SWAP', default: 'Icon/Check',      reactProp: '(merged into leadingIcon)' },
    { name: 'showTrailing', type: 'BOOLEAN',       default: false,             reactProp: 'trailingIcon?: ReactNode' },
    { name: 'trailingIcon', type: 'INSTANCE_SWAP', default: 'Icon/ArrowRight', reactProp: '(merged into trailingIcon)' },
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
console.log(`Variant matrix: ${figmaButton.variants.intent.length} intents x ${figmaButton.variants.size.length} sizes x ${figmaButton.variants.state.length} states = ${matrixSize}`);
console.log(`Missing required states: ${missingStates.length === 0 ? 'none (6/6 covered)' : missingStates.join(', ')}`);
console.log(`Exposed properties (${figmaButton.properties.length}):`);
for (const p of figmaButton.properties) {
  console.log(`  - ${p.name.padEnd(13)} [${p.type.padEnd(13)}] -> ${p.reactProp}`);
}
for (const l of figmaButton.instanceLayout) {
  console.log(`Instance layout: ${l.name} (${l.figma}) -> ${l.reactProp}`);
}
