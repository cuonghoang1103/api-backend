// chay/1-quet-tu-dong-vi.mjs — Chạy 5 luật tĩnh trên mẫu trang thanh toán gài sẵn 12 lỗi (bản tiếng Việt)
const html = `
<main>
  <section class="checkout-card">
    <h1>Complete your enrolment</h1>
    <h2>Order summary</h2>
    <img src="course-thumb.jpg">
    <img src="instructor.jpg" alt="IMG_4029.jpg">
    <form>
      <input id="email" type="email" class="err-only">
      <div class="promo-btn" onclick="applyPromo()">Apply code</div>
      <div class="header-actions">
        <button aria-label="Help">?</button>
        <button class="icon-close"><svg viewBox="0 0 16 16"></svg></button>
      </div>
      <p class="muted-note">By paying, you agree to our <a href="/terms" tabindex="5">Terms</a>.</p>
      <button type="submit" class="pay-btn">Pay now</button>
    </form>
  </section>
</main>
`;

const styles = {
  mutedNote: { fg: '#8a9490', bg: '#ffffff', sizePx: 14, bold: false },
  bodyFixed: { fg: '#4b5551', bg: '#ffffff', sizePx: 16, bold: false },
  inputBorderBad: { fg: '#b5beb9', bg: '#ffffff', role: 'ui' },
  inputBorderGood: { fg: '#6d7772', bg: '#ffffff', role: 'ui' },
  focusRing: { fg: '#0f6e56', bg: '#ffffff', role: 'ui' },
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function soVi(n, d = 2) {
  return n.toFixed(d).replace('.', ',');
}

// 5 luật tĩnh trong script này (một phần nhỏ của bộ luật axe và Lighthouse)
const autoHits = [];

for (const m of html.matchAll(/<img\b([^>]*)>/g)) {
  if (!/\balt\s*=/.test(m[1])) {
    autoHits.push('1.1.1 A   Thẻ <img> thiếu thuộc tính alt');
  }
}

for (const m of html.matchAll(/<input\b([^>]*)>/g)) {
  const idMatch = m[1].match(/\bid="([^"]+)"/);
  const hasLabel = idMatch && new RegExp(`<label[^>]*for="${idMatch[1]}"`).test(html);
  const hasAria = /\baria-label(ledby)?=/.test(m[1]);
  const hasPlaceholder = /\bplaceholder=/.test(m[1]);
  if (!hasLabel && !hasAria && !hasPlaceholder) {
    autoHits.push('1.3.1 A   Ô <input id="email"> không có <label> hay aria-label');
  }
}

for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
  const text = m[2].replace(/<[^>]+>/g, '').trim();
  const hasAria = /\baria-label(ledby)?=/.test(m[1]);
  if (!text && !hasAria) {
    autoHits.push('4.1.2 A   Nút <button class="icon-close"> không có tên đọc tiếp cận');
  }
}

const mutedRatio = contrastRatio(styles.mutedNote.fg, styles.mutedNote.bg);
if (mutedRatio < 4.5) {
  autoHits.push(
    `1.4.3 AA  .muted-note tương phản ${soVi(mutedRatio, 2)}:1, thấp hơn mức 4,50:1 (${styles.mutedNote.fg} trên ${styles.mutedNote.bg})`
  );
}

for (const m of html.matchAll(/\btabindex="([1-9]\d*)"/g)) {
  autoHits.push(`2.4.3 A   tabindex="${m[1]}" làm xáo thứ tự bàn phím tự nhiên (luật tabindex của axe)`);
}

// Danh sách lỗi gài còn lại chưa bị script tĩnh phát hiện
const notCaughtByScript = [
  '[Trình duyệt] 2.5.8 AA  .icon-close cỡ 18x18 px, cách nút Help 2px (Lighthouse và axe bật WCAG 2.2 target-size sẽ bắt)',
  '[Thủ công]    1.1.1 A   alt="IMG_4029.jpg" không rỗng nên máy quét cho qua',
  '[Thủ công]    2.1.1 A   <div class="promo-btn" onclick> không tới được bằng Tab hay Enter',
  '[Thủ công]    2.4.7 AA  button:focus { outline: none } làm mất vòng focus',
  '[Thủ công]    1.4.1 A   .err-only chỉ đổi viền đỏ khi sai, không có chữ báo lỗi',
  '[Thủ công]    1.4.10 AA Khung cố định 720px gây cuộn ngang ở màn hình 320px',
  '[Thủ công]    2.4.3 A   Modal xác nhận để focus lọt ra nền sau (và không đóng bằng Escape theo ARIA APG)',
];

const total = autoHits.length + notCaughtByScript.length;
console.log(`Kiểm mẫu trang thanh toán (${total} lỗi WCAG 2.2 AA gài sẵn, script tĩnh 5 luật):`);
console.log(`Script tĩnh bắt được: ${autoHits.length} / ${total}`);
for (const line of autoHits) console.log('  [Tự động]     ' + line);
console.log(`Chưa bắt được bằng script tĩnh (đối chiếu danh sách lỗi gài): ${notCaughtByScript.length} / ${total}`);
for (const line of notCaughtByScript) console.log('  ' + line);
