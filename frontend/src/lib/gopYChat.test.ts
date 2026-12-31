import test from 'node:test';
import assert from 'node:assert/strict';
import { CHU_GOP_Y_CHAT, CHU_GOP_Y_NHANH, GOP_Y_NOI_TOI_DA, LOAI, LOAI_CHAT, LOAI_NHANH, ghepNoiDungGopY } from './gopYKhoa';

test('nội dung góp ý từ chat: ghép lời + đoạn trích + câu hỏi, luôn dưới trần 2000 của máy chủ', () => {
  assert.equal(ghepNoiDungGopY(' Chưa rõ ', {}), 'Chưa rõ');
  assert.equal(ghepNoiDungGopY('', { cauHoi: 'vì sao\n  dùng   chmod?' }), 'Câu đã hỏi CuongMini: “vì sao dùng chmod?”');
  const dai = ghepNoiDungGopY('a'.repeat(5000), { trich: 'b '.repeat(3000), cauHoi: 'c'.repeat(3000) });
  assert.ok(dai.length <= 2000, String(dai.length));
  assert.ok(dai.length > GOP_Y_NOI_TOI_DA);
});

test('mọi loại hiện thành nút đều có chữ VI + EN và là loại máy chủ nhận', () => {
  for (const ng of ['vi', 'en'] as const) {
    for (const l of LOAI_CHAT) { assert.ok(CHU_GOP_Y_CHAT[ng].loai[l]); assert.ok(CHU_GOP_Y_CHAT[ng].goiY[l]); }
    for (const l of LOAI_NHANH) { assert.ok(CHU_GOP_Y_NHANH[ng].chip[l]); assert.ok(CHU_GOP_Y_NHANH[ng].noiDungGoiY[l]); }
  }
  for (const l of [...LOAI_CHAT, ...LOAI_NHANH]) assert.ok((LOAI as readonly string[]).includes(l));
});
