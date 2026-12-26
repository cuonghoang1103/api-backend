// Adapted from nguon/muot/luatMuot.ts — pure quality governor simulation
const MAX_TIER = 3;
const CALM_MS = 60_000;
const PROBE_MS = 90_000;

function measureBurst(frames) {
  if (frames.length < 12) return null;
  const sorted = [...frames].sort((a, b) => a - b);
  const at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const median = at(0.5);
  const steady = at(0.9) / Math.max(1, at(0.1)) < 1.3;
  const threshold = steady && median > 25 && median < 36 ? median * 1.5 : 25;
  const slow = frames.filter((ms) => ms > threshold).length;
  return { ratio: slow / frames.length, max: sorted[sorted.length - 1], threshold };
}

function classify(burst) {
  if (burst.ratio >= 0.34) return 'severe';
  if (burst.ratio >= 0.10) return 'janky';
  if (burst.ratio >= 0.03) return 'mild';
  return 'smooth';
}

function downgrade(state, ratio, now) {
  if (state.tier >= MAX_TIER) return { ...state, streak: 0, calmSince: null };
  const tier = state.tier + 1;
  const justUpgraded = state.upgradedAt !== null && now - state.upgradedAt < PROBE_MS;
  return {
    ...state,
    tier,
    floor: justUpgraded ? tier : state.floor,
    streak: 0,
    calmSince: null,
    upgradedAt: null,
    prevRatio: ratio,
  };
}

function step(state, burst, now) {
  const grade = classify(burst);
  if (grade === 'smooth' || grade === 'mild') {
    const calmSince = grade === 'smooth' ? (state.calmSince ?? now) : state.calmSince;
    const next = {
      ...state,
      streak: 0,
      calmSince,
      ...(grade === 'smooth' ? { prevRatio: null, noRelief: 0 } : {}),
    };
    if (grade === 'smooth' && next.tier > next.floor && calmSince !== null && now - calmSince >= CALM_MS) {
      return { ...next, tier: next.tier - 1, calmSince: now, upgradedAt: now };
    }
    return next;
  }

  let cur = state;
  if (state.prevRatio !== null) {
    const improved = burst.ratio < state.prevRatio * 0.75;
    cur = { ...state, prevRatio: null, noRelief: improved ? 0 : state.noRelief + 1 };
  }
  if (cur.noRelief >= 2 && cur.tier >= 2) return { ...cur, streak: 0, calmSince: null };
  if (grade === 'severe') return downgrade(cur, burst.ratio, now);
  const streak = cur.streak + 1;
  return streak >= 2 ? downgrade({ ...cur, streak }, burst.ratio, now) : { ...cur, streak, calmSince: null };
}

const init = (tier = 0, floor = 0) => ({
  tier, floor, streak: 0, calmSince: null, upgradedAt: null, prevRatio: null, noRelief: 0,
});

// 1) 30 Hz battery-saver phone: steady 33.3 ms frames
const phone30Hz = Array.from({ length: 24 }, (_, i) => (i % 2 === 0 ? 33.2 : 33.5));
const b30 = measureBurst(phone30Hz);
const s30 = step(init(), b30, 1000);
console.log(
  `30Hz steady : threshold=${b30.threshold.toFixed(1)}ms  slow=${(b30.ratio * 100).toFixed(0)}%  grade=${classify(b30)}  tier=${s30.tier}`
);

// 2) Downgrade fast, upgrade slow, lock floor on flicker
let st = init();
st = step(st, { ratio: 0.16, max: 38, threshold: 25 }, 1_000); // 1st janky burst
console.log(`t=  1s jank 16% -> tier=${st.tier} floor=${st.floor} streak=${st.streak}`);
st = step(st, { ratio: 0.18, max: 42, threshold: 25 }, 2_000); // 2nd janky -> tier 1
console.log(`t=  2s jank 18% -> tier=${st.tier} floor=${st.floor} streak=${st.streak}`);
st = step(st, { ratio: 0.40, max: 58, threshold: 25 }, 4_000); // severe -> tier 2 immediately
console.log(`t=  4s jank 40% -> tier=${st.tier} floor=${st.floor} (severe drops in 1 burst)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 10_000); // calm starts
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 70_000); // 60s calm -> upgrade to tier 1
console.log(`t= 70s smooth 60s -> tier=${st.tier} floor=${st.floor} (slow upgrade)`);
st = step(st, { ratio: 0.36, max: 52, threshold: 25 }, 90_000); // stutters 20s after upgrade (< 90s)
console.log(`t= 90s jank 36% -> tier=${st.tier} floor=${st.floor} (floor locked, no flicker)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 100_000);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 170_000); // another 70s calm -> stays at floor 2
console.log(`t=170s smooth 70s -> tier=${st.tier} floor=${st.floor} (respects floor)`);
