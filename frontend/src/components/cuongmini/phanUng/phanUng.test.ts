/** npx tsx --test frontend/src/components/cuongmini/phanUng/phanUng.test.ts : luật thuần của phản ứng lớn và lúc rảnh. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';
import { DAI_TRO, DAI_MOI, TU_HET } from '../gan/anhXa';
import { chonDong, DAI_DONG, KHI_TRO, KHO_DIEN } from '../gan/khoDien';
import { GIU_CHUOI, SO_DAU, chonLoiHoc, ghiKetQua, lenDuoc, type SoHoc } from '../gan/chuoiHoc';
import { duocDien, imLang, khoCua, khoTrongKhung, lonDuoc, TINH_HUONG, type MaTinhHuong, type TinhHuong } from '../gan/tinhHuong';
import { chonTro, coTiengRanh, KHO_EM, KHO_VUI, nghiTro, NHO_TRO, phanUngBam, type TroRanh } from '../ranh';
import { KICH_BAN } from '../dang';
import { CAC_MUC, docMucVui } from '../gan/mucVui';
import { BANG, CHOC_HOP, dongCua, duongCau, SO_CAU, type Chuyen } from './bang';
import { CAC_GIONG } from '../tieng/boTieng';
import { chonCho, coLon } from './cho';
import LOI from './loi.json';
import type { DongTac } from '../dien/kieu';

const doc = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
/** Đọc chữ, không import: tệp máy chủ kéo Prisma theo, tsc của giao diện sẽ đỏ (xem khongKeoMaMayChu.test.ts). */
const MUC_CUONGMINI = JSON.parse((/MUC_CUONGMINI = (\[[^\]]+\]) as const/.exec(doc('../../../../../src/services/userPreferences.service.ts'))?.[1] ?? '[]').replaceAll("'", '"')) as string[];
const chay = (ds: Array<['dung' | 'sai', string?]>, tu: SoHoc = SO_DAU) => { let so = tu; const ra: string[] = []; ds.forEach(([k, cau], i) => { const r = ghiKetQua(so, k, 1000 * i, cau); so = r.so; ra.push(r.ma); }); return { so, ra }; };

describe('chuỗi đúng, sai', () => {
  it('đúng 3, 5, 10 câu liền là chuyện lớn; quá 10 thì cứ mười câu một lần', () => {
    const { ra } = chay(Array.from({ length: 21 }, () => ['dung'] as ['dung'])); assert.deepEqual(ra.slice(0, 10), ['bai.dung', 'bai.dung', 'bai.dung3', 'bai.dung', 'bai.dung5', 'bai.dung', 'bai.dung', 'bai.dung', 'bai.dung', 'bai.dung10']);
    assert.equal(ra[14], 'bai.dung'); assert.equal(ra[19], 'bai.dung10'); assert.equal(ra[20], 'bai.dung');
  });
  it('sai thì chuỗi về không; sai 3 lần liền thì gợi ý hỏi CuongMini, sau đó cứ ba lần một lần', () => {
    assert.deepEqual(chay([['dung'], ['dung'], ['sai'], ['dung'], ['dung']]).ra, ['bai.dung', 'bai.dung', 'bai.sai', 'bai.saiDung', 'bai.dung']);
    assert.deepEqual(chay(Array.from({ length: 7 }, () => ['sai'] as ['sai'])).ra, ['bai.sai', 'bai.sai', 'bai.sai3', 'bai.sai', 'bai.sai', 'bai.sai3', 'bai.sai']);
  });
  it('sai rồi làm đúng: biết là câu nào thì phải đúng lại chính câu đó, kể cả khi quay lại sau', () => {
    assert.deepEqual(chay([['sai', 'a'], ['dung', 'b'], ['dung', 'a'], ['dung', 'a']]).ra, ['bai.sai', 'bai.dung', 'bai.saiDung', 'bai.dung']);
    assert.deepEqual(chay([['sai', 'a'], ['sai', 'a'], ['dung', 'a']]).ra, ['bai.sai', 'bai.sai', 'bai.saiDung']);
  });
  it('nghỉ lâu quá thì chuỗi cũ không tính nữa', () => { const { so } = chay([['dung'], ['dung']]); assert.equal(ghiKetQua(so, 'dung', 2000 + GIU_CHUOI, undefined).ma, 'bai.dung'); assert.equal(ghiKetQua(so, 'dung', 2000, undefined).ma, 'bai.dung3'); });
});

