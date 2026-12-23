SELECT COUNT(*) AS hoi_lai_trong_6_gio
FROM tickets b
WHERE b.order_code IS NOT NULL
  AND EXISTS (SELECT 1 FROM tickets a
              WHERE a.order_code = b.order_code
                AND a.id < b.id
                AND julianday(b.opened_at) - julianday(a.opened_at) < 0.25);
