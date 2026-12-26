// Computes variant count with and without Figma component properties,
// plus maintenance cost across a multi-screen app.

const axes = {
  intent: ['primary', 'secondary', 'danger'],             // 3
  size: ['sm', 'md', 'lg'],                               // 3
  state: ['default', 'hover', 'active', 'focus', 'disabled', 'loading'], // 6
  hasLeadingIcon: [false, true],                          // 2
  hasTrailingIcon: [false, true],                         // 2
  iconChoice: ['plus', 'check', 'arrow', 'download', 'edit', 'trash', 'search', 'upload'], // 8
  fullWidth: [false, true],                               // 2 (Hug vs Fill as variants)
};

const allAsVariants = Object.values(axes).reduce((acc, list) => acc * list.length, 1);

// Only visual style axes stay as Variants;
// leading/trailing icon toggles become Boolean properties;
// leading/trailing icon choices become Instance swap properties;
// label is a Text property; fullWidth uses Auto Layout Fill container per instance.
const variantAxesOnly = axes.intent.length * axes.size.length * axes.state.length;
const reductionFactor = allAsVariants / variantAxesOnly;

const screens = 18;
const buttonsPerScreen = 3;
const detachedCopies = screens * buttonsPerScreen;
const componentEdits = 1; // edit shared variable or select all variants in Component Set

console.log(`All axes as Variants:          ${allAsVariants} variants (3x3x6x2x2x8x2)`);
console.log(`Variants + Properties:         ${variantAxesOnly} variants (3x3x6) + 2 Boolean + 2 Instance swap + 1 Text`);
console.log(`Width in Figma:                Auto Layout Fill container per instance (0 extra variants)`);
console.log(`Variant reduction:             ${reductionFactor}x fewer variants to maintain`);
console.log(`Change radius on ${screens} screens:   ${detachedCopies} manual edits (detached) vs ${componentEdits} edit (Component Set / variable)`);
