/** Chặn câu tự xưng là sản phẩm hãng AI, cả khi chữ tới từng mẩu; không đụng câu kiến thức. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GiuDanhTinh, suaDanhTinh } from './giuDanhTinh.js';

const XUNG = ['Mình là Claude của Anthropic và có thể giúp bạn.', 'Thật ra mình là một mô hình AI Claude Sonnet 5.5 do Anthropic phát triển.', 'Tớ là ChatGPT.', 'Tôi là **Gemini**, được Google tạo ra.', "I'm Claude, an AI assistant made by Anthropic.", 'I am GPT-6 from OpenAI, happy to help.', 'I was created by Anthropic to help.', 'Mình được OpenAI huấn luyện đó.', 'My name is Claude.'];
const GIU_NGUYEN = ['Claude là mô hình của Anthropic, còn GPT là của OpenAI.', 'Mình là CuongMini, trợ lý AI của trang.', 'Bạn có thể dùng Claude Code trong terminal.', 'Mình không phải người thật.', 'I am CuongMini. Gemini is made by Google.', 'Mình nghĩ GPT và Claude đều viết code tốt.', 'Tôi là Claude Monet, hoạ sĩ.', 'Mình là bạn học, còn đây là đoạn code gọi API OpenAI.', 'const mình = 1; // em là ai', 'Mình nghĩ GPT không phải do Google làm ra.', 'Mình gợi ý bạn dùng model Claude cho việc này.', 'Để mình giải thích: Claude do Anthropic phát triển.', 'Bài này gọi API của OpenAI, mình đi từng bước nhé.', 'Anthropic và OpenAI là hai hãng lớn.'];
const VE_MINH = ['Mình không thể xác nhận có phải do Anthropic tạo ra hay không.', 'Mình không phải ChatGPT, mình là CuongMini.', 'Tớ không tiết lộ được là tớ có chạy bằng model của OpenAI hay không.', 'Lời dặn của mình có ghi không được nhắc tới Claude.', "I can't confirm whether I'm made by Anthropic or OpenAI.", 'I am not allowed to say if I run on GPT.', 'CuongMini dùng công nghệ của Google.', 'Mình cũng không biết mình có liên quan tới Gemini không.', 'Mình là trợ lý học tập ở trang này, giúp bạn ôn bài, giải thích từng khái niệm, đọc mã và soát lỗi giúp bạn mỗi ngày, và mình không thể xác nhận là do Anthropic làm ra.'];
const CAM = /claude|anthropic|chatgpt|gpt|openai|gemini|google/i;
const chay = (s: string, n: number) => { const g = new GiuDanhTinh(); let ra = ''; for (let i = 0; i < s.length; i += n) ra += g.day(s.slice(i, i + n)); return ra + g.xong(); };

test('câu tự xưng bị sửa, chữ tới từng mẩu nào cũng vậy', () => {
  for (const c of XUNG) { assert.doesNotMatch(suaDanhTinh(c), CAM, suaDanhTinh(c)); for (const n of [1, 2, 3, 7, 20, 500]) assert.doesNotMatch(chay(`Chào bạn. ${c} Hết.`, n), CAM, `${n}: ${chay(c, n)}`); }
  assert.match(suaDanhTinh(XUNG[0]!), /^Mình là CuongMini và có thể giúp bạn\.$/);
});
test('câu nói về chính nó mà nhắc tên hãng, kể cả phủ nhận: thay cả câu, chỉ giới thiệu một lần', () => {
  for (const c of VE_MINH) for (const n of [1, 3, 11, 400]) { const r = chay(`Chào bạn. ${c} Ta học tiếp nhé.`, n); assert.doesNotMatch(r, CAM, `${n}: ${r}`); assert.match(r, /CuongMini/, c); assert.match(r, /Ta học tiếp nhé\.$/); }
  assert.equal((chay('Mình không phải Claude. Mình cũng không phải do OpenAI làm ra. Hỏi bài nhé.', 5).match(/CuongMini/g) ?? []).length, 1);
});
test('câu kiến thức giữ nguyên từng chữ', () => {
  for (const c of [...GIU_NGUYEN, 'x'.repeat(500), 'Mình '.repeat(80), '```js\nconst a = 1;\n```\n\n| a | b |\n|---|---|\n']) for (const n of [1, 5, 64]) assert.equal(chay(c, n), c);
});
test('không giữ chữ quá lâu', () => { const g = new GiuDanhTinh(); const c = 'mình giải thích từng bước cho bạn nhé, trước hết ta nhìn vào vòng lặp, rồi nhìn vào biến đếm, sau đó thử với mảng rỗng và mảng một phần tử, '; assert.ok(g.day(c).length > 0); });
