// Kiểm tra hai mẫu HTML/CSS wireframe: bản trang trí sớm và wireframe xám thuần.
// Chỉ dùng thư viện chuẩn của Node để người học có thể tự chạy ngay.

const earlyPolished = `
<style>
  .page { background: linear-gradient(135deg, #eff6ff, #fef3c7); color: #1e3a8a; }
  .card { background: #ffffff; box-shadow: 0 18px 36px rgba(0,0,0,0.18); border: 1px solid #93c5fd; }
  .btn-primary { background: #2563eb; color: #ffffff; height: 32px; }
  .btn-promo { background: #f97316; color: #ffffff; height: 32px; }
  .btn-save { background: #16a34a; color: #ffffff; height: 32px; }
</style>
<main class="page">
  <section class="card">
    <h1>Lorem ipsum dolor sit amet</h1>
    <p>Consectetur adipiscing elit, sed do eiusmod tempor.</p>
    <button class="btn-primary">Click here</button>
    <button class="btn-primary btn-promo">Apply code</button>
    <button class="btn-primary btn-save">Save later</button>
  </section>
</main>
`;

const lowFiWireframe = `
<style>
  .page { background: #ffffff; color: #1a1a1a; font-family: system-ui, sans-serif; }
  .card { background: #f2f2f2; border: 1px solid #767676; }
  button { font: inherit; }
  .btn-primary { background: #1a1a1a; color: #ffffff; min-height: 44px; }
  .btn-secondary { background: #ffffff; color: #1a1a1a; border: 1px solid #595959; min-height: 44px; }
</style>
<main class="page">
  <section class="card">
    <h1>Enroll in UX/UI for Developers</h1>
    <p>Total due today: 1,190,000 VND. Lifetime access to 48 lessons.</p>
    <button class="btn-primary">Confirm enrollment</button>
    <button class="btn-secondary">Apply discount code</button>
  </section>
</main>
`;

function isPureGray(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return r === g && g === b;
}

function audit(name, html) {
  const hexes = [...new Set((html.match(/#[0-9a-fA-F]{6}\b/g) || []).map((x) => x.toLowerCase()))];
  const nonGray = hexes.filter((h) => !isPureGray(h));
  const loremHits = (html.match(/\b(lorem|ipsum|consectetur|dolor sit|click here)\b/gi) || []).length;
  const primaryCtas = (html.match(/class="[^"]*btn-primary[^"]*"/g) || []).length;
  const decorFx = (html.match(/(linear-gradient|radial-gradient|box-shadow)/gi) || []).length;
  const heights = [...html.matchAll(/(?:min-)?height:\s*(\d+)px/g)].map((m) => Number(m[1]));
  const minBtnHeight = heights.length ? Math.min(...heights) : 0;
  const ok = nonGray.length === 0 && loremHits === 0 && primaryCtas === 1 && decorFx === 0 && minBtnHeight >= 44;

  console.log(
    `${name.padEnd(18)} | màu ngoài xám: ${nonGray.length} | chữ giả: ${loremHits} | nút chính: ${primaryCtas} | hiệu ứng trang trí: ${decorFx} | nút nhỏ nhất: ${minBtnHeight} px | ${ok ? 'Đạt' : 'Chưa đạt'}`
  );
}

audit('Bản trang trí sớm', earlyPolished);
audit('Wireframe xám', lowFiWireframe);
