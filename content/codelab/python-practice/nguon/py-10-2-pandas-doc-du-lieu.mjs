/** 10.2 — đọc CSV bằng pandas mà không để nó đoán. */
import { ham, modun } from './_py.mjs';

const G = `import pandas as pd

COLUMNS = ["code", "customer", "amount"]


def amount_of(text):
    parts = text.replace(".", ",").split(",")
    good = all(p.isdecimal() for p in parts) and all(len(p) == 3 for p in parts[1:])
    return int("".join(parts)) if good else None


def load(path):
    raw = pd.read_csv(path, sep=None, engine="python", dtype=str,
                      keep_default_na=False, encoding="utf-8-sig")
    raw = raw.rename(columns=lambda name: name.strip().lower())[COLUMNS]
    raw = raw.apply(lambda column: column.str.strip())
    raw["amount"] = raw["amount"].map(amount_of).astype("Int64")
    return raw


def questions(orders):
    return {
        "rows": len(orders),
        "missing": int(orders["amount"].isna().sum()),
        "twice": int(orders.duplicated("code").sum()),
        "small": orders.loc[orders["amount"] < 1000, "code"].tolist(),
        "total": int(orders["amount"].sum()),
    }
`;
const D1 = ham({
  ten: ['Load a foreign table and question it', 'Nạp một bảng lạ và tra hỏi nó'], kho: 'MEDIUM', phut: 25, can: ['pandas'],
  mo: ['pandas guesses while reading: `007` becomes 7, the customer `NA` disappears, `20.000` becomes 20. Load the table so that nothing of this happens, and then answer the first questions.', 'pandas vừa đọc vừa đoán: `007` thành 7, khách `NA` biến mất, `20.000` thành 20. Hãy nạp bảng sao cho không chuyện nào xảy ra, rồi trả lời các câu hỏi đầu tiên.'],
  yeu: [['`load(path)` returns a DataFrame with exactly the columns `code`, `customer`, `amount`. The file uses `,` or `;`, may begin with an invisible mark, and its column names may have other capital letters and spaces.', '`load(path)` trả về DataFrame có đúng các cột `code`, `customer`, `amount`. Tệp dùng `,` hoặc `;`, có thể mở đầu bằng dấu vô hình, và tên cột có thể viết hoa hay dính dấu cách.'], ['`code` and `customer` are texts exactly as written, without spaces around them: `007`, `NA`, an empty text if nothing stands there.', '`code` và `customer` là chữ đúng như trong tệp, bỏ dấu cách hai đầu: `007`, `NA`, chuỗi rỗng nếu không có gì.'], ['`amount` has the type `Int64`. `135000`, `135.000` and `1,250,000` are read; everything unclear (`12.5`, `see mail`, empty) is missing.', '`amount` có kiểu `Int64`. Đọc được `135000`, `135.000` và `1,250,000`; mọi thứ không rõ (`12.5`, `see mail`, ô trống) thì là thiếu.'], ['`questions(orders)` returns a dict with normal Python values: `rows`, `missing` (amounts), `twice` (codes that were there before), `small` (codes with an amount below 1000), `total`.', '`questions(orders)` trả về dict với giá trị Python thường: `rows`, `missing` (số tiền thiếu), `twice` (mã đã có trước đó), `small` (mã có số tiền dưới 1000), `total`.']],
  dau: `import pandas as pd


def load(path):
    return pd.read_csv(path)


def questions(orders):
    return {"rows": len(orders), "missing": 0, "twice": 0, "small": [],
            "total": orders["amount"].sum()}
`,
  giai: G,
  tepDe: { 'hn.csv': 'code,customer,amount\n007,K01,135000\n008,NA,45000\n009,K02,\n', 'dn.csv': '\ufeffCode; Customer ;Amount\nSM-1;K01;135.000\nSM-1;K01;1,250,000\nSM-3; K03 ;see mail\nSM-4;None;12.5\nSM-5;K05;135\n' },
  ca: [['load("hn.csv").fillna(-1).values.tolist()', null, { mong: "[['007', 'K01', 135000], ['008', 'NA', 45000], ['009', 'K02', -1]]" }], ['load("dn.csv").fillna(-1).values.tolist()', ['semicolons, invisible mark, names with spaces', 'chấm phẩy, dấu vô hình, tên cột có dấu cách'], { mong: "[['SM-1', 'K01', 135000], ['SM-1', 'K01', 1250000], ['SM-3', 'K03', -1], ['SM-4', 'None', -1], ['SM-5', 'K05', 135]]" }], ['questions(load("dn.csv"))', null, { mong: "{'rows': 5, 'missing': 2, 'twice': 1, 'small': ['SM-5'], 'total': 1385135}" }], ['(str(load("hn.csv")["amount"].dtype), list(load("extra.csv").columns))', ['type and columns', 'kiểu và các cột'], { tepThem: { 'extra.csv': 'note,amount,customer,code\nx,5,K,A\n' }, mong: "('Int64', ['code', 'customer', 'amount'])" }], ['load("odd.csv").fillna(-1).values.tolist()', ['nothing at all, and strange groups', 'không có gì, và nhóm số lạ'], { tepThem: { 'odd.csv': 'code,customer,amount\n,,"1,25"\nnull,nan,1.2345\n' }, mong: "[['', '', -1], ['null', 'nan', -1]]" }], ['[type(v).__name__ for v in questions(load("hn.csv")).values()]', ['normal Python values', 'giá trị Python thường'], { mong: "['int', 'int', 'int', 'list', 'int']" }]],
  an: 3,
  goiY: [['`dtype=str, keep_default_na=False`: now nothing is guessed any more.', '`dtype=str, keep_default_na=False`: giờ thì không còn đoán gì nữa.'], ['`sep=None, engine="python"` finds the delimiter by itself.', '`sep=None, engine="python"` tự tìm ra dấu phân cách.'], ['`column.map(function).astype("Int64")`; `None` becomes “missing”.', '`cột.map(hàm).astype("Int64")`; `None` thành “thiếu”.']],
  loi: [['`pd.to_numeric(…, errors="coerce")`: `135.000` becomes 135 without a word.', '`pd.to_numeric(…, errors="coerce")`: `135.000` thành 135 mà không nói gì.'], ['Returning numpy numbers: `json.dumps` refuses them later.', 'Trả về số của numpy: sau này `json.dumps` từ chối.']],
  gt: ['First everything as text, then each column by your own rule, then count. The same three steps as with `csv` in Chapter 5, only with whole columns.', 'Trước hết tất cả là chữ, rồi từng cột theo luật của mình, rồi đếm. Vẫn ba bước như với `csv` ở Chương 5, chỉ khác là làm cả cột.'],
  kn: ['read_csv', 'dtype', 'Int64'],
  sai: [['để pandas đoán', G.replace('dtype=str,\n                      keep_default_na=False, ', '')], ['mất NA', G.replace('keep_default_na=False, ', '')], ['to_numeric', G.replace('raw["amount"].map(amount_of).astype("Int64")', 'pd.to_numeric(raw["amount"], errors="coerce").round().astype("Int64")')], ['không BOM', G.replace('encoding="utf-8-sig"', 'encoding="utf-8"').replace('.strip().lower()', '.strip(" ").lower()')], ['số của numpy', G.replace('int(orders["amount"].sum())', 'orders["amount"].sum()')], ['quên cột thừa', G.replace('[COLUMNS]\n', '\n')], ['twice đếm cả hai', G.replace('duplicated("code")', 'duplicated("code", keep=False)')], ['không strip', G.replace('    raw = raw.apply(lambda column: column.str.strip())\n', '')]],
  dung: [['csv rồi DataFrame', `import csv\nimport re\n\nimport pandas as pd\n\n\ndef load(path):\n    with open(path, encoding="utf-8-sig", newline="") as f:\n        head = f.readline()\n        f.seek(0)\n        rows = [[c.strip() for c in r] for r in csv.reader(f, delimiter=";" if ";" in head else ",") if r]\n    df = pd.DataFrame(rows[1:], columns=[c.lower() for c in rows[0]])\n    ok = df["amount"].map(lambda t: bool(re.fullmatch(r"\\d+|\\d{1,3}([.,]\\d{3})+", t)))\n    num = [int(re.sub("[.,]", "", t)) if k else pd.NA for t, k in zip(df["amount"], ok)]\n    return pd.DataFrame({"code": df["code"], "customer": df["customer"], "amount": pd.array(num, dtype="Int64")})\n\n\ndef questions(o):\n    a = o["amount"]\n    seen = o["code"].tolist()\n    return dict(rows=o.shape[0], missing=sum(a.isna().tolist()), twice=len(seen) - len(set(seen)), small=[c for c, v in zip(seen, a) if v is not pd.NA and v < 1000], total=sum(a.dropna().tolist()))\n`]],
});
export default modun('py-10-2-pandas-doc-du-lieu', '10.2 Load without guessing', [D1]);
