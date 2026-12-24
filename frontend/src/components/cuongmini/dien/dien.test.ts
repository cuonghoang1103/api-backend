/** npx tsx --test frontend/src/components/cuongmini/dien/dien.test.ts : soi bằng số những thứ mắt hay bỏ sót. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { it } from 'node:test';
import { DANG_NGHI, DAY_TAY, KENH, MAT, NguoiDien, SO, TAM_TAY, choTay, chuanBi, dangTinh, duongHinh, duongTay, khopTay, loXo, mau } from './mayDien';
import type { DongTac } from './kieu';

const thu = new URL('./dongTac/', import.meta.url); const DS = readdirSync(thu).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, thu), 'utf8')) as DongTac); const doc = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const BUOC = 1 / 120; const di = (d: DongTac, f: (v: Float64Array, t: number) => void, them = 0.6) => { const s = chuanBi(d); for (let t = 0; t <= d.dai + them; t += BUOC) f(mau(s, t), t); };

it('mắt nghỉ đúng từng nét kiểu A đang chạy trên web', () => {
  const cu = doc('../hinhRobot.tsx'); assert.match(cu, /const phang = \(x: number\) => `M\$\{x - 11\} 74 h22 a2\.5 2\.5 0 0 1 2\.5 2\.5 v4 a13\.5 13\.5 0 0 1 -27 0 v-4 a2\.5 2\.5 0 0 1 2\.5 -2\.5 z`/);
  /* tâm (x, 80): mép trên 74, nửa bề ngang 13,5, bo 2,5, đáy là nửa đường tròn bán kính 13,5 từ y = 80,5 */
  assert.deepEqual([...MAT.nghi].map((v) => +v.toFixed(3)), [13.5, -6, 0, 2.5, 2.5, 0.5, 13.5, 7.456, 0.552, 0]); assert.match(duongHinh(MAT.nghi), /^M-13\.5 -3\.5C.*L13\.5 0\.5C13\.5 7\.96 7\.46 14 0 14C-7\.46 14 -13\.5 7\.96 -13\.5 0\.5Z$/);
  const m = doc('./hinhDien.ts'); for (const net of ['cx="50" cy="55" r="25"', 'cx="84" cy="39" r="31"', 'x="35.5" y="46.5" width="97" height="58" rx="25"', 'x="50" y="101" width="68" height="42" rx="19"', 'M71 116.4 l5.2 4.6 l-5.2 4.6']) assert.ok(m.includes(net) && (cu + doc('../RobotKhop.tsx')).includes(net), net);
});
it('đủ mười hai động tác mẫu; tệp nào cũng có dáng tĩnh cho người giảm chuyển động', () => {
  const ten = DS.map((d) => d.ten); for (const t of ['chao', 'hoi', 'langNghe', 'dangNghi', 'noi', 'chiPhai', 'phanKhich', 'dung', 'saiXemLai', 'xongBai', 'loiMayChu', 'veGoc']) assert.ok(ten.includes(t), t);
  for (const d of DS) { assert.equal(d.phien, 1); assert.ok(d.moTa.length > 10, d.ten); if (!['tho', 'veGoc'].includes(d.ten)) assert.ok([...dangTinh(d)].some((v, i) => Math.abs(v - DANG_NGHI[i]) > 1), d.ten); assert.ok(!d.lap || (d.ket === 'giu' && d.lap[1] <= d.dai), d.ten); }
});
it('có lấy đà: trước động tác chính, người lùn xuống hoặc ngả ngược lại', () => { for (const t of ['chao', 'hoi', 'phanKhich', 'dung', 'xongBai', 'veGoc', 'chiPhai']) { const d = DS.find((x) => x.ten === t)!; let thap = 1; di(d, (v, g) => { if (g < 0.62) thap = Math.min(thap, v[SO.s]); }); assert.ok(thap < 0.965, `${t} ${thap}`); } });
it('không khựng: không kênh nào đổi vận tốc đột ngột', () => {
  const HE: Partial<Record<string, number>> = { x: 1, y: 1, r: 1.2, hx: 1, hy: 1, hr: 1.2, s: 120, hs: 90, q: 13, lx: 1, ly: 1 };
  for (const d of DS) { const a: Float64Array[] = []; di(d, (v) => a.push(Float64Array.from(v))); for (const [k, h] of Object.entries(HE)) for (let i = 2; i < a.length; i += 1) { const j = SO[k as keyof typeof SO]; const gia = Math.abs(a[i][j] - 2 * a[i - 1][j] + a[i - 2][j]) * h!; assert.ok(gia < 2.4, `${d.ten} ${k} giây ${(i * BUOC).toFixed(2)}: ${gia.toFixed(2)} px mỗi khung bình phương`); }
    for (const b of ['T', 'P'] as const) { const cho = (v: Float64Array) => choTay(b, v[SO[`a${b}`]], v[SO[`n${b}`]]); for (let i = 2; i < a.length; i += 1) { const [x0, y0] = cho(a[i - 2]); const [x1, y1] = cho(a[i - 1]); const [x2, y2] = cho(a[i]); const gia = Math.hypot(x2 - 2 * x1 + x0, y2 - 2 * y1 + y0); assert.ok(gia < 2.6, `${d.ten} tay ${b} giây ${(i * BUOC).toFixed(2)}: ${gia.toFixed(2)}`); } }
  }
});
it('tay không quá tầm với, không xuyên màn hình mặt khi hạ xuống', () => { for (const d of DS) di(d, (v, t) => { for (const b of ['T', 'P'] as const) { const n = v[SO[`n${b}`]]; assert.ok(n > 2 && n < TAM_TAY + 5, `${d.ten} ${b} ${t.toFixed(2)}: ${n.toFixed(1)}`); } }); });
it('khớp vai và cổ tay liền ở MỌI khung: hở không quá 0,5 px; vai nằm trong thân, không lấn màn hình ngực; hai tay dày bằng nhau', () => {
  for (const d of DS) di(d, (v, t) => { for (const b of ['T', 'P'] as const) {
    const k = khopTay(v, b); const m = /^M([-\d.]+) ([-\d.]+)C.* ([-\d.]+) ([-\d.]+)$/.exec(duongTay(k))!; const [ax, ay, ex, ey] = m.slice(1).map(Number); const [hx, hy] = choTay(b, v[SO[`a${b}`]], v[SO[`n${b}`]]);
    assert.ok(Math.hypot(ax - k.vai[0], ay - k.vai[1]) <= 0.5 && Math.hypot(ex - hx, ey - hy) <= 0.5, `${d.ten} ${b} ${t.toFixed(2)}`);
    /* mép thân x 50..118, màn hình ngực 61,5..106,5 (dời theo hướng quay) */ const r = DAY_TAY / 2; assert.ok(k.vai[0] > 50 && k.vai[0] < 118 && k.vai[1] > 103 && k.vai[1] < 140, `${d.ten} vai ${b}`); const mh = b === 'T' ? 61.5 + v[SO.q] * 13 - (k.vai[0] + r) : k.vai[0] - r - (106.5 + v[SO.q] * 13); assert.ok(mh > -8.5, `${d.ten} vai ${b} lấn màn hình ngực ${(-mh).toFixed(1)} ở ${t.toFixed(2)}`);
  } });
  const ve = doc('./hinhDien.ts'); assert.equal((ve.match(/stroke-width="\$\{DAY_TAY\}"/g) ?? []).length, 1); assert.equal((ve.match(/r="9" fill="\$\{SANG\}"/g) ?? []).length, 1); /* một bản vẽ dùng cho cả hai tay */
});
it('đồ cầm tay nằm trong nhóm bàn tay và có ngón nắm đè lên, nên không trượt, không xuyên', () => {
  const ve = doc('./hinhDien.ts'); assert.match(ve, /<g data-o="h\$\{b\}">.*<circle r="9".*<g data-o="v\$\{b\}"><\/g><g data-o="tr\$\{b\}"><\/g><\/g>/); const nam = /const NAM[^=]*= \{([\s\S]*?)\n\};/.exec(ve)![1];
  for (const d of DS) for (const x of d.vat ?? []) if (x.ten !== 'ngon') assert.ok(new RegExp(`\\b${x.ten}: `).test(nam), `${d.ten}: ${x.ten} chưa có ngón nắm`);
});
it('màn hình ngực không bị tay che, trừ động tác cố ý (cầm bảng, chống cằm, gõ cờ lê)', () => {
  for (const d of DS) { if (['hoi', 'dangNghi', 'loiMayChu'].includes(d.ten)) continue; let che = 0; let tong = 0; di(d, (v) => { tong += 1; for (const b of ['T', 'P'] as const) { const [x, y] = choTay(b, v[SO[`a${b}`]], v[SO[`n${b}`]]); const tr = 61.5 + v[SO.q] * 13; if (x + 9 > tr + 4 && x - 9 < 106.5 + v[SO.q] * 13 - 4 && y - 9 < 128 && y + 9 > 114) { che += 1; break; } } }, 0); assert.ok(che / tong < 0.12, `${d.ten} ${((che / tong) * 100).toFixed(0)}% thời gian`); }
});
it('chân không trượt: thân nghiêng nhún thì bàn chân đứng nguyên, chỉ rời chỗ khi đang bật lên hoặc nhịp mũi chân', () => {
  for (const d of DS) { if (d.ten === 'veGoc') continue; di(d, (v, t) => { for (const b of ['T', 'P'] as const) { const x = v[SO[`c${b}x`]]; const y = v[SO[`c${b}y`]]; const nha = v[SO.by] < -0.5 || (d.nhay ?? []).some((n) => t > n.t - 0.12 && t < n.t + n.dai + 0.4); if (!nha) assert.ok(Math.abs(x - DANG_NGHI[SO[`c${b}x`]]) < 0.6 && Math.abs(y - 145) < 0.6, `${d.ten} ${b} ${t.toFixed(2)}: ${x.toFixed(1)} ${y.toFixed(1)}`); } }); }
});
it('mắt không ra ngoài màn hình mặt', () => { for (const d of DS) di(d, (v, t) => { for (const [b, tam] of [['T', 65], ['P', 103]] as const) { const o = SO[`m${b}0`]; const w = v[o]; const x = tam + v[SO.q] * 8 + v[SO.lx]; const day = 80 + v[SO.ly] + v[o + 5] + Math.max(0, v[o + 6]); const tren = 80 + v[SO.ly] + v[o + 1]; assert.ok(x - w > 37 && x + w < 131 && day < 102 && tren > 50, `${d.ten} ${b} ${t.toFixed(2)}: ${(x - w).toFixed(0)}..${(x + w).toFixed(0)}, ${tren.toFixed(0)}..${day.toFixed(0)}`); } }); });
it('lặp không giật: hết vòng này sang vòng kia liền mạch', () => { for (const d of DS.filter((x) => x.lap)) { const s = chuanBi(d); const [a, b] = d.lap!; for (const t of [b, b + (b - a), b + 7 * (b - a)]) { const x = mau(s, t - BUOC); const y = mau(s, t + BUOC); for (let i = 0; i < x.length; i += 1) assert.ok(Math.abs(x[i] - y[i]) < 3, `${d.ten} ${KENH[i]} ${t}`); } const v1 = mau(s, a + 1.3 + (b - a)); const v5 = mau(s, a + 1.3 + 5 * (b - a)); for (let i = 0; i < v1.length; i += 1) assert.ok(Math.abs(v1[i] - v5[i]) < 0.4, `${d.ten} ${KENH[i]}`); } });
it('nối giữa chừng: chuyển ở bất cứ lúc nào, vị trí và vận tốc đều liền', () => {
  const so = DS.map(chuanBi); for (let k = 0; k < so.length; k += 1) for (const luc of [0.1, 0.33, 0.7, 1.6]) { const n = new NguoiDien(); n.dien(so[k], 0); const a = n.tinh(luc); const a0 = n.tinh(luc - BUOC); n.dien(so[(k * 5 + 3) % so.length], luc); const b = n.tinh(luc); const b1 = n.tinh(luc + BUOC); for (const c of ['x', 'y', 'r', 'hr', 'aT', 'aP', 'nT', 'nP', 'q', 'lx', 'ly', 'cTx', 'cPy'] as const) { const i = SO[c]; assert.ok(Math.abs(a[i] - b[i]) < 1e-6, `${so[k].goc.ten} ${c}`); assert.ok(Math.abs(b1[i] - 2 * b[i] + a0[i]) < 1.6, `${so[k].goc.ten} → ${so[(k * 5 + 3) % so.length].goc.ten} ${c} ở ${luc}: ${Math.abs(b1[i] - 2 * b[i] + a0[i]).toFixed(2)}`); } }
});
it('diễn xong là đứng yên hẳn ở mặt nghỉ, vòng lặp dừng được', () => { for (const d of DS.filter((x) => x.ket === 'nghi')) { const s = chuanBi(d); const n = new NguoiDien(); n.dien(s, 0); assert.ok(s.yen < d.dai + 1.2, `${d.ten} ${s.yen}`); assert.equal(n.conDien(s.yen + 0.01), false); const v = n.tinh(s.yen); for (let i = 0; i < v.length; i += 1) if (!['di', 'cung', 'viet'].includes(KENH[i])) assert.ok(Math.abs(v[i] - DANG_NGHI[i]) < 0.35, `${d.ten} ${KENH[i]} ${v[i]}`); } });
it('thu nhỏ bay về góc: tới nơi là ở lại, không tự trượt về', () => { const s = chuanBi(DS.find((d) => d.ten === 'veGoc')!); for (const t of [1.6, 2.4, 2.8, 5]) assert.ok(mau(s, t)[SO.di] > 0.99, `${t}`); });
it('lò xo: bắt đầu êm, tới đúng đích, nảy vừa phải', () => { assert.equal(loXo(0, 0.4, 0.3), 0); assert.ok(loXo(0.004, 0.4) < 0.01); assert.ok(Math.abs(loXo(2, 0.4, 0.4) - 1) < 1e-3); let dinh = 0; for (let t = 0; t < 1; t += 0.005) dinh = Math.max(dinh, loXo(t, 0.4, 0.4)); assert.ok(dinh > 1.02 && dinh < 1.15); });
it('mắt không bao giờ mỏng tới mức biến mất, kể cả lúc nối đúng nhịp nhắm mắt', () => { const so = DS.map(chuanBi); for (const a of so) for (const b of so) for (const luc of [0.12, 0.5, 1.9]) { const n = new NguoiDien(); n.dien(a, 0); n.dien(b, luc); for (let t = luc; t < luc + 0.7; t += 1 / 40) { const v = n.tinh(t); for (const c of ['mT0', 'mP0'] as const) { const o = SO[c]; const giua = v[o + 5] + v[o + 6] - (v[o + 1] - v[o + 2]); assert.ok(giua > 4.5 && v[o] > 8, `${a.goc.ten} → ${b.goc.ten} ${t.toFixed(2)}: ${giua.toFixed(1)}`); } } } });
