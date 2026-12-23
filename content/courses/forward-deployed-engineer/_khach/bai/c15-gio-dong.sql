SELECT strftime('%H', closed_at) AS gio_dong, COUNT(*) AS phieu
FROM tickets
WHERE closed_at IS NOT NULL
GROUP BY gio_dong
ORDER BY gio_dong;
