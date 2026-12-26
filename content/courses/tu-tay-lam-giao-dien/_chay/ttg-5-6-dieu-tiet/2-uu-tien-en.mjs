// Renderer detection, 7-day memory expiry, and user-choice precedence
const MEMORY_TTL_MS = 7 * 86_400_000;
const MAX_TIER = 3;

const isSoftwareRenderer = (renderer) =>
  renderer === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);

function startFromStorage(raw, isSoftware, now) {
  const base = isSoftware ? 1 : 0;
  const match = /^([0-3]),([0-3]),(\d{1,15})$/.exec(raw ?? '');
  if (!match) return { tier: base, floor: base };
  const age = now - Number(match[3]);
  const floor = age >= 0 && age < MEMORY_TTL_MS ? Number(match[2]) : 0;
  return {
    tier: Math.max(Number(match[1]), base),
    floor: Math.max(floor, base),
  };
}

function resolveTier(userChoice, measuredTier) {
  if (userChoice === 'light') return MAX_TIER;
  if (userChoice === 'full') return 0;
  return measuredTier;
}

const choiceEn = { full: 'Full', light: 'Light', auto: 'Auto' };
const now = 1_766_600_000_000;
const cases = [
  ['Apple M2 GPU, fresh visit',      'Apple M2',                      null,                     null],
  ['SwiftShader, fresh visit',       'ANGLE (Google, SwiftShader)',   null,                     null],
  ['GPU, saved tier 2 (2 days ago)', 'NVIDIA RTX 3060',               `2,2,${now - 2 * 864e5}`, null],
  ['GPU, saved tier 2 (9 days ago)', 'NVIDIA RTX 3060',               `2,2,${now - 9 * 864e5}`, null],
  ['SwiftShader, user picks Full',   'ANGLE (Google, SwiftShader)',   null,                     'full'],
  ['Fast GPU, user picks Light',     'Apple M2',                      null,                     'light'],
];

for (const [label, renderer, saved, choice] of cases) {
  const sw = isSoftwareRenderer(renderer);
  const st = startFromStorage(saved, sw, now);
  const finalTier = resolveTier(choice, st.tier);
  console.log(
    `${label}: software ${sw ? 'yes' : 'no'}, start (${st.tier}, ${st.floor}), choice ${choiceEn[choice ?? 'auto']}, final tier ${finalTier}`
  );
}
