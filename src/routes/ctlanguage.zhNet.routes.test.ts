/**
 * Tuyến luyện viết chữ Hán tiếng Trung — `npx tsx --test src/routes/ctlanguage.zhNet.routes.test.ts`:
 * công khai (khách 200, có cache), đủ 4 × 300 chữ HSK có nét, ghép pinyin/âm HV/nghĩa, gói cấp còn `_banQuyen`,
 * nét một chữ đúng khuôn hanzi-writer, lỗi đúng mã; index.ts gắn TRƯỚC router chung; deploy.sh smoke-test.
 */
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import express from 'express';
import { errorHandler } from '../middleware/errorHandler.js';

after(() => { setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref(); });

test('khách: tổng quan + danh sách cấp + gói nét + nét một chữ; lỗi đúng mã', async () => {
  const app = express();
  app.use('/zn', (await import('./ctlanguage.zhNet.routes.js')).default);
  app.use(errorHandler);
  const sv = app.listen(0);
  try {
    const goc = `http://127.0.0.1:${(sv.address() as { port: number }).port}`;
    const lay = async (p: string) => { const r = await fetch(goc + p); return { ma: r.status, cache: r.headers.get('cache-control'), than: await r.json() as any }; };

    const tq = await lay('/zn');
    assert.equal(tq.ma, 200);
    assert.match(tq.cache ?? '', /public/);
    assert.deepEqual(tq.than.data.cap.map((x: { soChu: number }) => x.soChu), [300, 300, 300, 300]);
    assert.match(tq.than.data.ghiCong, /Arphic/);

    const c1 = await lay('/zn/cap/1');
    assert.equal(c1.ma, 200);
    const ai = c1.than.data.chu.find((x: { c: string }) => x.c === '爱');
    assert.ok(ai, 'HSK1 có 爱');
    assert.ok(ai.soNet === 10 && ai.py.includes('ài') && ai.hv.includes('ái'), JSON.stringify(ai));
    // Đa số chữ HSK 1–4 phải có pinyin + âm HV ghép được từ Cầu Hán Việt.
    for (const cap of ['1', '2', '3', '4']) {
      const ds = (await lay(`/zn/cap/hsk${cap}`)).than.data.chu as { py: string[]; hv: string[] }[];
      assert.equal(ds.length, 300);
      assert.ok(ds.filter((x) => x.py.length && x.hv.length).length >= 285, `cấp ${cap} thiếu pinyin/âm HV`);
    }

    const goi = await lay('/zn/cap/2/net');
    assert.equal(goi.ma, 200);
    assert.match(goi.than._banQuyen, /Arphic Public License/);
    assert.equal(Object.keys(goi.than.chu).length, 300);

    const wo = await lay(`/zn/chu/${encodeURIComponent('我')}`);
    assert.equal(wo.ma, 200);
    assert.equal(wo.than.cap, '1');
    assert.equal(wo.than.strokes.length, 7);
    assert.equal(wo.than.medians.length, 7);
    assert.ok(wo.than.medians.every((m: number[][]) => m.length >= 2 && m.every((p) => p.length === 2)));

    assert.equal((await lay('/zn/cap/5')).ma, 400);
    assert.equal((await lay('/zn/chu/ab')).ma, 400);
    assert.equal((await lay(`/zn/chu/${encodeURIComponent('我们')}`)).ma, 400);
    assert.equal((await lay(`/zn/chu/${encodeURIComponent('龘')}`)).ma, 404);
  } finally { sv.close(); }
});

test('thư mục dữ liệu giữ nguyên văn giấy phép + NGUON.md ghi công', () => {
  assert.ok(existsSync('content/ctlanguage/zh-net/ARPHICPL.TXT'));
  assert.match(readFileSync('content/ctlanguage/zh-net/ARPHICPL.TXT', 'utf8'), /^ARPHIC PUBLIC LICENSE/);
  assert.match(readFileSync('content/ctlanguage/zh-net/NGUON.md', 'utf8'), /Arphic Public License/);
});

test('index.ts gắn /ctlanguage/zh-net TRƯỚC router chung; deploy.sh smoke-test có tuyến', () => {
  const idx = readFileSync('src/index.ts', 'utf8');
  const chung = idx.indexOf("app.use('/api/v1/ctlanguage', ctLanguageRoutes)");
  const d = idx.indexOf("app.use('/api/v1/ctlanguage/zh-net',");
  assert.ok(d > 0 && d < chung);
  assert.match(readFileSync('deploy.sh', 'utf8'), /ctlanguage\/zh-net \\/);
});