describe('luật im và nhường', () => {
  it('đang thi, đang trả tiền: im hẳn, kể cả chuyện lớn; xem kết quả sau khi nộp thì được', () => {
    for (const p of ['/exam/12', '/exam/phong/3', '/exam/attempt/9', '/checkout', '/payment/x', '/language/en/ielts/thi-may', '/language/en/ielts/thi-may/noi']) { assert.ok(imLang(p), p); for (const m of Object.keys(TINH_HUONG) as MaTinhHuong[]) assert.equal(duocDien(m, null, undefined, 0, p), false, `${p} ${m}`); }
    assert.equal(duocDien('bai.xong', null, undefined, 0, '/exam/attempt/9', true), true); assert.equal(duocDien('bai.xong', null, undefined, 0, '/checkout', true), false); assert.ok(!imLang('/language/en/ielts')); assert.ok(!imLang('/exam'));
  });
  it('giờ nghỉ: mở bài, rủ nghỉ, quay lại không lặp dày; đúng sai thì lúc nào cũng được', () => {
    const P = '/courses/a/learn'; assert.ok(duocDien('bai.mo', null, undefined, 0, P)); assert.ok(!duocDien('bai.mo', null, 0, 60_000, P)); assert.ok(duocDien('bai.mo', null, 0, 11 * 60_000, P)); assert.ok(!duocDien('hoc.nghi', null, 0, 20 * 60_000, P)); assert.ok(duocDien('bai.dung', null, 0, 10, P)); assert.ok(duocDien('bai.sai', 'bai.dung', 0, 10, P));
    /* mở bài không được cắt ngang câu vừa đúng; xong bài thì cắt được */ assert.ok(!duocDien('bai.mo', 'bai.dung', undefined, 0, P)); assert.ok(duocDien('bai.xong', 'bai.dung', undefined, 0, P));
  });
  it('mức Vui nhộn, Vừa, Yên tĩnh: Vừa chỉ nhảy ra ở mốc lớn, Yên tĩnh không nhảy ra; dữ liệu lạ là Vui nhộn', () => {
    assert.ok(lonDuoc('bai.dung', 'vui') && !lonDuoc('bai.dung', 'vua') && !lonDuoc('bai.dung', 'yen')); assert.ok(lonDuoc('bai.dung5', 'vua') && lonDuoc('bai.xong', 'vua') && !lonDuoc('bai.xong', 'yen')); assert.ok(!lonDuoc('codelab.go', 'vui') && !lonDuoc('mang.mat', 'vui')); assert.deepEqual([...MUC_CUONGMINI], [...CAC_MUC]); assert.deepEqual([docMucVui(undefined), docMucVui('x'), docMucVui('yen')], ['vui', 'vui', 'yen']);
  });
  it('lên tiếng khi lên được: chỉ con lớn hoặc con nhỏ mới, không bao giờ hai', () => { assert.equal(lenDuoc({ lon: true, nho: true }), 'lon'); assert.equal(lenDuoc({ lon: false, nho: true }), 'nho'); assert.equal(lenDuoc({ lon: false, nho: false }), null); });
});

