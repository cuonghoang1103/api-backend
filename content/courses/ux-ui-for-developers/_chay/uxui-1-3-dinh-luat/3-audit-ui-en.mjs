// Illustrative comparison (sample numbers) of a cluttered checkout screen vs a refactored version
const versions = [
  {
    name: 'Before',
    submitW: 32,
    submitH: 26,
    submitDist: 340,
    topActions: 11,
    maxGroupFields: 10,
    jakobPassed: 1,
    jakobTotal: 4,
    userSteps: 10,
    systemSteps: 2,
  },
  {
    name: 'After ',
    submitW: 160,
    submitH: 48,
    submitDist: 96,
    topActions: 3,
    maxGroupFields: 3,
    jakobPassed: 4,
    jakobTotal: 4,
    userSteps: 4,
    systemSteps: 8,
  },
];

for (const v of versions) {
  const minSide = Math.min(v.submitW, v.submitH);
  const id = Math.log2(v.submitDist / minSide + 1);
  const hickBits = Math.log2(v.topActions + 1);
  const totalComplexity = v.userSteps + v.systemSteps;
  console.log(
    `${v.name} | Fitts min ${String(minSide).padStart(2)} px, ID ${id.toFixed(2)} bits` +
    ` | Hick ${String(v.topActions).padStart(2)} buttons (${hickBits.toFixed(2)} bits)` +
    ` | Miller max ${String(v.maxGroupFields).padStart(2)} fields/group` +
    ` | Jakob ${v.jakobPassed}/${v.jakobTotal}` +
    ` | Tesler user ${String(v.userSteps).padStart(2)} + code ${v.systemSteps} = ${totalComplexity}`
  );
}
