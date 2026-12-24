/** Triệu chứng người học tả ⇒ đúng khái niệm; câu thường không bị hiểu là triệu chứng. THUẦN. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tachTu } from './bm25.js';
import { trieuChung, TRIEU_CHUNG } from './trieuChung.js';

const CAU: Array<[string, RegExp]> = [
  ['port 5432 đang được dùng thì làm sao', /EADDRINUSE/], ['Error: address already in use :::8080', /EADDRINUSE/], ['server đầy ổ đĩa rồi', /đầy đĩa/], ['app chạy một lúc là exit code 137', /137/], ['node cứ ăn RAM tăng dần mãi', /rò rỉ/],
  ['container vừa chạy đã thoát', /container/], ['my container keeps crashing', /container/], ['image docker nặng 1.5GB', /image/], ['xoá container là mất sạch dữ liệu', /mất dữ liệu/], ['pod bị CrashLoopBackOff hoài', /pod/], ['nginx trả 502', /502/],
  ['ssh vào vps báo permission denied', /quyền|SSH/], ['trang báo không an toàn trên https', /HTTPS/], ['mỗi lần deploy là web bị gián đoạn', /gián đoạn/], ['trên máy em chạy được mà lên server thì lỗi', /máy mình/],
  ['mở danh sách mà gọi sql 200 lần', /N\+1/], ['câu select chạy mất 12 giây', /chậm/], ['hai người dùng đặt trùng một ghế', /race/], ['bấm gửi hai lần tạo ra 2 đơn', /idempotency/], ['customer was charged twice', /idempotency/], ['lỡ tay xoá hết bảng users', /sao lưu/],
  ['git reset --hard xong mất code', /cứu commit/], ['lỡ commit nhầm file, sửa sao', /hoàn tác/], ['lỡ push api key lên github', /khoá bí mật/], ['pull về bị conflict', /xung đột/], ['reload trang là bị đăng xuất', /mất đăng nhập/], ['useEffect chạy liên tục không dừng', /vẽ lại/],
  ['blocked by CORS policy', /CORS/], ['css không nhận dù viết đúng', /CSS/], ['lên điện thoại thì vỡ layout', /màn hình nhỏ/], ['trang web load chậm quá', /tải chậm/], ['cache vẫn hiện dữ liệu cũ', /cache/], ['bị dò mật khẩu liên tục', /dội/], ['gửi mail toàn vào spam', /spam/],
  ['0.1 + 0.2 ra 0.30000000000000004', /số thực/], ['Cannot read properties of undefined', /rỗng/], ['chữ tiếng Việt lưu vào db bị lỗi thành dấu hỏi', /mã hoá/], ['giờ hiển thị lệch 7 tiếng', /múi/], ['test lúc xanh lúc đỏ', /test/], ['không biết lỗi ở đâu để sửa', /gỡ lỗi/],
];
test('mỗi triệu chứng ra đúng khái niệm', () => { for (const [c, re] of CAU) assert.ok(trieuChung(c).some((x) => re.test(x.ten)), `${c} ⇒ ${trieuChung(c).map((x) => x.ten).join('; ')}`); });
test('25 cách tả của người mới đều nhận ra', () => { for (const c of ['fetch xong console.log ra undefined dù đã await','npm install báo lỗi ERESOLVE','vòng lặp for có setTimeout in ra toàn số cuối','copy object ra mà sửa bản mới thì bản gốc cũng đổi','so sánh hai chuỗi giống nhau bằng == ra false trong java','xoá phần tử của list trong lúc duyệt bị lỗi','đăng nhập rồi mà gọi api vẫn 401','đổi id trên url là xem được đơn người khác','gõ dấu nháy vào ô tìm kiếm là lỗi sql','người ta gõ <script> vào bình luận nó chạy luôn','cpu server lên 100% hoài','một service chết kéo cả hệ thống theo','train đúng 99% mà test sai bét','chatbot của mình hay bịa','bấm gửi form cái trang tải lại','trên máy chủ thì vào được mà ngoài không vào được cổng 3000','terraform báo state lock','pipeline chạy 25 phút lâu quá','sửa một chỗ là hỏng chỗ khác','cái hàm dài 600 dòng','đệ quy chạy mãi không dừng','bảng 50 nghìn dòng cuộn giật','process.env trên server bị undefined','web lúc vào được lúc không, có 2 server','kafka bị lặp message']) assert.ok(trieuChung(c).length, c); });
test('câu thường không bị gán triệu chứng', () => {
  for (const c of ['docker là gì', 'học react mất bao lâu', 'cách cài git trên mac', 'gói pro bao nhiêu tiền', 'viết hàm đảo ngược chuỗi', 'useState khác useRef thế nào', 'web có khoá java không', 'chào bạn', 'dịch giúp mình đoạn này sang tiếng anh', 'mình bị trượt môn CSD201 rồi', 'what is a branch in git', 'xem điểm thi ở đâu']) assert.deepEqual(trieuChung(c), [], c);
});
test('mỗi khái niệm có ít nhất một bài thật mang tên đó', async (t) => {
  const thu = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../content/courses'); if (!fs.existsSync(thu)) { t.skip('cây thưa, không có content/'); return; }
  const bai: Array<Set<string>> = []; for (const f of fs.readdirSync(thu).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) for (const s of (await import(pathToFileURL(path.join(thu, f)).href)).default.sections ?? []) for (const l of s.lessons) bai.push(new Set(tachTu(`${l.title} ${s.title}`))); // cùng cách tách từ với chỉ mục: useDebounce ra "debounce"
  for (const x of TRIEU_CHUNG) assert.ok(bai.some((b) => x.tim.some((c) => tachTu(c, false).every((w) => b.has(w)))), x.ten);
});
