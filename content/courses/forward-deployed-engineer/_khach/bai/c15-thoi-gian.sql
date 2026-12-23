SELECT COUNT(*) AS phieu,
       ROUND(AVG((julianday(first_reply_at) - julianday(opened_at)) * 1440), 1) AS phut_toi_tra_loi_dau,
       ROUND(AVG((julianday(closed_at) - julianday(opened_at)) * 24), 1) AS gio_toi_luc_dong
FROM tickets
WHERE status = 'CLOSED';
