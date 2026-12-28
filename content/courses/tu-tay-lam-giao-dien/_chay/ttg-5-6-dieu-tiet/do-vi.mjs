// Đo bộ điều tiết bốn nấc, nhận diện máy vẽ phần mềm, hạn nhớ 7 ngày và ưu tiên người dùng
const MAX_TIER = 3;
const CALM_MS = 60_000;
const PROBE_MS = 90_000;
const MEMORY_TTL_MS = 7 * 86_400_000;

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

function init(tier = 0, floor = 0) {
  return { tier, floor, streak: 0, calmSince: null, upgradedAt: null, prevRatio: null, noRelief: 0 };
}

function downgrade(st, ratio, now) {
  if (st.tier >= MAX_TIER) return { ...st, streak: 0, calmSince: null };
  const tier = st.tier + 1;
  const bounced = st.upgradedAt !== null && now - st.upgradedAt < PROBE_MS;
  return { ...st, tier, floor: bounced ? tier : st.floor, streak: 0, calmSince: null, upgradedAt: null, prevRatio: ratio };
}

function step(st, burst, now) {
  const grade = classify(burst);
  if (grade === 'smooth' || grade === 'mild') {
    const calmSince = grade === 'smooth' ? (st.calmSince ?? now) : st.calmSince;
    const next = { ...st, streak: 0, calmSince, ...(grade === 'smooth' ? { prevRatio: null, noRelief: 0 } : {}) };
    if (grade === 'smooth' && next.tier > next.floor && calmSince !== null && now - calmSince >= CALM_MS) {
      return { ...next, tier: next.tier - 1, calmSince: now, upgradedAt: now };
    }
    return next;
  }
  const cur = st.prevRatio !== null
    ? { ...st, prevRatio: null, noRelief: burst.ratio < st.prevRatio * 0.75 ? 0 : st.noRelief + 1 }
    : st;
  if (cur.noRelief >= 2 && cur.tier >= 2) return { ...cur, streak: 0, calmSince: null };
  if (grade === 'severe' || cur.streak + 1 >= 2) return downgrade(cur, burst.ratio, now);
  return { ...cur, streak: cur.streak + 1, calmSince: null };
}

function isSoftwareRenderer(name) {
  return name === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

function startFromStorage(raw, isSw, now) {
  const base = isSw ? 1 : 0;
  const m = /^([0-3]),([0-3]),(\d{1,15})$/.exec(raw ?? '');
  if (!m) return { tier: base, floor: base };
  const age = now - Number(m[3]);
  if (age < 0 || age >= MEMORY_TTL_MS) return { tier: base, floor: base };
  return { tier: Math.max(Number(m[1]), base), floor: Math.max(Number(m[2]), base) };
}

function resolveTier(choice, measured) {
  if (choice === 'light') return MAX_TIER;
  if (choice === 'full') return 0;
  return measured;
}

const gradeVi = { smooth: 'mượt', mild: 'hơi khựng', janky: 'giật', severe: 'giật nặng' };
const phone30Hz = Array.from({ length: 24 }, (_, i) => (i % 2 === 0 ? 33.2 : 33.5));
const b30 = measureBurst(phone30Hz);
const s30 = step(init(), b30, 1000);
console.log(`Màn 30 Hz đều: ngưỡng nâng lên ${fmtVi(b30.threshold)} ms, khung chậm ${(b30.ratio * 100).toFixed(0)}%, mức ${gradeVi[classify(b30)]}, giữ nấc ${s30.tier}`);

let st = init();
st = step(st, { ratio: 0.16, max: 38, threshold: 25 }, 1_000);
console.log(`Giây 1 (giật 16%): nấc ${st.tier}, sàn ${st.floor}, chuỗi giật ${st.streak}`);
st = step(st, { ratio: 0.18, max: 42, threshold: 25 }, 2_000);
console.log(`Giây 2 (giật 18%): nấc ${st.tier}, sàn ${st.floor}, chuỗi giật ${st.streak}`);
st = step(st, { ratio: 0.40, max: 58, threshold: 25 }, 4_000);
console.log(`Giây 4 (giật nặng 40%): nấc ${st.tier}, sàn ${st.floor} (hạ ngay sau 1 đoạn)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 10_000);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 70_000);
console.log(`Giây 70 (êm đủ 60 giây): nấc ${st.tier}, sàn ${st.floor} (nâng chậm một bậc)`);
st = step(st, { ratio: 0.36, max: 52, threshold: 25 }, 90_000);
console.log(`Giây 90 (giật lại 36%): nấc ${st.tier}, sàn ${st.floor} (khoá sàn để hết nhấp nháy)`);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 100_000);
st = step(st, { ratio: 0.00, max: 17, threshold: 25 }, 170_000);
console.log(`Giây 170 (êm 70 giây): nấc ${st.tier}, sàn ${st.floor} (giữ đúng sàn khoá)`);

const now = 1_766_600_000_000;
const sw = startFromStorage(null, isSoftwareRenderer('ANGLE (Google, SwiftShader)'), now);
const oldFloor = startFromStorage(`2,2,${now - 9 * 864e5}`, false, now);
console.log(`Máy SwiftShader mở lần đầu: vào thẳng nấc ${sw.tier}, sàn ${sw.floor}`);
console.log(`Trạng thái lưu cách đây 9 ngày: hết hạn 7 ngày nên xả về nấc ${oldFloor.tier}, sàn ${oldFloor.floor}`);
console.log(`SwiftShader nhưng người dùng chọn Đầy đủ: ra nấc ${resolveTier('full', sw.tier)}`);
console.log(`Máy GPU mạnh nhưng người dùng chọn Nhẹ: ra nấc ${resolveTier('light', 0)}`);
