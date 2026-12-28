// Đo thực tế toán học, số phép kiểm cặp ở hai cỡ khung, lộ trình giảm hạt và tương phản màu cho bài 7.6 (bản VI)
const COUNT = 2000;
const CELL = 24;
const LINK_DIST = 22;
const LINK_SQ = LINK_DIST * LINK_DIST;
const SEP_DIST = 12;

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmtInt(n) {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
function fmtDec(n, d = 2) {
  return n.toFixed(d).replace('.', ',');
}

// 1. Mô phỏng 36 khung hình với hạt giống cố định 76 (khớp tep/loi-giai.html) ở một cỡ canvas cụ thể
function simulatePond(W, H) {
  const rng = makeRng(76);
  const particles = Array.from({ length: COUNT }, () => ({
    x: rng() * W,
    y: rng() * H,
    vx: (rng() - 0.35) * 0.9,
    vy: (rng() - 0.5) * 0.6,
    phase: rng() * Math.PI * 2,
  }));

  const cols = Math.ceil(W / CELL);
  const rows = Math.ceil(H / CELL);
  const grid = Array.from({ length: cols * rows }, () => []);

  function runGridPass() {
    for (let i = 0; i < grid.length; i++) grid[i].length = 0;
    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      const c = Math.min(cols - 1, Math.max(0, Math.floor(p.x / CELL)));
      const r = Math.min(rows - 1, Math.max(0, Math.floor(p.y / CELL)));
      grid[r * cols + c].push(i);
    }
    let checks = 0;
    let links = 0;
    for (let i = 0; i < COUNT; i++) {
      const a = particles[i];
      const c = Math.min(cols - 1, Math.max(0, Math.floor(a.x / CELL)));
      const r = Math.min(rows - 1, Math.max(0, Math.floor(a.y / CELL)));
      let myLinks = 0;
      for (let dr = -1; dr <= 1; dr++) {
        const nr = r + dr;
        if (nr < 0 || nr >= rows) continue;
        for (let dc = -1; dc <= 1; dc++) {
          const nc = c + dc;
          if (nc < 0 || nc >= cols) continue;
          const bucket = grid[nr * cols + nc];
          for (let k = 0; k < bucket.length; k++) {
            const j = bucket[k];
            if (j <= i) continue;
            checks++;
            const b = particles[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > LINK_SQ || distSq === 0) continue;
            const dist = Math.sqrt(distSq);
            if (dist < SEP_DIST) {
              const push = (SEP_DIST - dist) * 0.015;
              const nx = dx / dist;
              const ny = dy / dist;
              a.vx -= nx * push;
              a.vy -= ny * push;
              b.vx += nx * push;
              b.vy += ny * push;
            }
            if (myLinks < 2) {
              myLinks++;
              links++;
            }
          }
        }
      }
    }
    return { checks, links };
  }

  let res;
  for (let frame = 0; frame < 37; frame++) {
    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      p.vx += Math.sin(p.y * 0.014 + p.phase) * 0.008;
      p.vy += Math.cos(p.x * 0.012 + p.phase) * 0.006;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x += W;
      else if (p.x > W) p.x -= W;
      if (p.y < 0) p.y += H;
      else if (p.y > H) p.y -= H;
    }
    res = runGridPass();
  }

  return { cols, rows, checks: res.checks, links: res.links };
}

const naiveChecks = (COUNT * (COUNT - 1)) / 2;
// Cỡ canvas thật của loi-giai.html ở màn 1280 px (916 × 420) và màn 390 px (334 × 320)
const desk = simulatePond(916, 420);
const mob = simulatePond(334, 320);

// 2. Đường đi 3 khung hình của 1 hạt mẫu (tạm bỏ qua dòng chảy và con trỏ) và 2 hạt đẩy nhẹ
let px = 120, py = 80, vx = 0.6, vy = -0.3;
const trail = [];
for (let f = 1; f <= 3; f++) {
  vx *= 0.985;
  vy *= 0.985;
  px += vx;
  py += vy;
  trail.push(`khung ${f} (${fmtDec(px)}; ${fmtDec(py)})`);
}

let ax = 200, bx = 208, avx = 0, bvx = 0;
const sepTrail = [];
for (let f = 1; f <= 3; f++) {
  const dist = bx - ax;
  const push = (SEP_DIST - dist) * 0.015;
  avx = (avx - push) * 0.985;
  bvx = (bvx + push) * 0.985;
  ax += avx;
  bx += bvx;
  sepTrail.push(`khung ${f} cách ${fmtDec(bx - ax)} px`);
}

// 3. Lộ trình giảm hạt 15 % mỗi bậc khi máy yếu
let c = 2000;
const steps = [fmtInt(c)];
for (let k = 0; k < 4; k++) {
  c = Math.max(300, Math.round(c * 0.85));
  steps.push(fmtInt(c));
}

// 4. Tương phản WCAG của bảng màu sáng và tối
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function contrast(a, b) {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

console.log(`Quét mọi cặp với ${fmtInt(COUNT)} hạt: ${fmtInt(naiveChecks)} phép kiểm mỗi khung hình`);
console.log(`Khung máy tính 916 nhân 420 px (lưới ${desk.cols} nhân ${desk.rows} ô, mỗi ô ${CELL} px): ${fmtInt(desk.checks)} phép kiểm, ít hơn ${fmtDec(naiveChecks / desk.checks, 1)} lần`);
console.log(`Khung điện thoại 334 nhân 320 px (lưới ${mob.cols} nhân ${mob.rows} ô, mỗi ô ${CELL} px): ${fmtInt(mob.checks)} phép kiểm, ít hơn ${fmtDec(naiveChecks / mob.checks, 1)} lần`);
console.log(`Số sợi nối ở khung mở đầu máy tính (giới hạn 2 sợi mỗi hạt): ${fmtInt(desk.links)} sợi`);
console.log(`Một hạt trôi với lực cản 0,985 (bỏ qua dòng chảy và con trỏ): ${trail.join(', ')}`);
console.log(`Hai hạt cách nhau 8 px đẩy nhẹ ra: ${sepTrail.join(', ')}`);
console.log(`Bốn bậc tự giảm 15 % khi vượt ngưỡng 12 ms: ${steps.join(' xuống ')} hạt (sàn 300 hạt)`);
console.log(`Tương phản nền sáng: chữ chính ${fmtDec(contrast('#1a221f', '#ffffff'))} lần, chữ phụ ${fmtDec(contrast('#4e5954', '#ffffff'))} lần, nút nhấn ${fmtDec(contrast('#ffffff', '#0f6e56'))} lần`);
console.log(`Tương phản nền tối: chữ chính ${fmtDec(contrast('#e8eeec', '#141c22'))} lần, chữ phụ ${fmtDec(contrast('#9aa8a4', '#141c22'))} lần, nút nhấn ${fmtDec(contrast('#0d1814', '#5ed1b0'))} lần`);
