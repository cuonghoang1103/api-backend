SELECT COALESCE(type, '(bo trong)') AS loai, COUNT(*) AS n
FROM tickets
GROUP BY loai
ORDER BY n DESC;
