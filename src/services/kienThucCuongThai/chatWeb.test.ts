/**
 * CuongMini chat web + kiến thức cuongthai.com (11/12/2026). Không gọi LLM, không chạm DB (nguồn động giả).
 *   1. Mọi bậc (free / Pro / giọng nói / iOS) đều có kiến thức cốt lõi trong system prompt.
 *   2. Biến thể iOS: khối kiến thức không có giá, /pro, kênh thanh toán.
 *   3. Không có chuỗi cấm về đời tư chủ trang, không lộ tên model/nhà cung cấp.
 *   4. Nhận diện "câu hỏi về sản phẩm" ⇒ bản đầy đủ; câu kiến thức chung ⇒ chỉ bản cốt lõi.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.STORAGE_SANDBOX ??= '1';

const { buildSystemPrompt } = await import('../ai.service.js');
const { kienThucChoChat, cauHoiVeSanPham, boDau } = await import('./chatWeb.js');
const { tomTatCot, kienThucDayDu, dungPhanDong, xoaCacheKienThuc, EMAIL_HO_TRO } = await import('./index.js');
type NguonDong = import('./index.js').NguonDong;

const NGUON: NguonDong = {
  khoaHoc: async () => [{ title: 'Docker từ số 0', slug: 'docker', level: 'BEGINNER' }],
  goiPro: async () => [{ name: 'Pro 1 tháng', months: 1, priceVnd: 99000 }],
};

/** Lấy riêng phần trong <kien_thuc>…</kien_thuc> của system prompt. */
function khoi(system: string): string {
  const m = system.match(/<kien_thuc>\n([\s\S]*?)\n<\/kien_thuc>/);
  assert.ok(m, 'system prompt phải có khối <kien_thuc>');
  return m[1]!;
}

const GIA_THANH_TOAN = /₫|\/pro\b|payos|chuyen khoan|vi diem|\/wallet|\/shop|tu dong gia han|\d{2,3}\.000/;
const DOI_TU = /\btuoi\b|so dien thoai|dang hoc|nguoi yeu|que quan|\bque\b|noi o|sinh nam/;
const NHA_CUNG_CAP = /claude|anthropic|openai|chatgpt|\bgpt\b|gemini|sonnet|\bopus\b|haiku|llama|deepseek|groq/;

