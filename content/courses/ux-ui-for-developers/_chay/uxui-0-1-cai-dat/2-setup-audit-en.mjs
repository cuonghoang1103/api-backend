// Audit a component's basic setup tokens: 4px Tailwind scale, icon consistency, and target height.

function auditSpec(name, spec) {
  const offScale = spec.spacingPx.filter((n) => n % 4 !== 0);
  const iconMin = Math.min(...spec.iconSizesPx);
  const iconMax = Math.max(...spec.iconSizesPx);
  const iconSpread = iconMax - iconMin;
  const strokeCount = new Set(spec.iconStrokes).size;
  const targetOk = spec.buttonHeightPx >= 44;

  const issues = [];
  if (offScale.length) issues.push(`off 4px scale (${offScale.map((n) => n + 'px').join(', ')})`);
  if (iconSpread > 0) issues.push(`mixed icon sizes (${iconMin}px to ${iconMax}px)`);
  if (strokeCount > 1) issues.push(`mixed ${strokeCount} stroke weights`);
  if (!targetOk) issues.push(`button height ${spec.buttonHeightPx}px, below 44px`);

  console.log(name);
  console.log(
    `  spacing : ${spec.spacingPx.map((n) => n + 'px').join(', ')} (${
      offScale.length === 0 ? 'on 4px scale' : offScale.length + ' off the 4px scale'
    })`
  );
  console.log(
    `  icons   : sizes ${spec.iconSizesPx.map((n) => n + 'px').join(', ')} and strokes ${spec.iconStrokes.map((n) => n + 'px').join(', ')}`
  );
  console.log(`  target  : ${spec.buttonHeightPx}px (${targetOk ? 'meets 44px guide' : 'below 44px guide'})`);
  console.log(
    `  result  : ${
      issues.length === 0 ? 'meets all checks, 0 issues' : `needs fixes, ${issues.length} issues: ${issues.join(', ')}`
    }`
  );
}

auditSpec('Draft card (before tools)', {
  spacingPx: [13, 19, 7, 22],
  iconSizesPx: [15, 22, 19],
  iconStrokes: [1.2, 2.0, 2.5],
  buttonHeightPx: 30,
});

auditSpec('Playground card (after tools)', {
  spacingPx: [16, 12, 8, 24],
  iconSizesPx: [20, 20, 20],
  iconStrokes: [1.75, 1.75, 1.75],
  buttonHeightPx: 44,
});
