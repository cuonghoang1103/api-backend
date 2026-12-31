import assert from 'node:assert/strict';

// Two versions of a fictional library, no packages to install.
const libraries = {
  old: { format: row => ({ room: row.room, seats: row.free }) },
  next: { format: row => ({ room: row.room, available: row.free }) },
};
const contract = [
  { room: 'A', free: 0 },
  { room: 'B', free: 7 },
];
function check(label, format) {
  let passed = 0;
  for (const row of contract) {
    const result = format(row);
    try {
      assert.deepEqual(result, { room: row.room, seats: row.free });
      passed++;
    } catch (error) {
      if (error.code !== 'ERR_ASSERTION') throw error;
      console.log(label, row.room, 'contract failed');
    }
  }
  console.log(label, 'passed', passed, 'of', contract.length);
}
check('old', libraries.old.format);
check('next', libraries.next.format);
check('adapted', row => {
  const result = libraries.next.format(row);
  return { room: result.room, seats: result.available };
});
