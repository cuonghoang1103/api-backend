SELECT 'đếm thẳng bảng đơn' AS cach, COUNT(*) AS n
FROM orders WHERE created_at LIKE '2026-11-23%'
UNION ALL
SELECT 'nối với phiếu rồi đếm dòng', COUNT(*)
FROM orders o LEFT JOIN tickets t ON t.order_code = o.code
WHERE o.created_at LIKE '2026-11-23%'
UNION ALL
SELECT 'nối rồi đếm mã đơn khác nhau', COUNT(DISTINCT o.code)
FROM orders o LEFT JOIN tickets t ON t.order_code = o.code
WHERE o.created_at LIKE '2026-11-23%';
