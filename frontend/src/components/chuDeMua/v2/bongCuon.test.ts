/** npx tsx --test frontend/src/components/chuDeMua/v2/bongCuon.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { roiThem, vongRoi } from './bongCuon';

const doc = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
it('rơi hết màn thì vòng lên trên, luôn nằm trong khoảng nhìn thấy cộng lề', () => { const h = 860; assert.equal(roiThem(100, 50, h), 150); assert.equal(roiThem(860, 40, h), 860 + 40 - vongRoi(h)); for (let y = -10; y < 870; y += 37) for (const d of [0, 1, 500, 879, 880, 4000]) { const r = roiThem(y, d, h); assert.ok(r >= -10 && r < h + 10); } });
it('luồng vẽ nhận lại vị trí bằng đúng phép tính đó', () => { const m = /f\.y=(\(\(f\.y\+10\+o\.roi\[f\.k\]\)%V\+V\)%V-10)/.exec(doc('./tuyetRoi.ts')); assert.ok(m); const f = new Function('f', 'o', 'V', `return ${m[1]}`) as (f: object, o: object, V: number) => number; for (const [y, d] of [[100, 50], [860, 40], [-10, 3000]]) assert.ok(Math.abs(f({ y, k: 0 }, { roi: [d, 0] }, vongRoi(860)) - roiThem(y, d, 860)) < 1e-9); });
it('cuộn không làm mất tuyết: không nơi nào giấu cả lớp bông rơi', () => { const s = doc('./LopMuaV2.tsx'); assert.doesNotMatch(s, /g\.style\.display = 'none'/); assert.match(s, /tho\.trao\(\)/); assert.match(s, /cv\.style\.visibility = 'hidden'/); assert.doesNotMatch(doc('./muaV2.module.css'), /\[data-cuon\] \.roi/); });
it('bông rơi lúc cuộn bằng hẹn giờ, không dùng hoạt ảnh của trình duyệt (đo: mỗi khung dài thêm 3 ms)', () => { const m = doc('./bongCuon.ts'); assert.doesNotMatch(m, /\.animate\(|requestAnimationFrame|localStorage/); assert.match(m, /setInterval\(buoc, NHIP\)/); assert.match(m, /will-change:transform/); });
