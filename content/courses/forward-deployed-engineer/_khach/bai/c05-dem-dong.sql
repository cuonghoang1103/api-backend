SELECT 'customers' AS bang, COUNT(*) AS so_dong FROM customers
UNION ALL SELECT 'drivers', COUNT(*) FROM drivers
UNION ALL SELECT 'orders', COUNT(*) FROM orders
UNION ALL SELECT 'scan_events', COUNT(*) FROM scan_events
UNION ALL SELECT 'tickets', COUNT(*) FROM tickets;
