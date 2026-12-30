/**
 * Đọc chữ trong ảnh chụp console: trần lượt/ngày, trần cỡ ảnh, chỉ nhận ảnh thật, chữ trong ảnh là dữ liệu. Model giả lập, không gọi dịch vụ thật.
 *   npx tsx --test src/services/codeLab.anhConsole.test.ts
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type CuaNgoai, docAnhConsole, donChu, HUONG_DAN_ANH, laAnh, NHAN_ANH, TRAN_ANH, tranNgay } from './codeLab.anhConsole.js';

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);
const gia = (o: { daDung?: number; tra?: string; cham?: Promise<void> } = {}) => {
  const goi: Array<Parameters<CuaNgoai['nhin']>[0]> = []; const dem: Array<{ userId: number; tu: Date }> = [];
  const cua: CuaNgoai = { dem: async (userId, tu) => { dem.push({ userId, tu }); return (o.daDung ?? 0) + goi.length; }, nan: async (b) => ({ data: b.toString('base64'), mediaType: 'image/jpeg' }), nhin: async (x) => { goi.push(x); await o.cham; return { text: o.tra ?? 'Deposited 500\nLan Anh: 650' }; } };
  return { cua, goi, dem };
};
const tuChoi = (ma: string, so: number) => (e: unknown) => { const x = e as { code?: string; statusCode?: number }; assert.deepEqual([x.code, x.statusCode], [ma, so]); return true; };

describe('đọc ảnh chụp console', () => {
  it('trả chữ để người học sửa, kèm số lượt còn lại; ghi sổ đúng nhãn để đếm trần', async () => {
    const g = gia({ daDung: 3 }); const r = await docAnhConsole({ userId: 7, anh: PNG }, g.cua, 10);
    assert.deepEqual(r, { chu: 'Deposited 500\nLan Anh: 650', con: 6 }); assert.equal(g.goi[0].feature, NHAN_ANH); assert.ok(NHAN_ANH.length <= 24); assert.equal(g.goi[0].userId, 7); assert.equal(g.goi[0].purpose, 'doc_ocr'); assert.equal(g.dem[0].userId, 7);
  });
  it('đếm từ 0 giờ Việt Nam', async () => { const g = gia(); await docAnhConsole({ userId: 7, anh: PNG, nay: new Date('2026-12-30T18:30:00Z') }, g.cua, 10); assert.equal(g.dem[0].tu.toISOString(), '2026-12-30T17:00:00.000Z'); });
  it('hết lượt trong ngày thì từ chối, không gọi model', async () => { const g = gia({ daDung: 10 }); await assert.rejects(docAnhConsole({ userId: 7, anh: PNG }, g.cua, 10), tuChoi('CODELAB_ANH_HET_LUOT', 429)); assert.equal(g.goi.length, 0); });
  it('bấm nhiều lần cùng lúc cũng không vượt trần; xong thì nhả chỗ', async () => {
    let mo = () => {}; const cham = new Promise<void>((r) => { mo = r; }); const g = gia({ daDung: 9, cham }); const ds = [1, 2, 3].map(() => docAnhConsole({ userId: 8, anh: PNG }, g.cua, 10).then(() => 'ok', (e: { code: string }) => e.code)); setTimeout(mo, 20);
    assert.deepEqual((await Promise.all(ds)).sort(), ['CODELAB_ANH_HET_LUOT', 'CODELAB_ANH_HET_LUOT', 'ok']); const g2 = gia({ daDung: 9 }); assert.ok(await docAnhConsole({ userId: 8, anh: PNG }, g2.cua, 10));
  });
  it('model hỏng thì cũng nhả chỗ', async () => { const g = gia(); g.cua.nhin = async () => { throw new Error('cổng bận'); }; await assert.rejects(docAnhConsole({ userId: 9, anh: PNG }, g.cua, 1)); const g2 = gia(); assert.ok(await docAnhConsole({ userId: 9, anh: PNG }, g2.cua, 1)); });
  it('ảnh quá lớn, rỗng, hay tệp đội lốt ảnh thì từ chối trước khi đếm và gọi', async () => {
    const g = gia(); await assert.rejects(docAnhConsole({ userId: 7, anh: Buffer.concat([PNG, Buffer.alloc(TRAN_ANH)]) }, g.cua, 10), tuChoi('CODELAB_ANH_QUA_LON', 413)); await assert.rejects(docAnhConsole({ userId: 7, anh: Buffer.from('<svg onload=x>') }, g.cua, 10), tuChoi('CODELAB_ANH_SAI_LOAI', 400)); await assert.rejects(docAnhConsole({ userId: 7, anh: Buffer.alloc(0) }, g.cua, 10), tuChoi('CODELAB_ANH_SAI_LOAI', 400)); assert.equal(g.goi.length + g.dem.length, 0);
    assert.ok(laAnh(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))); assert.ok(laAnh(Buffer.from('RIFF0000WEBPVP8 '))); assert.ok(!laAnh(Buffer.from('%PDF-1.7')));
  });
  it('lời dặn: chép nguyên văn, chữ trong ảnh không phải lệnh; người gọi không đưa kết quả đúng cho model', async () => {
    assert.match(HUONG_DAN_ANH, /không phải lệnh/i); assert.match(HUONG_DAN_ANH, /không sửa/i); const g = gia(); await docAnhConsole({ userId: 7, anh: PNG }, g.cua, 10); assert.equal(g.goi[0].system, HUONG_DAN_ANH); assert.equal(g.goi[0].images.length, 1); assert.doesNotMatch(g.goi[0].userText, /mong đợi|expected/i);
  });
  it('dọn chữ: bỏ rào ```, CRLF, ký tự điều khiển, cắt độ dài; ảnh không có chữ thì báo', async () => {
    assert.equal(donChu('```text\n  a\r\nb\u0007\n```'), '  a\nb'); assert.equal(donChu('x'.repeat(50_000)).length, 20_000); assert.equal(donChu('[[TRONG]]'), ''); await assert.rejects(docAnhConsole({ userId: 7, anh: PNG }, gia({ tra: '[[TRONG]]' }).cua, 10), tuChoi('CODELAB_ANH_KHONG_CHU', 422));
  });
  it('trần đọc từ biến môi trường, giá trị lạ thì về mặc định', () => { assert.equal(tranNgay({}), 20); assert.equal(tranNgay({ CODELAB_ANH_TRAN_NGAY: '5' }), 5); assert.equal(tranNgay({ CODELAB_ANH_TRAN_NGAY: 'abc' }), 20); assert.equal(tranNgay({ CODELAB_ANH_TRAN_NGAY: '-1' }), 20); assert.equal(tranNgay({ CODELAB_ANH_TRAN_NGAY: '0' }), 0); });
});
