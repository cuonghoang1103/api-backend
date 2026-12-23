-- IT của khách chạy một lần, bằng tài khoản quản trị (PostgreSQL)
CREATE ROLE fde_doc LOGIN PASSWORD 'thay-bang-mat-khau-rieng' CONNECTION LIMIT 2;
GRANT USAGE ON SCHEMA public TO fde_doc;
GRANT SELECT ON orders, scan_events, tickets, drivers TO fde_doc;   -- chỉ những bảng đã thoả thuận
ALTER ROLE fde_doc SET statement_timeout = '5s';
ALTER ROLE fde_doc SET default_transaction_read_only = on;
