// chay/1-audit-ai-ui-vi.mjs
// So sánh thẻ đặt lịch do AI sinh thô với bản đã qua mắt người duyệt.
// Tính trực tiếp tỉ lệ tương phản WCAG 2.x, độ khớp thang 4px, số token màu,
// ngữ nghĩa nút bấm, cỡ vùng bấm nhỏ nhất và độ phủ 4 trạng thái giao diện.

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

const fmt = (n) => n.toFixed(2).replace('.', ',');

const drafts = [
  {
    name: 'Bản AI sinh thô',
    css: `
      .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 22px; padding: 27px 22px; box-shadow: 0 20px 45px rgba(99, 102, 241, 0.25); }
      .badge { background: #f3e8ff; color: #a855f7; padding: 5px 13px; }
      .sub { color: #94a3b8; margin-top: 13px; }
      .cta { background: #818cf8; color: #ffffff; height: 34px; padding: 0 18px; outline: none; }
      .close { width: 20px; height: 20px; color: #94a3b8; outline: none; }
    `,
    html: `
      <div class="card">
        <span class="badge">AI Powered</span>
        <div class="close" onclick="dismiss()">x</div>
        <h4>Nâng tầm trải nghiệm sức khoẻ</h4>
        <p class="sub">BS. Minh - Phòng 204 - 09:30</p>
        <div class="cta" onclick="book()">Đặt lịch ngay</div>
      </div>
    `,
    colorPairs: [
      ['dòng phụ', '#94a3b8', '#ffffff'],
      ['nhãn', '#a855f7', '#f3e8ff'],
      ['nút chính', '#ffffff', '#818cf8'],
    ],
    minTargetPx: 20,
    states: ['mặc định'],
  },
  {
    name: 'Bản đã qua mắt người',
    css: `
      :root { --surface: #fff; --border: #dcdcd3; --accent: #0f6e56; --accent-soft: #e2f1ea; --on-accent: #fff; --ink-muted: #59625d; }
      .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
      .badge { background: var(--accent-soft); color: var(--accent); padding: 4px 12px; }
      .sub { color: var(--ink-muted); margin-top: 8px; }
      .cta { background: var(--accent); color: var(--on-accent); min-height: 44px; padding: 0 16px; }
      .cta:focus-visible, .close:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
      .close { min-width: 44px; min-height: 44px; color: var(--ink-muted); }
    `,
    html: `
      <article class="card" data-states="default loading empty error">
        <span class="badge">Khám tổng quát</span>
        <button type="button" class="close" aria-label="Đóng">x</button>
        <h4>BS. Trần Minh - Phòng 204</h4>
        <p class="sub">Ngày mai, 09:30 - Phí: 150.000đ</p>
        <button type="button" class="cta">Xác nhận lịch</button>
      </article>
    `,
    colorPairs: [
      ['dòng phụ', '#59625d', '#ffffff'],
      ['nhãn', '#0f6e56', '#e2f1ea'],
      ['nút chính', '#ffffff', '#0f6e56'],
    ],
    minTargetPx: 44,
    states: ['mặc định', 'đang tải', 'rỗng', 'lỗi'],
  },
];

function audit(d) {
  const ratios = d.colorPairs.map(([label, fg, bg]) => {
    const r = contrastRatio(fg, bg);
    return { label, r, pass: r >= 4.5 };
  });
  const contrastFails = ratios.filter((x) => !x.pass).length;

  const spacingProps = [...d.css.matchAll(/(?:padding|margin|gap)[^:]*:\s*([^;]+);/g)]
    .flatMap((m) => [...m[1].matchAll(/(\d+)px/g)].map((x) => Number(x[1])));
  const offScale = spacingProps.filter((px) => px > 2 && px % 4 !== 0);

  const cssNoRoot = d.css.replace(/:root\s*\{[^}]*\}/g, '');
  const hexCount = (cssNoRoot.match(/#[0-9a-fA-F]{3,6}\b/g) ?? []).length;
  const tokenCount = new Set(d.css.match(/var\(--[a-z0-9-]+\)/g) ?? []).size;
  const fakeButtons = (d.html.match(/<div\b[^>]*\bonclick=/gi) ?? []).length;
  const bareOutlineNone = /outline:\s*none/i.test(d.css) && !/:focus-visible/.test(d.css);

  const ratioStr = ratios.map((x) => `${x.label} ${fmt(x.r)}:1`).join(', ');
  const offStr = offScale.length ? offScale.map((x) => `${x}px`).join(', ') : 'không có';
  return [
    `[${d.name}]`,
    `  Tương phản (mức AA từ 4,5:1): ${ratioStr} (chưa đạt: ${contrastFails} cặp)`,
    `  Khoảng cách lệch thang 4px:   ${offScale.length}/${spacingProps.length} (${offStr})`,
    `  Màu sắc:                      ${hexCount} mã hex cứng, ${tokenCount} biến CSS`,
    `  Ngữ nghĩa và focus:           ${fakeButtons} thẻ <div> bấm được, xoá vòng focus: ${bareOutlineNone ? 'có' : 'không'}`,
    `  Vùng bấm nhỏ nhất:            ${d.minTargetPx}px (WCAG 2.2 AA từ 24px, chạm tay 44px)`,
    `  Trạng thái giao diện:         ${d.states.length}/4 (${d.states.join(', ')})`,
  ].join('\n');
}

console.log(drafts.map(audit).join('\n\n'));
