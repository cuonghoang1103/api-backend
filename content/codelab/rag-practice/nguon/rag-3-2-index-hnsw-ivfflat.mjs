import { ham, v, sau, ma, modun } from './_rag.mjs';

export default modun('rag-3-2-index-hnsw-ivfflat', '3.2 The index, and what it loses', [
  ham({
    ten: ['How many true neighbours did the index keep?', 'Index giữ lại được bao nhiêu láng giềng thật?'], kho: 'EASY', phut: 10, kn: ['recall'],
    mo: ['`exact` holds for each question the ids that a full comparison gives, `fast` those of the index. Write `recall(exact, fast)`: the share of the exact results that the index has found, over all questions together, rounded to 3 places.', '`exact` là danh sách mã mà cách so hết trả về cho từng câu hỏi, `fast` là của index. Viết `recall(exact, fast)`: tỉ lệ kết quả đúng mà index tìm được, tính gộp mọi câu hỏi, làm tròn 3 chữ số.'],
    yeu: [['The order inside a list does not matter.', 'Thứ tự trong danh sách không quan trọng.'], ['Too short lists count: what is missing is missing.', 'Danh sách ngắn hơn cũng tính: thiếu là thiếu.'], ['A different number of questions: `ValueError`. No exact results at all: `1.0`.', 'Số câu hỏi hai bên khác nhau: `ValueError`. Không có kết quả đúng nào cả: `1.0`.']],
    dau: `def recall(exact, fast):
    pass
`,
    giai: `def recall(exact, fast):
    wanted = found = 0
    # strict=True raises ValueError if one list is shorter
    for right, got in zip(exact, fast, strict=True):
        wanted += len(right)
        found += len(set(right) & set(got))
    return round(found / wanted, 3) if wanted else 1.0
`,
    ca: [
      ['recall([[1, 2, 3], [4, 5, 6]], [[3, 1, 9], [4, 5, 6]])', ['five of six', 'năm trên sáu'], { mong: '0.833' }],
      ['recall([[1, 2]], [[2]])', ['the index gave only one', 'index chỉ trả về một'], { mong: '0.5' }],
      ['recall([[1]], [[1], [2]])', ['different number of questions', 'số câu khác nhau'], { nem: 'ValueError' }],
      ['recall([[], []], [[], []])', ['nothing to find', 'không có gì để tìm'], { mong: '1.0' }],
      ['recall([[1, 2, 3, 4], [5]], [[1, 2, 3, 4], [6]])', ['lists of different length: pooled', 'danh sách dài ngắn khác nhau: tính gộp'], { mong: '0.8' }],
    ], an: 2,
    goiY: [['The intersection of two sets: `set(a) & set(b)`.', 'Giao của hai tập: `set(a) & set(b)`.'], ['Add up both numbers over all questions and divide once at the end.', 'Cộng dồn cả hai số qua mọi câu, chia một lần ở cuối.']],
    loi: [['Dividing by the number of results of the index: that is precision, and a nearly empty list looks perfect.', 'Chia cho số kết quả của index: đó là precision, và danh sách gần như trống lại trông hoàn hảo.'], ['`zip` without `strict`: one question too few is cut off silently.', '`zip` không có `strict`: thiếu một câu thì bị cắt lặng lẽ.']],
    gt: ['This is the only honest test of an index: ask the same questions once with it and once without, and count. The number belongs next to the milliseconds.', 'Đây là phép thử trung thực duy nhất cho một index: hỏi cùng những câu đó một lần có nó, một lần không, rồi đếm. Con số này phải đứng cạnh số mili giây.'],
    sai: [['chia cho số tìm được', `def recall(exact, fast):
    if len(exact) != len(fast):
        raise ValueError
    n = sum(len(f) for f in fast)
    return round(sum(len(set(a) & set(b)) for a, b in zip(exact, fast)) / n, 3) if n else 1.0
`], ['trung bình từng câu', `def recall(exact, fast):
    shares = [len(set(a) & set(b)) / len(a) if a else 1.0 for a, b in zip(exact, fast, strict=True)]
    return round(sum(shares) / len(shares), 3)
`]],
    dung: [['đếm bằng in', `def recall(exact, fast):
    if len(exact) != len(fast):
        raise ValueError("questions")
    pairs = [(x, f) for e, f in zip(exact, fast) for x in e]
    if not pairs:
        return 1.0
    return round(sum(x in f for x, f in pairs) / len(pairs), 3)
`]],
  }),
  v({
    ten: ['An index that is really used', 'Index mà truy vấn dùng được'], kho: 'MEDIUM', phut: 12, kn: ['HNSW', 'operator class'],
    mo: ['All queries of the assistant order by `embedding <=> $1`. Create an HNSW index called `pieces_hnsw` on `pieces` that these queries can use, with 24 links for each point (`m`) and 100 candidates while building (`ef_construction`).', 'Mọi truy vấn của trợ lý đều xếp theo `embedding <=> $1`. Tạo index HNSW tên `pieces_hnsw` trên `pieces` mà các truy vấn đó dùng được, mỗi điểm 24 liên kết (`m`) và 100 ứng viên lúc dựng (`ef_construction`).'],
    yeu: [['Type `hnsw`, on the column `embedding`.', 'Loại `hnsw`, trên cột `embedding`.'], ['The operator class must belong to `<=>`.', 'Lớp toán tử phải đi với `<=>`.']],
    giai: `
CREATE INDEX pieces_hnsw ON pieces
USING hnsw (embedding vector_cosine_ops)      -- the class of <=>; vector_l2_ops belongs to <->
WITH (m = 24, ef_construction = 100);`,
    kiem: [
      sau(['The plan of a cosine query names the index', 'Kế hoạch của truy vấn cosine có tên index'], `CREATE FUNCTION uses(q text) RETURNS boolean LANGUAGE plpgsql AS $f$ DECLARE line text; found boolean := false; BEGIN FOR line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || q LOOP found := found OR line LIKE '%pieces_hnsw%'; END LOOP; RETURN found; END $f$; SET LOCAL enable_seqscan = off; SET LOCAL enable_sort = off; SELECT uses($q$SELECT passage_id FROM pieces ORDER BY embedding <=> '[1,0,0,0]' LIMIT 3$q$) AS used`),
      sau(['Type and options', 'Loại và tham số'], "SELECT a.amname::text AS type, (SELECT string_agg(x, ', ' ORDER BY x) FROM unnest(c.reloptions) x) AS options FROM pg_class c JOIN pg_am a ON a.oid = c.relam WHERE c.relname = 'pieces_hnsw'"),
      sau(['The search still finds the same', 'Tìm vẫn ra như cũ'], "SELECT passage_id FROM pieces ORDER BY embedding <=> '[1,0,0,0]' LIMIT 1", { an: true }),
      ma(['No IVFFlat', 'Không dùng IVFFlat'], 'ivfflat', true),
    ],
    dung: [
      `CREATE INDEX pieces_hnsw ON pieces USING hnsw (embedding vector_cosine_ops) WITH (ef_construction = 100, m = 24)`,
      `CREATE INDEX IF NOT EXISTS pieces_hnsw ON pieces USING HNSW (embedding vector_cosine_ops) WITH (ef_construction='100', m='24')`,
    ],
    sai: ['CREATE INDEX pieces_hnsw ON pieces USING hnsw (embedding vector_l2_ops) WITH (m = 24, ef_construction = 100)', 'CREATE INDEX pieces_hnsw ON pieces USING hnsw (embedding vector_cosine_ops)', 'CREATE INDEX pieces_hnsw ON pieces USING ivfflat (embedding vector_cosine_ops)'],
    goiY: [['Three classes for three operators: `vector_l2_ops` for `<->`, `vector_ip_ops` for `<#>`, `vector_cosine_ops` for `<=>`.', 'Ba lớp cho ba toán tử: `vector_l2_ops` cho `<->`, `vector_ip_ops` cho `<#>`, `vector_cosine_ops` cho `<=>`.'], ['The options stand at the end: `WITH (m = …, ef_construction = …)`.', 'Tham số đặt ở cuối: `WITH (m = …, ef_construction = …)`.']],
    loi: [['Leaving out the class or taking `vector_l2_ops`: the index is built, needs space, and no query uses it. There is no warning.', 'Bỏ trống lớp hoặc dùng `vector_l2_ops`: index vẫn được dựng, tốn chỗ, và không truy vấn nào dùng. Không có cảnh báo nào.'], ['Believing that an index makes results better: it makes them faster and sometimes incomplete.', 'Tưởng index làm kết quả tốt hơn: nó làm nhanh hơn, và đôi khi thiếu.']],
    gt: ['An index is sorted for exactly one kind of distance. Always look at the plan (`EXPLAIN`): it is the only place where a wrong operator class shows. The checker switches the full scan off, because with ten rows PostgreSQL would rightly not touch any index.', 'Một index chỉ xếp theo đúng một loại khoảng cách. Lúc nào cũng nên xem kế hoạch (`EXPLAIN`): đó là chỗ duy nhất lộ ra việc chọn sai lớp toán tử. Máy chấm tắt cách quét cả bảng, vì với mười dòng thì PostgreSQL đúng là không cần index nào.'],
  }),
]);
