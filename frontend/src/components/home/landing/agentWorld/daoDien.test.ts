/** npx tsx --tsconfig frontend/tsconfig.json --test frontend/src/components/home/landing/agentWorld/daoDien.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { daiKichBan } from '@/components/cuongmini/dang';
import { AGENTS } from './agents';
import { chaoVaKhoe, coHinh, NEP, emoteRanh, troLang, xepCanh, xepNhan, type NguoiDay } from './daoDien';

const doc = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const nguoi = (rong: number): NguoiDay[] => AGENTS.filter((a) => !a.minWidth || rong >= a.minWidth).map((a) => { const r = (rong < 640 && a.narrowRange) || a.range; return { id: a.id, x: ((r[0] + r[1]) / 2) * rong, lane: a.lane, ngoi: !!a.seated }; });
const o = (rong: number) => { const sp = rong < 640 ? 60 : 92; return { nguoi: nguoi(rong), k: [coHinh(sp) / 168, coHinh(Math.round(sp * 0.86)) / 168] as const, rong, le: rong < 640 ? 30 : 46, lua: rong * 0.535, ngau: () => 0 }; };
it('bốn trò nhóm đều xếp được ở màn rộng và điện thoại, không ai ra ngoài sân khấu', () => {
  for (const rong of [342, 700, 1214, 1600]) for (const t of ['dapTay', 'nemTuyet', 'suoiLua', 'nhay'] as const) { const c = xepCanh(t, o(rong)); assert.ok(c, `${t} ${rong}`); for (const v of c.vai) assert.ok(v.x >= 20 && v.x <= rong - 20, `${t} ${rong} ${v.id} ${v.x}`); assert.ok(c.vai.length >= 2); }
});
it('đập tay: hai người cùng hàng, đứng đúng khoảng để tay chạm nhau; Code Buddy ngồi thì không bị kéo đi', () => {
  const c = xepCanh('dapTay', o(1214))!; const [a, b] = c.vai; const lane = AGENTS.find((x) => x.id === a.id)!.lane; assert.equal(AGENTS.find((x) => x.id === b.id)!.lane, lane); assert.ok(Math.abs(b.x - a.x - 164 * o(1214).k[lane]) < 0.01); assert.ok(b.lat && !a.lat); for (const t of ['dapTay', 'nemTuyet'] as const) for (const g of [0, 0.5, 0.99]) assert.ok(!xepCanh(t, { ...o(1214), ngau: () => g })!.vai.some((v) => v.id === 'buddy'));
  const s = xepCanh('suoiLua', o(1214))!; assert.equal(s.vai.find((v) => v.id === 'buddy')?.taiCho, true); assert.ok(s.vai.filter((v) => v.id !== 'buddy').every((v) => v.x < 1214 * 0.535));
});
it('ném tuyết chỉ mùa đông; đủ các trò lần lượt', () => { const ds = (d: boolean) => Array.from({ length: 8 }, (_, i) => troLang(i, d)); assert.equal(new Set(ds(true)).size, 4); assert.ok(!ds(false).includes('nemTuyet')); });
it('ai cũng có nghề và trò riêng; được chạm thì chào rồi khoe nghề', () => { for (const a of AGENTS) { for (let i = 0; i < 20; i += 1) assert.ok(emoteRanh(a.id, i / 20).length >= 3, a.id); assert.ok(daiKichBan(chaoVaKhoe(a.id)) > 2500); assert.ok(a.tip.vi && a.tip.en && a.place.vi && a.place.en); } });
it('làng dùng bản vẽ mới, giữ nhãn tên và lời gợi ý; không còn hoạt hình CSS chạy trên từng nhân vật', () => {
  const s = doc('./AgentScene.tsx'); assert.match(s, /<CuDan/); assert.match(s, /className="aw-name">\{a\.name\}/); assert.match(s, /aw-bubble-tip/); assert.doesNotMatch(s, /AgentSprite|CuongMiniPanda/); const css = doc('./agentWorld.css'); assert.doesNotMatch(css, /\.aw-(?:body|eyes|antenna|blade|wing|tread|lantern|panda)[^{]*\{[^}]*animation:/);
});
it('nhãn tên: chạm nhau thì nép sang hai bên, chồng hẳn thì nhãn của bạn đứng sau ẩn; khác hàng thì mặc kệ', () => {
  type Id = (typeof AGENTS)[number]['id']; const n = (id: Id, x: number, truoc: number, lane: 0 | 1 = 0) => ({ id, x, rong: 60, lane, truoc }); const trong = new Set<Id>();
  const a = xepNhan([n('panda', 100, 0), n('coder', 140, 1)], trong); assert.equal(a.an.size, 0); assert.equal(a.lech.get('panda'), -13); assert.equal(a.lech.get('coder'), 13);
  const b = xepNhan([n('panda', 100, 0), n('coder', 104, 1)], trong); assert.deepEqual([...b.an], ['panda']); assert.equal(b.lech.get('coder'), 0);
  assert.equal(xepNhan([n('panda', 100, 0), n('coder', 104, 1, 1)], trong).an.size, 0); assert.equal(xepNhan([n('panda', 100, 0), n('coder', 180, 1)], trong).lech.get('coder'), 0);
  for (let t = 0; t < 400; t += 1) { const ds = AGENTS.map((x, i) => ({ id: x.id, x: 40 + ((t * 37 + i * i * 91 + i * t * 13) % 1100), rong: 50 + ((i * 17) % 40), lane: x.lane, truoc: i })); const r = xepNhan(ds, trong); const hien = ds.filter((d) => !r.an.has(d.id)); for (const p of hien) { assert.ok(Math.abs(r.lech.get(p.id)!) <= NEP); for (const q of hien) if (p !== q && p.lane === q.lane) assert.ok(Math.abs(p.x + r.lech.get(p.id)! - q.x - r.lech.get(q.id)!) >= (p.rong + q.rong) / 2 - 0.5, `${t} ${p.id} ${q.id}`); } }
});
it('làng chạy bằng một vòng hẹn giờ, không bắt trình duyệt dựng khung liên tục', () => { const s = doc('./AgentScene.tsx'); const code = s.replace(/\/\*[\s\S]*?\*\//g, ''); assert.equal((code.match(/hen = window\.setTimeout\(loop/g) ?? []).length, 2); assert.equal((code.match(/requestAnimationFrame\(/g) ?? []).length, 1); assert.match(code, /visibilitychange/); });
it('không đặt hoạt hình CSS lên phần tử trong <svg>: một cái là cả trang dựng khung liên tục', () => { const css = doc('./agentWorld.css'); for (const l of ['aw-far-light', 'aw-c-win', 'aw-flame', 'aw-flame-a', 'aw-flame-b', 'aw-pix']) assert.doesNotMatch(css, new RegExp(`\\.${l}[^{}]*\\{[^}]*animation:`), l); assert.match(doc('./AgentScene.tsx'), /<span className="aw-hub-core">/); });
