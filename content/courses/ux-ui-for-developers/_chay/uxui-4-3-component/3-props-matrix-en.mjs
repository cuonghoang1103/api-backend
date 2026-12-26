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
    { name: 'label',        type: 'Text',          mapping: 'maps to children: ReactNode' },
    { name: 'showLeading',  type: 'Boolean',       mapping: 'maps to leadingIcon?: ReactNode' },
    { name: 'leadingIcon',  type: 'Instance swap', mapping: 'merged into leadingIcon' },
    { name: 'showTrailing', type: 'Boolean',       mapping: 'maps to trailingIcon?: ReactNode' },
    { name: 'trailingIcon', type: 'Instance swap', mapping: 'merged into trailingIcon' },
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
  console.log(`- ${p.name} (${p.type}): ${p.mapping}`);
}
for (const l of figmaButton.instanceLayout) {
  console.log(`Instance layout: ${l.name} (${l.figma}) maps to ${l.reactProp}`);
}
