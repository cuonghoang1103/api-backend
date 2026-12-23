/** Code Lab khoá Forward Deployed Engineer: mượn bộ dựng đề có sẵn. SQL: loại 'sql-pg'. Hàm: chấm được JS, Java, Python. */
import { doiDau } from '../../web-foundations-practice/nguon/_luoc-do.mjs';

export { pg, kq, kqAn, ma, tn } from '../../postgresql-practice/nguon/_chung.mjs';
export { bai } from '../../dsa-interview-practice/nguon/_dsa.mjs';
export const mod = (slug, ten, de) => doiDau({ slug, ten, khoa: 'forward-deployed-engineer', baiHoc: slug, de });

/** Lát cắt nhỏ của CSDL Cò Trắng, giữ nguyên các kiểu bừa bộn. */
export const CO_TRANG = {
  tenCsdl: 'cotrang-mini',
  csdl: `CREATE TABLE customers (id int PRIMARY KEY, name text, phone text);
CREATE TABLE orders (code text PRIMARY KEY, created_at text, customer_id int, cod_amount text, status text);
CREATE TABLE tickets (id int PRIMARY KEY, order_code text, body text);
CREATE TABLE status_map (raw text PRIMARY KEY, clean text, confirmed_by text);
INSERT INTO customers VALUES (1, 'Shop Phụ kiện An Khang', '0900000052'), (2, 'Tiệm Sách Nam', '0900.000.011'), (3, 'Tiem Sach Nam', '+84900000011'), (4, 'Shop Mỹ phẩm Vy', '0900 000 010'), (5, 'SHOP MỸ PHẨM VY', '0900000010'), (6, 'Tiệm Bánh Minh', '0900000033');
INSERT INTO orders VALUES
 ('CT118001', '2026-11-23 08:10:00', 1, '190000', 'DELIVERED'), ('CT118002', '23/11/2026 09:05', 4, '350.000đ', 'Đã giao'),
 ('CT118003', '2026-11-23 10:20:00', 2, '0', 'da giao'), ('CT118004', '23/11/2026 11:40', 5, '695.000đ', 'OUT_FOR_DELIVERY'),
 ('CT118005', '2026-11-24 08:00:00', 1, '120000', 'Đang giao'), ('CT118006', '24/11/2026 08:30', 3, '80.000đ', 'Hoàn'),
 ('CT118007', '2026-11-24 09:15:00', 6, '45000', 'HUY'), ('CT118008', '2026-11-24 13:00:00', 1, '210000', 'Giao xong');
INSERT INTO tickets VALUES (6001, 'CT118002', 'Đơn CT118002 đâu rồi'), (6002, 'CT118002', 'sao im re vậy'), (6003, 'CT118004', 'khi nào giao'), (6004, NULL, 'xin bảng giá'), (6005, 'CT118001', 'COD chưa thấy về');
INSERT INTO status_map VALUES ('DELIVERED', 'DA_GIAO', 'Khoa'), ('Đã giao', 'DA_GIAO', 'Khoa'), ('da giao', 'DA_GIAO', 'Khoa'), ('Giao xong', 'DA_GIAO', 'Hạnh'), ('OUT_FOR_DELIVERY', 'DANG_GIAO', 'Khoa'), ('Đang giao', 'DANG_GIAO', 'Khoa'), ('Hoàn', 'DA_HOAN', 'Hạnh'), ('HUY', 'DA_HUY', 'Khoa');`,
  ld: {
    en: '<p><b>Tables</b> (a slice of Co Trang’s database, as messy as the original): <code>customers(id, name, phone)</code> · <code>orders(code, created_at, customer_id, cod_amount, status)</code> · <code>tickets(id, order_code, body)</code> · <code>status_map(raw, clean, confirmed_by)</code>. Dates and money are stored as text.</p>',
    vi: '<p><b>Các bảng</b> (lát cắt của CSDL Cò Trắng, bừa bộn y như bản gốc): <code>customers(id, name, phone)</code> · <code>orders(code, created_at, customer_id, cod_amount, status)</code> · <code>tickets(id, order_code, body)</code> · <code>status_map(raw, clean, confirmed_by)</code>. Ngày và tiền đều lưu dạng chữ.</p>',
  },
};
