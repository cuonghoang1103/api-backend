# pro192-practice — tiến độ & cách làm tiếp (01/11/2026)

Bộ luyện Code Lab của PRO192 (Academy `object-oriented-programming`). Quyết định của chủ web 01/11: **web không chấm** —
mỗi đề tải về một thư mục, người học làm trên máy với JDK của mình, chạy `node cham.mjs`, đạt hết thì bấm
"Tự đánh dấu đã giải" (`tests.loai = 'manual'` + `chayTaiMay`, như 23 đề manual của testing-practice).

## Đã xong (đã commit)

| Chương | Module (slug = slug bài học) | Đề |
|---|---|---|
| 1 | `pro192-1-1-tu-duy-oo` 3 · `pro192-1-2-cu-phap-java` 4 · `pro192-on-ch1` 5 · `pro192-lab-1-danh-muc-sach` 1 | 13 |
| 2 | `pro192-2-1-lop-doi-tuong` 4 · `pro192-on-ch2` 4 · `pro192-lab-2-sach-va-thanh-vien` 1 | 9 |
| 3 | `pro192-3-1-dong-goi` 3 · `pro192-on-ch3` 4 · `pro192-lab-3-dong-goi-va-luat-du-lieu` 1 | 8 |
| 4 | `pro192-4-1-ke-thua` 3 · `pro192-4-2-da-hinh` 3 · `pro192-on-ch4` 4 · `pro192-lab-4-ke-thua-va-da-hinh` 1 | 11 |
| 5 | `pro192-5-1-abstract-interface` 4 · `pro192-on-ch5` 4 · `pro192-lab-5-truu-tuong-va-interface` 1 | 9 |
| 6 | `pro192-6-1-ngoai-le` 4 · `pro192-on-ch6` 4 · `pro192-lab-6-ngoai-le-muon-tra` 1 | 9 |
| 7 | `pro192-7-1-mang-doi-tuong` 3 · `pro192-on-ch7` 4 · `pro192-lab-7-danh-sach-doi-tuong` 1 | 8 |
| 8 | `pro192-8-1-collections` 4 · `pro192-on-ch8` 4 · `pro192-lab-8-collections` 1 | 9 |
| 9 | `pro192-9-1-file-io` 4 · `pro192-on-ch9` 4 · `pro192-lab-9-luu-tep` 1 | 9 |
| 🎓 LAB211 | `pro192-lab211-cach-qua-review` 4 (khung Note từ TODO + 3 đề "sửa lỗi thầy bắt": lỗi thường gặp, service giữ repo, Java 8) · `-p0011-change-base-number` 1 · `-p0021-student-management` 1 · `-p0056-worker-management` 1 · `-p0070-ebank-login` 1 · `-p0071-task-management` 1 · `-p0073-handy-expense` 1 | 10 |
| ⭐ CS (Java 17) | `pro192-cs1-on` 5 (max generic, PECS, sắp 4 khoá, Repo<T,ID>, ẩn danh→lambda) · `cs2` 5 (groupingBy, top 3 từ, toMap gộp, câu 3 PE `java: 8`, Optional) · `cs3` 5 (record kiểm dữ liệu, enum + switch expression, sealed + instanceof pattern, text block, về JDK 8 `release: 8`) · `cs4` 4 (equals/hashCode, bất biến, VAT BigDecimal, builder) · `cs5` 4 (rò HashSet, đệ quy sâu, Integer cache, thứ tự static) · `cs6` 4 (bọc thay kế thừa, tiêm Clock, ngoại lệ có mã, bảng biên `java: 8`) · `cs7` 4 (registry Strategy, LSP Stack, Observer tự huỷ, Template Method) · `cs8` 4 (mất cập nhật, khoá chết, invokeAll, BlockingQueue) | 35 |
| 🏁 Dự án cuối khoá | `pro192-du-an-ct-library` 1 đề lớn (8 TODO DA của starter khoá, 57 tệp, data 200/300/2000, 2 lần chạy; ca 1 = 557 dòng `expected.txt` của khoá + 3 ca ẩn: ngày 22/10, ngày 18/10 + báo cáo trước + cán bộ mới + mở lại, menu sai + mã sai + dời ngày cuối năm) | 1 |
| 🎯 Luyện PE | `pro192-luyen-pe-1` 3 (câu 1: CoffeeShop PE1, Person PE14, Student PE10) · `-2` 3 (câu 2: Cala PE4, Ladder PE11, Professor PE8) · `-3` 3 (câu 3: Ladder PE11, Watch PE8, Wine PE6) · `-4` 2 (câu 4: MyFile PE10, MyString PE4) — đề thật (prompt Exam Room `content/exams/PRO192-PE*.mjs`), lời giải tự viết của khoá, Main = bản thay Main.class | 11 |
| Nâng cao 1 (Java 17, 23/12) | `pro192-n1-1-modern-java` 4 (Box<T>, Pair<A, B>, ba vòng lặp thành ba pipeline, tự viết Pipe<T>) | 4 |
| Nâng cao 2 (23/12) | `pro192-n2-1-solid` 4 (S · O · L · I + D, Java 17) · `pro192-banking` 5 (menu một Scanner, Account, chuyển tiền, khoá đăng nhập, lưu file, Java 8) | 9 |
| **tổng** | 52 module | **155** |

