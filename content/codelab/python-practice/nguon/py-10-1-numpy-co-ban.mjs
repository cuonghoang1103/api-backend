/** 10.1 — numpy: trục, mặt nạ, NaN. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Shapes, axes and windows', 'Shape, trục và cửa sổ'], kho: 'EASY', phut: 8,
  mo: ['`t` has two rows (branches) and three columns (days).', '`t` có hai hàng (chi nhánh) và ba cột (ngày).'],
  chuanBi: 'import numpy as np\n\nt = np.array([[1, 2, 3], [4, 5, 6]])\nw = np.array([10, 20, 30])\npart = w[:2]\n',
  cau: [
    ['t.sum(axis=0).tolist()', ['Axis 0 disappears: one sum per column.', 'Trục 0 biến mất: mỗi cột một tổng.']],
    ['(t * np.array([1, 10, 100])).tolist()[0]', ['(2, 3) and (3,): each column gets its factor.', '(2, 3) và (3,): mỗi cột nhận hệ số của nó.']],
    ['(t > 2).sum().item()', ['True counts as 1.', 'True tính là 1.']],
    ['part.fill(0) is None and w.tolist()', ['A slice is a window: `w` has changed.', 'Lát cắt là cửa sổ: `w` đã đổi.']],
    ['np.array([1.0, np.nan]).max().item() == 1.0', ['NaN infects the maximum, and NaN is equal to nothing.', 'NaN lây sang cả giá trị lớn nhất, và NaN không bằng gì cả.']],
    ['np.array([1, "2"]).dtype.kind', ['One text makes everything text: U for Unicode.', 'Có một chuỗi là tất cả thành chuỗi: U nghĩa là Unicode.']],
    ['(t @ np.array([1, 1, 1])).tolist()', ['Each row times the vector, added up.', 'Mỗi hàng nhân với vector rồi cộng lại.']],
  ],
  goiY: [['Write the table on paper and mark the axis that disappears.', 'Vẽ bảng ra giấy rồi đánh dấu trục biến mất.'], ['`.tolist()` makes normal Python lists out of it.', '`.tolist()` biến nó thành list Python bình thường.']],
  loi: [['Reading `axis=0` as “per row”.', 'Hiểu `axis=0` là “theo hàng”.'], ['Expecting a copy from a slice, as with lists.', 'Tưởng lát cắt là bản chép, như với list.']],
  kn: ['axis', 'broadcasting', 'view'],
});

const G = `import numpy as np


def summary(parcels, days):
    counted = np.isfinite(parcels).sum(axis=1)
    total = np.nansum(parcels, axis=1)
    empty = np.full(len(total), np.nan)
    mean = np.divide(total, counted, out=empty, where=counted > 0)
    filled = np.where(np.isfinite(parcels), parcels, -1)
    best = np.where(counted > 0, days[filled.argmax(axis=1)], "")
    return {"total": total, "missing": parcels.shape[1] - counted,
            "mean": mean.round(1), "best": best}
`;
const T = 'import numpy as np\nn = np.nan\ndays = np.array(["Mon", "Tue", "Wed"])\n';
const D2 = ham({
  ten: ['A week with gaps, without a loop', 'Một tuần có chỗ trống, không dùng vòng lặp'], kho: 'MEDIUM', phut: 25, can: ['numpy'],
  mo: ['Each row is a branch, each column a day; `nan` means that nobody has reported. The table may have thousands of rows, so no `for`.', 'Mỗi hàng là một chi nhánh, mỗi cột một ngày; `nan` nghĩa là không ai báo cáo. Bảng có thể có hàng nghìn hàng, nên không dùng `for`.'],
  yeu: [['`summary(parcels, days)` returns a dict of arrays with one value per branch: `total` (sum of the reported days), `missing` (number of gaps), `mean` (average of the **reported** days, one decimal), `best` (name of the best day, the first one if several are equal).', '`summary(parcels, days)` trả về dict các mảng, mỗi chi nhánh một giá trị: `total` (tổng các ngày có báo cáo), `missing` (số chỗ trống), `mean` (trung bình của các ngày **có báo cáo**, một chữ số lẻ), `best` (tên ngày cao nhất, bằng nhau thì lấy ngày đầu).'], ['A branch that has reported nothing: total 0, mean `nan`, best an empty text. No warning may appear.', 'Chi nhánh không báo cáo ngày nào: tổng 0, trung bình `nan`, best là chuỗi rỗng. Không được hiện cảnh báo nào.'], ['The array that was handed in stays as it is. No `for`, no comprehension.', 'Mảng đưa vào giữ nguyên. Không `for`, không comprehension.']],
  dau: `def summary(parcels, days):
    return {"total": parcels.sum(axis=1), "missing": 0,
            "mean": parcels.mean(axis=1), "best": days[parcels.argmax(axis=1)]}
`,
  giai: G,
  ca: [['{k: v.tolist() for k, v in summary(np.array([[12.0, 15, 11], [7, 9, 9]]), days).items()}', null, { truoc: T, mong: "{'total': [38.0, 25.0], 'missing': [0, 0], 'mean': [12.7, 8.3], 'best': ['Tue', 'Tue']}" }], ['{k: v.tolist() for k, v in summary(np.array([[12.0, n, 15]]), days).items()}', ['one gap', 'một chỗ trống'], { truoc: T, mong: "{'total': [27.0], 'missing': [1], 'mean': [13.5], 'best': ['Wed']}" }], ['(r["total"].tolist(), r["best"].tolist(), np.isnan(r["mean"]).tolist())', ['a silent branch, without a warning', 'chi nhánh im lặng, không cảnh báo'], { truoc: T + 'import warnings\nwarnings.simplefilter("error")\nr = summary(np.array([[n, n, n], [1.0, 2, 3]]), days)', mong: "([0.0, 6.0], ['', 'Wed'], [True, False])" }], ['(summary(p, days)["best"].tolist(), p.tolist())', ['zeros are reports', 'số 0 cũng là báo cáo'], { truoc: T + 'p = np.array([[0.0, 0, 0]])', mong: "(['Mon'], [[0.0, 0.0, 0.0]])" }], ['(summary(p, days)["best"].tolist(), int(np.isnan(p).sum()))', ['the table still has its gaps afterwards', 'xong việc thì bảng vẫn còn nguyên các chỗ trống'], { truoc: T + 'p = np.array([[n, 0, n], [3.0, n, 3]])', mong: "(['Tue', 'Mon'], 3)" }], ['(r["total"].shape, int(r["missing"].sum()))', ['five thousand branches', 'năm nghìn chi nhánh'], { truoc: T + 'big = np.arange(15000.0).reshape(5000, 3)\nbig[::7, 1] = n\nr = summary(big, days)' }]],
  an: 4,
  ma: { cam: ['node:For', 'node:ListComp', 'node:GeneratorExp', 'node:While'] },
  goiY: [['`np.isnan(parcels).sum(axis=1)` counts the gaps, `np.nansum` adds without them.', '`np.isnan(parcels).sum(axis=1)` đếm chỗ trống, `np.nansum` cộng mà bỏ qua chúng.'], ['`np.nanmean` and `np.nanargmax` warn or fail if a row is completely empty. Divide only where something was counted: `np.divide(…, where=…)`.', '`np.nanmean` và `np.nanargmax` cảnh báo hoặc hỏng khi cả hàng trống. Chỉ chia ở chỗ có đếm được: `np.divide(…, where=…)`.'], ['For the best day replace the gaps by a number that can never win.', 'Để tìm ngày cao nhất, hãy thay chỗ trống bằng một số không bao giờ thắng.']],
  loi: [['`nan_to_num`: a gap becomes 0, and the average is too low.', '`nan_to_num`: chỗ trống thành 0, và trung bình bị thấp đi.'], ['`parcels[np.isnan(parcels)] = -1`: this changes the table of the caller.', '`parcels[np.isnan(parcels)] = -1`: làm đổi bảng của nơi gọi.']],
  gt: ['“Nobody has reported” and “0 parcels” are two different things. Whoever mixes them up reports a bad branch that only had no network.', '“Không ai báo cáo” và “0 kiện” là hai chuyện khác nhau. Lẫn lộn là đi phê bình một chi nhánh chỉ vì họ mất mạng.'],
  kn: ['numpy', 'nan', 'axis'],
  sai: [['nan thành 0', G.replace('np.divide(total, counted, out=empty, where=counted > 0)', 'np.nan_to_num(parcels).mean(axis=1)')], ['sửa bảng gốc', G.replace('    filled = np.where(np.isfinite(parcels), parcels, -1)', '    parcels[np.isnan(parcels)] = -1\n    filled = parcels')], ['nanmean cảnh báo', G.replace('np.divide(total, counted, out=empty, where=counted > 0)', 'np.nanmean(parcels, axis=1)')], ['trục sai', G.replaceAll('axis=1', 'axis=0')], ['trống coi là 0 khi tìm ngày', G.replace('parcels, -1)', 'parcels, 0)').replace('np.where(counted > 0, days[filled.argmax(axis=1)], "")', 'days[filled.argmax(axis=1)]')], ['dùng vòng lặp', G.replace('best = np.where(counted > 0, days[filled.argmax(axis=1)], "")', 'best = np.array([days[r.argmax()] if c else "" for r, c in zip(filled, counted)])')]],
  dung: [['mặt nạ', `import numpy as np\n\n\ndef summary(parcels, days):\n    gap = np.isnan(parcels)\n    good = (~gap).sum(axis=1)\n    clean = parcels.copy()\n    clean[gap] = 0\n    total = clean.sum(axis=1)\n    mean = np.full(good.shape, np.nan)\n    some = good > 0\n    mean[some] = total[some] / good[some]\n    clean[gap] = -np.inf\n    best = days[clean.argmax(axis=1)].astype("<U20")\n    best[~some] = ""\n    return dict(total=total, missing=gap.sum(axis=1), mean=np.round(mean, 1), best=best)\n`]],
});
export default modun('py-10-1-numpy-co-ban', '10.1 numpy', [D1, D2]);
