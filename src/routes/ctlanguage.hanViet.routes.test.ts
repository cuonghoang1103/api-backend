/**
 * Tuyến Cầu Hán Việt — `npx tsx --test src/routes/ctlanguage.hanViet.routes.test.ts`: công khai (khách 200, có cache),
 * tra theo 4 kiểu, thẻ chữ, lỗi đúng mã (400 không chữ Hán / 404 chữ lạ); index.ts gắn TRƯỚC router chung; deploy.sh smoke-test.
 */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import express from 'express';
import { errorHandler } from '../middleware/errorHandler.js';

after(() => { setTimeout(() => process.exit(process.exitCode ?? 0), 200).unref(); });

test('khách: tổng quan + tra + thẻ chữ; cache công khai; lỗi đúng mã', async () => {
  const app = express();
  app.use('/hv', (await import('./ctlanguage.hanViet.routes.js')).default);
  app.use(errorHandler);
  const sv = app.listen(0);
  try {
    const goc = `http://127.0.0.1:${(sv.address() as { port: number }).port}`;
    const lay = async (p: string) => { const r = await fetch(goc + p); return { ma: r.status, cache: r.headers.get('cache-control'), than: await r.json() as { success: boolean; data?: any } }; };
    const tq = await lay('/hv');
    assert.equal(tq.ma, 200);
    assert.match(tq.cache ?? '', /public/);
    assert.ok(tq.than.data.tongQuan.soChu >= 3000 && tq.than.data.tongQuan.banGia.length >= 40);
    const a = await lay(`/hv?tim=${encodeURIComponent('经济')}`);
    assert.equal(a.than.data.kieu, 'chu');
    assert.equal(a.than.data.tuGhep[0].ja, '経済');
    assert.equal(a.than.data.tuGhep[0].hv, 'KINH TẾ');
    assert.equal((await lay(`/hv?tim=${encodeURIComponent('kinh tế')}`)).than.data.tuGhep[0].zh, '经济');
    assert.equal((await lay('/hv?tim=jingji')).than.data.tuGhep[0].ja, '経済');
    assert.equal((await lay(`/hv?tim=${encodeURIComponent('べんきょう')}`)).than.data.tuGhep[0].dc, 'ban-gia');
    const the = await lay(`/hv/${encodeURIComponent('經')}`);
    assert.equal(the.ma, 200);
    assert.ok(the.than.data.chu[0].ja.includes('経') && the.than.data.chu[0].zh.includes('经'));
    assert.ok(the.than.data.tuGhep.some((t: { ja: string }) => t.ja === '経済'));
    assert.equal((await lay('/hv/abc')).ma, 400);
    assert.equal((await lay(`/hv/${encodeURIComponent('龘')}`)).ma, 404);
    assert.equal((await lay(`/hv?tim=${'a'.repeat(41)}`)).ma, 400);
  } finally { sv.close(); }
});

test('index.ts gắn /ctlanguage/han-viet TRƯỚC router chung; deploy.sh smoke-test có tuyến', () => {
  const idx = readFileSync('src/index.ts', 'utf8');
  const chung = idx.indexOf("app.use('/api/v1/ctlanguage', ctLanguageRoutes)");
  const d = idx.indexOf("app.use('/api/v1/ctlanguage/han-viet',");
  assert.ok(d > 0 && d < chung);
  assert.match(readFileSync('deploy.sh', 'utf8'), /ctlanguage\/han-viet \\/);
});
