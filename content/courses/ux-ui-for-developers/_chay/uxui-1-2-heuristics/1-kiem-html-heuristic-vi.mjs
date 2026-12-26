// chay/1-kiem-html-heuristic-vi.mjs — Kiểm tra tĩnh HTML và độ tương phản trước và sau khi sửa (tiếng Việt)
const beforeHtml = `
<form class="enroll">
  <input placeholder="Email">
  <button>Submit</button>
  <button class="del">X</button>
  <div class="err">ERR_422_INVALID_PAYLOAD</div>
</form>
`;

const afterHtml = `
<form class="enroll" novalidate>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required aria-describedby="email-hint">
  <p id="email-hint" class="after-hint">Use the email you log in with (name@domain.com).</p>
  <button type="submit" class="after-btn" data-pending-label="Saving..." aria-busy="false">Save email</button>
  <button type="button" class="after-btn del" data-undo-seconds="8">Remove note</button>
  <button type="button" class="after-btn undo" hidden>Undo</button>
  <p role="status" aria-live="polite" class="status"></p>
  <p role="alert" class="err"></p>
</form>
`;

function relLum(hex) {
  const n = hex.replace('#', '');
  const ch = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = ch.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fg, bg) {
  const l1 = relLum(fg), l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const soVi = (n) => n.toFixed(2).replace('.', ',');

function audit(name, html, helperColor, bgColor) {
  const checks = [
    ['H1 vùng trạng thái live region', /role="status"/.test(html) && /aria-busy=/.test(html)],
    ['H2 và H9 vùng báo lỗi không chứa mã ERR_', /role="alert"/.test(html) && !/ERR_\d+/.test(html)],
    ['H3 móc hoàn tác (data-undo-seconds)', /data-undo-seconds=/.test(html)],
    ['H5 thẻ label và kiểu nhập email', /<label\b/.test(html) && /type="email"/.test(html)],
    ['H8 và AA tương phản chữ gợi ý', contrastRatio(helperColor, bgColor) >= 4.5],
  ];
  const passed = checks.filter(([, ok]) => ok).length;
  const ratio = soVi(contrastRatio(helperColor, bgColor));
  console.log(`${name} (${passed}/${checks.length} mục đạt, tương phản chữ gợi ý ${ratio}:1 trên nền ${bgColor})`);
  for (const [label, ok] of checks) {
    console.log(`  [${ok ? 'Đạt' : 'Chưa đạt'}] ${label}`);
  }
}

audit('Trước khi sửa', beforeHtml, '#999999', '#ffffff');
audit('Sau khi sửa', afterHtml, '#59625d', '#ffffff');
