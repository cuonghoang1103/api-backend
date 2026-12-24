import { v, sau, modun } from './_rag.mjs';

export default modun('rag-4-4-loc-metadata', '4.4 An index on what you filter by', [
  v({
    ten: ['A small index for the open rules', 'Index nhỏ cho quy định còn mở'], kho: 'MEDIUM', phut: 15, kn: ['partial index', 'EXPLAIN'],
    csdl: `CREATE TABLE docs (id int PRIMARY KEY, customer int NOT NULL, valid_to date, embedding vector(4) NOT NULL);
INSERT INTO docs SELECT n, n % 100, CASE WHEN n % 1000 < 100 THEN NULL ELSE '2025-12-31'::date END,
  ARRAY[(n % 7) / 7.0, (n % 11) / 11.0, (n % 13) / 13.0, 1]::vector FROM generate_series(1, 5000) n;
ANALYZE docs;`,
    ld: { en: '<p><b>Given:</b> <code>docs (id, customer, valid_to, embedding vector(4))</code>: 5,000 pieces of 100 customers. Nine of ten have ended; the open ones have <code>valid_to IS NULL</code>.</p>', vi: '<p><b>Có sẵn:</b> <code>docs (id, customer, valid_to, embedding vector(4))</code>: 5.000 mẩu của 100 khách hàng. Chín phần mười đã hết hiệu lực; mẩu còn mở có <code>valid_to IS NULL</code>.</p>' },
    mo: ['Every search of the service has the condition `customer = $1 AND valid_to IS NULL`. Create an ordinary index `docs_open` on `customer` that contains **only the open pieces**. Then the search for one customer reads a handful of rows and compares them exactly; no vector index is needed.', 'Mọi lần tìm của dịch vụ đều có điều kiện `customer = $1 AND valid_to IS NULL`. Tạo index thường tên `docs_open` trên `customer`, **chỉ chứa các mẩu còn mở**. Khi đó tìm cho một khách chỉ đọc vài dòng rồi so chính xác; không cần index vector.'],
    yeu: [['Ordinary (B-tree) index with a `WHERE`.', 'Index thường (B-tree) kèm `WHERE`.'], ['The search must use it, and it may contain only 500 of the 5,000 rows.', 'Truy vấn phải dùng được nó, và nó chỉ chứa 500 trên 5.000 dòng.']],
    giai: `
CREATE INDEX docs_open ON docs (customer)
WHERE valid_to IS NULL;            -- ended pieces are not in the index at all`,
    kiem: [
      sau(['The search uses the index', 'Truy vấn dùng index'], `CREATE FUNCTION uses(q text) RETURNS boolean LANGUAGE plpgsql AS $f$ DECLARE line text; found boolean := false; BEGIN FOR line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || q LOOP found := found OR line LIKE '%docs_open%'; END LOOP; RETURN found; END $f$; SELECT uses($q$SELECT id FROM docs WHERE customer = 10 AND valid_to IS NULL ORDER BY embedding <=> '[1,0,0,1]' LIMIT 5$q$) AS used`),
      sau(['It contains 500 rows', 'Nó chứa 500 dòng'], "ANALYZE docs; SELECT reltuples::int AS rows_in_index FROM pg_class WHERE relname = 'docs_open'"),
      sau(['The column that is indexed', 'Cột được đánh index'], "SELECT attname::text AS column_name FROM pg_attribute WHERE attrelid = 'docs_open'::regclass AND attnum = 1"),
      sau(['Kind of index', 'Loại index'], "SELECT a.amname::text AS type FROM pg_class c JOIN pg_am a ON a.oid = c.relam WHERE c.relname = 'docs_open'", { an: true }),
    ],
    dung: [
      `CREATE INDEX docs_open ON docs USING btree (customer) INCLUDE (id) WHERE (valid_to IS NULL)`,
    ],
    sai: ['CREATE INDEX docs_open ON docs (customer)', 'CREATE INDEX docs_open ON docs USING hnsw (embedding vector_cosine_ops) WHERE valid_to IS NULL', 'CREATE INDEX docs_open ON docs (id) WHERE valid_to IS NULL'],
    goiY: [['A partial index is an ordinary index with a `WHERE` at the end.', 'Index một phần là index thường có thêm `WHERE` ở cuối.'], ['PostgreSQL takes it only if the query contains the same condition.', 'PostgreSQL chỉ dùng nó khi truy vấn cũng có điều kiện đó.']],
    loi: [['Building an HNSW index first: it knows nothing about customers and gives back pieces of others, which are then thrown away.', 'Dựng HNSW trước tiên: nó không biết gì về khách hàng, trả về mẩu của người khác rồi lại bị bỏ đi.'], ['`WHERE valid_to >= CURRENT_DATE`: not allowed in an index, because the answer changes every day.', '`WHERE valid_to >= CURRENT_DATE`: không được phép trong index, vì mỗi ngày kết quả một khác.']],
    gt: ['Of 5,000 pieces 50 belong to one customer, and only 5 of them are open. Comparing these five exactly takes less time than a walk through a graph of all, and nothing is lost. On 100,000 pieces the course measured the same.', 'Trong 5.000 mẩu, mỗi khách có 50 mẩu, và chỉ 5 mẩu trong đó còn mở. So chính xác năm mẩu này nhanh hơn đi qua đồ thị của tất cả, và không sót gì. Khoá đo trên 100.000 mẩu cũng thấy vậy.'],
  }),
]);
