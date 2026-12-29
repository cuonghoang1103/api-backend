/**
 * Tuyến luyện viết chữ Hán tiếng Trung — `npx tsx --test src/routes/ctlanguage.zhNet.routes.test.ts`:
 * công khai (khách 200, có cache), đủ 10 × 300 chữ HSK có nét, ghép pinyin/âm HV/nghĩa, gói cấp còn `_banQuyen`,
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
    assert.deepEqual(tq.than.data.cap.map((x: { cap: string }) => x.cap), ['1', '2', '3', '4', '5', '6', '7-9-1', '7-9-2', '7-9-3', '7-9-4']);
    assert.ok(tq.than.data.cap.every((x: { soChu: number }) => x.soChu === 300));
    assert.match(tq.than.data.ghiCong, /Arphic/);

    const c1 = await lay('/zn/cap/1');
    assert.equal(c1.ma, 200);
    const ai = c1.than.data.chu.find((x: { c: string }) => x.c === '爱');
    assert.ok(ai, 'HSK1 có 爱');
    assert.ok(ai.soNet === 10 && ai.py.includes('ài') && ai.hv.includes('ái'), JSON.stringify(ai));
    // Mọi chữ phải có pinyin; âm HV đủ gần hết (nhóm 7–9 còn các chữ khẩu ngữ như 掰, 揍 chưa chắc âm nên để trống).
    const het = new Set<string>();
    for (const cap of ['1', '2', '3', '4', '5', '6', '7-9-1', '7-9-2', '7-9-3', '7-9-4']) {
      const ds = (await lay(`/zn/cap/hsk${cap}`)).than.data.chu as { c: string; py: string[]; hv: string[]; soNet: number }[];
      assert.equal(ds.length, 300);
      assert.deepEqual(ds.filter((x) => !x.py.length || !x.soNet).map((x) => x.c), [], `cấp ${cap} có chữ thiếu pinyin / số nét`);
      assert.ok(ds.filter((x) => x.hv.length).length >= (cap.startsWith('7') ? 270 : 299), `cấp ${cap} thiếu âm HV`);
      for (const x of ds) het.add(x.c);
    }
    assert.equal(het.size, 3000, 'không chữ nào nằm ở hai cấp');
    // Xem danh sách KHÔNG được mở tệp nét nào (mỗi tệp gần 1 MB).
    const { _capDaNapNet } = await import('../services/ctlanguage/zhNet.js');
    assert.deepEqual(_capDaNapNet(), []);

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

    // Chữ nâng cao: chỉ mở đúng tệp của phần chứa chữ đó.
    const wei = await lay(`/zn/chu/${encodeURIComponent('谓')}`);
    assert.equal(wei.ma, 200);
    assert.equal(wei.than.strokes.length, 11);
    assert.deepEqual(_capDaNapNet().sort(), ['1', wei.than.cap].sort());

    for (const xau of ['0', '7', '7-9', '7-9-5', '..%2F..%2Fchuan']) {
      const r = await lay(`/zn/cap/${xau}`);
      assert.equal(r.ma, 400, xau);
      assert.match(JSON.stringify(r.than), /1 đến 6/);
    }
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

test('nghĩa tiếng Việt: đủ 3.000 chữ, bảng soạn tay thắng, pinyin ghi kèm là âm có thật của chữ', async () => {
  const { danhSachCapZh, CAP_ZH_NET } = await import('../services/ctlanguage/zhNet.js');
  const nghia = JSON.parse(readFileSync('content/ctlanguage/zh-net/nghia.json', 'utf8')).chu as Record<string, string>;
  const ds = new Map(CAP_ZH_NET.flatMap((cap) => danhSachCapZh(cap).chu).map((x) => [x.c, x]));
  assert.deepEqual([...ds.values()].filter((x) => !x.nghia).map((x) => x.c), [], 'chữ còn hiện nghĩa tiếng Anh');
  for (const [c, n] of Object.entries(nghia)) {
    const m = ds.get(c);
    assert.ok(m, `${c} không có trong 3.000 chữ`);
    assert.equal(m.nghia, n);
    assert.ok(n === n.trim() && n.length > 0 && n.length <= 80, `${c}: ${n}`);
    // "(jù) câu" ⇒ jù phải nằm trong danh sách pinyin của chữ.
    for (const [, p] of n.matchAll(/(?:^|; )\(([a-zāáǎàēéěèīíǐìōóǒòūúǔùüǘǚǜ]+)\)/g)) {
      if (/[āáǎàēéěèīíǐìōóǒòūúǔùǘǚǜ]/.test(p!)) assert.ok(m.py.includes(p!), `${c} không có âm ${p}`);
    }
  }
});

test('index.ts gắn /ctlanguage/zh-net TRƯỚC router chung; deploy.sh smoke-test có tuyến', () => {
  const idx = readFileSync('src/index.ts', 'utf8');
  const chung = idx.indexOf("app.use('/api/v1/ctlanguage', ctLanguageRoutes)");
  const d = idx.indexOf("app.use('/api/v1/ctlanguage/zh-net',");
  assert.ok(d > 0 && d < chung);
  assert.match(readFileSync('deploy.sh', 'utf8'), /ctlanguage\/zh-net \\/);
});

test('chữ nhiều âm / gộp nhiều chữ phồn thể: âm thường dùng đứng đầu, đủ nghĩa', async () => {
  const { danhSachCapZh, CAP_ZH_NET } = await import('../services/ctlanguage/zhNet.js');
  const m = new Map(CAP_ZH_NET.flatMap((c) => danhSachCapZh(c).chu.map((x) => [x.c, x] as const)));
  // Trước 29/12: 脏 ghi zàng "nội tạng", 茄 ghi jiā, 佛 ghi fú, 当 hiện nghĩa "tiếng chuông", 卷 và 税 trống pinyin.
  for (const [c, py] of [['脏', 'zāng'], ['茄', 'qié'], ['佛', 'fó'], ['卷', 'juǎn'], ['税', 'shuì'], ['咳', 'ké'], ['长', 'cháng'], ['干', 'gān']] as const) {
    assert.equal(m.get(c)?.py[0], py, c);
  }
  assert.ok(m.get('觉')?.py.includes('jiào') && m.get('觉')?.py.includes('jué'));
  assert.match(m.get('当')?.nghia ?? '', /đảm nhiệm/);
  assert.equal(m.get('鸡')?.nghia, 'con gà');
});

test('số nét trong mục lục = số nét của chính tệp nét; tệp nào cũng mang thông báo giấy phép', () => {
  const ml = JSON.parse(readFileSync('content/ctlanguage/zh-net/muc-luc.json', 'utf8')) as Record<string, { thieu: string[]; chu: [string, number][] }>;
  for (const [cap, x] of Object.entries(ml)) {
    const t = JSON.parse(readFileSync(`content/ctlanguage/zh-net/hsk-${cap}.json`, 'utf8'));
    assert.match(t._banQuyen, /Arphic Public License[\s\S]*Sửa ngày 2026-1[12]-29/);
    assert.deepEqual(x.thieu, t.thieu);
    assert.deepEqual(x.chu, Object.entries(t.chu as Record<string, { strokes: string[] }>).map(([c, d]) => [c, d.strokes.length]));
  }
});
