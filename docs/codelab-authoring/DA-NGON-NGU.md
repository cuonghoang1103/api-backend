# Code Lab — đề ĐA NGÔN NGỮ (JS · Java · Python) — spec cho người soạn đề (07/12/2026)

Đề thuật toán viết bằng `bai()` (content/codelab/dsa-interview-practice/nguon/_dsa.mjs) khai thêm **một trường `kieu`** là
chấm được cả **Java** và **Python** như LeetCode, KHÔNG phải viết thêm kiểm nào: bộ dựng tự sinh code khởi đầu Java/Python
và bộ kiểm dạng dữ liệu từ chính các kiểm JS hiện có (kết quả mong đợi vẫn tính bằng lời giải JS).

```js
const D2 = bai({
  ten: 'Voucher pairs…', kho: 'MEDIUM', phut: 15,
  ham: 'countPairs', kieu: '(int[] prices, int target) -> long',   // ← thêm dòng này
  …
});
```

## 1. Cú pháp `kieu`

`'(<kiểu> <tên>, <kiểu> <tên>, …) -> <kiểu ra>'` — tên tham số tuỳ chọn (bỏ thì lấy tên trong `function ham(…)` của `dau`).
Bắt buộc có `ham`. Tên tham số không được là từ khoá Java/Python (`from`, `in`, `class`, `is`, `lambda`, `int`…) — đặt tên
khác ngay trong `kieu`: `'(int[][] routes, int source, int target) -> int'`.

## 2. Từ vựng kiểu — GIỮ ĐÚNG TÊN

| `kieu` | Java | Python | dữ liệu JSON |
|---|---|---|---|
| `int` | `int` | `int` | số nguyên 32 bit (vượt ⇒ lỗi lúc dựng: đổi sang `long`) |
| `long` | `long` | `int` | số nguyên ≤ 2⁵³ |
| `double` | `double` | `float` | số thực (so với sai số, xem §4) |
| `bool` | `boolean` | `bool` | `true/false` |
| `string` | `String` | `str` | chuỗi |
| `int[]` `long[]` `bool[]` `string[]` | `int[]` `long[]` `boolean[]` `String[]` | `List[int]` … | mảng (phần tử KHÔNG null) |
| `int[][]` `string[][]` | `int[][]` `String[][]` | `List[List[int]]` … | mảng mảng |
| `ListNode` | `ListNode` (val int, next) | `Optional[ListNode]` | mảng giá trị; `null` ⇔ `[]` |
| `TreeNode` | `TreeNode` (val int, left, right) | `Optional[TreeNode]` | mảng theo tầng kiểu LeetCode (`null` = trống, bỏ null cuối); `null` ⇔ `[]` |

Hậu tố `?` = có thể null (`int?` ⇒ Java `Integer`, Python `Optional[int]`). ListNode/TreeNode luôn có thể null.
`ListNode`/`TreeNode` chỉ mang **giá trị số nguyên** (như LeetCode). Lớp do máy chấm cung cấp — người học không khai lại.

**Không biểu diễn được (bỏ `kieu`, đề vẫn chấm JS bình thường):** tham số/kết quả là object (`{ id, score }`), hàm không
trả gì (sửa tại chỗ), danh sách/cây mang chuỗi, mảng có phần tử null, mảng 3 chiều, mảng các ListNode, kiểm so **danh
tính** nút (`p[0] === h`).

## 3. Bộ dựng làm gì (để biết vì sao một `kieu` bị từ chối)

Với MỖI kiểm (`cases` + `perf`), `_da-ngon.mjs › dungDaNgon()`:
1. chạy `goi` của kiểm với một hàm "bắt" thay cho hàm người học ⇒ lấy tham số THẬT của mọi lời gọi, đổi sang dữ liệu theo
   `kieu` (sai kiểu ⇒ lỗi: "kiểu int: vượt int 32 bit…");
