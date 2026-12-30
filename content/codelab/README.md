# Code Lab — định dạng tệp đề (cho agent soạn đề)

> Nền tảng đợt Academy 28/10/2026 (KE-HOACH-CODELAB.md §8–§9). Đọc hết trang này trước khi soạn.
> Mẫu đầy đủ: bài nhỏ → `web-foundations-practice/nguon/*.mjs` · đề lớn ("bản in") → `fer202-practice/nguon/fer202-8-lab-movie-hooks.mjs`.

## 1. Cây thư mục

```
content/codelab/
├── _chung/deLon.mjs                 # bộ dựng "bản in" + demo tự chứa (dùng chung)
├── <track>/                         # vd fer202-practice, swt301-practice, swr302-practice
│   ├── _track.json                  # track + danh sách module (slug = slug BÀI HỌC Academy/khoá)
│   ├── nguon/<module-slug>.mjs      # NGUỒN SỰ THẬT — mỗi tệp một module (một bài học / một Lab chương)
│   └── <track>__<module-slug>.json  # SINH RA bằng script — đừng sửa tay
└── web-foundations-practice/        # track cũ, bộ xuất riêng: scripts/codelab-kiem-de-web.mjs
```

- **Module slug = slug bài học** (vd `fer202-8-ex12-usestate`) ⇒ thẻ "🏋️ Luyện tập" dưới video tự hiện.
- Lab / Deep Lab / PE / dự án của chương: module riêng, slug `<môn>-<chương>-lab-…` / `…-deep-…` / `…-pe-…`
  (số chương ở vị trí thứ 2 ⇒ trang track xếp đúng chương, sau các bài luyện).
- Môn mới phải có dòng trong `PRACTICE_CATALOG` + `PRACTICE_TRACK_BY_COURSE` (`src/services/codeLab.practice.ts`).

## 2. Một module (`nguon/<slug>.mjs`)

