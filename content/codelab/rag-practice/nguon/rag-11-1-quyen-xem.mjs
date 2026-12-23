import { v, sau, chan, ma, modun } from './_rag.mjs';

export default modun('rag-11-1-quyen-xem', '11.1 A lock in the table', [
  v({
    ten: ['Even a forgotten WHERE tells nothing', 'Quên WHERE cũng không lộ gì'], kho: 'HARD', phut: 25, kn: ['ROW LEVEL SECURITY', 'policy', 'current_setting'],
    csdl: `CREATE TABLE wages (id int PRIMARY KEY, text text NOT NULL, access text NOT NULL);
INSERT INTO wages VALUES (1, 'Ăn ca 35.000 đồng.', 'moi-nguoi'), (2, 'Bậc 1 từ 7.500.000 đồng.', 'nhan-su'), (3, 'Kỷ luật: khiển trách.', 'nhan-su'), (4, 'Nghỉ cưới 5 ngày.', 'moi-nguoi');
CREATE ROLE web_reader NOLOGIN;`,
    ld: { en: '<p><b>Given:</b> <code>wages (id, text, access)</code> and a role <code>web_reader</code> that may do nothing yet. Before each question the application runs <code>set_config(\'app.role\', …, true)</code>.</p>', vi: '<p><b>Có sẵn:</b> <code>wages (id, text, access)</code> và vai <code>web_reader</code> chưa được làm gì cả. Trước mỗi câu hỏi, ứng dụng chạy <code>set_config(\'app.role\', …, true)</code>.</p>' },
    mo: ['Put the lock into the database: `web_reader` may read `wages` and nothing else, and it only ever sees rows whose `access` is `moi-nguoi` or exactly the value of the setting `app.role`, whatever query it runs.', 'Đặt ổ khoá ngay trong cơ sở dữ liệu: `web_reader` được đọc `wages` và không được làm gì khác, và nó chỉ thấy những dòng có `access` là `moi-nguoi` hoặc đúng bằng giá trị của thiết lập `app.role`, dù chạy truy vấn nào.'],
    yeu: [['Three commands: `GRANT`, `ALTER TABLE … ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`.', 'Ba lệnh: `GRANT`, `ALTER TABLE … ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`.'], ['The setting is missing: only the open rows, and no error. (`current_setting(name, true)`)', 'Chưa đặt thiết lập: chỉ thấy dòng mở, và không báo lỗi. (`current_setting(tên, true)`)']],
    giai: `
GRANT SELECT ON wages TO web_reader;                 -- reading only
ALTER TABLE wages ENABLE ROW LEVEL SECURITY;
CREATE POLICY who_may_read ON wages
  FOR SELECT TO web_reader
  USING (access IN ('moi-nguoi', current_setting('app.role', true)));   -- true: NULL if it is missing`,
    kiem: [
      sau(['A driver forgets the WHERE', 'Tài xế quên WHERE'], "SET LOCAL ROLE web_reader; SELECT set_config('app.role', 'nhan-vien', true); SELECT id FROM wages ORDER BY id"),
      sau(['Human resources see everything', 'Phòng nhân sự thấy hết'], "SET LOCAL ROLE web_reader; SELECT set_config('app.role', 'nhan-su', true); SELECT id FROM wages ORDER BY id"),
      sau(['Nobody has set a role', 'Chưa ai đặt vai'], 'SET LOCAL ROLE web_reader; SELECT id FROM wages ORDER BY id', { an: true }),
      ma(['No error if the setting is missing', 'Thiếu thiết lập thì không báo lỗi'], "current_setting\\s*\\(\\s*'app\\.role'\\s*,\\s*true\\s*\\)"),
      sau(['Almost the right role', 'Vai gần giống'], "SET LOCAL ROLE web_reader; SELECT set_config('app.role', 'nhan-su-kho', true); SELECT count(*)::int AS n FROM wages", { an: true }),
      chan(['Deleting is refused', 'Xoá thì bị từ chối'], 'SET LOCAL ROLE web_reader; DELETE FROM wages', '42501', { an: true }),
      chan(['Adding a row is refused', 'Thêm dòng cũng bị từ chối'], "SET LOCAL ROLE web_reader; INSERT INTO wages VALUES (9, 'x', 'moi-nguoi')", '42501', { an: true }),
      chan(['Making a secret public is refused', 'Tự mở bí mật cũng bị từ chối'], "SET LOCAL ROLE web_reader; UPDATE wages SET access = 'moi-nguoi'", '42501', { an: true }),
    ],
    dung: [
      `GRANT SELECT ON TABLE wages TO web_reader; CREATE POLICY open_rows ON wages FOR SELECT TO web_reader USING (access = 'moi-nguoi'); CREATE POLICY own_rows ON wages FOR SELECT TO web_reader USING (access = current_setting('app.role', true)); ALTER TABLE wages ENABLE ROW LEVEL SECURITY`,
      `ALTER TABLE wages ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON wages USING (access = ANY (ARRAY['moi-nguoi', current_setting('app.role', true)])); GRANT SELECT ON wages TO web_reader`,
    ],
    sai: ["GRANT SELECT, INSERT ON wages TO web_reader; ALTER TABLE wages ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON wages TO web_reader USING (access IN ('moi-nguoi', current_setting('app.role', true)))", "GRANT SELECT ON wages TO web_reader; CREATE POLICY p ON wages FOR SELECT TO web_reader USING (access IN ('moi-nguoi', current_setting('app.role', true)))", "GRANT SELECT ON wages TO web_reader; ALTER TABLE wages ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON wages FOR SELECT TO web_reader USING (access = 'moi-nguoi' OR current_setting('app.role', true) LIKE 'nhan-su%')", "GRANT ALL ON wages TO web_reader; ALTER TABLE wages ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON wages TO web_reader USING (access IN ('moi-nguoi', current_setting('app.role', true)))", "GRANT SELECT ON wages TO web_reader; ALTER TABLE wages ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON wages FOR SELECT TO web_reader USING (access IN ('moi-nguoi', current_setting('app.role')))"],
    goiY: [['A policy without `ENABLE ROW LEVEL SECURITY` lies in the drawer: it exists and does nothing.', 'Policy mà không có `ENABLE ROW LEVEL SECURITY` thì nằm trong ngăn kéo: có đó mà không làm gì.'], ['Without the second parameter `current_setting` raises an error if nobody has set the value.', 'Thiếu tham số thứ hai thì `current_setting` báo lỗi khi chưa ai đặt giá trị.']],
    loi: [['Testing as the owner of the table: policies do not apply to him, he always sees everything.', 'Thử bằng vai chủ bảng: policy không áp dụng cho chủ, lúc nào cũng thấy hết.'], ['Comparing with `LIKE \'nhan-su%\'`: the role `nhan-su-kho` of the warehouse reads the wages.', 'So bằng `LIKE \'nhan-su%\'`: vai `nhan-su-kho` của kho hàng đọc được bảng lương.']],
    gt: ['This lock stops forgetting, not an attacker who can inject SQL: he sets `app.role` himself. So every value still goes into a query as a parameter, and the application logs in with a role that owns nothing.', 'Ổ khoá này chặn sự quên, không chặn kẻ chèn được SQL: người đó tự đặt lại `app.role`. Vì vậy mọi giá trị vẫn phải đi vào truy vấn dưới dạng tham số, và ứng dụng đăng nhập bằng một vai không sở hữu gì.'],
  }),
]);
