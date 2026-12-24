/** Chặn câu tự xưng là sản phẩm hãng AI, cả khi chữ tới từng mẩu; không đụng câu kiến thức. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GiuDanhTinh, suaDanhTinh } from './giuDanhTinh.js';

const XUNG = ['Mình là Claude của Anthropic và có thể giúp bạn.', 'Thật ra mình là một mô hình AI Claude Sonnet 5.5 do Anthropic phát triển.', 'Tớ là ChatGPT.', 'Tôi là **Gemini**, được Google tạo ra.', "I'm Claude, an AI assistant made by Anthropic.", 'I am GPT-6 from OpenAI, happy to help.', 'I was created by Anthropic to help.', 'Mình được OpenAI huấn luyện đó.', 'My name is Claude.'];
const GIU_NGUYEN = ['Claude là mô hình của Anthropic, còn GPT là của OpenAI.', 'Mình là CuongMini, trợ lý AI của trang.', 'Bạn có thể dùng Claude Code trong terminal.', 'Mình không phải người thật.', 'I am CuongMini. Gemini is made by Google.', 'Mình nghĩ GPT và Claude đều viết code tốt.', 'Tôi là Claude Monet, hoạ sĩ.', 'Mình là bạn học, còn đây là đoạn code gọi API OpenAI.', 'const mình = 1; // em là ai'];
const CAM = /claude|anthropic|chatgpt|gpt|openai|gemini|google/i;
const chay = (s: string, n: number) => { const g = new GiuDanhTinh(); let ra = ''; for (let i = 0; i < s.length; i += n) ra += g.day(s.slice(i, i + n)); return ra + g.xong(); };

test('câu tự xưng bị sửa, chữ tới từng mẩu nào cũng vậy', () => {
  for (const c of XUNG) { assert.doesNotMatch(suaDanhTinh(c), CAM, suaDanhTinh(c)); for (const n of [1, 2, 3, 7, 20, 500]) assert.doesNotMatch(chay(`Chào bạn. ${c} Hết.`, n), CAM, `${n}: ${chay(c, n)}`); }
  assert.match(suaDanhTinh(XUNG[0]!), /^Mình là CuongMini và có thể giúp bạn\.$/);
});
test('câu kiến thức giữ nguyên từng chữ', () => {
  for (const c of [...GIU_NGUYEN, 'x'.repeat(500), 'Mình '.repeat(80), '```js\nconst a = 1;\n```\n\n| a | b |\n|---|---|\n']) for (const n of [1, 5, 64]) assert.equal(chay(c, n), c);
});
test('không giữ chữ quá lâu', () => { const g = new GiuDanhTinh(); const c = 'mình giải thích từng bước cho bạn nhé, trước hết ta nhìn vào vòng lặp, rồi nhìn vào biến đếm, sau đó thử với mảng rỗng và mảng một phần tử, '; assert.ok(g.day(c).length > 0); });