describe('bảng phản ứng và câu nói', () => {
  const net = readdirSync(new URL('../dien/dongTac/', import.meta.url)).map((f) => f.slice(0, -5)); const CAC = Object.keys(BANG) as Chuyen[];
  it('chuyện lớn nào cũng có động tác thật, có việc của bản cũ để lùi về, diễn 1,5 tới 4 giây', () => {
    for (const c of CAC) { const b = BANG[c]; assert.ok(b.cu in KICH_BAN, `${c} ${b.cu}`); for (const moi of dongCua(c)) { assert.ok(net.includes(moi), `${c} ${moi}`); const d = JSON.parse(doc(`../dien/dongTac/${moi}.json`)) as DongTac; assert.ok(!d.toc, `${moi} là dáng đi, đứng tại chỗ sẽ trượt chân`); } assert.ok(b.dai >= 1500 && b.dai <= 4000, c); }
    for (const [ma, t0] of Object.entries(TINH_HUONG)) { const t: TinhHuong = t0; if (t.lon) assert.ok(t.lon in BANG, ma); } for (const c of CAC) if (!['ranh', 'choc'].includes(c)) assert.ok(Object.values(TINH_HUONG).some((t) => (t as TinhHuong).lon === c), c);
  });
  it('mỗi chuyện 4 tới 8 câu, đủ hai tiếng, dưới 8 từ; khi sai không câu nào chê; có gợi ý thử lại', () => {
    for (const c of CAC) { const ds = LOI[c]; assert.ok(ds.length >= 4 && ds.length <= 8, `${c} ${ds.length}`); for (const [vi, en] of ds) for (const x of [vi, en]) assert.ok(x.length > 3 && x.split(/\s+/).length < 8, x); }
    const sai = [...LOI.sai, ...LOI.sai3].flat().join(' ').toLowerCase(); assert.doesNotMatch(sai, /sai bét|dở|kém|tệ|ngốc|lười|wrong|bad|fail|stupid/); assert.match(sai, /thử lại/);
  });
  it('câu xoay vòng: đi hết lượt mới lặp, hai câu liền nhau không trùng; xong bài điểm thấp thì chọn câu nhẹ nhàng', () => {
    for (const c of CAC) { const n = LOI[c].length; let gan: number[] = []; const ra: number[] = []; for (let i = 0; i < n * 3; i += 1) { const k = chonLoiHoc(n, gan, (i * 0.37) % 1); gan = [...gan, k].slice(-(n - 1)); ra.push(k); } for (let i = 0; i + n <= ra.length; i += n) assert.equal(new Set(ra.slice(i, i + n)).size, n, c); }
    assert.ok([0, 0.3, 0.6, 0.99].every((x) => [1, 2, 5].includes(chonLoiHoc(6, [], x, [1, 2, 5]))));
  });
  it('chuyện nào cũng có từ ba động tác khác nhau, ở con lớn lẫn con ở góc; xoay vòng, không bao giờ một động tác hai lần liền, kể cả khi đổi chuyện', () => {
    for (const [c, ds] of Object.entries(KHO_DIEN)) assert.ok(new Set(ds).size === ds.length && ds.length >= 3, c); assert.ok(KHI_TRO.length >= 3); for (const [ma, t] of Object.entries(TINH_HUONG)) if ('lon' in t) assert.ok(khoCua(ma as MaTinhHuong).length >= 3, ma);
    let truoc = ''; const dem = new Map<string, Set<string>>(); const ten = Object.keys(KHO_DIEN) as Array<keyof typeof KHO_DIEN>; for (let i = 0; i < 600; i += 1) { const c = ten[(i * i + (i >> 3)) % ten.length]; const d = chonDong(c, KHO_DIEN[c], (i * 0.37) % 1); assert.notEqual(d, truoc, `${i} ${c}`); truoc = d; dem.set(c, (dem.get(c) ?? new Set()).add(d)); } for (const [c, x] of dem) assert.equal(x.size, KHO_DIEN[c as keyof typeof KHO_DIEN].length, c);
  });
  it('độ dài khai trong kho khớp với tệp động tác', () => { for (const t of new Set([...Object.values(KHO_DIEN).flat(), ...KHI_TRO])) { const d = JSON.parse(doc(`../dien/dongTac/${t}.json`)) as DongTac; const ms = DAI_DONG[t]; assert.ok(ms, t); assert.ok(Math.abs(ms! - (d.lap ? d.lap[1] : d.dai) * 1000) < 60, `${t} ${ms}`); if (!d.lap) assert.equal(TU_HET[t], ms, t); } });
  it('một giọng: câu nói đúng tiếng của giọng đang chọn, giọng chưa thu câu thì không mượn', () => { assert.deepEqual(CAC_GIONG.map((g) => duongCau(g, ['dung', 0])?.split('/')[4] ?? null), ['ja', 'vi', 'en', 'zh', null]); const p = doc('../tieng/phatTieng.ts'); assert.doesNotMatch(p, /'(?:nana|mochi|viet|trung)'/); });
  it('mỗi câu có tệp tiếng Nhật, Việt, Anh, Trung, nhỏ và không rỗng', () => {
    const C = new URL('../../../../public/sounds/cuongmini/song/', import.meta.url); if (!existsSync(C)) return; let tong = 0;
    for (const c of CAC) LOI[c].forEach((_, i) => { for (const nn of ['ja', 'vi', 'en', 'zh']) { const n = statSync(new URL(`${nn}/${c}-${i + 1}.mp3`, C)).size; assert.ok(n > 3000 && n < 24_000, `${nn}/${c}-${i + 1} ${n}`); tong += n; } }); assert.ok(tong < 4_500_000, `${tong}`);
  });
});

