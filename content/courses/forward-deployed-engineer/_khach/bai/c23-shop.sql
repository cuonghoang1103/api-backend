SELECT c.name, COUNT(*) AS don, ROUND(COUNT(*) / 24.0, 1) AS don_moi_ngay
FROM orders o
JOIN customers c ON c.id = o.customer_id
GROUP BY c.id
ORDER BY don DESC
LIMIT 4;
