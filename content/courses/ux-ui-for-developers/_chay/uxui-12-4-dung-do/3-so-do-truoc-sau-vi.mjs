// chay/3-so-do-truoc-sau-vi.mjs — So sánh phễu, Core Web Vitals và cỡ mẫu trước/sau
function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? ans : 2 - ans;
}

function twoPropTest(k1, n1, k2, n2) {
  const p1 = k1 / n1;
  const p2 = k2 / n2;
  const pooled = (k1 + k2) / (n1 + n2);
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2));
  const z = se === 0 ? 0 : (p2 - p1) / se;
  const pValue = erfc(Math.abs(z) / Math.SQRT2);
  return { p1, p2, diffPp: (p2 - p1) * 100, z, pValue };
}

const vn = (n, d) => n.toFixed(d).replace('.', ',');

console.log('Bộ dữ liệu mẫu: 14 ngày trước so với 14 ngày sau (hai tuần Thứ Hai tới Chủ Nhật)');
const full = twoPropTest(176, 400, 231, 420);
console.log(
  `  Tỉ lệ hoàn thành: ${vn(full.p1 * 100, 1)}% (176/400) lên ${vn(full.p2 * 100, 1)}% (231/420) [+${vn(full.diffPp, 1)} pp]`
);
console.log(
  `  Kiểm định z hai tỉ lệ: z = ${vn(full.z, 2)}, p = ${vn(full.pValue, 4)} (${full.pValue < 0.05 ? 'tín hiệu rõ, p < 0,05' : 'có thể do ngẫu nhiên'})`
);

const tiny = twoPropTest(7, 16, 9, 16);
console.log('Mức nhảy +12,5 pp trên mẫu nhỏ cuối tuần (16 phiên mỗi bên):');
console.log(
  `  Tỉ lệ hoàn thành: ${vn(tiny.p1 * 100, 1)}% (7/16) lên ${vn(tiny.p2 * 100, 1)}% (9/16) [+${vn(tiny.diffPp, 1)} pp]`
);
console.log(
  `  Kiểm định z hai tỉ lệ: z = ${vn(tiny.z, 2)}, p = ${vn(tiny.pValue, 4)} (${tiny.pValue < 0.05 ? 'tín hiệu rõ' : 'chưa đủ tin cậy, cần đợi thêm dữ liệu'})`
);

const cwv = [
  { name: 'LCP (p75)', before: 3.6, after: 1.8, unit: 's', dec: 1, limit: 2.5 },
  { name: 'INP (p75)', before: 290, after: 120, unit: 'ms', dec: 0, limit: 200 },
  { name: 'CLS (p75)', before: 0.24, after: 0.03, unit: '', dec: 2, limit: 0.1 },
];
console.log('Core Web Vitals (p75 so với ngưỡng Tốt của web.dev):');
for (const m of cwv) {
  const bStr = m.unit ? `${vn(m.before, m.dec)} ${m.unit}` : vn(m.before, m.dec);
  const aStr = m.unit ? `${vn(m.after, m.dec)} ${m.unit}` : vn(m.after, m.dec);
  const lim = m.unit ? `<= ${vn(m.limit, m.dec)} ${m.unit}` : `<= ${vn(m.limit, m.dec)}`;
  const state = m.after <= m.limit ? 'Tốt' : 'Cần sửa';
  console.log(`  ${m.name.padEnd(11)} ${bStr.padStart(6)} xuống ${aStr.padStart(6)}  (ngưỡng ${lim.padEnd(9)})  ${state}`);
}
