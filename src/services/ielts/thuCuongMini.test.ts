import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GIONG_CUONGMINI, thuCauCuongMini } from './docTo.service.js';

test('thu câu CuongMini: thiếu khoá hay Azure lỗi thì ném lỗi, không gọi dịch vụ nào khác', async () => {
  const goc = globalThis.fetch; const khoa = process.env.AZURE_SPEECH_KEY; const goi: { url: string; than: string; dang: string }[] = []; let ma = 200;
  globalThis.fetch = (async (url: string, o: RequestInit) => { goi.push({ url: String(url), than: String(o.body), dang: (o.headers as Record<string, string>)['X-Microsoft-OutputFormat'] }); return new Response(ma === 200 ? new Uint8Array(900) : 'quota', { status: ma }); }) as typeof fetch;
  try {
    delete process.env.AZURE_SPEECH_KEY; assert.throws(() => thuCauCuongMini('你好', 'zh-xiaoshuang'), /Thiếu AZURE_SPEECH_KEY/); assert.equal(goi.length, 0);
    process.env.AZURE_SPEECH_KEY = 'khoa-gia-de-thu'; assert.equal((await thuCauCuongMini('你好！', 'zh-xiaoshuang')).length, 900);
    assert.match(goi[0].than, /<voice name="zh-CN-XiaoshuangNeural"><prosody rate="0%">你好！/); assert.match(goi[0].than, /xml:lang="zh-CN"/); assert.match(goi[0].dang, /160kbitrate/);
    ma = 429; await assert.rejects(thuCauCuongMini('やあ', 'ja-aoi'), /429/); assert.equal(goi.length, 2); assert.ok(goi.every((x) => x.url.includes('.tts.speech.microsoft.com/')));
    for (const [k, v] of Object.entries(GIONG_CUONGMINI)) assert.ok(v.startsWith(k.startsWith('ja') ? 'ja-JP-' : 'zh-CN-'), k);
  } finally { globalThis.fetch = goc; if (khoa === undefined) delete process.env.AZURE_SPEECH_KEY; else process.env.AZURE_SPEECH_KEY = khoa; }
});
