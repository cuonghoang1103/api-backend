WITH hoi AS (
  SELECT t.id, t.opened_at, o.depot,
         (SELECT MAX(s.at) FROM scan_events s
          WHERE s.order_code = o.code AND s.at <= t.opened_at) AS quet_cuoi
  FROM tickets t
  LEFT JOIN orders o ON o.code = t.order_code
  WHERE t.type IN ('hỏi đơn', 'giao trễ', 'Trễ', 'tre', 'late')
)
SELECT COALESCE(depot, '(khong noi duoc don)') AS kho,
       COUNT(*) AS phieu,
       SUM(COALESCE(julianday(opened_at) - julianday(quet_cuoi) <= 1, 0)) AS co_quet_trong_24_gio
FROM hoi
GROUP BY kho
ORDER BY kho;
