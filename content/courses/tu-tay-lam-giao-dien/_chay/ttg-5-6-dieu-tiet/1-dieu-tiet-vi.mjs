// Mô phỏng bộ điều tiết chất lượng thuần (chuyển thể từ nguon/muot/luatMuot.ts)
const MAX_TIER = 3;
const CALM_MS = 60_000;
const PROBE_MS = 90_000;

const fmtVi = (n, d = 1) => n.toFixed(d).replace('.', ',');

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

const gradeVi = { smooth: 'mượt', mild: 'hơi khựng', janky: 'giật', severe: 'giật nặng' };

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

// 1) Điện thoại tiết kiệm pin 30 Hz: khung đều 33,3 ms
const phone30Hz = Array.from({ length: 24 }, (_, i) => (i % 2 === 0 ? 33.2 : 33.5));
const b30 = measureBurst(phone30Hz);
const s30 = step(init(), b30, 1000);
console.log(
  `Màn 30 Hz đều: ngưỡng ${fmtVi(b30.threshold)} ms, khung chậm ${(b30.ratio * 100).toFixed(0)}%, mức ${gradeVi[classify(b30)]}, giữ nấc ${s30.tier}`
);

// 2) Hạ nhanh, nâng chậm, khoá sàn khi giật lại
let st = init();
st = step(st, { ratio: 0.16, max: 38, threshold: 25 }, 1_000);
console.log(`Giây 1 (giật 16%): nấc ${st.tier}, sàn ${st.floor}, chuỗi giật ${st.streak}`);
st = step(st, { ratio: 0.18, max: 42, threshold: 25 }, 2_000);
console.log(`Giây 2 (giật 18%): nấc ${st.tier}, sàn ${st.floor}, chuỗi giật ${st.streak}`);
st = step(st, { ratio: 0.40, max: 58, threshold: 25 }, 4_000);
console.log(`Giây 4 (giật 40%): nấc ${st.tier}, sàn ${st.floor} (giật nặng, hạ sau 1 đoạn)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 10_000);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 70_000);
console.log(`Giây 70 (êm 60 giây): nấc ${st.tier}, sàn ${st.floor} (nâng chậm)`);
st = step(st, { ratio: 0.36, max: 52, threshold: 25 }, 90_000);
console.log(`Giây 90 (giật 36%): nấc ${st.tier}, sàn ${st.floor} (khoá sàn, hết nhấp nháy)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 100_000);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 170_000);
console.log(`Giây 170 (êm 70 giây): nấc ${st.tier}, sàn ${st.floor} (giữ đúng sàn)`);
