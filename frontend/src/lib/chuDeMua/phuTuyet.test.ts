/** npx tsx --test frontend/src/lib/chuDeMua/phuTuyet.test.ts */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { it } from 'node:test';
import { MAN_TAT, MAN_YEN } from './logic';
import { MAN_PHU, PHU_TU_HOI_THOAI, duocPhu, duocPhuTrang, mucPhu } from './phuTuyet';

const thu = (m: string) => m.replace(/\*/g, 'abc');
it('tuyết không mọc cao ở: bài học, sách, giáo trình, phòng thi, Code Lab, CT Work, tiền, đăng nhập, bài viết', () => {
  for (const m of [...MAN_YEN, ...MAN_TAT]) for (const d of ['', '/x', '/x/y']) assert.equal(duocPhuTrang(thu(m) + d), false, thu(m) + d);
  for (const p of ['/courses/java-core', '/courses/java-core/learn', '/courses/a/giao-trinh/1', '/academy/courses/x/learn', '/books', '/books/1', '/exam/MAE101', '/exam/2', '/exam/phong/3', '/exam/attempt/4', '/code-lab/java', '/work/a/b', '/checkout', '/cart', '/payment/return', '/pro', '/wallet', '/shop', '/my-orders', '/login', '/register', '/forgot-password', '/verify-otp', '/dang-nhap-app', '/tech-trends/bai', '/blog/bai', '/roadmap/fde', '/language/en', '/language/ja/dekiru/1', '/notes', '/admin', '/messages', '/hoc-tap', '/os-lab', '/feed/video', '/music/now-playing', '/music/khong-gian', '/xyz-moi']) assert.equal(duocPhuTrang(p), false, p);
});
it('được phủ ở trang vào và danh sách; dấu gạch cuối không đổi kết quả', () => { for (const p of ['/', '/exam', '/chat', '/courses', '/roadmap', '/feed', '/music', '/profile/9', '/profile/9/v2', '/courses/']) assert.equal(duocPhuTrang(p), true, p); assert.equal(MAN_PHU.some((m) => /learn|exam\/|books|work|pay|login|code-lab/.test(m)), false); });
it('đang phát, đang gõ, AI đang trả lời hoặc có hộp thoại thì không phủ', () => {
  const o = { duongDan: '/chat', dangPhat: false, dangGo: false, aiDangTraLoi: false, coHopThoai: false }; assert.equal(duocPhu(o), true);
  for (const k of ['dangPhat', 'dangGo', 'aiDangTraLoi', 'coHopThoai'] as const) assert.equal(duocPhu({ ...o, [k]: true }), false, k); assert.equal(duocPhu({ ...o, duongDan: '/exam/2' }), false);
});
it('mọc từ giây 45, cao nhất ở phút thứ tư; đang trò chuyện thì từ phút thứ năm', () => { assert.equal(mucPhu(45), 0); assert.ok(mucPhu(142) > 0.45 && mucPhu(142) < 0.55); assert.equal(mucPhu(240), 1); assert.equal(mucPhu(9999), 1); assert.equal(mucPhu(200, PHU_TU_HOI_THOAI), 0); });
it('lớp tuyết không chặn chuột, không phủ kín, đứng yên thì không có vòng lặp nào chạy', () => {
  const doc = (f: string) => readFileSync(new URL(`../../components/chuDeMua/v2/${f}`, import.meta.url), 'utf8'), ma = doc('dieuKhien.ts'), css = doc('muaV2.module.css');
  assert.match(css, /\.goc \{[^}]*pointer-events: none/); assert.match(ma, /pointer-events:none/); assert.doesNotMatch(ma, /preventDefault|stopPropagation|setPointerCapture|passive: false/);
  assert.match(ma, /h \* 0\.1/, 'lớp ở đáy tối đa 10% màn'); assert.equal(existsSync(new URL('../../components/chuDeMua/v2/phuKinh.ts', import.meta.url)), false);
  assert.match(ma, /if \(con \|\|[^)]*\) raf = requestAnimationFrame\(vong\); else truoc = 0;/); assert.doesNotMatch(doc('tuyetRoi.ts'), /requestAnimationFrame|setInterval/); assert.doesNotMatch(css, /filter:|backdrop-filter/);
});
it('không CSS nào đặt :has() ở html, :root hoặc body: mỗi lần trang thêm bớt nút là tính lại kiểu cả trang (2.500 phần tử ở trang chủ), cuộn giật; dùng useLopHtml', () => {
  const goc = new URL('../../', import.meta.url).pathname; const xau: string[] = []; for (const f of readdirSync(goc, { recursive: true }) as string[]) if (f.endsWith('.css')) for (const m of readFileSync(goc + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[\s,{}()])(?:html|:root|body)[\w.\-]*\)?:has\(/g)) xau.push(`${f}: ${m[0].trim()}`); assert.deepEqual(xau, []);
  const css = readFileSync(new URL('../../app/ui-v2.css', import.meta.url), 'utf8') + readFileSync(new URL('../../app/globals.css', import.meta.url), 'utf8'); assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /(html|:root)[^,{}]*:has\([^)]*\)\s*(::|\s\*|\s::)/);
});
it('đang cuộn thì cả lớp mùa đứng yên: bông rơi gỡ khỏi khung hình, xe tuần lộc dừng', () => {
  const lop = readFileSync(new URL('../../components/chuDeMua/v2/LopMuaV2.tsx', import.meta.url), 'utf8'), css = readFileSync(new URL('../../components/chuDeMua/v2/muaV2.module.css', import.meta.url), 'utf8');
  assert.match(lop, /setAttribute\('data-cuon', ''\)/); assert.match(lop, /removeAttribute\('data-cuon'\)/); assert.match(css, /\.goc\[data-cuon\] \.xe, \.goc\[data-cuon\] \.xeHinh \{ animation-play-state: paused; \}/);
});