Tên module đánh số chương để mục lục Code Lab nhóm được: 1.x–9.x như cũ, **10.x** LAB211 (10.0 = L.0), **11.x** ⭐ CS, **12.1** dự án,
**13.x** luyện PE, **14.x** Nâng cao 1, **15.x** Nâng cao 2; `frontend/src/lib/codelabToc.ts` có `KHOA_CUA_TRACK['pro192-practice']` + `TEN_CHUONG['pro192-practice']` 1–15.

Đăng ký track: `src/services/codeLab.practice.ts` (`'object-oriented-programming': 'pro192-practice'`; PRACTICE_CATALOG có sẵn dòng PRO192).

### 🎓 LAB211 — cơ chế đã thêm (01/11, đợt 2)

- **Starter rút thân** (`nguon/_rut-than.mjs`, gọi từ `_lay-lab.mjs` khi nguồn chỉ có `solution/`): thân mọi hàm của
  `controller/ service/ repository/`, `utils/Validation|CaptchaUtils|FileUtils` và các hàm nhập của `Main` (giữ `main`,
  `inputChoice`, `inputLine`, mọi constructor) ⇒ `// TODO: <dòng chú thích trên hàm>` + `return <mặc định>` (số 0, false, "", List/Map
  rỗng, còn lại null). Quét Java bằng mặt nạ chú thích/chuỗi. Thêm tên giữ theo bài: `RUT_THEM` trong `_lay-lab.mjs`.
- **Đề "sửa lỗi review"**: `deLab(lab, { id, bay: { thay: [{ tep, tim, thanh }], tepMoi: {} } })` ⇒ khởi đầu = ĐÁP ÁN cài lỗi.
- **Luật thầy T1–T4** (`LUAT_THAY` trong `_chung.mjs`, tự bật cho lab `l211-*`): chỉ view/main in; chỉ main có Scanner; service
  không nhắc tới `*Repository`; Scanner không phải trường static. L2 nay chỉ soát tệp có `Scanner` (Random.nextInt không tính).
- **`release: 8`** cho mọi deLab: cham.mjs biên dịch `--release 8 -Xlint:-options` khi JDK ≥ 9 (bắt `var`, `List.of`…).
- **Ngày hôm nay (P0056)**: `homNay: 'dd/MM/yyyy'` ⇒ cham.mjs thay ngày hôm nay (theo mẫu) trong output bằng chính chữ mẫu,
  cả lúc ghi (`--record`) lẫn lúc so — khớp luôn `expected.txt` của khoá (vốn ghi `dd/MM/yyyy`).
