// Đo các thông số CSS thực tế của thẻ khoá học trước và sau trong Bài 0.2.
const beforeCss = `
.page { padding: 11px; }
.card { padding: 13px; background: #ffffff; border: 1px solid #d1d5db; margin-bottom: 7px; }
.card-inner { padding: 9px; border: 1px solid #d1d5db; }
.meta-box { padding: 7px; border: 1px solid #d1d5db; margin-top: 6px; }
.actions { display: flex; flex-wrap: wrap; gap: 4px; }
.title { font-size: 18px; line-height: 1.2; }
.body { font-size: 15px; line-height: 1.15; max-width: none; }
.meta { font-size: 14px; color: #9ca3af; }
.btn-enroll { height: 28px; color: #ffffff; background: #34d399; }
.btn-save { height: 28px; color: #ffffff; background: #3b82f6; }
.btn-share { height: 28px; color: #ffffff; background: #f59e0b; }
.btn-delete { height: 28px; color: #ffffff; background: #ef4444; }
`;

const afterCss = `
.page { padding: 32px; }
.card { padding: 24px; background: #ffffff; color: #1d2320; border: 1px solid #dcdcd3; margin-bottom: 24px; }
.section-gap { margin-top: 24px; }
.group-gap { display: flex; flex-direction: column; gap: 8px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.title, .body { margin: 0; }
.title { font-size: 24px; line-height: 1.25; }
.body { font-size: 16px; line-height: 1.55; max-width: 62ch; }
.meta { font-size: 14px; color: #59625d; }
.btn-enroll { min-height: 44px; color: #ffffff; background: #0f6e56; }
.btn-secondary { min-height: 44px; color: #1d2320; background: transparent; border: 1px solid #767e79; }
`;

const fmt = (n, d) => n.toFixed(d).replace('.', ',');

function audit(name, css) {
  const spacings = [...css.matchAll(/(?:padding|margin(?:-\w+)?|gap):\s*(\d+)px/g)].map((m) => Number(m[1]));
  const offGrid = spacings.filter((v) => v % 4 !== 0);
  const rules = [...css.matchAll(/(\.[\w-]+)\s*\{([^}]+)\}/g)];
  const boxBorders = rules.filter(([_, sel, body]) => !sel.startsWith('.btn-') && /border:\s*1px/.test(body)).length;
  const titleSize = Number(css.match(/\.title\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
  const bodySize = Number(css.match(/\.body\s*\{[^}]*font-size:\s*(\d+)px/)[1]);
  const bodyLH = Number(css.match(/\.body\s*\{[^}]*line-height:\s*([\d.]+)/)[1]);
  const rawMeasure = css.match(/\.body\s*\{[^}]*max-width:\s*([^;]+)/)[1].trim();
  const measure = rawMeasure === 'none' ? 'không giới hạn' : rawMeasure;
  const btnHeights = [...css.matchAll(/(?:min-)?height:\s*(\d+)px/g)].map((m) => Number(m[1]));
  const minTarget = Math.min(...btnHeights);
  const solidAccents = [...css.matchAll(/\.btn-[\w-]+\s*\{[^}]*background:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1]);

  console.log(`[${name}]`);
  console.log(`  Khoảng cách lệch thang 4px : ${offGrid.length} (${offGrid.length ? offGrid.join('px, ') + 'px' : 'không có'})`);
  console.log(`  Tỉ lệ tiêu đề / thân bài   : ${fmt(titleSize / bodySize, 2)} lần (${titleSize}px / ${bodySize}px)`);
  console.log(`  Cao dòng thân / bề rộng    : ${fmt(bodyLH, 2)} / ${measure}`);
  console.log(`  Số nút màu nhấn đặc        : ${solidAccents.length}`);
  console.log(`  Chiều cao nút nhỏ nhất     : ${minTarget}px`);
  console.log(`  Số khung bố cục có viền    : ${boxBorders}`);
}

audit('Trước', beforeCss);
audit('Sau', afterCss);
