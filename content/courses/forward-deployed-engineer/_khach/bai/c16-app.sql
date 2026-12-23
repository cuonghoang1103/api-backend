SELECT d.depot, d.app_version,
       COUNT(DISTINCT d.id) AS tai_xe,
       COUNT(*) AS don,
       ROUND(100.0 * SUM(EXISTS (SELECT 1 FROM scan_events s
                                 WHERE s.order_code = o.code
                                   AND s.event = 'OUT_FOR_DELIVERY')) / COUNT(*), 1) AS pct_co_quet_giao
FROM orders o
JOIN drivers d ON d.id = o.driver_id
WHERE LOWER(o.status) NOT IN ('cancelled', 'huy', 'hủy') AND o.status <> 'Huỷ'
GROUP BY d.depot, d.app_version
ORDER BY pct_co_quet_giao;
