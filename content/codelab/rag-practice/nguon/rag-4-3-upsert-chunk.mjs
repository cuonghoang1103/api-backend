import { ham, v, kq, kqAn, sau, modun } from './_rag.mjs';

export default modun('rag-4-3-upsert-chunk', '4.3 Only what has changed', [
  v({
    ten: ['Save, but only if the fingerprint differs', 'Lưu, nhưng chỉ khi dấu vân tay khác'], kho: 'MEDIUM', phut: 15, kn: ['ON CONFLICT', 'RETURNING', 'EXCLUDED'],
    csdl: `CREATE TABLE stored (id text PRIMARY KEY, body text NOT NULL, print text NOT NULL, saved int NOT NULL DEFAULT 1);
CREATE TABLE incoming (id text PRIMARY KEY, body text NOT NULL, print text NOT NULL);
INSERT INTO stored VALUES ('ST-2', 'Phép 12 ngày.', 'aa', 1), ('ST-3', 'Cưới 5 ngày.', 'bb', 1), ('ST-9', 'Đồng phục.', 'cc', 1);
INSERT INTO incoming VALUES ('ST-2', 'Phép 14 ngày.', 'a2'), ('ST-3', 'Cưới 5 ngày.', 'bb'), ('ST-4', 'Thử việc 85%.', 'dd');`,
    ld: { en: '<p><b>Given:</b> <code>stored (id, body, print, saved)</code>, what the collection contains, and <code>incoming (id, body, print)</code>, what was read tonight. <code>print</code> is the fingerprint of the text, <code>saved</code> counts how often a rule was written.</p>', vi: '<p><b>Có sẵn:</b> <code>stored (id, body, print, saved)</code> là những gì kho đang có, <code>incoming (id, body, print)</code> là những gì vừa đọc tối nay. <code>print</code> là dấu vân tay của đoạn chữ, <code>saved</code> đếm số lần một quy định được ghi.</p>' },
    mo: ['With **one** command bring everything from `incoming` into `stored`. New rules are inserted. Known rules are only written if their `print` differs: then take over `body` and `print` and raise `saved` by 1. Return the `id` of each row that was really written.', 'Bằng **một** lệnh, đưa mọi thứ từ `incoming` vào `stored`. Quy định mới thì thêm. Quy định đã có thì chỉ ghi khi `print` khác: lấy `body` và `print` mới, tăng `saved` thêm 1. Trả về `id` của những dòng thật sự được ghi.'],
    yeu: [['`INSERT … SELECT … ON CONFLICT … DO UPDATE … WHERE … RETURNING id`.', '`INSERT … SELECT … ON CONFLICT … DO UPDATE … WHERE … RETURNING id`.'], ['What is missing in `incoming` stays untouched (`ST-9`).', 'Thứ không có trong `incoming` thì giữ nguyên (`ST-9`).']],
    giai: `
INSERT INTO stored (id, body, print)
SELECT id, body, print FROM incoming
ON CONFLICT (id) DO UPDATE
  SET body = EXCLUDED.body, print = EXCLUDED.print, saved = stored.saved + 1
  WHERE stored.print <> EXCLUDED.print          -- the same fingerprint: leave the row alone
RETURNING id;`,
    kiem: [
      kq(['Only new and changed rules are reported', 'Chỉ báo quy định mới và đã đổi']),
      sau(['State afterwards', 'Trạng thái sau đó'], 'SELECT id, body, print, saved FROM stored ORDER BY id', { thuTu: true }),
      sau(['One row was rewritten, four rows in all', 'Chỉ một dòng bị ghi lại, kho có bốn dòng'], "INSERT INTO incoming VALUES ('ST-5', 'Mới.', 'ee'); SELECT count(*) FILTER (WHERE saved > 1)::int AS rewritten, count(*)::int AS rows FROM stored"),
      kqAn(['Changed back to the old text', 'Sửa trở lại chữ cũ'], "UPDATE stored SET print = 'bx', body = 'Cưới 6 ngày.' WHERE id = 'ST-3'"),
    ],
    dung: [
      `INSERT INTO stored AS s (id, body, print) SELECT id, body, print FROM incoming ON CONFLICT (id) DO UPDATE SET (body, print, saved) = (EXCLUDED.body, EXCLUDED.print, s.saved + 1) WHERE s.print IS DISTINCT FROM EXCLUDED.print RETURNING s.id`,
    ],
    sai: ['INSERT INTO stored (id, body, print) SELECT id, body, print FROM incoming ON CONFLICT (id) DO UPDATE SET body = EXCLUDED.body, print = EXCLUDED.print, saved = stored.saved + 1 RETURNING id', 'INSERT INTO stored (id, body, print) SELECT id, body, print FROM incoming ON CONFLICT (id) DO NOTHING RETURNING id', 'INSERT INTO stored (id, body, print) SELECT id, body, print FROM incoming ON CONFLICT (id) DO UPDATE SET body = EXCLUDED.body, saved = stored.saved + 1 WHERE stored.print <> EXCLUDED.print RETURNING id'],
    goiY: [['Inside `DO UPDATE` the old row is called `stored`, the new one `EXCLUDED`.', 'Trong `DO UPDATE`, dòng cũ tên là `stored`, dòng mới tên là `EXCLUDED`.'], ['`DO UPDATE` may have a `WHERE` of its own. Rows that it refuses are not returned either.', '`DO UPDATE` có thể có `WHERE` riêng. Dòng bị nó loại thì cũng không được trả về.']],
    loi: [['Without the `WHERE`: every rule is written every night, and every written rule needs a new vector.', 'Thiếu `WHERE`: đêm nào cũng ghi lại mọi quy định, mà mỗi quy định được ghi thì phải tính lại vector.'], ['Taking over `body` but forgetting `print`: the rule counts as changed for ever.', 'Lấy `body` mới mà quên `print`: quy định đó mãi mãi bị coi là vừa đổi.']],
    gt: ['`RETURNING` gives exactly the list for which new vectors have to be calculated. On an ordinary night it is empty, and the run is over in a moment.', '`RETURNING` trả đúng danh sách những quy định cần tính vector mới. Đêm bình thường danh sách này trống, và lượt chạy xong ngay.'],
  }),
  ham({
    ten: ['An empty folder must not empty the collection', 'Thư mục trống không được làm trống kho'], kho: 'MEDIUM', phut: 20, kn: ['sync', 'safety stop'],
    mo: ['`old` and `new` are dicts from the id of a rule to its fingerprint. Write `changes(old, new, yes=False)`: a dict with the sorted lists `"insert"`, `"update"` and `"delete"`.', '`old` và `new` là dict từ mã quy định tới dấu vân tay của nó. Viết `changes(old, new, yes=False)`: trả về dict gồm ba danh sách đã xếp `"insert"`, `"update"` và `"delete"`.'],
    yeu: [['If **more than half** of the old rules would disappear, raise `ValueError` with a text that contains both numbers, like `3 of 4 would vanish`.', 'Nếu **hơn một nửa** số quy định cũ sẽ biến mất thì ném `ValueError`, trong lời báo có cả hai con số, ví dụ `3 of 4 would vanish`.'], ['`yes=True` means: a person has looked at it. Then no error.', '`yes=True` nghĩa là đã có người xem. Khi đó không báo lỗi.']],
    dau: `def changes(old, new, yes=False):
    return {"insert": [], "update": [], "delete": []}
`,
    giai: `def changes(old, new, yes=False):
    gone = sorted(old.keys() - new.keys())
    if 2 * len(gone) > len(old) and not yes:
        raise ValueError(f"{len(gone)} of {len(old)} would vanish")
    return {
        "insert": sorted(new.keys() - old.keys()),
        # known on both sides, but another fingerprint
        "update": sorted(id for id in old.keys() & new.keys() if old[id] != new[id]),
        "delete": gone,
    }
`,
    ca: [
      ['changes({"a": 1, "b": 2, "c": 3}, {"a": 1, "b": 9, "d": 4})', ['one of each', 'mỗi loại một'], { mong: "{'insert': ['d'], 'update': ['b'], 'delete': ['c']}" }],
      ['changes({"a": 1, "b": 2, "c": 3, "d": 4}, {"a": 1})', ['three of four gone', 'mất ba trên bốn'], { nem: 'ValueError', chua: '3 of 4' }],
      ['changes({"a": 1, "b": 2}, {}, yes=True)', ['a person has said yes', 'đã có người đồng ý'], { mong: "{'insert': [], 'update': [], 'delete': ['a', 'b']}" }],
      ['changes({}, {"b": 1, "a": 1})', ['first run', 'lần chạy đầu'], { mong: "{'insert': ['a', 'b'], 'update': [], 'delete': []}" }],
      ['changes({"a": 1, "b": 2}, {"a": 1})["delete"]', ['exactly half is allowed', 'đúng một nửa thì được'], { mong: "['b']" }],
      ['changes({"a": 1, "b": 2, "c": 3}, {"x": 1, "y": 2, "z": 3})', ['as many new ones as old ones, but all others are gone', 'số lượng như cũ, nhưng cái cũ mất hết'], { nem: 'ValueError', chua: '3 of 3' }],
    ], an: 2,
    goiY: [['Keys of dicts can be calculated with like sets: `old.keys() - new.keys()`.', 'Khoá của dict tính toán được như tập hợp: `old.keys() - new.keys()`.'], ['Count what disappears, not how the total changes.', 'Đếm những cái biến mất, đừng nhìn tổng số thay đổi bao nhiêu.']],
    loi: [['Comparing only the numbers `len(new) < len(old) / 2`: a folder with other files in it passes.', 'Chỉ so số lượng `len(new) < len(old) / 2`: thư mục chứa toàn tệp khác vẫn lọt.'], ['Dividing by `len(old)` on the first run: ZeroDivisionError.', 'Chia cho `len(old)` ở lần chạy đầu: ZeroDivisionError.']],
    gt: ['An unmounted disk looks like a company that has abolished all its rules. The program cannot know the difference, so it stops and lets a person decide. The next night the old rules still answer.', 'Ổ đĩa chưa gắn trông y như một công ty vừa bãi bỏ mọi quy định. Chương trình không phân biệt được, nên nó dừng lại để người quyết định. Trong lúc đó quy định cũ vẫn trả lời.'],
    sai: [['so tổng số', `def changes(old, new, yes=False):
    if len(new) < len(old) / 2 and not yes:
        raise ValueError(f"{len(old) - len(new)} of {len(old)} would vanish")
    return {"insert": sorted(new.keys() - old.keys()), "update": sorted(i for i in old.keys() & new.keys() if old[i] != new[i]), "delete": sorted(old.keys() - new.keys())}
`], ['chặn từ một nửa', `def changes(old, new, yes=False):
    gone = sorted(old.keys() - new.keys())
    if old and 2 * len(gone) >= len(old) and not yes:
        raise ValueError(f"{len(gone)} of {len(old)} would vanish")
    return {"insert": sorted(new.keys() - old.keys()), "update": sorted(i for i in old.keys() & new.keys() if old[i] != new[i]), "delete": gone}
`], ['không chặn', `def changes(old, new, yes=False):
    return {"insert": sorted(new.keys() - old.keys()), "update": sorted(i for i in old.keys() & new.keys() if old[i] != new[i]), "delete": sorted(old.keys() - new.keys())}
`]],
    dung: [['vòng lặp', `def changes(old, new, yes=False):
    out = {"insert": [], "update": [], "delete": []}
    for id in sorted({**old, **new}):
        if id not in old:
            out["insert"].append(id)
        elif id not in new:
            out["delete"].append(id)
        elif old[id] != new[id]:
            out["update"].append(id)
    n = len(out["delete"])
    if not yes and n > len(old) / 2:
        raise ValueError(f"stop: {n} of {len(old)} rules would vanish")
    return out
`]],
  }),
]);
