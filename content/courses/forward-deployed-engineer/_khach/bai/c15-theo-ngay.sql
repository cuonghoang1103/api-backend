SELECT CASE strftime('%w', opened_at)
         WHEN '1' THEN '2-Mon' WHEN '2' THEN '3-Tue' WHEN '3' THEN '4-Wed'
         WHEN '4' THEN '5-Thu' WHEN '5' THEN '6-Fri' ELSE '7-Sat' END AS thu,
       COUNT(*) AS phieu,
       COUNT(DISTINCT date(opened_at)) AS so_ngay,
       ROUND(1.0 * COUNT(*) / COUNT(DISTINCT date(opened_at)), 1) AS moi_ngay
FROM tickets
GROUP BY thu
ORDER BY thu;
