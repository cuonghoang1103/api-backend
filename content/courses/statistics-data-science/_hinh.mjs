// Các hàng dùng chung một thước ngang. Mỗi hàng là [nhãn, số đo, cận dưới?, cận trên?].
const mau = ['xanh', 'cam', 'tim', 'la', 'hong'];
export function thuoc([a, b], donVi, hang, moc) {
  const n = hang.length;
  const d = b - a;
  const vach = [...new Set([a, b, moc])].filter(v => v != null);
  return {
    x: [a - d * .48, b + d * .15], y: [0, n + .45], rong: 500, cao: 88 + 58 * n,
    truc: [...donVi, '', ''], soTruc: false, luoi: false,
    ve: [
      ...vach.map(v => ({
        doan: [[v, .45], [v, n + .4]], net: 'dut', mau: v === moc ? 'den' : 'xam',
      })),
      ...vach.map(v => ({
        chu: String(v), tai: [v, .18], mau: 'den',
      })),
      ...hang.flatMap(([chu, v, lo, hi], i) => {
        const y = n - i;
        return [
          { chu, tai: [a - d * .05, y], neo: 'phai', mau: mau[i] },
          { doan: [[a, y], [b, y]], mau: 'xam', day: .7 },
          ...(lo == null ? [] : [
            { doan: [[lo, y], [hi, y]], mau: mau[i], day: 4 },
            ...[lo, hi].map(x => ({ diem: [[x, y]], chu: String(x), lech: [x === lo ? -16 : 16, 20], mau: mau[i] })),
          ]),
          { diem: [[v, y]], r: 5, chu: String(v), mau: mau[i] },
        ];
      }),
    ],
  };
}

// Cột luôn bắt đầu từ 0. Mốc ngang dùng để đối chiếu với mục tiêu đã chọn.
export function cotSo(donVi, hang, moc) {
  const max = Math.max(...hang.map(([, v]) => v), moc ?? 0);
  return {
    x: [.4, hang.length + .6], y: [-.22 * max, 1.28 * max], soTruc: false, luoi: false,
    truc: ['', '', ...donVi],
    ve: [
      ...hang.flatMap(([chu, v], i) => [
        { cot: [[i + 1, v]], be: .55, mau: mau[i] },
        { chu: String(v), tai: [i + 1, v + .12 * max], mau: mau[i] },
        { chu, tai: [i + 1, -.12 * max], mau: 'den' },
      ]),
      ...(moc == null ? [] : [
        { doan: [[.64, moc], [hang.length + .5, moc]], net: 'dut', mau: 'den' },
        { chu: String(moc), tai: [.6, moc], neo: 'phai', mau: 'den' },
      ]),
    ],
  };
}

export function daySo(values, start = 1) {
  return values.map((v, i) => [start + i, v]);
}
