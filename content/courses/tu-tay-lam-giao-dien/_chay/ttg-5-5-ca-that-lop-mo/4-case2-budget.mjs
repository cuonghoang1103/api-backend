// Case 2 (pixel village): 60 Hz frame budget multiples from measured numbers
const budget60 = 1000 / 60;
const layoutLow = 150;
const layoutHigh = 200;
const worstFrame = 324;

console.log(`60 Hz frame budget:          ${budget60.toFixed(2)} ms (slow-frame threshold: 25.00 ms)`);
console.log(`Mid-scroll layout 150-200ms: ${(layoutLow / budget60).toFixed(1)}x-${(layoutHigh / budget60).toFixed(1)}x a 60 Hz frame`);
console.log(`Worst scroll frame 324 ms:   ${(worstFrame / budget60).toFixed(1)}x a 60 Hz frame (~${Math.floor(worstFrame / budget60)} frames frozen)`);
