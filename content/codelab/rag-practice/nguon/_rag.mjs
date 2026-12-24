/**
 * rag-practice — bộ dựng gọn (24/12/2026). Tệp "_" ⇒ bộ xuất bỏ qua. Hai máy chấm:
 *   ham   bài Python thuần (loại `py`, dùng lại bộ dựng của python-practice; chỉ thư viện chuẩn)
 *   v     bài SQL trên PostgreSQL 18 + pgvector + unaccent (loại `sql-pgvector`), kho mẫu KHO: 10 quy định bịa, vector 4 số tính tay
 * Chữ là cặp [en, vi], viết `mã` và **đậm** như trong khoá. Kết quả mong đợi do bộ xuất chạy lời giải mà ra, không chép tay.
 * Trình duyệt mang pgvector 0.8.1, khoá dùng 1.0: chỉ ra đề chạy giống nhau trên cả hai bản.
 */
import { md, esc } from '../../../courses/python/_chung.mjs';
import { ham as hamPy } from '../../python-practice/nguon/_py.mjs';
import { pg, kq, kqAn, sau, chan, duoc, ma } from '../../postgresql-practice/nguon/_chung.mjs';

export { kq, kqAn, sau, chan, duoc, ma };
const p = (t) => t.split('\n').map((d) => `<p>${md(d)}</p>`).join('\n');
const hai = (t) => t.map((x) => md(x));

export const KHO = `CREATE TABLE passages (
  id          text PRIMARY KEY,
  title       text NOT NULL,
  source      text NOT NULL,
  valid_from  date NOT NULL,
  valid_to    date,                       -- NULL: open end
  access      text NOT NULL DEFAULT 'moi-nguoi'
);
CREATE TABLE pieces (
  passage_id  text NOT NULL REFERENCES passages(id) ON DELETE CASCADE,
  part        int  NOT NULL,
  text        text NOT NULL,
  embedding   vector(4) NOT NULL,         -- made up by hand: leave, money, time, danger
  PRIMARY KEY (passage_id, part)
);
INSERT INTO passages VALUES
  ('ST24-2',   'Nghỉ phép năm',         'Sổ tay 2024',      '2024-01-01', '2025-12-31', 'moi-nguoi'),
  ('ST26-2',   'Nghỉ phép năm',         'Sổ tay 2026',      '2026-01-01', NULL,         'moi-nguoi'),
  ('ST26-3',   'Nghỉ kết hôn',          'Sổ tay 2026',      '2026-01-01', NULL,         'moi-nguoi'),
  ('BLLD-115', 'Nghỉ việc riêng',       'Bộ luật Lao động', '2021-01-01', NULL,         'moi-nguoi'),
  ('PC26-1',   'Phụ cấp ăn ca',         'Phụ cấp 2026',     '2026-01-01', '2026-12-31', 'moi-nguoi'),
  ('BL26-1',   'Khung lương tài xế',    'Bảng lương 2026',  '2026-01-01', '2026-12-31', 'nhan-su'),
  ('LTG-2',    'Mức trả làm thêm giờ',  'Làm thêm giờ',     '2025-07-01', NULL,         'moi-nguoi'),
  ('COD-3',    'Thiếu tiền thu hộ',     'Tiền thu hộ',      '2025-03-01', NULL,         'moi-nguoi'),
  ('GH-1',     'Đụng xe khi giao hàng', 'Giao hàng',        '2025-03-01', NULL,         'moi-nguoi');
INSERT INTO pieces VALUES
  ('ST24-2',   1, 'Mỗi năm được nghỉ phép 12 ngày làm việc.',            '[0.95,0.08,0.10,0]'),
  ('ST26-2',   1, 'Mỗi năm được nghỉ phép 14 ngày làm việc.',            '[0.94,0.10,0.12,0]'),
  ('ST26-3',   1, 'Kết hôn được nghỉ 5 ngày, hưởng nguyên lương.',       '[0.80,0.35,0,0]'),
  ('BLLD-115', 1, 'Kết hôn: nghỉ 03 ngày. Con kết hôn: nghỉ 01 ngày.',   '[0.90,0.20,0.02,0]'),
  ('PC26-1',   1, 'Ăn ca 35.000 đồng cho mỗi ngày làm việc.',            '[0.05,0.90,0.20,0]'),
  ('BL26-1',   1, 'Bậc 1 từ 7.500.000 đồng, bậc 2 từ 9.000.000 đồng.',   '[0.02,0.99,0.05,0]'),
  ('LTG-2',    1, 'Làm thêm ngày thường được trả 150%.',                 '[0.05,0.70,0.60,0]'),
  ('LTG-2',    2, 'Làm thêm ban đêm được cộng 30% và thêm 20%.',         '[0.05,0.60,0.75,0]'),
  ('COD-3',    1, 'Thiếu tiền thu hộ thì báo tổ trưởng trong ngày.',     '[0,0.60,0.10,0.50]'),
  ('GH-1',     1, 'Dừng xe, giữ an toàn, gọi 113 rồi báo tổ trưởng.',    '[0,0.05,0.20,0.95]');`;

