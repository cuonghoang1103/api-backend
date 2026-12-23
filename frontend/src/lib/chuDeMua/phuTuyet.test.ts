/** npx tsx --test frontend/src/lib/chuDeMua/phuTuyet.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { MAN_TAT, MAN_YEN } from './logic';
import { MAN_PHU, PHU_TU_HOI_THOAI, duocPhu, duocPhuTrang, mucPhu } from './phuTuyet';

const thu = (m: string) => m.replace(/\*/g, 'abc');
it('không bao giờ phủ kín: bài học, sách, giáo trình, phòng thi, Code Lab, CT Work, tiền, đăng nhập, bài viết', () => {
  for (const m of [...MAN_YEN, ...MAN_TAT]) for (const d of ['', '/x', '/x/y']) assert.equal(duocPhuTrang(thu(m) + d), false, thu(m) + d);
  for (const p of ['/courses/java-core', '/courses/java-core/learn', '/courses/a/giao-trinh/1', '/academy/courses/x/learn', '/books', '/books/1', '/exam/MAE101', '/exam/2', '/exam/phong/3', '/exam/attempt/4', '/code-lab/java', '/work/a/b', '/checkout', '/cart', '/payment/return', '/pro', '/wallet', '/shop', '/my-orders', '/login', '/register', '/forgot-password', '/verify-otp', '/dang-nhap-app', '/tech-trends/bai', '/blog/bai', '/roadmap/fde', '/language/en', '/language/ja/dekiru/1', '/notes', '/admin', '/messages', '/hoc-tap', '/os-lab', '/feed/video', '/music/now-playing', '/music/khong-gian', '/xyz-moi']) assert.equal(duocPhuTrang(p), false, p);
});
it('được phủ ở trang vào và danh sách; dấu gạch cuối không đổi kết quả', () => { for (const p of ['/', '/exam', '/chat', '/courses', '/roadmap', '/feed', '/music', '/profile/9', '/profile/9/v2', '/courses/']) assert.equal(duocPhuTrang(p), true, p); assert.equal(MAN_PHU.some((m) => /learn|exam\/|books|work|pay|login|code-lab/.test(m)), false); });
it('đang phát, đang gõ, AI đang trả lời hoặc có hộp thoại thì không phủ', () => {
  const o = { duongDan: '/chat', dangPhat: false, dangGo: false, aiDangTraLoi: false, coHopThoai: false }; assert.equal(duocPhu(o), true);
  for (const k of ['dangPhat', 'dangGo', 'aiDangTraLoi', 'coHopThoai'] as const) assert.equal(duocPhu({ ...o, [k]: true }), false, k); assert.equal(duocPhu({ ...o, duongDan: '/exam/2' }), false);
});
it('bắt đầu ở giây 60, kín ở giây 180; đang trò chuyện thì từ phút thứ năm', () => { assert.equal(mucPhu(59), 0); assert.equal(mucPhu(60), 0); assert.ok(mucPhu(120) > 0.45 && mucPhu(120) < 0.55); assert.equal(mucPhu(180), 1); assert.equal(mucPhu(9999), 1); assert.equal(mucPhu(200, PHU_TU_HOI_THOAI), 0); assert.equal(mucPhu(420, PHU_TU_HOI_THOAI), 1); });
it('lớp phủ không chặn chuột, bộ nghe đều thụ động và không ai gọi preventDefault', () => {
  const doc = (f: string) => readFileSync(new URL(`../../components/chuDeMua/v2/${f}`, import.meta.url), 'utf8'), ma = doc('dieuKhien.ts');
  assert.match(doc('muaV2.module.css'), /\.goc \{[^}]*pointer-events: none/); assert.doesNotMatch(ma + doc('phuKinh.ts'), /preventDefault|stopPropagation|setPointerCapture/); assert.doesNotMatch(ma, /passive: false/); assert.doesNotMatch(doc('muaV2.module.css').match(/\.nhac \{[^}]*\}/)![0], /pointer-events: auto/);
});
