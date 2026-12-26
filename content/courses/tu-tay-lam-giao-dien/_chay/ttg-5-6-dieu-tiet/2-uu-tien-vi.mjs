// Nhận diện bộ vẽ, hạn nhớ sàn 7 ngày và thứ tự ưu tiên lựa chọn người dùng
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

const choiceVi = { full: 'Đầy đủ', light: 'Nhẹ', auto: 'Tự động' };
const now = 1_766_600_000_000;
const cases = [
  ['GPU Apple M2, mở lần đầu',            'Apple M2',                      null,                     null],
  ['SwiftShader, mở lần đầu',             'ANGLE (Google, SwiftShader)',   null,                     null],
  ['GPU, lưu nấc 2 cách đây 2 ngày',      'NVIDIA RTX 3060',               `2,2,${now - 2 * 864e5}`, null],
  ['GPU, lưu nấc 2 cách đây 9 ngày',      'NVIDIA RTX 3060',               `2,2,${now - 9 * 864e5}`, null],
  ['SwiftShader, người dùng chọn Đầy đủ', 'ANGLE (Google, SwiftShader)',   null,                     'full'],
  ['GPU mạnh, người dùng chọn Nhẹ',       'Apple M2',                      null,                     'light'],
];

for (const [label, renderer, saved, choice] of cases) {
  const sw = isSoftwareRenderer(renderer);
  const st = startFromStorage(saved, sw, now);
  const finalTier = resolveTier(choice, st.tier);
  console.log(
    `${label}: vẽ phần mềm ${sw ? 'có' : 'không'}, khởi đầu (${st.tier}, ${st.floor}), chọn ${choiceVi[choice ?? 'auto']}, ra nấc ${finalTier}`
  );
}
