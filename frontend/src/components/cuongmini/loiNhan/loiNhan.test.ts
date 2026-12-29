import assert from 'node:assert/strict';
import fs from 'node:fs';
import { it } from 'node:test';
import { KICH_BAN } from '../dang';
import { CUA_MIENG, KHO_CHUNG } from './khoChung';
import { KHO_GIO } from './khoGio';
import { KHO_LE } from './khoLe';
import { KHO, cauHoi, chonLoi, gioHomNay, leHomNay, maCau, muaThi, nhomDuoc, nhomTrang, thuHomNay, type TenNhom, type TinhHinh } from './luat';
import { CACH_NHAU, MOI_PHIEN, NHO_CAU, RANH, VANG_MAT, boNgon, trangCam, vuong, type Canh } from './nhip';

// Đọc chữ trong tệp của máy chủ, không import: import là kéo cả Prisma vào lượt kiểm kiểu của giao diện, bản dựng Docker sẽ đỏ.
const HOI_DAP_WEB = [...fs.readFileSync(new URL('../../../../../src/services/kienThucCuongThai/hoiDapWeb.ts', import.meta.url), 'utf8').matchAll(/^\s*\{ id: '([^']+)'/gm)].map((m) => ({ id: m[1] }));

const moi = Object.entries(KHO).flatMap(([n, x]) => x.cau.map((c, i) => ({ id: maCau(n as TenNhom, i), n: n as TenNhom, c })));
const VIET = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

it('kho câu: hơn 150 câu, câu nào cũng đủ hai thứ tiếng, ngắn, không trùng', () => {
  assert.ok(moi.length >= 300, `${moi.length}`);
  for (const { id, c } of moi) { assert.ok(c[0].length > 3 && c[1].length > 3, id); assert.ok(c[0].length < 60 && c[1].length < 60, `${id} dài ${c[0].length}/${c[1].length}`); assert.match(c[0], VIET, id); assert.doesNotMatch(c[1], VIET, id); assert.notEqual(c[0], c[1], id); assert.doesNotMatch(c[0] + c[1], /[—–]|\s{2}|\.{3}/, id); }
  for (const k of [0, 1] as const) { const ds = moi.map((x) => x.c[k].toLowerCase()); const lap = ds.filter((x, i) => ds.indexOf(x) !== i); assert.deepEqual(lap, []); }
  for (const [n, x] of Object.entries(KHO)) { assert.ok(x.cau.length >= 8, `${n} ${x.cau.length}`); assert.ok(x.dong in KICH_BAN, `${n}: ${x.dong}`); assert.match(x.hoi[0], VIET); assert.doesNotMatch(x.hoi[1], VIET); }
  for (const [n, x] of [...Object.entries(KHO_GIO), ...Object.entries(KHO_LE)]) assert.ok(x.cau.length <= 12, n);
});
it('câu cửa miệng: năm câu mỗi thứ tiếng, rất ngắn', () => { for (const k of ['vi', 'en'] as const) { assert.equal(CUA_MIENG[k].length, 5); for (const x of CUA_MIENG[k]) assert.ok(x.length <= 22, x); } assert.ok(CUA_MIENG.en.every((x) => !VIET.test(x))); });
it('giọng: không trách, không thúc ép, không nói thời tiết, không lộ chuyện chủ web; Valentine không ghép đôi ai', () => {
  const chu = moi.map((x) => `${x.c[0]} | ${x.c[1]}`);
  for (const x of chu) { assert.doesNotMatch(x, /sao (?:bạn )?(?:chưa|không|lại)|lười|thất vọng|phải học|mau lên|nhanh lên|bỏ lỡ|sắp hết hạn|lazy|disappoint|must |hurry|miss out|you should have/i, x); assert.doesNotMatch(x, /mưa|nắng|trời lạnh|trời nóng|rain|sunny|storm/i, x); assert.doesNotMatch(x, /cường|sinh nhật|birthday|\d+\s*(?:người|học viên|users|students)/i, x); }
  for (const c of KHO_LE.valentine.cau) assert.doesNotMatch(c.join(' '), /người yêu|crush|hẹn hò|cặp đôi|lover|boyfriend|girlfriend|date\b|couple/i);
  const dem = [...KHO_GIO.khuya.cau, ...KHO_GIO.rangSang.cau].map((c) => c.join(' ')).join(' '); assert.doesNotMatch(dem, /học tiếp|hại sức khoẻ|không tốt|bad for you/i);
});
it('mẹo và mọi điều nói về web đều trỏ tới câu hỏi đáp còn sống', () => {
  const co = new Set(HOI_DAP_WEB.map((x) => x.id)); for (const { id, c } of moi) { const m = (c as readonly string[])[2]; if (m) assert.ok(co.has(m), `${id}: ${m}`); } assert.ok(KHO_CHUNG.meo.cau.every((c) => c[2]));
});

const nen: Canh = { duong: '/courses', bat: true, an: false, banChat: false, manDay: false, go: false, video: false, hopThoai: false, cuon: false, dangTro: false, yen: RANH, tuCuon: Infinity, tuLanTruoc: null, daHien: 0, boHomNay: 0 };
it('luật hiện: rảnh tay 25 giây, cách 4 phút, sáu lần mỗi phiên, x hai lần thì nghỉ', () => {
  const v = (x: Partial<Canh>) => vuong({ ...nen, ...x }); assert.equal(v({}), null); assert.deepEqual([RANH, CACH_NHAU, MOI_PHIEN], [25_000, 240_000, 6]);
  assert.equal(v({ yen: RANH - 1 }), 'chuaRanh'); assert.equal(v({ yen: VANG_MAT + 1 }), 'vangMat'); assert.equal(v({ tuLanTruoc: CACH_NHAU - 1 }), 'moiHien'); assert.equal(v({ tuLanTruoc: CACH_NHAU }), null); assert.equal(v({ daHien: 6 }), 'hetPhien'); assert.equal(v({ boHomNay: 1 }), null); assert.equal(v({ boHomNay: 2 }), 'nghiNgay');
  for (const [k, l] of [['an', 'an'], ['banChat', 'chat'], ['manDay', 'manDay'], ['go', 'go'], ['video', 'video'], ['hopThoai', 'hopThoai'], ['cuon', 'cuon'], ['dangTro', 'tro']] as const) assert.equal(v({ [k]: true }), l); assert.equal(v({ bat: false }), 'tat');
  const hoc = '/courses/linux-bash/learn'; assert.equal(v({ duong: hoc, tuCuon: 60_000, yen: 60_000 }), 'dangDoc'); assert.equal(v({ duong: hoc, tuCuon: 121_000, yen: 121_000 }), null);
});
it('không bao giờ hiện khi đang thi, gọi, phỏng vấn, xem video, chơi, trả tiền; trước khi vào thi thì được', () => {
  for (const d of ['/exam/phong/12', '/exam/mo-phong/5', '/exam/attempt/9', '/exam/1577', '/interview', '/interview/3', '/voice', '/phong-video/a', '/games/doi-khang', '/checkout', '/language', '/language/ja/roleplay', '/language/ja/de-thi/jlpt-n5-de-1', '/language/en/conversation', '/login', '/admin/x']) assert.ok(trangCam(d), d);
  for (const d of ['/', '/exam', '/exam/FER202', '/courses', '/code-lab', '/music', '/games', '/language/ja', '/ct-work', '/voice-mini', '/settings/appearance']) assert.ok(!trangCam(d), d);
});

const N = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h);
it('âm lịch 2027 tới 2030: 30 Tết, mùng 1 tới mùng 5, đêm rằm tháng Tám', () => {
  const TET: Record<number, [number, number]> = { 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2] }; const RAM: Record<number, [number, number]> = { 2027: [9, 15], 2028: [10, 3], 2029: [9, 22], 2030: [9, 12] };
  for (const [y, [m, d]] of Object.entries(TET)) { const o = (k: number, h?: number) => leHomNay(N(+y, m, d + k, h)); assert.equal(o(-2), null); assert.equal(o(-1, 23), 'baMuoiTet'); for (let k = 0; k <= 4; k++) assert.equal(o(k, 0), 'tet', `${y} mùng ${k + 1}`); assert.equal(o(5), null); }
  for (const [y, [m, d]] of Object.entries(RAM)) assert.deepEqual([-1, 0, 1].map((k) => leHomNay(N(+y, m, d + k, 20))), [null, 'trungThu', null], y);
  assert.equal(leHomNay(N(2029, 2, 14)), 'tet'); // Valentine rơi vào mùng 2 thì chúc Tết
});
it('lễ dương lịch, giờ, thứ, mùa thi theo giờ máy', () => {
  assert.deepEqual([[12, 24], [12, 25], [12, 31], [1, 1], [2, 14], [3, 8], [4, 30], [5, 1], [6, 1], [9, 5], [10, 20], [10, 31], [11, 20]].map(([m, d]) => leHomNay(N(2027, m, d))), ['giangSinh', 'giangSinh', 'giaoThua', 'namMoi', 'valentine', 'quocTePhuNu', 'nghiLe', 'nghiLe', 'thieuNhi', 'khaiGiang', 'phuNuVietNam', 'halloween', 'nhaGiao']);
  assert.deepEqual([[12, 26], [11, 3], [7, 7]].map(([m, d]) => leHomNay(N(2027, m, d))), [null, null, null]); const co = new Set<string>(); for (let y = 2027; y <= 2030; y++) for (let i = 0; i < 366; i++) { const l = leHomNay(new Date(y, 0, 1 + i)); if (l) co.add(l); } assert.equal(co.size, Object.keys(KHO_LE).length - 1); // mọi nhóm lễ đều tới lượt, trừ mùa thi có hàm riêng
  assert.deepEqual([22, 23, 1, 2, 4, 5, 8, 9, 11, 13, 16, 17, 18].map((h) => gioHomNay(N(2027, 3, 3, h))), ['toi', 'khuya', 'khuya', 'rangSang', 'rangSang', 'sangSom', 'sangSom', null, 'trua', 'chieu', 'chieu', null, 'toi']);
  assert.deepEqual([22, 23, 26, 27, 28].map((d) => thuHomNay(N(2027, 3, d))), ['thuHai', null, 'thuSau', 'cuoiTuan', 'cuoiTuan']); assert.ok(muaThi(N(2027, 1, 5)) && muaThi(N(2027, 6, 1)) && !muaThi(N(2027, 3, 3)));
});
it('chọn nhóm: khuya không rủ học, bài học chỉ nói chuyện bài, vắng lâu và ngày lễ nói trước', () => {
  const g: TinhHinh = { ngay: N(2027, 3, 3), duong: '/courses', vangNgay: 0, lan: 0 }; const ten = (x: Partial<TinhHinh>) => nhomDuoc({ ...g, ...x }).map(([n]) => n);
  assert.deepEqual(ten({ ngay: N(2027, 3, 3, 3), lan: 2 }), ['rangSang']); assert.deepEqual(ten({ ngay: N(2027, 3, 3, 23), lan: 1 }), ['khuya', 'dua']); assert.deepEqual(ten({ vangNgay: 5 }), ['quayLai']); assert.ok(!ten({ vangNgay: 5, lan: 1 }).includes('quayLai')); assert.deepEqual(ten({ ngay: N(2026, 12, 24, 19) }), ['giangSinh']); assert.deepEqual(ten({ duong: '/courses/git/learn/3', lan: 1 }), ['baiHoc', 'dongVien']); assert.ok(ten({ lan: 1 }).includes('khoaHoc'));
  assert.deepEqual(['/academy', '/my-courses', '/code-lab/x', '/exam/FER202', '/music', '/ct-work', '/language/ja', '/pro', '/academy/courses/a/learn'].map(nhomTrang), ['khoaHoc', 'khoaHoc', 'codeLab', 'phongThi', 'nhac', 'ctWork', 'ngoaiNgu', null, 'baiHoc']);
});
it('30 câu gần nhất không lặp, không nói liền một nhóm; ngày nào giờ nào trang nào cũng có câu', () => {
  let s = 7; const ngau = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let gan: string[] = [];
  for (let i = 0; i < 400; i++) { const l = chonLoi({ ngay: N(2027, 3, 1 + (i % 28), 10), duong: ['/', '/courses', '/music'][i % 3], vangNgay: 0, lan: 1 + (i % 5) }, gan, ngau); assert.ok(!gan.includes(l.id), l.id); assert.notEqual(gan[gan.length - 1]?.replace(/-\d+$/, ''), l.nhom); gan = [...gan, l.id].slice(-NHO_CAU); }
  for (let y = 2026; y <= 2030; y++) for (let i = 0; i < 366; i += 5) for (let h = 0; h < 24; h += 3) { const l = chonLoi({ ngay: new Date(y, 0, 1 + i, h), duong: '/', vangNgay: null, lan: i % 6 }, gan, ngau); assert.ok(l.cau[0] && l.cau[1]); assert.ok(cauHoi(l, true) && cauHoi(l, false)); }
  const het = KHO_GIO.rangSang.cau.map((_, i) => maCau('rangSang', i)); assert.equal(chonLoi({ ngay: N(2027, 3, 3, 3), duong: '/', vangNgay: 0, lan: 1 }, het).id, 'rangSang-0'); // nói hết rồi thì lấy câu cũ nhất
});
it('câu cửa miệng có lặp, chỉ một lần trong ba lời nhắn', () => { const dan = Array.from({ length: 6 }, (_, lan) => chonLoi({ ngay: N(2027, 3, 3), duong: '/', vangNgay: 0, lan }, []).dan); assert.deepEqual(dan.map(Boolean), [false, true, false, false, true, false]); });
it('chỉ có chữ, không phát tiếng, không hỏi vòng, tôn trọng giảm chuyển động', () => {
  const doc = (f: string) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8'); const canh = doc('CanhLoiNhan.tsx'); const bong = doc('BongLoiNhan.tsx'); assert.doesNotMatch(canh + bong, /new Audio|speechSynthesis|setInterval|requestAnimationFrame/); assert.match(bong, /prefers-reduced-motion/); assert.match(canh, /import\('\.\/BongLoiNhan'\)/); assert.doesNotMatch(canh + doc('nhip.ts'), /from '\.\/(?:luat|kho\w+)'/); assert.doesNotMatch(doc('loiNhan.module.css'), /infinite/);
  const fab = doc('../../chat/FloatingAIAssistant.tsx'); assert.match(fab, /<CanhLoiNhan/); assert.doesNotMatch(fab, /IDLE_MESSAGES|setShowTooltip/);
});
it('ngôn ngữ lấy từ đúng nguồn của trang, đổi giữa chừng thì đổi theo; /vi/… là cùng một trang', () => {
  const canh = fs.readFileSync(new URL('./CanhLoiNhan.tsx', import.meta.url), 'utf8'); const bong = fs.readFileSync(new URL('./BongLoiNhan.tsx', import.meta.url), 'utf8');
  assert.match(canh, /phuDe = usePhuDe\(\); const en = phuDe === 'en'/); assert.match(canh, /<BongLoiNhan [^>]*en=\{en\}/); assert.match(bong, /useLayoutEffect\([^]*?\[dat, en\]\)/); assert.doesNotMatch(bong, /useState\(en|useRef\(en|document\.cookie/); // không giữ lại ngôn ngữ lúc mở
  assert.match(bong, /loi\.cau\[k\]/); assert.match(bong, /loi\.dan\[k\]/);
  assert.deepEqual(['/vi/courses/git/giao-trinh/a', '/vi', '/viec', '/', '/courses'].map(boNgon), ['/courses/git/giao-trinh/a', '/', '/viec', '/', '/courses']);
});
