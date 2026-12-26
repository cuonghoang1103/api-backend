// Computes variant count with and without Figma component properties,
// plus maintenance cost across a multi-screen app.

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

const fmt = (n) => n.toLocaleString('en-US');

console.log(`All axes as Variants: ${fmt(allAsVariants)} variants (3 x 3 x 6 x 2 x 2 x 8 x 2)`);
console.log(`Variants + Properties: ${fmt(variantAxesOnly)} variants (3 x 3 x 6) + 2 Boolean + 2 Instance swap + 1 Text`);
console.log(`Full width in Figma: Auto Layout Fill container per instance (0 extra variants)`);
console.log(`Variant reduction: ${fmt(reductionFactor)}x fewer variants to maintain`);
console.log(`Radius edit on ${screens} screens: ${fmt(detachedCopies)} manual edits (detached) vs ${componentEdits} edit (Component Set or variable)`);