describe('lời đã nằm trong khung (Code Lab)', () => {
  it('chưa đúng thì nghĩ cùng, soi cùng: không cười tít mắt, ngực không có tim; đạt thì mới vui', () => {
    for (const ma of ['codelab.lechMau', 'codelab.do', 'codelab.loi', 'codelab.keLoi'] as const) for (const t of khoTrongKhung(ma)) { const d = JSON.parse(doc(`../dien/dongTac/${t}.json`)) as DongTac & { nguc?: Array<[number, string]> }; assert.ok(!(d.nguc ?? []).some(([, x]) => x === 'tim'), t); assert.doesNotMatch(JSON.stringify(d), /"mat":"cuoi"/, t); }
    assert.deepEqual(khoTrongKhung('codelab.khopMau'), khoCua('codelab.khopMau'));
  });
  it('trang làm bài báo kết quả với `trongKhung`: không nhảy ra to, không mở bong bóng; câu chỉ chỗ có ở khung so và ở dòng kết luận của máy chấm', () => {
    assert.match(doc('../gan/tinhHuong.ts'), /lon: !!lon && !them\.trongKhung &&/); const dan = doc('../../code-lab/kiemBai/KhungDan.tsx'); assert.match(dan, /'codelab\.lechMau' : 'codelab\.khopMau', \{ trongKhung: true \}/); assert.match(dan, /<LoiCuongMini trang=\{kq\.khop/);
    assert.match(doc('../../../app/code-lab/[trackSlug]/[exerciseSlug]/TrangBaiClient.tsx'), /chuyenChamXong\(.*\{ trongKhung: true \}\)/); assert.match(doc('../../code-lab/TestPanel.tsx'), /keo && <p className="cl-tp-keo">/);
  });
  it('cả trang một con: con trong khung đang thấy thì con ở góc ẩn, bài đạt không gọi thêm con lớn, pháo giấy không ra khỏi cột robot', () => {
    const loi = doc('../../code-lab/kiemBai/LoiCuongMini.tsx'); assert.match(loi, /useLopHtml\('co-mini-khung', trongTam\)/); assert.match(loi, /if \(!co \|\| !laChu\) return/); assert.match(doc('../../../app/ui-v2.css'), /html\.co-mini-khung body \.ai-robot-fab[^{]*\{ display: none !important; \}/);
    assert.doesNotMatch(doc('../../../app/code-lab/[trackSlug]/[exerciseSlug]/TrangBaiClient.tsx'), /baoHoc\(/); assert.match(doc('../../code-lab/kiemBai/kiem-bai.module.css'), /canvas\[data-cm-phao\] \{[^}]*clip-path/);
  });
});

describe('chỗ đứng của con lớn', () => {
  const man = { w: 1440, h: 900 }; const nut = { x: 1343, y: 803, w: 66, h: 65 };
  it('cỡ: máy tính 150 tới 200, điện thoại 110 tới 130', () => { for (const w of [820, 1024, 1440, 1920]) assert.ok(coLon(w) >= 150 && coLon(w) <= 200, `${w}`); for (const w of [320, 390, 430]) assert.ok(coLon(w) >= 110 && coLon(w) <= 130, `${w}`); });
  it('có lời dẫn thì bong bóng luôn hiện, kể cả khi quanh đó kín nút; lúc ấy nút tắt tiếng không chặn bấm', () => { const m = doc('./PhanUngLon.tsx'); assert.match(m, /datBong\(them\.keo && phuDe !== 'tat' \? \{ khongNut: true/); assert.match(m, /\(!chat \|\| keo\) &&/); });
  it('góc trống thì đứng ngay góc, trọn trong màn; vướng nút thì nhỏ lại hoặc dịch lên; kín cả thì thôi, không bao giờ đè lên nút', () => {
    const a = chonCho(nut, man, () => false)!; assert.ok(a.x + a.co <= man.w && a.y + a.co <= man.h && a.x + a.co > nut.x + nut.w - 12); assert.ok(a.co >= 150);
    const cam = { x: 1100, y: 780, w: 170, h: 60 }; const de = (r: { x: number; y: number; w: number; h: number }) => r.x < cam.x + cam.w && r.x + r.w > cam.x && r.y < cam.y + cam.h && r.y + r.h > cam.y; const b = chonCho(nut, man, de)!; assert.ok(b && !de({ x: b.x, y: b.y, w: b.co, h: b.co }));
    assert.equal(chonCho(nut, man, () => true), null); const dt = chonCho({ x: 316, y: 700, w: 66, h: 65 }, { w: 390, h: 844 }, () => false)!; assert.ok(dt.x >= 0 && dt.x + dt.co <= 390 && dt.co <= 130);
  });
});

describe('lúc rảnh', () => {
  const daTro = (c: Parameters<typeof chonTro>[1], n = 400) => { let gan: TroRanh[] = []; const ra: TroRanh[] = []; let x = 0.13; for (let i = 0; i < n; i += 1) { x = (x * 9301 + 0.49297) % 1; const t = chonTro(gan, c, x); gan = [...gan, t].slice(-NHO_TRO); ra.push(t); } return ra; };
  it('ít nhất 25 trò, không lặp trong 8 lần gần nhất; trò nào cũng có tệp và biết dài bao lâu', () => {
    assert.equal(NHO_TRO, 8); const ra = daTro({ moi: true }); assert.ok(new Set(ra).size >= 28, `${new Set(ra).size}`); ra.forEach((t, i) => assert.ok(!ra.slice(Math.max(0, i - 8), i).includes(t), `${i} ${t}`));
    for (const t of [...KHO_VUI, ...KHO_EM]) { if (!t.startsWith('m:')) { assert.ok(t in KICH_BAN, t); continue; } const ten = t.slice(2); const d = JSON.parse(doc(`../dien/dongTac/${ten}.json`)) as DongTac; assert.ok(!d.toc, `${ten}: dáng đi`); const ms = DAI_TRO[ten as keyof typeof DAI_TRO]; assert.ok(ms, ten); assert.ok(d.lap ? ms! >= d.lap[1] * 1000 - 60 && ms! <= 10_000 : Math.abs(ms! - d.dai * 1000) < 60, `${ten} ${ms}`); } assert.ok(DAI_MOI.vay);
  });
  it('máy diễn mới chưa tải thì chỉ chọn trò của bản cũ, vẫn không lặp dày', () => { const ra = daTro({ moi: false }); assert.ok(ra.every((t) => !t.startsWith('m:'))); assert.ok(new Set(ra).size >= 12); ra.forEach((t, i) => assert.ok(!ra.slice(Math.max(0, i - 8), i).includes(t))); });
  it('trang học: chỉ trò êm nhưng đa dạng; không nhảy nhót, không pháo', () => { const ra = new Set(daTro({ moi: true, em: true })); assert.ok(ra.size >= 12, `${ra.size}`); for (const x of ['nhay', 'coVu', 'nhunNhay', 'm:deploy', 'm:truot', 'm:nem', 'm:phanKhich']) assert.ok(!ra.has(x as TroRanh), x); });
  it('khuya vẫn vui: trò buồn ngủ chỉ xen vào chừng một phần ba; ban ngày không có trò ôm gối', () => { const ra = daTro({ moi: true, khuya: true }, 1200); const ngu = ra.filter((t) => ['khuya', 'ngap', 'cacao', 'm:ngoiCaCao', 'm:vuonVai'].includes(t)).length / ra.length; assert.ok(ngu > 0.12 && ngu < 0.45, `${ngu}`); assert.ok(new Set(ra).size >= 25); assert.ok(!daTro({ moi: true }).includes('khuya')); });
  it('trò tuyết chỉ có mùa đông; có nhạc thì xen trò nhún nhảy, nghe nhạc', () => { const T = ['tuyet', 'm:dapTuyet', 'm:truot', 'm:hungTuyet', 'm:nem']; assert.ok(!daTro({ moi: true }).some((t) => T.includes(t))); assert.ok(T.every((t) => daTro({ moi: true, dong: true }, 900).includes(t as TroRanh))); const nhac = daTro({ moi: true, nhac: true }); assert.ok(nhac.filter((t) => ['nhunNhay', 'taiNghe'].includes(t)).length >= nhac.length / 5); });
  it('nhịp: trò đầu 5 tới 7 giây, sau đó 10 tới 16; trang học 16 tới 26; mức Vừa, Yên tĩnh thưa hơn', () => {
    const k = (o: Parameters<typeof nghiTro>[0]) => [nghiTro(o, 0), nghiTro(o, 1)]; assert.deepEqual(k({ dau: true }), [5000, 7000]); assert.deepEqual(k({}), [10_000, 16_000]); assert.deepEqual(k({ em: true }), [16_000, 26_000]); assert.ok(nghiTro({ em: true, dau: true }, 0) >= 5000 && nghiTro({ em: true, dau: true }, 1) <= 16_000); assert.ok(nghiTro({ muc: 'vua' }, 0) > 16_000); assert.ok(nghiTro({ muc: 'yen' }, 0) >= 34_000);
  });
  it('lúc rảnh lên tiếng: thưa, ban ngày, không ở trang học, chỉ mức Vui nhộn', () => { const c = { nay: 200_000, truoc: 0, em: false, gio: 15, muc: 'vui' as const }; assert.ok(coTiengRanh(c, 0)); assert.ok(!coTiengRanh({ ...c, nay: 119_000 }, 0)); assert.ok(!coTiengRanh({ ...c, em: true }, 0)); assert.ok(!coTiengRanh({ ...c, gio: 22 }, 0) && !coTiengRanh({ ...c, gio: 5 }, 0) && coTiengRanh({ ...c, gio: 21 }, 0)); assert.ok(!coTiengRanh({ ...c, muc: 'vua' }, 0)); assert.ok(!coTiengRanh({ ...c, nay: 130_000 }, 0.99)); });
  it('bấm: mỗi lần một phản ứng khác; chọc dồn dập thì dỗi rồi chóng mặt', () => { let gan: string[] = []; const ra: string[] = []; for (let i = 0; i < 12; i += 1) { const v = phanUngBam(1, gan, (i * 0.31) % 1); gan = [...gan, v].slice(-4); ra.push(v); } assert.ok(new Set(ra).size >= 5); ra.forEach((v, i) => assert.ok(!ra.slice(Math.max(0, i - 4), i).includes(v))); assert.equal(phanUngBam(5, [], 0), 'doi'); assert.equal(phanUngBam(8, [], 0), 'chong'); });
});

it('câu nói lúc bị bấm và lúc rảnh có đủ trong kho và có chỗ gọi', () => { for (const [c, n] of Object.entries(SO_CAU)) assert.equal((LOI as Record<string, unknown[]>)[c].length, n); for (const [v, ds] of Object.entries(CHOC_HOP)) { assert.ok(v in KICH_BAN, v); assert.ok(ds.every((i) => i < SO_CAU.choc), v); } const dk = doc('../dieuKhienRobot.ts'); assert.match(dk, /keuRieng\(t, 'choc', v\)/); assert.match(dk, /'ranh'\)/); });
it('nhẹ lần đầu: nút góc chỉ kéo theo phần gác cửa, cảnh lớn và kho câu nạp sau', () => {
  const g = doc('./SanPhanUng.tsx'); assert.match(g, /import\('\.\/PhanUngLon'\)/); assert.doesNotMatch(g, /^import (?!type)[^\n]* from '\.\/(?:PhanUngLon|PhuDeNho|bang|hat|loi)/m); for (const f of ['../gan/baoHoc.ts', '../gan/chuoiHoc.ts', '../gan/mucVui.ts']) assert.doesNotMatch(doc(f), /from '(?:\.\.\/dien|\.\/ThanMoi|\.\.\/phanUng|@\/store)/, f);
});
it('bấm tắt tiếng, ở con lớn hay ở con nhỏ, thì chữ còn đứng lại để đọc', () => { const m = doc('./PhanUngLon.tsx'); assert.match(m, /oNut\.current\?\.contains\(e\.target\) \|\| e\.target\.closest\('\.cm-loa'\)/); assert.match(doc('../tieng/NutLoa.tsx'), /lop = 'cm-loa'/); });
it('không cướp focus, không chặn bấm (trừ đúng một nút tắt tiếng, vùng bấm 44 px trên màn cảm ứng), không dịch bố cục', () => { const c = doc('./phanUng.module.css'); assert.match(c, /\.lop \{[^}]*position: fixed[^}]*pointer-events: none/); const t = doc('./PhanUngLon.tsx'); assert.doesNotMatch(t, /\.focus\(|scrollIntoView|autoFocus|tabIndex/); assert.match(t, /aria-hidden/); assert.equal((c.match(/pointer-events: auto/g) ?? []).length, 1); assert.match(c, /\.lop \.nutIm \{ pointer-events: auto/); assert.match(c, /@media \(pointer: coarse\) \{ \.nutIm \{ width: 44px; height: 44px/); assert.match(t, /aria-label=\{nhanNut\}/); assert.match(t, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/); assert.match(t, /datTiengTat\(true\)/); assert.match(t, /duocNoi\.current = phuDe === 'tat' \|\| !!bong/); assert.match(t, /duocNoi\.current \? vua\.cau : null/); });