2. chạy lời giải JS trên đúng tham số đó (qua JSON — như Java/Python nhận) ⇒ kết quả dạng dữ liệu (sai kiểu ra ⇒ lỗi);
3. **vòng tròn**: chạy lại `goi`, lời gọi thứ n trả về kết quả n (qua JSON) ⇒ phải ra lại đúng `mongDoi`.
   - Kiểm thường, gọi hàm đúng 1 lần ⇒ `du: { args, mong }` (dữ liệu, ≤ 20 000 ký tự). Lệch vòng tròn ⇒ chỉ cảnh báo
     (`⚠` khi `DSA_IN=1`): bản dữ liệu so giá trị trả về trên cùng đầu vào.
   - Kiểm hiệu năng hoặc gọi hàm nhiều lần ⇒ `du: { sinh: 1 }`: KHÔNG chép dữ liệu (vài MB); lúc chấm, máy chấm chạy lại
     `goi` (mã của đề) để sinh tham số, đưa cho Java/Python, rồi chạy `goi` lần nữa với kết quả của người học để ra bản tóm
     tắt so với `mongDoi`. Lệch vòng tròn ⇒ LỖI (đầu vào lời gọi sau phụ thuộc kết quả lời gọi trước — không hỗ trợ).
     Tổng tham số một kiểm ≤ 24 triệu ký tự JSON (vd 20 000 truy vấn trên cùng cây 200 000 nút ⇒ vượt ⇒ bỏ `kieu`).

Đầu ra trong `tests` (đi thẳng vào `tests_json`, máy chủ giữ nguyên):
`daNgon: { phienBan: 1, ham, kieu, ngon: ['java','python'], khoiDau: { java, python } }` + `kiem[].du`.

Gợi ý kiểu tự động cho đề có sẵn: `node content/codelab/dsa-interview-practice/nguon/_de-xuat-kieu.mjs` (int/long đoán
theo giá trị đã thấy — đề nói "có thể vượt 2³¹" thì tự đổi sang `long`).

## 4. Chấm & so sánh — cùng luật máy chấm JS

- Mảng so **theo thứ tự**, object không kể thứ tự khoá, số **chính xác** — trừ khi kiểm có `saiSo` (tuyệt đối, như JS).
- Kiểu ra có `double` mà kiểm không khai `saiSo`: |nhận − mong| ≤ 1e-6 · max(1, |mong|).
- Kiểm hiệu năng: so bản tóm tắt bằng đúng `bangSau` của máy chấm JS.
- Kiểm ẩn: không trả "nhận/mong đợi" về trình duyệt.
- Trần giờ mỗi kiểm: JS 4 s (trình duyệt) · **Java 4 s** (không tính khởi động JVM/biên dịch) · **Python 12 s** (Pyodide
  chậm hơn CPython ~1,5–2×, CPython chậm hơn V8 hàng chục lần — kiểm hiệu năng của đề cách O(n²) cả trăm lần nên vẫn bắt được).

## 5. Ai chấm ở đâu

| Ngôn ngữ | Chạy ở | Toàn vẹn |
|---|---|---|
| JS | Web Worker trong trình duyệt (như cũ) | trình duyệt báo kết quả |
| Python | Pyodide trong Web Worker (`chamPython.ts`, tải lười từ CDN jsDelivr ~10 MB, lần sau trình duyệt giữ) | trình duyệt báo kết quả |
| Java | **máy chấm ở máy nhà** (`may-cham/`, container docker ấm: không mạng, chỉ đọc, 768 MB, 1 CPU, nobody) qua `POST /api/v1/code-lab/exercises/:id/cham-may-chu` | máy chủ ký HMAC — kết quả lưu là kết quả thật |

Lõi dùng chung: `frontend/src/components/code-lab/cham/daNgon.mjs` (kiểu, chuyển đổi, code khởi đầu, harness, so sánh) —
test: `npx tsx --test frontend/src/components/code-lab/cham/daNgon.test.ts`. Máy chấm Java + kế hoạch nối VPS:
`docs/may-cham-java.md`.

## 6. Checklist khi thêm `kieu`

1. `ham` + `kieu` trong `bai({...})`.
2. `DSA_IN=1 node scripts/codelab-xuat-de.mjs --track dsa-interview-practice --chi <module>` — có dòng
   `· đa ngôn ngữ (…) -> …`, không lỗi; đọc các dòng `⚠` nếu có.
3. Không sửa tay `du`/`daNgon` trong JSON (sinh ra).
