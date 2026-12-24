/** Khung chat chỉ đọc loại tài liệu công khai. Không CSDL, không mạng, không tải model nhúng. Bản chạy trên CSDL thật: `khoCongKhai.db.test.ts`. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.JWT_SECRET ??= 'gia-gia-gia-gia-gia-gia-gia-gia-1234567890';
globalThis.fetch = (async (u: unknown) => { throw new Error(`Test không được ra mạng: ${String(u)}`); }) as typeof fetch;
const { prisma } = await import('../../config/database.js'); (await import('../course/cheDoQuyen.js')).giuMacDinhChoTest();

const BI_MAT = 'BIMATCUANGUOIKHAC'; const DAP_AN = 'DAPANCAUBAY'; const RIENG = ['maker_kb', 'personal_bio', 'contact', 'education', 'policy', 'custom', 'pricing', 'service', 'loai-moi-chua-khai', 'FAQ', 'khoa-hoc '];
const than = 'Vong lap for chay tung phan tu cua mang va in ra man hinh cho nguoi hoc xem ket qua tung buoc mot. ';
const mau = (documentType: string, content: string, lessonId?: number) => ({ id: 0, content, documentId: 'X', documentType, metadata: lessonId ? { lessonId } : {}, embedding: null, document_id: 'X', document_type: documentType });
const KHO = [
  ...RIENG.map((l) => mau(l, `${BI_MAT} ${l} vong lap`)), mau('faq', 'Cau hoi hay gap: vong lap la gi'), mau('skills', `${BI_MAT} vong lap, hơn 3+ năm kinh nghiệm`), mau('projects', `${BI_MAT} vong lap github.com/cuonghoangdev`),
  mau('khoa-hoc', `[LAB211 · Chuong 1 · Vong lap]\n${than}`, 1), mau('khoa-hoc', `[LAB211 · Chuong 1 · Vong lap]\nLoi giai: ${DAP_AN} la B vi vong lap dung som`, 1),
  mau('khoa-hoc', `[LAB211 · On thi · Chữa trọn đề PE]\n${DAP_AN} ${than}`, 2), mau('khoa-hoc', `[LAB211 · Quiz]\n${DAP_AN} ${than}`, 3), mau('khoa-hoc', `[LAB211 · An]\n${BI_MAT} ${than}`, 4), mau('khoa-hoc', `${BI_MAT} khong ro bai nao vong lap`),
];
const bai = (id: number, title: string, lessonType: string, content: string) => ({ id, title, slug: `b-${id}`, lessonType, content, section: { title: 'Chuong 1', course: { id: 7, semesterId: null, accessType: 'FREE', isFree: true, price: 0 } } });
const BAI = [bai(1, 'Vong lap', 'VIDEO', `<p>${than}</p><details><summary>Lời giải</summary>Loi giai: ${DAP_AN} la B vi vong lap dung som</details>`), bai(2, 'Chữa trọn đề PE', 'VIDEO', `<p>${DAP_AN} ${than}</p>`), bai(3, 'Quiz chuong 1', 'QUIZ', `<p>${DAP_AN} ${than}</p>`)]; // bài 4 chưa xuất bản nên câu tìm không trả về
let tra: unknown[] = [];
for (const [k, v] of Object.entries({
  $queryRaw: async (_c: TemplateStringsArray, ...v: unknown[]) => { tra = v; return KHO; }, // cố tình bỏ qua WHERE: lớp lọc sau vẫn phải chặn
  documentChunk: { findMany: async ({ where }: any) => { assert.ok(where?.documentType, 'không được đọc cả bảng'); return KHO.filter((m) => where.documentType.in.includes(m.documentType)); } },
  lesson: { findMany: async ({ where }: any) => { assert.equal(where.isPublished, true); return BAI.filter((b) => where.id.in.includes(b.id)); } },
})) Object.defineProperty(prisma, k, { value: v, configurable: true });

const { LOAI_CONG_KHAI, loaiDuocTim, soMau } = await import('./khoCongKhai.js'); const { aiService } = await import('../ai.service.js');
const vec = async () => [Array.from({ length: 384 }, () => 0.05)];

test('loại lạ, loại riêng, kiểu dữ liệu lạ đều rơi về danh sách công khai', () => {
  for (const x of [...RIENG, undefined, null, '', 5, ['maker_kb'], { in: ['maker_kb'] }, '%']) assert.deepEqual(loaiDuocTim(x), [...LOAI_CONG_KHAI]);
  for (const x of LOAI_CONG_KHAI) assert.deepEqual(loaiDuocTim(x), [x]);
  for (const x of RIENG) assert.ok(!LOAI_CONG_KHAI.includes(x)); assert.deepEqual([...LOAI_CONG_KHAI].sort(), ['blog', 'faq', 'khoa-hoc', 'projects', 'skills'], 'thêm loại công khai phải có người soát nội dung trước');
  assert.deepEqual([soMau(1e6), soMau(-1), soMau('abc'), soMau(3), soMau(undefined)], [10, 5, 5, 3, 5]);
});

test('đường lùi: không lộ dữ liệu riêng và lời giải, kể cả khi chỉ đích danh loại', async () => {
  for (const l of [undefined, ...RIENG, 'khoa-hoc', 'faq']) for (const cau of ['vong lap', undefined, 'LAB211 dap an cau bay']) {
    const r = await aiService.getRAGContext(l as string | undefined, 500, cau); assert.ok(!r.includes(BI_MAT), `lộ dữ liệu riêng: ${String(l)}`); assert.ok(!r.includes(DAP_AN), `lộ lời giải: ${String(l)}`); assert.ok(r.length > 0);
  }
  assert.match(await aiService.getRAGContext(undefined, 10, 'vong lap'), /Vong lap for chay/);
});

test('đường vector, có và không có mã môn: câu tìm kèm loại, kết quả lạ vẫn bị chặn', async () => {
  for (const cau of ['vong lap', 'LAB211 vong lap']) {
    const r = await (aiService as any).traTheoVector([...LOAI_CONG_KHAI], 10, cau, undefined, vec); const s = JSON.stringify(r);
    assert.ok(!s.includes(BI_MAT) && !s.includes(DAP_AN)); assert.match(s, /Vong lap for chay/); assert.ok(tra.some((x) => x === 'khoa-hoc' || (Array.isArray(x) && !x.includes('maker_kb'))));
  }
});
