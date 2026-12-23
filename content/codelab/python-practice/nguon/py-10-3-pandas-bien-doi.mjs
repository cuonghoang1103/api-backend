/** 10.3 — merge có kiểm, groupby không rơi tiền. */
import { ham, modun } from './_py.mjs';

const G = `import pandas as pd


def by_region(orders, cities):
    left = orders.assign(key=orders["city"].str.strip().str.upper())
    right = cities.assign(key=cities["city"].str.strip().str.upper())
    right = right.dropna(subset=["key"])          # missing would match missing
    joined = left.merge(right[["key", "region"]], on="key", how="left",
                        validate="many_to_one")
    joined["region"] = joined["region"].fillna("unknown")
    joined["late"] = joined["minutes"] > 60
    report = joined.groupby("region", as_index=False).agg(
        orders=("code", "size"), total=("amount", "sum"), late=("late", "sum"))
    report["late_percent"] = (report["late"] / report["orders"] * 100).round(1)
    report = report.sort_values(["total", "region"], ascending=[False, True])
    return report.drop(columns="late").reset_index(drop=True)
`;
const DL = `import pandas as pd

ORDERS = pd.DataFrame({
    "code": ["SM-1", "SM-2", "SM-3", "SM-4", "SM-5", "SM-6"],
    "city": ["HN", "hn ", "DN", "HUE", None, "XX"],
    "amount": [100, 200, 400, 50, 30, 7],
    "minutes": [42, 75, 61, 60, 130, 10]})
CITIES = pd.DataFrame({"city": ["HN", "DN", "HUE"],
                       "region": ["north", "centre", "centre"]})


def rows(table):
    return [list(table.columns), *table.astype(object).values.tolist()]
`;
const T = 'from data import ORDERS, CITIES, rows\nimport pandas as pd';
const D1 = ham({
  ten: ['The report by region, without losing a dong', 'Báo cáo theo vùng, không rơi mất đồng nào'], kho: 'MEDIUM', phut: 25, can: ['pandas'],
  mo: ['Orders know the city, a second table knows the region of each city. Join, group, and in the end the sum must be the sum of the orders.', 'Đơn hàng biết thành phố, bảng thứ hai biết thành phố thuộc vùng nào. Ghép, gom nhóm, và cuối cùng tổng phải bằng tổng các đơn.'],
  yeu: [['`by_region(orders, cities)` returns a DataFrame with the columns `region`, `orders` (number), `total`, `late_percent` (more than 60 minutes, one decimal), largest total first, equal totals by region.', '`by_region(orders, cities)` trả về DataFrame có các cột `region`, `orders` (số đơn), `total`, `late_percent` (quá 60 phút, một chữ số lẻ), tổng lớn đứng trước, bằng nhau thì theo vùng.'], ['Cities are compared without regard to spaces and capital letters. Orders without a city or with an unknown one count for `unknown`; a row without a city name in the list of cities is ignored.', 'So thành phố thì không phân biệt dấu cách và hoa thường. Đơn không có thành phố hoặc thành phố lạ thì tính cho `unknown`; dòng không có tên thành phố trong danh sách thì bỏ qua.'], ['If a city stands twice in the list (also as `hn `), the join is refused with a `pd.errors.MergeError`.', 'Nếu một thành phố đứng hai lần trong danh sách (kể cả dạng `hn `) thì từ chối ghép bằng `pd.errors.MergeError`.'], ['The two tables that were handed in are not changed.', 'Hai bảng đưa vào không bị thay đổi.']],
  dau: `def by_region(orders, cities):
    joined = orders.merge(cities, on="city")
    return joined.groupby("region", as_index=False)["amount"].sum()
`,
  giai: G, tepDe: { 'data.py': DL },
  ca: [['rows(by_region(ORDERS, CITIES))', null, { truoc: T, mong: "[['region', 'orders', 'total', 'late_percent'], ['centre', 2, 450, 50.0], ['north', 2, 300, 50.0], ['unknown', 2, 37, 50.0]]" }], ['int(by_region(ORDERS, CITIES)["total"].sum()) == int(ORDERS["amount"].sum())', ['no money lost', 'không rơi mất tiền'], { truoc: T, mong: 'True' }], ['by_region(ORDERS, pd.concat([CITIES, pd.DataFrame({"city": ["hn "], "region": ["south"]})]))', ['a city that stands there twice', 'thành phố đứng hai lần'], { truoc: T, nem: 'MergeError' }], ['(list(ORDERS.columns), list(CITIES.columns), ORDERS["city"].fillna("-").tolist())', ['the tables stay as they were', 'hai bảng giữ nguyên'], { truoc: T + '\nby_region(ORDERS, CITIES)' }], ['by_region(ORDERS.assign(amount=[1, 1, 5, 5, 50, 50]), CITIES)["region"].tolist()', ['largest total first', 'tổng lớn đứng trước'], { truoc: T, mong: "['unknown', 'centre', 'north']" }], ['rows(by_region(ORDERS.assign(amount=1), CITIES))', ['equal totals: by region', 'tổng bằng nhau: theo vùng'], { truoc: T }], ['by_region(ORDERS, pd.concat([CITIES, pd.DataFrame({"city": [None], "region": ["nowhere"]})]))["region"].tolist()', ['a nameless row in the list of cities', 'một dòng không tên trong danh sách thành phố'], { truoc: T, mong: "['centre', 'north', 'unknown']" }], ['rows(by_region(ORDERS.head(1), CITIES))', ['a region without orders does not appear', 'vùng không có đơn thì không hiện'], { truoc: T, mong: "[['region', 'orders', 'total', 'late_percent'], ['north', 1, 100, 0.0]]" }]],
  an: 3,
  goiY: [['Make a clean key in both tables first: `.str.strip().str.upper()`.', 'Trước hết tạo khoá sạch ở cả hai bảng: `.str.strip().str.upper()`.'], ['`how="left", validate="many_to_one"`, then `fillna("unknown")` for the region.', '`how="left", validate="many_to_one"`, rồi `fillna("unknown")` cho cột vùng.'], ['`agg(orders=("code", "size"), …)` gives the columns their names.', '`agg(orders=("code", "size"), …)` đặt tên luôn cho các cột.']],
  loi: [['pandas joins missing with missing: one nameless row in the list of cities, and all orders without a city belong to it.', 'pandas ghép ô thiếu với ô thiếu: danh sách thành phố có một dòng không tên là mọi đơn không thành phố thuộc về dòng đó.'], ['A plain `merge`: unknown cities fall out, and nobody notices.', '`merge` trơn: thành phố lạ rơi ra, mà không ai hay.'], ['Cleaning only one of the two keys.', 'Chỉ làm sạch một trong hai khoá.'], ['`orders["city"] = …`: the table of the caller is changed.', '`orders["city"] = …`: làm đổi bảng của nơi gọi.']],
  gt: ['`left` keeps every order, `many_to_one` prevents doubling, `unknown` makes the gap visible in the report instead of hiding it. The three together guarantee that the sums agree.', '`left` giữ lại mọi đơn, `many_to_one` chặn nhân đôi, `unknown` làm chỗ trống hiện ra trong báo cáo thay vì giấu đi. Ba thứ cộng lại bảo đảm các tổng khớp nhau.'],
  kn: ['merge', 'groupby', 'validate'],
  sai: [['merge trong', G.replace('how="left",', '')], ['không validate', G.replace(',\n                        validate="many_to_one"', '')], ['không điền unknown', G.replace('    joined["region"] = joined["region"].fillna("unknown")\n', '')], ['không làm sạch', G.replaceAll('.str.strip().str.upper()', '')], ['ô thiếu khớp ô thiếu', G.replace('    right = right.dropna(subset=["key"])          # missing would match missing\n', '')], ['trễ từ 60', G.replace('> 60', '>= 60')], ['sửa bảng gốc', G.replace('    left = orders.assign(key=', '    orders["city"] = orders["city"].str.strip().str.upper()\n    left = orders.assign(key=')], ['không sắp', G.replace('    report = report.sort_values(["total", "region"], ascending=[False, True])\n', '')], ['sắp ngược tên', G.replace('ascending=[False, True]', 'ascending=[False, False]')]],
  dung: [['map và dict', `import pandas as pd\n\n\ndef by_region(orders, cities):\n    clean = lambda s: s.str.upper().str.strip()\n    names = clean(cities["city"])\n    if names.duplicated().any():\n        raise pd.errors.MergeError("twice")\n    lookup = {n: r for n, r in zip(names, cities["region"]) if isinstance(n, str)}\n    region = clean(orders["city"]).map(lookup).fillna("unknown")\n    g = orders.groupby(region.rename("region"))\n    out = pd.DataFrame({"orders": g.size(), "total": g["amount"].sum(), "late_percent": g["minutes"].apply(lambda m: round((m > 60).mean() * 100, 1))})\n    return out.reset_index().sort_values("region").sort_values("total", ascending=False, kind="stable").reset_index(drop=True)\n`]],
});
export default modun('py-10-3-pandas-bien-doi', '10.3 Join and group', [D1]);