- **Captcha ngẫu nhiên (P0070)**: `captcha: { show: 'Captcha: ([A-Za-z0-9]{5})(?!…)', as: 'XXXXX', prompt: '<lời nhắc nhập captcha>$' }`
  ⇒ ca chạy TƯƠNG TÁC (spawn): gõ input từng dòng, tới dòng có `{CAP1}`/`{CAPMID}`/`{CAP}` thì đợi chương trình đứng ở lời nhắc
  captcha (yên 200 ms; lời nhắc khác thì yên 1,5 s), lấy captcha CUỐI CÙNG đã in rồi điền; khi so che thành `XXXXX` (đúng
  `expected.txt` của khoá). Captcha không đúng 5 chữ/số ⇒ không che ⇒ lệch dòng; ≥ 3 captcha trong một ca mà giống hệt ⇒ trượt
  ("phải sinh mới mỗi lần"). Đột biến đã thử: captcha cố định, nhận chuỗi trống — đều trượt.
- **Tệp không phải .java trong `src/`** (Language_*.properties) được chép vào classpath. Dấu cách cuối giá trị `.properties`
  viết thành `\u0020` lúc vendor (bộ xuất chung cắt khoảng trắng cuối dòng của mọi tệp code — đã làm mất "Account number:  ").
- **Vòng lặp vô tận khi hết input** (Main bắt `catch (Exception)` quanh `nextLine()`): output > 2 MB ⇒ dừng ngay, báo rõ
  (trước đó starter chạy đủ 15 s mỗi ca). `menuThoat` = lựa chọn thoát cho ca `menuRac` (mặc định '0').

## Còn thiếu (làm tiếp theo đúng khuôn)

1. (LAB211 xong — xem trên.) Có thể thêm đề "sửa lỗi review" cho từng bài từ `bay/truoc-khi-sua` của khoá, nhưng các bản đó
   viết lại gần hết (package `constant`, câu chữ khác) nên không hợp làm đề sửa N chỗ.
2. ~~⭐ Chuyên sâu~~ — XONG (35 đề, bảng trên). Ghi chú: `"""` và nội dung chuỗi bị cham.mjs xoá trước khi soát luật ⇒ luật
   không tìm được chữ trong chuỗi (dùng tên hằng, vd `put(STOP)`, hay dấu vết `""` + xuống dòng của text block). Đề đa luồng in
   KẾT QUẢ CUỐI, không in thứ tự xen kẽ; khoá chết: luồng daemon + join(5000) + ThreadMXBean ⇒ in DEADLOCK thay vì treo; 5 lần chạy
   lại lời giải CS.8 đều ALL PASSED. Mô tả gốc (giữ để tra):
   **⭐ Chuyên sâu CS.1–CS.8** — module `pro192-cs1-on` … `pro192-cs8-on` (3–6 đề/bài, Java 17+: đặt `java: 17` trong spec ⇒
   `javac --release 17` và cham.mjs đòi JDK 17). Ý đề + lời giải chạy thật có sẵn ở `gen/src/extra/csN-on.txt` + `gen/java/csN/`.
   Đề đa luồng (CS.8): output phải tất định (join, CountDownLatch, kết quả cuối) — đừng in thứ tự xen kẽ của luồng.
