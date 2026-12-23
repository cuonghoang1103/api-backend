-- IT của khách chạy một lần, bằng tài khoản quản trị (PostgreSQL)
CREATE ROLE fde_doc LOGIN PASSWORD 'thay-bang-mat-khau-rieng' CONNECTION LIMIT 2;
GRANT USAGE ON SCHEMA public TO fde_doc;
GRANT SELECT ON scan_events, tickets, drivers TO fde_doc;            -- chỉ những bảng đã thoả thuận
GRANT SELECT (id, phone) ON customers TO fde_doc;                    -- và chỉ những cột cần
GRANT SELECT (code, created_at, customer_id, district, depot, driver_id, cod_amount, status,
              promised_date, delivered_at, note) ON orders TO fde_doc;   -- không có người nhận
ALTER ROLE fde_doc SET statement_timeout = '5s';
ALTER ROLE fde_doc SET default_transaction_read_only = on;
