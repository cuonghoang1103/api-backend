/** npx tsx --test src/services/exam/anhDe.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';
import sharp from 'sharp';
import { dayNet, docAnh, docDong, duongAnhChe, xoaDapAn } from './anhDe.js';

const mau = async (b: Buffer, x: number, y: number) => { const { data, info } = await sharp(b).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const i = (y * info.width + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };

it('ô che được tô bằng màu nền; mọi phương án vẽ lại cùng một nét dù gốc đậm và có màu', async () => {
  const chu = (y: number, day: number, mau: string) => `<path d="M100 ${y}h300M120 ${y - 14}v28M200 ${y - 14}v28M280 ${y - 14}v28" stroke="${mau}" stroke-width="${day}" fill="none"/>`;
  const svg = `<svg width="1800" height="600" xmlns="http://www.w3.org/2000/svg"><rect width="1800" height="600" fill="#fff"/><rect x="100" y="20" width="200" height="40" fill="#0a8f5a"/>${chu(200, 2, '#111')}${chu(300, 5, '#0a8f5a')}${chu(400, 2, '#111')}</svg>`;
  const o = (y: number, noi: number): [number, number, number, number, number] => [0.04, (y - 30) / 600, 0.3, 0.1, noi];
  const ra = await xoaDapAn(await sharp(Buffer.from(svg)).png().toBuffer(), [[0.05, 0.02, 0.13, 0.1]], [o(200, 0), o(300, 1), o(400, 0)]);
  const m = await mau(ra, 200, 40); assert.ok(m.every((v) => v > 246), `còn thấy đáp án: ${m}`);
  const a = await docAnh(ra);
  const net = [200, 300, 400].map((y) => { const d = docDong(a, 80, y - 30, 460, y + 30)!; return dayNet(d.t, d.w, d.h); });
  assert.ok(Math.max(...net) / Math.min(...net) < 1.12, `nét lệch nhau: ${net}`);
  assert.ok((await mau(ra, 160, 300)).every((v, _i, x) => Math.abs(v - x[0]) < 14), 'chữ xanh phải về màu mực');
  assert.equal((await sharp(ra).metadata()).format, 'webp');
});
it('đường ảnh có chữ ký và là đường tuyệt đối', () => {
  assert.match(duongAnhChe(12), /^https?:\/\/.+\/api\/v1\/exams\/anh\/12-[0-9a-f]{24}\.webp$/);
  assert.notEqual(duongAnhChe(12).slice(-29), duongAnhChe(13).slice(-29));
});