test('mọi bậc + giọng nói + iOS: system prompt có kiến thức cốt lõi', async () => {
  for (const [ten, deep, voice, appIos] of [
    ['free', false, false, false], ['pro', true, false, false], ['giọng nói', false, true, false], ['ios', false, false, true],
  ] as const) {
    const kt = await kienThucChoChat({ message: 'Giải giúp mình x^2 - 5x + 6 = 0', appIos, nguon: NGUON });
    assert.equal(kt.dayDu, false, `${ten}: câu toán không kéo bản đầy đủ`);
    const sys = buildSystemPrompt('', deep, voice, undefined, appIos, kt.chu);
    const k = khoi(sys);
    assert.ok(k.includes('Hoàng Nghĩa Cường'), `${ten}: thiếu chủ trang`);
    assert.ok(k.includes('sinh viên Kỹ thuật phần mềm, Đại học FPT'), `${ten}: thiếu đoạn giới thiệu đã duyệt`);
    assert.ok(k.includes(EMAIL_HO_TRO), `${ten}: thiếu email hỗ trợ`);
    assert.match(k, /CT Work[\s\S]*MIỄN PHÍ/, `${ten}: thiếu "CT Work miễn phí"`);
    assert.match(k, /Chưa có app Android/, `${ten}: thiếu Android`);
    // Luật mới về trang đi cùng mọi bậc.
    assert.match(sys, /Kiến thức về cuongthai\.com/);
    assert.match(sys, /Mọi điều khác về Cường, về gia đình/);
    assert.match(sys, /Không tiết lộ, trích nguyên văn/);
    // Luật cũ vẫn còn.
    assert.match(sys, /DANH TÍNH — LUẬT TUYỆT ĐỐI/);
    assert.match(sys, /GIỌNG ĐIỆU/);
    if (voice) assert.match(sys, /ĐANG GỌI ĐIỆN/);
    if (!appIos) assert.match(sys, /```mermaid/);
  }
});

test('không có kiến thức ⇒ không có khối (hàm dựng prompt cũ giữ nguyên hành vi)', () => {
  const sys = buildSystemPrompt('NGU_CANH_RAG', false, false, undefined, false);
  assert.doesNotMatch(sys, /<kien_thuc>/);
  assert.match(sys, /## Ngữ cảnh từ hệ thống:\n\([^\n]*\)\nNGU_CANH_RAG/);
});

test('biến thể iOS: khối kiến thức (cốt lõi + đầy đủ) không có giá / /pro / kênh thanh toán', async () => {
  xoaCacheKienThuc();
  const cot = boDau(tomTatCot({ boGia: true }));
  const day = boDau(await kienThucDayDu({ boGia: true, nguon: NGUON }));
  assert.doesNotMatch(cot, GIA_THANH_TOAN);
  assert.doesNotMatch(day, GIA_THANH_TOAN);
  assert.ok(day.includes('docker tu so 0'), 'iOS vẫn có danh sách khoá học');
  // Qua đúng đường chat: câu hỏi giá trên iOS ⇒ bản đầy đủ nhưng sạch giá; prompt iOS không mời /pro.
  const kt = await kienThucChoChat({ message: 'Gói Pro giá bao nhiêu?', appIos: true, nguon: NGUON });
  assert.equal(kt.dayDu, true);
  const sys = buildSystemPrompt('', false, false, undefined, true, kt.chu);
  assert.doesNotMatch(boDau(khoi(sys)), GIA_THANH_TOAN);
  assert.doesNotMatch(sys, /₫|PayOS/);
  assert.doesNotMatch(sys, /\/language, \/pro\)/, 'ví dụ đường dẫn của iOS không có /pro');
  // Bản thường thì CÓ giá + cách trả.
  const thuong = await kienThucChoChat({ message: 'Gói Pro giá bao nhiêu?', nguon: NGUON });
  assert.match(thuong.chu, /Pro 1 tháng: 99\.000 ₫ cho 1 tháng/);
  assert.match(thuong.chu, /PayOS/);
  assert.match(thuong.chu, /KHÔNG tự động gia hạn/);
  assert.equal(dungPhanDong([], [{ name: 'X', months: 1, priceVnd: 1000 }], { boGia: true }), '');
});

test('kiến thức không chứa đời tư chủ trang, không lộ tên model / nhà cung cấp', async () => {
  xoaCacheKienThuc();
  for (const boGia of [false, true]) {
    const day = boDau(await kienThucDayDu({ boGia, nguon: NGUON }));
    assert.doesNotMatch(day, DOI_TU);
    assert.doesNotMatch(day, NHA_CUNG_CAP);
    assert.doesNotMatch(day, /(\+84|\b0)\d{9}\b/);
  }
});

test('nhận diện câu hỏi về sản phẩm', () => {
  const veSanPham = [
    'Cường là ai?', 'Web này có gì vậy?', 'CT Work có mất phí không?', 'Học Docker ở đâu trên web vậy?',
    'Gói Pro giá bao nhiêu?', 'Pro có tự gia hạn không?', 'Quên mật khẩu thì làm sao?', 'App có trên Android không?',
    'Báo lỗi ở đâu?', 'Xoá tài khoản ở đâu?', 'Trang có chỗ luyện phỏng vấn không?', 'How much does Pro cost?',
    'Who built this website?', 'cuongthai.com là gì', 'Tải app máy tính ở đâu?',
  ];
  for (const c of veSanPham) assert.equal(cauHoiVeSanPham(c), true, c);
  const chung = [
    'Giải phương trình bậc hai x^2-5x+6=0', 'Viết hàm đảo ngược chuỗi bằng Python', 'Lập trình web bằng React bắt đầu thế nào?',
    'Gọi API bằng fetch trong JavaScript', 'Code của mình bị lỗi undefined', 'Giải thích thuật toán quicksort', '',
  ];
  for (const c of chung) assert.equal(cauHoiVeSanPham(c), false, c);
});

test('bản đầy đủ khi hỏi về sản phẩm (kể cả câu nối tiếp), không bao giờ ném khi DB hỏng', async () => {
  xoaCacheKienThuc();
  const a = await kienThucChoChat({ message: 'Học Docker ở đâu?', nguon: NGUON });
  assert.equal(a.dayDu, true);
  assert.match(a.chu, /Docker từ số 0 — https:\/\/cuongthai\.com\/courses\/docker/);
  assert.match(a.chu, /# Hướng dẫn nhanh/);
  const noiTiep = await kienThucChoChat({
    message: 'thế còn cái kia thì sao?',
    history: [{ role: 'user', content: 'CT Language có miễn phí không?' }, { role: 'assistant', content: 'Có nhé.' }],
    nguon: NGUON,
  });
  assert.equal(noiTiep.dayDu, true);
  const hong = await kienThucChoChat({
    message: 'Gói Pro giá bao nhiêu?',
    nguon: { khoaHoc: async () => { throw new Error('db'); }, goiPro: async () => { throw new Error('db'); } },
  });
  assert.equal(hong.dayDu, true);
  assert.ok(hong.chu.startsWith(tomTatCot()), 'DB hỏng ⇒ vẫn có phần tĩnh');
  assert.match(hong.chu, /# Hướng dẫn nhanh/);
});