const bangLd = `<pre>${esc(`passages  id · title · source · valid_from · valid_to (NULL: open end) · access ('moi-nguoi' | 'nhan-su')
pieces    passage_id → passages.id · part · text · embedding vector(4)`)}</pre>`;
export const LD = {
  en: `<p><b>Sample database <code>saomai.sql</code></b>: nine invented rules of the company Sao Mai in ten pieces. The vectors have only four numbers and were made up by hand, so that you can follow them.</p>\n${bangLd}`,
  vi: `<p><b>CSDL mẫu <code>saomai.sql</code></b>: chín quy định bịa của công ty Sao Mai, cắt thành mười mẩu. Vector chỉ có bốn con số và do người soạn đặt tay, để bạn dò được bằng mắt.</p>\n${bangLd}`,
};

export function v(s) {
  if (s.goiY.length < 2 || s.loi.length < 2 || !(s.sai?.length >= 2) || !s.dung?.length) throw new Error(`${s.ten[0]}: cần ≥ 2 gợi ý, ≥ 2 lỗi hay gặp, ≥ 2 câu sai mẫu, ≥ 1 câu đúng viết kiểu khác`);
  const rieng = s.csdl !== undefined && s.csdl !== KHO;
  const d = pg({
    t: { en: s.ten[0], vi: s.ten[1] }, k: s.kho, p: s.phut, kn: s.kn ?? [], tag: ['rag', 'pgvector'],
    en: p(s.mo[0]), vi: p(s.mo[1]), yc: s.yeu.map(hai), giai: s.giai.replace(/^\n/, '').trimEnd(),
    csdl: s.csdl ?? KHO, tenCsdl: 'saomai', ld: rieng ? (s.ld ?? null) : LD, ...(s.dau ? { khoi: s.dau.replace(/^\n/, '') } : {}),
    kiem: s.kiem, sai: s.sai, gy: s.goiY.map(hai), lhg: s.loi.map(hai), gt: s.gt.map(p), tn: (s.tu ?? []).map(([en, vi]) => ({ en, vi })),
    ...(s.tuy ? { tuy: s.tuy } : {}),
  });
  d.dungMau = s.dung;
  d.tests.loai = 'sql-pgvector';
  d.the = d.the.filter((x) => x !== 'postgresql');
  return d;
}
export function ham(s) {
  if (!(s.sai?.length >= 2) || !s.dung?.length) throw new Error(`${s.ten[0]}: cần ≥ 2 bài sai mẫu và ≥ 1 bài đúng viết kiểu khác`);
  const d = hamPy(s);
  d.the = ['rag', 'python'];
  return d;
}
/** Module = một bài học của khoá (slug = slug bài). */
export const modun = (slug, ten, de) => ({ slug, ten, khoa: 'rag-vector-search', baiHoc: slug, de });
