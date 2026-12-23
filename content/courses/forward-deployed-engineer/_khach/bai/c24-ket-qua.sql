-- con số kết quả, viết sẵn trước khi có công cụ
SELECT COUNT(*) AS phieu,
       ROUND(AVG((julianday(first_reply_at) - julianday(opened_at)) * 1440), 1) AS phut_toi_tra_loi_dau
FROM tickets
WHERE type IN ('hỏi đơn', 'giao trễ', 'Trễ', 'tre', 'late')
  AND opened_at >= '2026-11-02' AND opened_at < '2026-11-29';
