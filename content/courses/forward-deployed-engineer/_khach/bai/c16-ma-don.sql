SELECT COUNT(*) AS phieu,
       SUM(order_code IS NULL) AS o_ma_trong,
       SUM(order_code IS NULL AND UPPER(body) LIKE '%CT1%') AS trong_nhung_co_ma_trong_loi_nhan
FROM tickets;
