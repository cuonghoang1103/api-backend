/** npx tsx --test frontend/src/components/cuongmini/ban/ban.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { TAM_VOI, daiKichBan, vai, type Khung } from '../dang';
import { NGHE, RIENG, CAC_EMOTE, emoteCua } from './kichBanBan';
import { rongCan } from './choKhach';
import { mayDuKhach, CACH_NHAU, KHACH_GHE_BAT, LAN_DAU, MOI_PHIEN, khachCua, nenMoi, troKhach, type Canh } from './lichKhach';
import { CAC_TRO_NHOM, canhNhom } from './troNhom';

const doc = (t: string) => fs.readFileSync(new URL(t, import.meta.url), 'utf8'); const da = doc('./daBan.tsx'); const hinh = doc('../hinhRobot.tsx');
const BAN = ['coder', 'tutor', 'researcher', 'reviewer', 'translator', 'builder', 'buddy'] as const;
const tay = (ten: string, ds: readonly Khung[]) => ds.forEach(({ d }, i) => { for (const b of ['T', 'P'] as const) { const [x, y] = vai(d, b); const h = b === 'T' ? d.tT : d.tP; const xa = Math.hypot(h[0] - x, h[1] - y); assert.ok(xa <= TAM_VOI + 7 && xa >= 4, `${ten} ${i} tay ${b}: ${xa.toFixed(0)}`); } });
it('bảy bạn đều có bản vẽ và đủ sáu emote, tay với tới, đồ vật có hình, không trò nào dài quá 9 giây', () => {
  for (const b of BAN) { assert.match(da, new RegExp(`\\n  ${b}: \\{`)); for (const e of CAC_EMOTE) { const ds = emoteCua(b, e); assert.ok(ds.length >= 3, `${b} ${e}`); assert.ok(daiKichBan(ds) <= 9000, `${b} ${e} ${daiKichBan(ds)}`); tay(`${b} ${e}`, ds); } }
  for (const [b, ds] of [...Object.entries(NGHE), ...Object.entries(RIENG)]) { const rieng = da.slice(da.search(new RegExp(`\\n  ${b}: \\{`)));
    for (const { d } of ds) for (const v of d.vat ?? []) assert.ok(new RegExp(`\\b${v.ten}(?:: |, | \\})`).test(rieng.slice(0, rieng.indexOf('\n  },'))) || new RegExp(`\\b${v.ten}: `).test(hinh), `${b} ${v.ten}`); }
});
it('đập tay: hai bàn tay gặp nhau đúng một chỗ, ngôi sao nổ ở đó', () => {
  const c = canhNhom('dapTay', 2); const cham = c.cho[0].ds.filter((k) => k.d.tP[0] > 160); assert.equal(cham.length, 2); const a = cham[0].d.tP[0]; const b = c.cho[1].x + 168 - cham[0].d.tP[0]; assert.ok(Math.abs(a - b) <= 2, `${a} ${b}`); assert.ok(c.do.every((d) => Math.abs(d.x - a) <= 4));
});
it('cảnh nhóm: ai cũng diễn vừa đủ, đồ vật không bay quá lúc hết cảnh, không ai ra ngoài khung', () => {
  for (const t of CAC_TRO_NHOM) for (const n of [2, 3, 4]) { const c = canhNhom(t, n); assert.ok(c.dai <= 12_000, `${t} ${c.dai}`); for (const p of c.cho) { assert.ok(p.x >= 0 && p.x + 168 <= c.rong + 1, `${t} ${n} x ${p.x} ${c.rong}`); assert.ok(Math.abs(daiKichBan(p.ds) - c.dai) <= 400, `${t} ${daiKichBan(p.ds)} ${c.dai}`); tay(t, p.ds); } for (const d of c.do) assert.ok(d.tu + d.dai <= c.dai + 10); }
});
it('bản vẽ các bạn không nằm trong gói chung: robot chính không nạp tệp nào ở đây; hoạt hình có hạn', () => {
  for (const f of ['../CuongMiniRobot.tsx', '../RobotKhop.tsx', '../dieuKhienRobot.ts', '../giacQuan.ts']) assert.doesNotMatch(doc(f), /from '\.\/ban\//, f); assert.doesNotMatch(doc('./canhNhom.css').replace(/\/\*[\s\S]*?\*\//g, ''), /infinite/);
});
const TOT: Canh = { em: false, rong: 1440, mucDu: true, giam: false, ban: false, cuon: false, an: false, tuoi: LAN_DAU, tuLanTruoc: null, daGhe: 0, yen: 5000, ranh: true };
it('khách ghé thưa và đúng lúc: không ở trang học, máy yếu, màn hẹp, lúc đang chat, đang cuộn hay vừa thao tác', () => {
  assert.ok(nenMoi(TOT)); for (const x of [{ em: true }, { rong: 900 }, { mucDu: false }, { giam: true }, { ban: true }, { cuon: true }, { an: true }, { ranh: false }, { tuoi: LAN_DAU - 1 }, { tuLanTruoc: CACH_NHAU - 1 }, { daGhe: MOI_PHIEN }, { yen: 500 }, { yen: 300_000 }]) assert.ok(!nenMoi({ ...TOT, ...x }), JSON.stringify(x)); assert.ok(LAN_DAU >= 120_000 && CACH_NHAU >= 5 * 60_000 && MOI_PHIEN <= 3);
});
it('khách đầu tiên là bạn phụ trách trang đang xem; sưởi lửa chỉ mùa đông; đứng bên trái robot, không quá 150 px', () => {
  assert.equal(khachCua('/code-lab/two-sum', 0), 'coder'); assert.equal(khachCua('/roadmap', 0), 'researcher'); assert.ok(khachCua('/', 0)); assert.notEqual(khachCua('/', 1), khachCua('/', 2)); for (let i = 0; i < 6; i += 1) assert.notEqual(troKhach(i, false), 'suoiLua');
  for (const t of ['dapTay', 'nhay', 'suoiLua'] as const) { const c = canhNhom(t, 2); const x = ((c.cho[0].x - c.cho[1].x) * 66) / 168; assert.ok(x < -50 && x >= -150, `${t} ${x}`); }
});
it('khách ghé đã được chủ web duyệt; bản vẽ chỉ tải khi có khách, trang không tải sẵn', () => {
  assert.equal(KHACH_GHE_BAT, true); const fab = doc('../../chat/FloatingAIAssistant.tsx'); assert.match(fab, /KHACH_GHE_BAT && <KhachGhe/); assert.doesNotMatch(fab, /from '@\/components\/cuongmini\/ban\/(?!lichKhach')/); assert.doesNotMatch(doc('./lichKhach.ts'), /import (?!type)/); assert.match(doc('./KhachGhe.tsx'), /dynamic\(\(\) => import\('\.\/CanhKhach'\)/); assert.doesNotMatch(doc('./KhachGhe.tsx') + doc('./choKhach.ts'), /import \{[^}]*\} from '\.\/(?:BanNho|daBan|CanhNhom)'/);
  for (const t of ['dapTay', 'nhay', 'suoiLua'] as const) assert.ok(rongCan(t) <= 165 && rongCan(t) >= 100, `${t} ${rongCan(t)}`);
});
it('máy ít nhân, ít bộ nhớ hoặc bật tiết kiệm dữ liệu thì không có khách, trừ khi tự chọn Đầy đủ', () => {
  assert.equal(mayDuKhach({ hardwareConcurrency: 8, deviceMemory: 8 }, false), true); assert.equal(mayDuKhach({}, false), true); for (const m of [{ hardwareConcurrency: 4 }, { deviceMemory: 4 }, { connection: { saveData: true } }]) { assert.equal(mayDuKhach(m, false), false); assert.equal(mayDuKhach(m, true), true); }
});
