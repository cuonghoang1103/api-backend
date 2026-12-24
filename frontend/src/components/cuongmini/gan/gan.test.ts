import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import type { ViecRobot } from '../dang';
import type { DongTac, NetMat } from '../dien/kieu';
import { doTuAm, miengLuc } from '../dien/tieng';
import { CAC_TIENG } from '../tieng/boTieng';
import { conCho, TRANG_THAI_CU, VIEC_CU } from '../dien/doiChieu';
import { anhXa, DAI_MOI, DAU, doiDich, NGHI_DU, TU_HET, xongDien, type Dien, type Mood } from './anhXa';
import { MAC_DINH, quyetCo } from './co';
import { chuyenChamXong, duocDien, imLang, TINH_HUONG, type MaTinhHuong, type TinhHuong } from './tinhHuong';

const doc = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8'); const dt = (ten: string) => JSON.parse(doc(`../dien/dongTac/${ten}.json`)) as DongTac; const D = (dongTac: Dien['dongTac'], net?: Dien['net']): Dien => ({ dongTac, ...(net && { net }) });
const MOOD: Mood[] = ['thuong', 'nghi', 'noi', 'vui', 'vay', 'mung', 'nghe', 'ngu', 'boiRoi', 'lo', 'matMang', 'buon'];

describe('gắn máy diễn mới vào web', () => {
  it('cờ mặc định tắt chừng nào còn dáng cũ chưa có bản mới; tắt cứng được; máy tự bật thử hoặc tự về bản cũ được', () => {
    if (conCho().length) assert.notEqual(MAC_DINH, 'bat'); assert.equal(quyetCo('tat', null), false); assert.equal(quyetCo('bat', null), true); assert.equal(quyetCo('bat', 'cu'), false); assert.equal(quyetCo('tat', 'moi'), true); assert.equal(quyetCo('tatCung', 'moi'), false);
  });
  it('tắt cờ thì không tải gì: CuongMiniRobot chỉ nạp lớp mới bằng import động, tệp nạp sẵn không kéo theo máy diễn', () => {
    const r = doc('../CuongMiniRobot.tsx'); assert.match(r, /import\('\.\/gan\/ThanMoi'\)/); assert.doesNotMatch(r, /import (?!type)[^;(]*from '\.\/(?:gan\/(?:ThanMoi|anhXa)|dien\/)/); assert.match(r, /<RobotKhop /);
    for (const f of ['./co.ts', './tinhHuong.ts']) assert.doesNotMatch(doc(f), /^import (?!type)[^;]*from '(?!react')/m, f);
  });
  it('mọi cảm xúc, mọi việc của bản cũ đều có đường đi: sang động tác có tệp thật, hoặc ở lại bản cũ khi bảng đối chiếu nói còn thiếu', () => {
    const net = JSON.parse(doc('../dien/netMat.json')) as Record<string, NetMat>; const kiem = (d: Dien | 'cu', con: boolean, ten: string) => { assert.equal(d === 'cu', con, ten); if (d !== 'cu') { if (d.dongTac) assert.ok(existsSync(new URL(`../dien/dongTac/${d.dongTac}.json`, import.meta.url)), ten); if (d.net) assert.ok(net[d.net], ten); } };
    for (const v of Object.keys(VIEC_CU) as ViecRobot[]) kiem(anhXa({ mood: 'thuong', viec: v, tuGiuNhip: false }), 'cho' in VIEC_CU[v], v);
    for (const m of MOOD) { const k = m === 'vay' || m === 'ngu' ? VIEC_CU[m] : TRANG_THAI_CU[m]; kiem(anhXa({ mood: m, viec: null, tuGiuNhip: false }), m !== 'thuong' && 'cho' in k, m); }
    assert.deepEqual(anhXa({ mood: 'thuong', viec: null, tuGiuNhip: false }), D(null)); assert.equal(anhXa({ mood: 'noi', viec: null, tuGiuNhip: true }), 'cu'); assert.equal(anhXa({ mood: 'thuong', viec: 'viecLa' as ViecRobot, tuGiuNhip: false }), 'cu');
  });
  it('độ dài khai tay khớp với JSON', () => {
    for (const [ten, ms] of Object.entries(TU_HET)) { const d = dt(ten); assert.ok(!d.lap, ten); assert.equal(Math.round(d.dai * 1000), ms, ten); }
    for (const [v, ms] of Object.entries(DAI_MOI)) { const k = VIEC_CU[v as ViecRobot]; assert.ok('moi' in k, v); if (!('moi' in k)) continue; const d = dt(k.moi); assert.ok(d.lap ? ms! >= d.lap[1] * 1000 - 60 : Math.abs(ms! - d.dai * 1000) < 60, `${v}: ${ms} so với ${d.lap ? d.lap[1] : d.dai}`); }
  });
  it('đang nghĩ rồi có câu trả lời: bật bóng đèn trước, xong mới nói; nghĩ quá ngắn hoặc hỏi hỏng thì không', () => {
    const nghi = doiDich(DAU, D('goNguc'), 'nghi', 0); assert.deepEqual(nghi.dang, D('goNguc')); const ra = doiDich(nghi, D('noi'), 'noi', NGHI_DU + 1); assert.deepEqual([ra.dang, ra.cho], [D('nghiRa'), D('noi')]);
    const vui = doiDich(ra, D('dung'), 'vui', NGHI_DU + 200); assert.deepEqual([vui.dang, vui.cho], [D('nghiRa'), D('dung')]); assert.deepEqual(xongDien(vui, 9000).dang, D('dung'));
    assert.deepEqual(doiDich(nghi, D('noi'), 'noi', 300).dang, D('noi')); assert.deepEqual(doiDich(nghi, D('saiXemLai', 'boiRoi'), 'boiRoi', 5000).dang, D('saiXemLai', 'boiRoi')); assert.equal(doiDich(ra, D('noi'), 'noi', 5000), ra); assert.equal(doiDich(ra, 'cu', 'thuong', 5000).dang, 'cu');
  });
  it('động tác ngắn đang dở thì diễn nốt rồi mới đứng nghỉ; động tác lặp thì dừng ngay', () => {
    const vui = doiDich(DAU, D('dung'), 'vui', 0); const t = doiDich(vui, D(null), 'thuong', 950); assert.deepEqual([t.dang, t.cho], [D('dung'), D(null)]); assert.deepEqual(xongDien(t, 1900).dang, D(null)); assert.deepEqual(doiDich(vui, D('goNguc'), 'nghi', 950).dang, D('goNguc')); assert.deepEqual(doiDich(doiDich(DAU, D('noi'), 'noi', 0), D(null), 'thuong', 500).dang, D(null));
  });
  it('tình huống nào cũng có động tác thật; chuyện tự hết thì diễn đủ dài; chuyện không hạn chỉ dành cho lúc đang chờ', () => {
    for (const [ma, t0] of Object.entries(TINH_HUONG)) { const t: TinhHuong = t0; const d = dt(t.dongTac); assert.ok(d, ma); if (!t.toiDa) assert.ok(['codelab.cham', 'mang.mat'].includes(ma), ma); else if (!d.lap) assert.ok(t.toiDa >= d.dai * 1000 - 1, `${ma}: ${t.toiDa} < ${d.dai}`); if (t.net) assert.ok(doc('../dien/netMat.json').includes(`"${t.net}"`), ma); }
  });
  it('phòng thi, thanh toán: im hẳn; kết quả ngắt được lúc chờ, gõ phím không ngắt được gì; đang nghỉ thì không lặp lại', () => {
    for (const p of ['/exam/prj301/lam-bai', '/checkout', '/payment/abc', '/cart']) { assert.ok(imLang(p), p); for (const m of Object.keys(TINH_HUONG) as MaTinhHuong[]) assert.equal(duocDien(m, null, undefined, 0, p), false); } for (const p of ['/exam', '/code-lab/java/hello', '/', '/cartoon']) assert.ok(!imLang(p), p);
    const P = '/code-lab/java/hello'; assert.ok(duocDien('codelab.xanh', 'codelab.cham', undefined, 0, P)); assert.ok(duocDien('codelab.cham', 'codelab.go', undefined, 0, P)); assert.ok(!duocDien('codelab.go', 'codelab.xanh', undefined, 0, P)); assert.ok(!duocDien('codelab.go', null, 1000, 100_000, P)); assert.ok(duocDien('codelab.go', null, 1000, 200_000, P)); assert.ok(duocDien('bai.dung', 'bai.dung', 0, 500, P));
  });
  it('kết quả chấm: xanh, lỗi, còn bọ, sai ba lần thì kể cho vịt', () => {
    const k = (dat: number, tong: number, loi = false, saiLien = 1) => chuyenChamXong({ dat, tong, loi, saiLien }); assert.equal(k(5, 5, false, 0), 'codelab.xanh'); assert.equal(k(0, 5), 'codelab.loi'); assert.equal(k(0, 0, true), 'codelab.loi'); assert.equal(k(3, 5), 'codelab.do'); assert.equal(k(3, 5, false, 3), 'codelab.keLoi'); assert.equal(k(3, 5, false, 4), 'codelab.do'); assert.equal(k(3, 5, false, 6), 'codelab.keLoi');
  });
  it('tiếng: tên khai ở động tác đều có trong bộ giọng của Cài đặt; một cửa phát, robot chỉ nhép theo; miệng mở đúng lúc tiếng bật ra ở mọi giọng', () => {
    for (const f of readdirSync(new URL('../dien/dongTac/', import.meta.url))) for (const [, ten] of dt(f.slice(0, -5)).tieng ?? []) assert.ok((CAC_TIENG as readonly string[]).includes(ten), `${f} ${ten}`); for (const [ma, t] of Object.entries(TINH_HUONG) as Array<[string, TinhHuong]>) if (t.tieng) assert.ok(dt(t.dongTac).tieng?.length, `${ma} khai có tiếng mà động tác không có mốc tiếng`);
    assert.doesNotMatch(doc('./ThanMoi.tsx'), /new Audio|AudioContext|\.mp3/); const nhip = 24000; const am = Float32Array.from({ length: nhip * 0.6 }, (_, i) => (i < nhip * 0.12 || i > nhip * 0.44 ? 0 : Math.sin(i * 0.2) * 0.4)); const m = doTuAm(am, nhip); assert.ok(Math.abs(m.dau - 0.12) < 0.05, `${m.dau}`); assert.ok(miengLuc(m, 0.03).mo * miengLuc(m, 0.03).vao < 0.05); assert.ok(miengLuc(m, 0.25).mo > 0.7); assert.equal(miengLuc(m, 0.63).vao, 0); assert.doesNotThrow(() => doTuAm(new Float32Array(0), nhip));
  });
});