3. ~~🏁 Dự án cuối khoá~~ — XONG. Ghi chú: tệp của ca (data/*.csv) giống nhau giữa các ca nay lưu MỘT lần trong `DE.shared`
   của cham.mjs (ca giữ `filesRef`) — JSON đề 1,27 MB (57 tệp nguồn + data 132 KB ×2 bản tải). Ca ẩn tự viết KHÔNG được có dòng
   trống ở lời nhắc "Ngay lam viec (Enter = hom nay)" (ra ngày thật ⇒ output không tất định) ⇒ không dùng `menuRac` của deLab.
   Đột biến "không ghi members.csv" trượt 3/4 ca.
4. ~~🎯 Luyện PE~~ — XONG 11 đề: `node nguon/_lay-pe.mjs` chép `gen/java/luyen-pe/PeQ*.java` (khúc `[given]`/`[given-if]` = tệp cho
   sẵn, khúc khác = lớp người học, `[cham]` bỏ; chú thích "EN ||| VI" giữ EN) + `.in` (mỗi khối `#` một ca; khối có "own" = ca ẩn) +
   prompt/explanation của đề trong `content/exams/PRO192-PE<n>.mjs` ⇒ `nguon/_pe/*.json`; `dePe(tên)` dựng đề (khởi đầu = bỏ chú
   thích + rút thân mọi hàm/constructor, giữ trường; `release: 8`). Chưa làm: PeQ1Task (đề PE5 một câu 10 điểm input.txt → output.txt,
   cấu trúc khác) và 5 đề PE-ADV.
5. ~~Frontend~~ — XONG (commit riêng, blob dựng từ HEAD + thay đổi của phiên này): `frontend/src/lib/codelabToc.ts` —
   thêm `'pro192-practice': 'object-oriented-programming'` vào `KHOA_CUA_TRACK` (cờ `solved` trên trang bài học) và tên chương vào
   `TEN_CHUONG['pro192-practice']`.
6. Nạp prod (sau deploy, trong container backend): `node scripts/codelab-create-track.mjs --file content/codelab/pro192-practice/_track.json --apply`
   rồi `node scripts/codelab-seed-authored.mjs --dir content/codelab/pro192-practice --apply --update`.

## Khuôn & lệnh

- Bài làm SAI mẫu: `sai: [{ ten, thay: [['Tệp.java', cũ, mới]] }]` trong spec của `deJava` ⇒ `_dung.mjs` bước ⑤ chạy từng bản và đòi máy chấm cho trượt.
- Một module = `nguon/<slug-bài-học>.mjs` → `moDun({ slug, ten: 'N.M …', de: [deJava({...}), …] })` (`_chung.mjs`).
  Đề lab/LAB211: `deLab('<lab>', {…, thay: [[cũ, mới]], menuRac: '<lựa chọn liệt kê>'})` — ca 1 = harness chính thức, thêm
  ca ẩn từ chính input đó với dữ liệu khác + một ca "chọn menu sai đủ kiểu".
- Code: viết LỜI GIẢI, đánh dấu phần người học phải làm bằng `//>> <mã giữ chỗ> ⏎ <dòng 2>` … `//<<` ⇒ khởi đầu tự suy ra
  (hoặc `khoiDau: { 'Tệp.java': … }` cho hẳn tệp khác). Khởi đầu phải BIÊN DỊCH được (trừ đề `khoiDauLoi: true` — "sửa cho biên
  dịch được") và phải TRƯỢT.
- Đề OOP: `main: 'KiemTra', kiem: true, harness: { 'KiemTra.java': … }` — lớp kiểm trong `cham/` dùng `Kiem` (reflection:
  `kieu`, `truong`, `tatCaPrivate`, `phuongThuc`, `tao`, `goi`) để soi cấu trúc mà vẫn biên dịch được với code khởi đầu thiếu hàm.
- Luật mã nguồn: `quyTac: [{ id, en, vi, re, file?, need? }]` (regex trên mã đã bỏ chú thích + nội dung chuỗi); `lab211: true` bật
  L1–L7 (System.exit, chỉ nextLine, khai báo List/Map, catch rỗng, trường private, switch có default, @Override).
- Output mong đợi KHÔNG viết tay: `node content/codelab/pro192-practice/nguon/_dung.mjs [--chi <tiền tố module>]` chạy lời giải
  bằng chính cham.mjs (`--record`) ⇒ `_ket-qua.json`; ghi `_track.json`; gọi `scripts/codelab-xuat-de.mjs`; chạy
  `codelab-kiem-noi-dung`; rồi giải nén JSON đã xuất ra thư mục tạm và chạy `node cham.mjs`: lời giải ALL CHECKS PASSED, khởi đầu
  trượt, `javac --release 8|17` cho cả hai. Lab/LAB211: ca 1 phải trùng `harness/expected.txt` của khoá.
- Văn bản đề: EN + VI; mọi `<` trong chữ đề phải escape (`c('List<String>')` hoặc `&lt;`) — kiem-noi-dung bắt.

- 23/12/2026 (soát độc lập): nới luật soi mã chấm oan, thêm `chuoi` (soi cả chữ trong chuỗi) và `dung` (bài đúng viết kiểu khác phải đạt, bước ⑥ của `_dung.mjs`). Chấm lại cả 155 đề: 155/155 · bài sai 51/51 · bài đúng kiểu khác 21/21.