```js
import { doiDau } from '../../web-foundations-practice/nguon/_luoc-do.mjs';   // ´ ⇒ `   ·   @{ ⇒ ${
export default doiDau({
  slug: 'fer202-8-ex12-usestate',         // = tên tệp
  ten: '8.1 useState: counter & toggle',  // tên module ("N.M …" ⇒ trang track hiện số bài)
  khoa: 'front-end-web-development-with-react',   // slug khoá (videoRef)
  baiHoc: 'fer202-8-ex12-usestate',       // slug bài học có video (nút "📺 Bài giảng")
  de: [ /* 4–7 đề EASY → HARD, rồi (module Lab) một đề lớn */ ],
});
```

### Bài nhỏ (thẻ đề kiểu LeetCode)

Trường chữ nhận `'…'` hoặc `{ en: '…', vi: '…' }` — **tiếng Anh là chính** (§8.7), VI là nút "Tiếng Việt".

| Trường | Ý nghĩa |
|---|---|
| `tieuDe` | tiêu đề EN (slug sinh từ đây — đừng đổi sau khi lên prod) |
| `doKho` `phut` `diem?` | `EASY`/`MEDIUM`/`HARD`, phút ước lượng, điểm (mặc định 10/20/30) |
| `khaiNiem[]` `tienQuyet[]` `the[]` | concepts / prerequisites / tags |
| `moTa` · `yeuCau[]` | mô tả (HTML) + gạch đầu dòng Requirements |
| `dauVao` `dauRa` `rangBuoc[]` | Input / Output format · Constraints |
| `viDu[]` | `{ input, output, explanation }` (≥ 1) |
| `goiY[]` | gợi ý theo bậc (≥ 2, cái sau gần lời giải hơn) |
| `loiHayGap[]` | lỗi hay gặp THẬT (≥ 2) ⇒ tab "Lỗi hay gặp" |
| `thuatNgu[]` | `{ en, vi, giaiThich? }` ⇒ bảng thuật ngữ trong đề |
| `khoiDau` / `loiGiai` | `{ 'đường/dẫn': 'code' }` — tệp đầu mở trước; lời giải có chú thích, ≥ 200 ký tự, không `TODO`/`…` |
| `giaiThich` | VÌ SAO lời giải đúng (HTML) |
| `tests` | bộ kiểm — mục 3 |
| `dangBai` | `practice` (mặc định) · `lab` · `deep-lab` · `pe` · `project` |

### Đề lớn ("bản in", §8.6)

Thêm `banIn: { … }` (xem mẫu FER202) ⇒ bộ xuất dựng tờ đề EN + VI, thang điểm, demo:

`tieuDe, phu, moTa, chucNangChinh[], yeuCauChung[], cayThuMuc, wireframe, moHinh { ten, truong: [[tên, kiểu, ghi chú]] },
duLieuMau, chucNang: [{ ten, diem, moTa, yeuCau[], hook[], khoa?, viDu? }], idBatBuoc: [[selector, vai trò]], truDiem[], nopBai`

- Tổng `diem` các chức năng = **10** (như PE). Mỗi kiểm gắn `nhom: 'f1'…'fN'` theo thứ tự chức năng ⇒ bảng điểm
  "2. Search 1/1 · 6. Add 1.5/2".
- `demo: { tepChinh: 'src/index.js' }` (đề React) ⇒ `demoHtml` tự chứa từ LỜI GIẢI cho nút "▶ Live demo".
- Nút "⬇ Starter" = `khoiDau` (zip ngay trên trình duyệt) · "⬇ Tải đề PDF" = in tờ đề ra A4.
- **id/class máy chấm dùng phải in trong đề** (mục `idBatBuoc`) — người học không đoán.

## 3. Bộ kiểm (`tests`) — chạy TRONG TRÌNH DUYỆT

`loai` | chạy ở | kiểm
---|---|---
`dom` | iframe sandbox | trang HTML/CSS (+JS nếu `chayScript: true`). Lược đồ đủ: `web-foundations-practice/nguon/_luoc-do.mjs`
`js` / `console` / `module` | Worker | gọi hàm so sâu / so dòng console / ES modules (`_luoc-do.mjs` mục CH4–CH5)
`react` | iframe sandbox | `{ loai:'react', tepChinh:'src/index.js' \| renderTu:'src/App.js', thuVien?:['react-router-dom','react-bootstrap','bootstrap','prop-types'], fetchGia?, khoCucBo?, kiem }`
`choice` | thuần JS (máy chủ chấm lại) | `cauHoi: [{ ma, de, luaChon:[{ma,noiDung}], dapAn:['b'] \| [['a','c']], nhieu?, giaiThich?, nhom? }]`
`order` | thuần JS | `cauHoi: [{ ma, de, muc:[{ma,noiDung}] (thứ tự hiện), dapAn:['c','a','b'], giaiThich? }]`
`table` | thuần JS | `bang: [{ ma, de, cot:[{ma,ten,luaChon?,phanBietHoa?}], hang:[{ma,o:{cot:'giá trị cho sẵn'}}], dapAn:{'<hàng>.<cột>': 'đáp án' \| ['các','đáp án']}, giaiThich?, nhom? }]` — mỗi ô đáp án là một kiểm (SWT301: phân vùng, giá trị biên, bảng quyết định…)
`sql` (29/10/2026) | Worker (PGlite) | SQL chạy thật trên PostgreSQL 18 (WASM) ở **chế độ SQL Server** — mục 3b
`sql-pg` (31/10/2026) | Worker (PGlite) | cùng bộ chạy, **PostgreSQL nguyên bản** (khoá PostgreSQL) — mục 3b′
`sql-pgvector` (24/12/2026) | Worker (PGlite) | như `sql-pg`, có sẵn extension `vector` và `unaccent` (khoá RAG) — mục 3b″
`py` (23/12/2026) | Worker (Pyodide, CPython 3.14) | bài PYTHON THUẦN: gọi hàm so cả kiểu, chạy cả chương trình (stdin, đối số, tệp, mã thoát), soi cây cú pháp — mục 3f
`mutation` (01/11/2026) | Worker | chấm BỘ TEST người học viết: xanh với code đúng, đỏ với từng đột biến cài sẵn (khoá Testing) — mục 3d
`ts` (01/11/2026) | Worker (TypeScript 6.0.3 tự lưu) | TypeScript: tsc với tsconfig khoá (sạch / dòng `// expect TSxxxx` phải bị từ chối / đúng mã lỗi) + chạy test như Node 22 bỏ kiểu (khoá TypeScript) — mục 3e
`java` `tsql` `bash` `python` `text-ai` | — | **chưa chấm** (máy chủ nhà / AI — đợt sau); giao diện ghi "sắp có", người học tự đánh dấu

Kiểm chung: `{ moTa, kiem, an?: true (kiểm ẩn — chỉ khi Nộp), nhom?: 'f1', truoc?: [bước], choToiDa?: ms }`.

**Bước `truoc`** (dom có script + react): `click` · `nhap` (gõ — React thấy) · `doi` (select/change) · `chon-o` (checkbox) ·
`gui` (submit form) · `phim` · `focus` · `cho {ms}` · `tai-lai` (react: tải lại app, GIỮ localStorage — kiểm "lưu bền").
Form gửi đi không `preventDefault` ⇒ máy chấm mô phỏng TẢI LẠI TRANG như trình duyệt.

**Loại kiểm DOM** (đủ ở `_luoc-do.mjs`): `ton-tai` `khong-ton-tai` `so-luong` `text` `thuoc-tinh` `css` `kich-thuoc` `so-cot`
`ti-le-cot` `co-nhan` `neo-hop-le` `tieu-de` `thu-tu` `hop-le` `thuoc-tinh-js` `console` `khong-loi-js` `khong-tai-lai`
`ma-nguon` + MỚI 28/10: `danh-sach-text {selector, mongDoi:[…]}` · `focus {selector}` (tự focus) ·
`kho-cuc-bo {khoa, mongDoi? | khop? | doDai? | tonTai?}` (localStorage) · `goi-fetch {khop:'GET /api/x', min?, max?}`.

Khung chấm: localStorage/sessionStorage GIẢ (bắt đầu rỗng, hoặc `khoCucBo`), `confirm()` ⇒ true (`confirm:false` để đổi),
`alert()` ghi vào console, `fetch` GIẢ khi có `fetchGia` (cùng giao ước máy chấm JS), link ngoài không điều hướng.

**Mở rộng 29/10/2026 (bộ luyện FER202 — đề PE):**
- **React Router**: khung srcdoc không `pushState` được ⇒ `BrowserRouter`/`HashRouter`/`createBrowserRouter` tự chạy bằng
  bộ nhớ (MemoryRouter). `url: '/subjects?status=ACTIVE'` (trên `tests` hoặc từng kiểm) = URL mở đầu; vị trí GIỮ qua `tai-lai`.
  Kiểm **`duong-dan` {giaTri | khop}** so URL hiện tại (pathname + search) — vd sau khi lưu phải về `/sneakers`.
- **json-server GIẢ có trạng thái**: `tests.jsonServer = { base: 'http://localhost:9999', db: { subjects: […], … } }` ⇒
  GET/POST/PUT/PATCH/DELETE như json-server 0.17 (lọc `?field=v`, `_sort/_order`, `_limit/_page`, `q`, `_like/_gte/_lte/_ne`,
  `_expand/_embed`, id mới = max+1). POST rồi GET thấy bản ghi mới; dữ liệu sống qua `tai-lai`. `fetchGia` (nếu khớp) thắng. `treMs` (≤ 2000) = độ trễ giả để kiểm "đang tải"; danh sách có header `X-Total-Count` (axios giả trả `headers`). Kiểm có thể khai `jsonServer` riêng (vd db thiếu bảng ⇒ 404 để kiểm trạng thái lỗi).
  Kiểm **`du-lieu-server` {bang, doDai | chua:{…} | khongChua:{…}}** soi dữ liệu máy chủ; **`goi-fetch` thêm `than:{…}`** (body JSON chứa các trường đó). Cả hai so giá trị nguyên thuỷ LỎNG kiểu (3 khớp "3"); thêm `chat: true` để bắt đúng kiểu (số phải là số).
- **`.env`** trong bài ⇒ `process.env.REACT_APP_*` (CRA) và `import.meta.env.VITE_*` (Vite) đọc được.
- **Thư viện**: `thuVien` thêm `@reduxjs/toolkit` (1.9.7 UMD — `redux` trỏ cùng) · `react-redux` (8.1.3); `redux-thunk` có sẵn.
  Đừng kiểm CSS tính toán của Bootstrap (app desktop nạp CSS bất đồng bộ) — kiểm class/cấu trúc.
- Demo (`demo: { tepChinh, url?, jsonServer? }` — mặc định lấy `tests.jsonServer/url`): json-server giả + thanh địa chỉ (app có router).
- `choice`/`order`/`table`: bộ kiểm trình duyệt tự dựng câu trả lời đúng từ `dapAn` (không cần `dapAnMau`); vẫn cần `khoiDau`/`loiGiai`
  (vd `answers.md`) vì bộ xuất bắt buộc.

## 3b. Máy chấm SQL (`loai: 'sql'`, 29/10/2026)

Mã: `frontend/src/components/code-lab/cham/` — `chamSql.ts` (điều phối) · `sqlRunner.ts` (bộ chạy PGlite dùng chung
worker web / khung hộp cát app / Node) · `sqlSoSanh.ts` (so bảng) · `sqlLoi.ts` (tách câu, phương ngữ, gợi ý lỗi).
Test: `npx tsx --test frontend/src/components/code-lab/cham/sql.test.ts`. Mẫu đề: `dbi202-practice/nguon/*.mjs`.

```js
tests: { loai: 'sql', csdl: '<DDL + INSERT kiểu SQL Server — như DBscript.sql của PE>', tepChinh: 'query.sql', timeoutMs?: 8000, kiem: [
  { kiem: 'ket-qua',   moTa, thuTu?, tenCot?, boQuaThuTuCot?, saiSo?, nullBang?: 'rong', tep?, csdl?, themCsdl?, an?, nhom? },
  { kiem: 'sau-lenh',  moTa, kiemTra: 'SELECT …' /* chạy SAU mã người học: DML, DDL, VIEW */, …như trên },
  { kiem: 'bi-chan',   moTa, thu: 'INSERT …', maLoi?: '23505' },   // câu thử PHẢI bị CSDL từ chối (23505 trùng · 23503 FK · 23502 NOT NULL · 23514 CHECK · 44000 CHECK OPTION)
  { kiem: 'chay-duoc', moTa, thu: 'INSERT …' },                    // câu hợp lệ phải chạy được
  { kiem: 'ma-nguon',  moTa, khop, phuDinh?, tep },                // regex (chú thích -- đã bỏ)
]}
```

- **`mongDoi` KHÔNG viết tay**: `codelab-xuat-de.mjs` chạy LỜI GIẢI qua đúng bộ chạy này trong Node (PGlite ghim bản, tự
  cài vào `~/.cache/cuongthai-pglite/<bản>` lần đầu — `scripts/codelab-sql-node.mjs`) rồi ghi bảng kết quả vào JSON.
  Lời giải có cú pháp riêng một hệ ⇒ bộ xuất từ chối. `dungMau: ['SQL đúng viết kiểu khác…']` (24/12/2026) phải đạt MỌI kiểm, không thì bộ xuất báo chấm oan: đề mới nào cũng nên có ít nhất một. `saiMau: ['SQL sai…']` (hoặc `{ 'Q3.sql': '…' }`) = các câu SAI
  mẫu (đúng lỗi trong `loiHayGap`) — bộ xuất chạy thử, mỗi câu phải trượt ≥ 1 kiểm (không ghi vào JSON).
- **Mỗi kiểm cô lập**: `BEGIN` → dữ liệu mẫu → mã người học → kiểm → `ROLLBACK`; catalog lệch (COMMIT lén…) ⇒ dựng CSDL mới.
  Kiểm ẩn nên **đổi dữ liệu** (`themCsdl`) để bắt lời giải chép cứng.
- **Giới hạn**: ≤ 20 000 ký tự, ≤ 40 câu, không BEGIN/COMMIT/ROLLBACK, ≤ 2 000 dòng/bảng, mỗi kiểm ≤ `timeoutMs` (quá ⇒ huỷ worker).
- **Phương ngữ — phương án (a) "tập con ANSI chung", không dịch mã người học** (đầu `sqlLoi.ts`):
  - Đề + lời giải viết bằng SQL chạy GIỐNG nhau trên SQL Server 2019+ và PostgreSQL. Cú pháp chỉ T-SQL (TOP, ISNULL,
    GETDATE, YEAR(), IDENTITY, NVARCHAR, `[tên]`, biến `@`, procedure…) ⇒ báo "chấm bằng máy chủ SQL Server — sắp có";
    chỉ PostgreSQL (LIMIT, ILIKE, `::`, `||`, TRUE/FALSE, NATURAL JOIN, ORDER BY trong truy vấn con/view, GROUP BY bí danh…)
    ⇒ báo "SQL Server sẽ từ chối", không tính đạt.
  - Cùng cú pháp, khác kết quả ⇒ GIẢ LẬP SQL Server: cột **NVARCHAR** của dữ liệu mẫu nạp thành CITEXT (so chuỗi, LIKE,
    ORDER BY không phân biệt hoa thường; có toán tử riêng cho hằng `N'…'`), AVG trên INT/BIGINT cắt phần lẻ, PRIMARY KEY
    nạp thành UNIQUE NOT NULL (PostgreSQL thôi nới GROUP BY theo khoá chính).
  - Soạn dữ liệu mẫu: chữ người đọc ⇒ NVARCHAR; mã/khoá (người học sẽ tạo khoá ngoại tới) ⇒ VARCHAR/CHAR (giữ nguyên,
    phân biệt hoa thường — citext ≠ char thì PostgreSQL từ chối khoá ngoại).
  - Còn lệch, KHÔNG giả lập: NULL khi ORDER BY (SQL Server NULL đứng đầu, PostgreSQL đứng cuối) ⇒ kiểm `thuTu: true` không
    để NULL trong khoá sắp xếp; thứ tự chữ có dấu tiếng Việt ⇒ đừng kiểm thứ tự theo tên có dấu (sắp theo số/mã).
    UNIQUE cho NHIỀU NULL (PostgreSQL) vs MỘT NULL (SQL Server) ⇒ dữ liệu kiểm tránh. information_schema (`data_type`) là
    tên kiểu của PostgreSQL — chỉ dùng trong `kiemTra`, không bắt người học viết.
- **Máy chủ không chấm lại** (như loại code khác): trình duyệt báo kết quả, máy chủ kiểm hình dạng ⇒ tiến độ cá nhân.
  Không chạy PGlite trên VPS — mã người học không bao giờ chạy cạnh Postgres thật.
- **CSP**: không phải sửa. Web: `script-src` đã có `cdn.jsdelivr.net` + `'unsafe-eval'` (biên dịch WASM), `connect-src`
  jsdelivr (tải .wasm/.data), `worker-src blob:`. App desktop: worker blob bị CSP renderer chặn ⇒ chạy trong khung hộp cát
  `hop-cat-khung.html` (CSP riêng đã có jsdelivr + `'unsafe-eval'`).
- **Đề lớn SQL** (Lab/PE): `deLonSql()` trong `dbi202-practice/nguon/_chung.mjs` — mỗi câu một tệp `Q1.sql … Qn.sql` như quy
  định PE, kiểm câu i tự gắn `tep: 'Qi.sql'` + `nhom: 'fi'`; `moHinh` nhận MẢNG bảng.

## 3b′. Máy chấm PostgreSQL nguyên bản (`loai: 'sql-pg'`, 31/10/2026)

Cùng mã, cùng lược đồ kiểm với mục 3b; khác ở **chế độ** (`chamSql.ts › cheDoCua`, `sqlRunner.ts` `cheDo: 'pg'`):

- **Không dò phương ngữ, không dịch dữ liệu mẫu**: LIMIT, ILIKE, `::`, `||`, RETURNING, ON CONFLICT, DISTINCT ON,
  WITH RECURSIVE (+ CYCLE), hàm cửa sổ, FILTER, PL/pgSQL (`CREATE FUNCTION … $$ … $$`, `DO $$ … $$`) đều chạy. Chuỗi so
  sánh **phân biệt hoa thường**, AVG(int) trả numeric, GROUP BY khoá chính cho chọn cột phụ thuộc — như máy chủ thật.
  Worker riêng (không citext, không schema `cl_ss`); trang chỉ giữ MỘT worker — đổi loại ⇒ đóng cái cũ.
- Câu người học **lỗi** mà mang dấu T-SQL (TOP, ISNULL, GETDATE, `[tên]`, IDENTITY(1,1)…) ⇒ thông báo PostgreSQL + gợi ý cách
  viết PostgreSQL (`sqlLoi.ts › goiYTsqlChoPg`). Không chặn gì trước khi chạy ngoài giới hạn chung + BEGIN/COMMIT.
- Soạn đề: `postgresql-practice/nguon/_chung.mjs › sqlPg()` (CSDL `CT_SHOP` = CT Shop thu gọn, cùng tên bảng với lab
  khoá). Cột thời gian dùng `timestamp` (không múi giờ); không kiểm thứ tự theo chữ có dấu (PGlite collation C).
- **Quá giờ**: `timeoutMs` (mặc định 8 s) ⇒ huỷ worker, kiểm sau cùng mã báo ngay. Đề có dữ liệu vòng (CTE đệ quy) nên
  đặt `timeoutMs: 4000`. KHÔNG đưa câu vô hạn vào `saiMau` (bộ xuất Node không có giới hạn giờ); script Chromium tự
  thử đường quá giờ cho mỗi loại SQL có trong bộ đề.
- Xuất: `node scripts/codelab-xuat-de.mjs --track postgresql-practice` — ⚠ cần cổng `loai` ở dòng "SQL (29/10/2026)" của
  bộ xuất nhận cả `'sql-pg'` (xem ghi chú commit 31/10). Kiểm: `npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs
  --track postgresql-practice [--do-sql]` (`--do-sql` đo dung lượng tải + thời gian khởi động PGlite).

## 3b″. PostgreSQL có pgvector (`loai: 'sql-pgvector'`, 24/12/2026)

- Cùng mã, cùng lược đồ kiểm với `sql-pg`; `sqlRunner.ts` thêm chế độ `'pgvector'`: tải `@electric-sql/pglite-pgvector@0.0.9` (46 KB, jsdelivr) và
  `contrib/unaccent`, rồi `CREATE EXTENSION` sẵn. Bản 0.0.9 khai peer đúng PGlite 0.5.8 ⇒ **nâng PGlite thì nâng cả hai** (`npm view … peerDependencies`).
- Mang **pgvector 0.8.1**, khoá RAG dùng 1.0: chỉ ra đề chạy giống nhau trên cả hai.
- Không đổi CSP (web và khung hộp cát app đã cho jsdelivr). App desktop cũ coi loại này là chưa chấm được ⇒ cần phát hành bản mới.
- Ít dòng thì PostgreSQL không dùng index: kiểm index bằng kế hoạch sau `SET LOCAL enable_seqscan = off; SET LOCAL enable_sort = off` (mẫu: `rag-3-2-…`).
  `current_setting('x.y')` thiếu tham số `true` không báo lỗi nếu phiên từng đặt giá trị đó ⇒ kiểm bằng `ma-nguon`.
- Soạn đề: `rag-practice/nguon/_rag.mjs` (`v()` cho SQL, `ham()` cho Python, kho mẫu `KHO`). Xuất:
  `CODELAB_PY=<python 3.13+> npx tsx scripts/codelab-xuat-de.mjs --track rag-practice`; đổi module thì chạy `nguon/_dung-track.mjs` trước.

## 3c. Bộ sinh bằng mã (OSG202, CEA201, MAD101, NWC204)

- `tinh()` xáo phương án bằng `_chung/tracNghiem.mjs`: theo băm NỘI DUNG câu, không phụ thuộc vị trí câu. Đề không được có bước nhảy đều
  trên ≥ 4 câu liền nhau; đề ≥ 8 câu thì không chữ nào quá 40 % đáp án. Đề `order` cũng xáo (không là phép xoay của đáp án) và đổi mã mục để mã không lộ thứ tự.
- **Không bao giờ viết tay chữ cái a/b/c/d.** Danh sách đáp án trong lời giải sinh sau khi xáo; giải thích nói theo NỘI DUNG phương án.
- Phương án sai phải đồng dạng với đáp án: cùng độ dài, cùng kiểu câu, không gắn thêm "(checked …)" chỉ cho đáp án.
- Sau khi xuất, chạy `node scripts/codelab-kiem-noi-dung.mjs --track <bộ>` (đáp án lặp, lời giải giữ chỗ, nhắc chữ cái, `<` chưa escape,
  đáp án dài hơn hẳn, số vô lý ở cột đếm). CEA201 thêm `python3 content/codelab/cea201-practice/nguon/_kiem-doc-lap.py`: tính lại độc lập, không dùng `_sim.mjs`.

## 3d. Máy chấm đột biến (`loai: 'mutation'`, 01/11/2026) — người học viết TEST

Mã: `frontend/src/components/code-lab/cham/` — `mutationRunner.ts` (Vitest thu gọn, JS thuần trong chuỗi — chạy ở Worker
web, worker hộp cát app, `vm` của Node) · `chamMutation.ts` (điều phối) · `diem.ts › chapNhan/demDotBien` (+ bản sao máy chủ
trong `codeLab.cham.ts`). Test: `npx tsx --test frontend/src/components/code-lab/cham/mutation.test.ts`. Mẫu: `testing-practice/`.

Nguồn đề (đúng dạng `content/courses/testing/_de-codelab-mutation.json` của khoá — chép đột biến nguyên văn được):

```js
tests: {
  loai: 'mutation',
  impl: { 'src/rules/booking.js': '…code ĐÚNG…', 'src/rules/time.js': '…' },  // tệp nó import cũng phải có
  toiThieuTest: 4,          // ≥ N test (mỗi hàng it.each = 1 test; test không expect bị tính ĐỎ — requireAssertions)
  nguong: 4,                // tuỳ chọn: diệt ≥ k đột biến là ĐẠT (mặc định: tất cả)
  timeoutMs: 4000,          // giờ THẬT mỗi lượt (một Worker mới mỗi lượt), tranTestMs: trần một test async (mặc định 2000)
  tepTest: 'src/rules/booking.test.js',   // tuỳ chọn — mặc định mọi *.test.js / *.spec.js trong bài
  dotBien: [{ file: 'src/rules/booking.js', from: 'return seats > APPROVAL_SEATS;', to: 'return seats >= APPROVAL_SEATS;',
              label: 'exactly 30 student seats needs approval', goiY: 'test đúng biên 30 chỗ…', an?: true }],
}
```

- Bộ xuất biến `dotBien` thành `kiem`: #0 `{ kiem: 'xanh', nhom: 'xanh' }` + mỗi đột biến `{ kiem: 'diet', nhom: 'dot-bien', moTa:
  'Mutant Mi: <label>', goiY, ma: { file: <tệp đã cài lỗi> }, an? }` (`from` phải khớp ĐÚNG 1 chỗ), rồi chạy LỜI GIẢI (xanh + diệt
  hết) và CODE KHỞI ĐẦU (bộ test YẾU nhưng ĐÚNG: xanh, ≥ N test, diệt < ngưỡng) qua bộ chạy thật trong `vm` — in "lời giải 8 test
  diệt 5/5 · khởi đầu 4 test diệt 1/5". Script Chromium kiểm lại dưới CSP web/app + tự kiểm đường quá giờ.
- Chấm: test với `impl` phải xanh hết (sai ⇒ "Test của bạn SAI với code đúng", đột biến "chưa chấm", điểm 0) → từng đột biến:
  có test đỏ / lỗi nạp / QUÁ GIỜ ⇒ **diệt**; xanh hết ⇒ **còn sống** + `goiY`. Điểm = % diệt; ĐÃ GIẢI = xanh + diệt ≥ `nguong`.
  Đột biến `an: true` chỉ chạy khi Nộp (mã của nó không nằm trong payload trang bài).
- Máy chấm luôn dùng `impl` của ĐỀ: tệp cùng tên trong bài làm (bản sao để đọc) bị bỏ qua; tệp phụ khác của người học vẫn nạp.
- Có sẵn: `describe/it/test` (+ `.each` mảng/object với `%s %i %d %j %#`/`$key`, `.skip`, `.only`, `.todo`, `it.fails`), hook
  before/after Each/All, `expect` (toBe toEqual toStrictEqual toMatchObject toThrow toBeCloseTo toBeTruthy/Falsy toBeNull/Undefined/
  Defined/NaN toContain(Equal) toHaveLength toHaveProperty toMatch toBeGreaterThan… toBeInstanceOf toBeTypeOf + mock matchers,
  `.not/.resolves/.rejects`, `expect.soft/assertions/hasAssertions`, `expect.any/anything/stringContaining/stringMatching/
  objectContaining/arrayContaining/closeTo`), `vi` (fn, spyOn, *AllMocks, useFakeTimers/useRealTimers, setSystemTime,
  advanceTimersByTime(Async), runAllTimers(Async)…), `fast-check` thu gọn (hạt giống cố định, biên trước, không thu nhỏ).
  Không có: `toMatchSnapshot`/inline snapshot, `vi.mock` không factory (automock), factory async, `test.each` dạng template.
- **Mở rộng 01/11/2026 (52 đề tự động của khoá — mục dưới):** `vi.mock(path, factory)` + `vi.hoisted` (đưa lên TRÊN import như Vitest;
  biến không hoisted dùng trong factory ⇒ lỗi TDZ như thật), `vi.mocked`, `vi.importActual`, `vi.stubGlobal/unstubAllGlobals`,
  `vi.stubEnv/unstubAllEnvs` (`process.env` giả), `useFakeTimers({ toFake: ['Date'] })`; hook trả HÀM DỌN; `afterEach` chạy cả khi
  test đỏ; `restoreMocks` (spy của test trước được trả lại — cấu hình khoá; `restoreMocks: false` để tắt); `toMatchFileSnapshot`
  (chưa có ⇒ GHI ở lượt code đúng, các lượt đột biến so với bản đó); `msw` thu gọn (`setupServer` thay `fetch`, `http.get/post/…`
  có `:param`, `server.use/resetHandlers/close`, `HttpResponse.json/text/error`; không handler ⇒ fetch từ chối TypeError);
  `node:fs` (`readFileSync/existsSync` đọc TỆP CỦA ĐỀ, kể cả `new URL('../x', import.meta.url)`); `thuVien: { yaml: '<CommonJS>' }`
  = gói npm ĐI KÈM ĐỀ (chỉ đề cần mới mang — `nguon/_thu-vien/yaml-2.9.1.cjs`, 104 KB); `xaoTron` (hạt giống `--sequence.shuffle`),
  `lapLai` (`--repeats`), `tranTestMs` (`--testTimeout`).
- **Thay đổi vô hại** `voHai: [{ file, from, to, label }]` ⇒ kiểm `{ kiem: 'vo-hai', nhom: 'xanh' }`: bộ test phải VẪN XANH với refactor
  (bắt test quá chi tiết). Cùng nhóm 'xanh' ⇒ trượt là chưa đạt (không cần sửa `chapNhan`/bản sao máy chủ).
- Không đổi CSP: web đã có `'unsafe-eval'` + `worker-src blob:`; app dùng worker hộp cát sẵn có (bộ chạy tự đổi import/export ⇒
  không cần `import(blob:)`). Toàn vẹn như loại code: trình duyệt báo, máy chủ kiểm hình dạng ⇒ tiến độ cá nhân.

### 3d′. Track `testing-practice` — 55 đề của khoá (01/11/2026)
- 3 đề viết tay (1.1, 1.2, 1.4 — `deTuKhoa`) + 52 đề dựng TỰ ĐỘNG (`nguon/_tu-dong.mjs › deTuDong`) từ
  `content/courses/testing/_de-codelab-mutation.json`: lời giải = tệp test tham khảo CỦA KHOÁ (`tests: [...]` khai cứng trong
  `nguon/<bài>.mjs` — các tệp chạy được trong bộ chạy trình duyệt và đủ diệt mọi đột biến, chọn bằng phép phủ tham lam), khởi đầu
  = phần đầu tệp test chính + MỘT test khói (không diệt gì), chữ đề EN/VI theo khuôn. Một module = một bài học (`baiHoc`).
- **32 đề chấm trong trình duyệt** (Ch1–3, 6.4, 8.2–8.5, Ch9, Ch10, 11.1, 11.4). **23 đề `loai: 'manual'` chạy TRÊN MÁY người học**:
  PostgreSQL thật (4.1, 4.3, 4.4, Lab 4, 11.2b — Testcontainers/Docker), Playwright (7.1–7.4, Lab 7, 11.3b), Express + Supertest
  (Ch5, 8.1, 11.2), React Testing Library/jsdom (6.1–6.3, Lab 6, 11.3). Web KHÔNG chấm (không giả đạt): `tests = { loai: 'manual',
  chayTaiMay: { lenh, lyDo, runner, config?, args?, tep, dotBien: [nhãn], voHai: [nhãn] } }` ⇒ trang hiện "Tự đánh dấu đã giải";
  code khởi đầu có `cham-tai-may.mjs` (đột biến chép nguyên văn, cùng thuật toán `scripts/tst/kiem-de-mutation.mjs`, luôn trả tệp
  về kể cả Ctrl+C) + bản code của khoá. `codelab-kiem-cham-trinh-duyet.mjs` đếm riêng và bỏ qua chúng.
- Đổi đề của khoá ⇒ `node scripts/codelab-xuat-de.mjs --track testing-practice` (kiểm lời giải/khởi đầu trong `vm`) rồi
  `npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track testing-practice [--app]`. Đề `manual`: kiểm thật `cham-tai-may.mjs` trên một
  bản sao `_labflow-lite` đã `npm ci` (lời giải N/N exit 0, khởi đầu xanh nhưng exit 1).

### 3d″. Chương 10B của khoá Testing — script Postman chấm trên web (23/12/2026)
- `testing-practice/nguon/_postman/newman.js` = Newman thu gọn chạy trên máy chấm `mutation` (API `pm` thật: test, expect kiểu Chai, response, năm tầng
  biến, sendRequest, iterationData, lỗi script được tính như Newman); `_postman/api.js` = API LabFlow Lite trong bộ nhớ. Đề dựng bằng `dePm()` (`nguon/_pm.mjs`).
- Sửa một trong hai tệp đó ⇒ chạy `node content/codelab/testing-practice/nguon/_postman/_doi-chieu.mjs`: chạy collection THẬT của khoá rồi so với số đo bằng
  Newman 6.2.3 trong bài (42/42 · Lab 4/8, 6/8, 8/8 · DDT 15/15, 12 đỏ, 7 đỏ · token 2 giây · bảng tám test).
- `_chung/saiMauJs.mjs › soatSaiMau(de, sai, dung)`: đề `js` kèm bài làm SAI mẫu, máy chấm không bắt được thì bộ dựng ném lỗi; `dung` = bài ĐÚNG viết
  kiểu khác, bị chấm oan cũng ném lỗi. PRO192 có cùng cặp `sai`/`dung` cho đề Java, đề thi API Design có trong `api-design-exam-kit.mjs`. Đề mới viết cả hai.
- `codelab-kiem-noi-dung.mjs --chi <tiền tố>`: soát thêm chữ của đề mới (HTML lọt vào cột chữ thường, `<` chưa escape trong Lỗi hay gặp, gạch ngang dài).

## 3e. Máy chấm TypeScript (`loai: 'ts'`, 01/11/2026) — khoá TypeScript

- Nguồn đề = của KHOÁ: `content/courses/typescript/_de-codelab-ts.json` (máy chấm mẫu của khoá: `scripts/ts/kiem-de-ts.mjs`, tsc 7.0.2 + Node 22).
  `typescript-practice/nguon/<slug-bài>.mjs` chỉ gọi `moduleTuBai(slug)` (`nguon/_chung.mjs`) ⇒ sửa đề ở tệp của khoá rồi xuất lại.
- Bộ kiểm: `{ loai: 'ts', tsconfig, coDinh: {tệp của đề}, tepHoc, timeoutMs, kiem: [...] }`, mỗi phép của khoá thành kiểm riêng:
  `sach {tep}` · `phai-loi {tep, dong, ma: [mã, mã thay thế…]}` (mỗi dòng `// expect TSxxxx`) · `khong-loi-la {tep}` · `co-ma {ma}` / `chi-ma {ma}`
  (đề "đọc lỗi") · `chay {lenh, ra?}` · `cam {mau}`. Tệp người học = editor trừ `coDinh` (máy chấm luôn dùng bản gốc của đề).
- Chạy: worker biên dịch (TypeScript 6.0.3 + `lib-ts.json`: lib.es2024.full + @types/node 22.20.5 + undici-types, đúng bộ tsc của khoá nạp)
  sống suốt phiên; mã người học chạy trong worker NHẸ mới cho mỗi lệnh (`transpileModule` ⇒ CommonJS, bộ nạp module đường tương đối có
  đuôi .ts, shim `node:test` + `node:assert/strict`), trang giữ giờ thật ⇒ vòng lặp vô hạn chỉ giết worker chạy. Cú pháp Node strip-only
  từ chối (enum, namespace có mã, tham số thuộc tính, `import =`, `export =`) ⇒ tệp ném ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX như Node.
- Tải LƯỜI: chỉ khi mở một đề `ts` (`moTruocTs`) — typescript.js 8,9 MB (gzip 1,6 MB) + lib-ts.json 3,1 MB (gzip 0,44 MB; chú thích JSDoc đã bỏ, giữ `///` + giấy phép `/*!`) ở
  `frontend/public/vendor/typescript-6.0.3/` (dựng/kiểm: `node scripts/codelab-ts-vendor.mjs [--kiem]`, ghim băm sha512 từng gói).
  nginx `location ^~ /vendor/`: cache 1 năm (đường có số phiên bản) + CORS `*` (app desktop tải bằng fetch rồi đưa vào worker hộp cát).
- TS 6 ↔ TS 7: 47/48 đề cùng kết quả; `ts-cl-1-2-d` kiem/sai.ts:6 (7: TS2739, 6: TS2345) ⇒ `MA_THEM_TS6` trong `_chung.mjs` nhận cả hai.
  01/11/2026 (thêm Chương 3–4, 26 module / 78 đề): `codelab-ts-doi-chieu.mjs` 1813/1813 kiểm khớp tsc 7.0.2 + Node 22; Chromium web + app 78/78 (437/437 kiểm lời giải).
  Đối chiếu TỪNG KIỂM với tsc 7.0.2 + Node 22 thật trên lời giải, khởi đầu và mọi sai mẫu: `node scripts/codelab-ts-doi-chieu.mjs <labflow-ts đã npm ci>`.
- Bộ xuất (`codelab-xuat-de.mjs`) chạy máy chấm trong Node (`scripts/codelab-ts-node.mjs`, cùng mã + cùng tệp vendor): lời giải đạt hết,
  khởi đầu trượt ≥ 1, MỖI `saiMau` trượt ≥ 1 — "Lỗi hay gặp" viết từ chính sai mẫu + các kiểm đã bắt nó. Test: `npx tsx --test frontend/src/components/code-lab/cham/ts.test.ts`.
- Không đổi CSP web (`worker-src 'self' blob:`, `script-src 'self'` ⇒ worker blob `importScripts` tệp cùng nguồn). App desktop: CSP không đổi;
  cần PHÁT HÀNH app mới để có mã máy chấm `ts` (app cũ coi loại lạ là chưa chấm được).

## 4. Lệnh

```bash
# 1. xuất JSON (kiểm trường: ≥1 ví dụ, ≥2 gợi ý, ≥2 lỗi hay gặp, ≥3 kiểm, nhóm thang điểm khớp…)
node scripts/codelab-xuat-de.mjs --track fer202-practice [--chi <module>]
# 2. CHẤM THẬT bằng Chromium dưới CSP của web: lời giải đạt 100% · code khởi đầu trượt ≥ 1  (BẮT BUỘC xanh)
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track fer202-practice [--chi <module>] [--chi-tiet]
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track fer202-practice --app     # giả lập CSP app desktop
# 3. nạp (máy chủ: trong container backend, sau deploy). Track mới tạo trước bằng create-track.
node scripts/codelab-create-track.mjs --file content/codelab/<track>/_track.json --apply
node scripts/codelab-seed-authored.mjs --dir content/codelab/<track> --apply --update   # --update: sửa tại chỗ, GIỮ tiến độ/lượt nộp
```

Web Foundations: `node scripts/codelab-kiem-de-web.mjs --xuat` (jsdom) rồi cũng chạy bước 2.

## 4b. Ví dụ và chữ trong đề phải đúng (24/12/2026)

- Kịch bản xuất và nạp đề **từ chối** đề còn lời người đang nghĩ dở ("Wait, let me recalculate", "Hmm", "à không…") hoặc có số trong
  Giải thích không khớp phép tính, không khớp đầu ra (`loiChuCuaDe` ở `scripts/lib/codelab-so-vi-du.mjs`). Bị chặn thì viết lại câu.
- Rà ví dụ bằng lời giải thật: `npx tsx scripts/codelab-ra-vi-du.mjs --track <track>`.
- Đề chỉ có trong CSDL (repo không có nguồn): sửa qua `_sua-vi-du.json`, đáp án tính bằng mã ở `scripts/codelab-giai/`.
  Đọc cả gợi ý và mã mẫu trước khi sửa: chúng cho biết lời giải hiểu đề thế nào. Vẫn không chắc thì viết sẵn, đặt `cho="lý do"`
  và ghi vào `_de-mau-thuan.json`; script vá sẽ bỏ qua cho tới khi có người quyết.

## 3f. Máy chấm Python thuần (`loai: 'py'`, 23/12/2026)

Mã: `frontend/src/components/code-lab/cham/` — `pyHarness.mjs` (harness Python, lược đồ kiểm ở đầu tệp) · `chamPy.ts` · worker + nút Dừng +
khoá mạng dùng chung với đề đa ngôn ngữ ở `chamPython.ts`. App desktop chạy bằng `desktop/src/renderer/public/hop-cat-python.js` + Pyodide đi kèm.
Mẫu đề: `python-practice/nguon/_py.mjs` (`ham` · `ct` · `doan`).

- Kiểm: `goi` (biểu thức, `truoc`, `nem`, `chua`, `inRa`, `saiSo`) · `chay` (cả chương trình: `nhap`, `doiSo`, `module`, `tepThem`, `ghi`, `maThoat`, `loiChua`) · `ma` (`phai` / `cam`: `call:eval`, `node:Global`…).
- `mongDoi` KHÔNG viết tay: `CODELAB_PY=<python 3.13+> node scripts/codelab-xuat-de.mjs --track python-practice` chạy lời giải bằng CPython thật. Ghi thêm `mong` ở vài ca để có phép kiểm độc lập với lời giải.
- `py: { sai, dung }` của đề: bài sai mẫu phải trượt, bài đúng viết kiểu khác phải đạt hết; không ghi vào JSON.
- `tests.goi: ['pydantic']`: gói có sẵn trong Pyodide. App chỉ có những wheel nằm trong `desktop/src/renderer/public/pyodide/` ⇒ thêm gói mới thì chạy `node scripts/tai-goi-python.mjs <gói>` trong `desktop/`.

## 3g. Đề Java nhiều tệp, đọc bàn phím, so chữ in ra (`loai: 'java'`, 30/12/2026)

- Vẫn soạn `manual` theo khuôn `cham.mjs` của `pro192-practice`, `csd201-practice`. Bộ nào có `_thu-cong.json` thì `codelab-xuat-de.mjs` tự gắn phần chấm máy cho đề đủ điều kiện
  (một phiên chạy, không captcha, không in ngày hôm nay, `src/` chỉ có `.java`, có ít nhất một ca mẫu); đề còn lại phải ghi id và lý do vào tệp đó.
- Bộ mới: `node scripts/kiem-java-vao-ra.mjs --bo <tên bộ>` để đo, thêm `--ghi` để bật. Code khởi đầu đã qua hết thì lệnh báo đỏ: thêm ca ẩn hoặc giữ tự chạy.
- Chi tiết, giới hạn, cách phát hành: `docs/may-cham-java.md` mục 1b.
