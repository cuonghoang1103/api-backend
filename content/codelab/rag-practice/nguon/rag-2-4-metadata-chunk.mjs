import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-2-4-metadata-chunk', '2.4 The sieve', [
  v({
    ten: ['What may a driver read today?', 'Hôm nay tài xế được đọc gì?'], kho: 'EASY', phut: 10, kn: ['WHERE', 'NULL', 'dates'],
    mo: ['Write the sieve that stands before every search: the `id` and `title` of all rules that an employee with the role `nhan-vien` may read and that are in force on **2026-01-01**, ordered by `id`.', 'Viết cái sàng đứng trước mọi lần tìm: `id` và `title` của mọi quy định mà nhân viên có vai `nhan-vien` được đọc và đang có hiệu lực ngày **2026-01-01**, xếp theo `id`.'],
    yeu: [['Readable: `access` is `moi-nguoi`, or it is the role itself.', 'Được đọc: `access` là `moi-nguoi`, hoặc chính là vai đó.'], ['`valid_to` is the **last** day on which a rule counts; `NULL` means open end.', '`valid_to` là ngày **cuối cùng** còn hiệu lực; `NULL` là chưa có ngày hết.']],
    giai: `
SELECT id, title
FROM passages
WHERE access IN ('moi-nguoi', 'nhan-vien')
  AND valid_from <= '2026-01-01'                          -- has begun
  AND (valid_to IS NULL OR valid_to >= '2026-01-01')      -- and has not ended
ORDER BY id;`,
    kiem: [kq(['Rules in force for a driver', 'Quy định tài xế được đọc'], { thuTu: true }), kqAn(['Rules that begin or end on this very day', 'Quy định bắt đầu hoặc hết đúng ngày này'], "INSERT INTO passages VALUES ('A-1', 'Hết hôm nay', 'Thử', '2025-01-01', '2026-01-01', 'moi-nguoi'), ('A-2', 'Hết hôm qua', 'Thử', '2025-01-01', '2025-12-31', 'moi-nguoi'), ('A-3', 'Từ ngày mai', 'Thử', '2026-01-02', NULL, 'moi-nguoi');", { thuTu: true }), kqAn(['A rule only for this role', 'Quy định chỉ dành cho vai này'], "INSERT INTO passages VALUES ('A-4', 'Riêng nhân viên', 'Thử', '2025-01-01', NULL, 'nhan-vien');", { thuTu: true })],
    dung: [
      `SELECT id, title FROM passages WHERE (access = 'moi-nguoi' OR access = 'nhan-vien') AND date '2026-01-01' BETWEEN valid_from AND coalesce(valid_to, 'infinity') ORDER BY id`,
      `SELECT id, title FROM passages WHERE access IN ('moi-nguoi', 'nhan-vien') AND daterange(valid_from, valid_to, '[]') @> date '2026-01-01' ORDER BY id`,
    ],
    sai: ["SELECT id, title FROM passages WHERE access = 'moi-nguoi' AND valid_from <= '2026-01-01' AND valid_to >= '2026-01-01' ORDER BY id", "SELECT id, title FROM passages WHERE access IN ('moi-nguoi', 'nhan-vien') AND valid_from <= '2026-01-01' AND (valid_to IS NULL OR valid_to > '2026-01-01') ORDER BY id", "SELECT id, title FROM passages WHERE valid_from <= '2026-01-01' AND (valid_to IS NULL OR valid_to >= '2026-01-01') ORDER BY id"],
    goiY: [['A comparison with `NULL` is neither true nor false, and `WHERE` throws the row out.', 'So sánh với `NULL` không đúng cũng không sai, và `WHERE` loại dòng đó.'], ['Put the two conditions about the end into brackets: `AND` binds tighter than `OR`.', 'Đặt hai điều kiện về ngày hết vào ngoặc: `AND` gắn chặt hơn `OR`.']],
    loi: [['`valid_to >= …` alone: all rules with an open end disappear, and that is most of them.', 'Chỉ viết `valid_to >= …`: mọi quy định chưa có ngày hết biến mất, mà đó là phần lớn.'], ['`valid_to > …`: on its last day a rule counts already as ended.', '`valid_to > …`: đúng ngày cuối cùng mà quy định đã bị coi là hết.']],
    gt: ['These three conditions stand in the `WHERE` of every search in the course. They are no improvement that has to win a comparison: without them the assistant reads out last year’s handbook and the wages of others.', 'Ba điều kiện này nằm trong `WHERE` của mọi lần tìm trong khoá. Đây không phải cải tiến cần thắng phép so nào: thiếu nó thì trợ lý đọc sổ tay năm ngoái và lương của người khác.'],
  }),
]);
