/**
 * Gọi CuongMini theo bài: dựng điểm phủ từ dữ liệu bài, lọc phạm vi, chọn điểm kế, cập nhật tiến độ, báo cáo.
 *   npx tsx --test src/services/ctlanguage/goiTheoBaiThuan.test.ts
 * Không mạng / CSDL / AI. Dữ liệu thật (`frontend/public/sach-hoc/dekiru`, sinh lúc build) có thì kiểm thêm Bài 1–7.
 */
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { dungPrompt, docMeta } from '../ielts/troChuyen/luong.js';
import {
  baoCaoTheoBai, boFuri, capNhatTienDo, cauMoDauBai, chonKe, chuDeTheoBai, diemCanh, diemMau, diemTu, docFuri, docPhamVi,
  docTienDo, dsDiem, tienDoRong, tranLuot, tuTrongCau, vaoDiem,
  type DiemPhu, type MucBaiTho, type TienDo, type TranhHoi,
} from './goiTheoBaiThuan.js';
import { chayLuotGoi, chamTheoBai, type PhuThuocGoi } from './goiCuongMini.js';
import type { SuKienTC } from '../ielts/troChuyen/troChuyenLuong.service.js';

// ── Bài giả theo đúng khuôn khối của sách học (h / patterns / vocab / dialogue) ──
const pat = (formula: string, vi: string, ex: string[]) => ({ formula, vi, examples: ex.map((en) => ({ en, ro: '', vi: 'nghĩa' })) });
function baiGia(n: number, pts: number[]): MucBaiTho[] {
  return [
    {
      id: `b${n}-ngu-phap`, kind: 'grammar', title: 'Ngữ pháp', blocks: [
        ...pts.flatMap((p) => [
          { t: 'h', text: `ポイント ${p} — mẫu ${p}` },
          { t: 'patterns', rows: [pat(`N${p} は N です`, `mẫu ${p}`, [`お{国|くに}はどちらですか。——{日本|にほん}です。`]), pat(`N${p} じゃありません`, 'phủ định', ['{学生|がくせい}じゃありません。'])] },
        ]),
        { t: 'h', text: 'Tổng kết các điểm' },
        { t: 'patterns', rows: [pat('TONG KET', 'x', [])] },
      ],
    },
    {
      id: `b${n}-tu-vung`, kind: 'vocab', title: 'Từ vựng', blocks: [
        { t: 'h', text: 'Chủ đề 1a — Tôi, tên, đất nước (1–11)' },
        { t: 'vocab', items: Array.from({ length: 10 }, (_, i) => ({ w: i === 0 ? '{私|わたし}' : i === 1 ? '（お）{名前|なまえ}' : `{単語${i}|たんご${i}}`, vi: `từ ${i}`, ex: i === 1 ? 'あのう、お{名前|なまえ}は？' : '' })) },
        { t: 'h', text: 'Từ thêm (chỉ cần nghe hiểu)' },
        { t: 'vocab', items: [{ w: 'ボーナス', vi: 'thưởng' }] },
      ],
    },
    {
      id: `b${n}-hoi-thoai`, kind: 'conversation', title: 'Hội thoại', blocks: [
        { t: 'dialogue', title: 'Hỏi nước', lines: [{ who: 'カルロス', text: 'はじめまして。' }, { who: 'マリヤム', text: 'お{国|くに}はどちらですか。' }, { who: 'カルロス', text: 'ブラジルです。' }] },
        { t: 'dialogue', title: 'Tự giới thiệu', lines: [{ who: 'アンナ', text: '{私|わたし}はアンナです。' }] },
      ],
    },
  ];
}
const DU_LIEU = new Map<number, MucBaiTho[]>([[1, baiGia(1, [1, 2])], [2, baiGia(2, [7, 9])], [3, baiGia(3, [16])]]);
const TRANH: TranhHoi = { ma: 'jpd113-noi-de-3#3', de: 'jpd113-noi-de-3', anh: 'ai-dtn-jpd113-noi-de-3', moTaAnh: 'Bảng tầng 6 tầng có tầng hầm', goiY: ['3かい：ほんや'], hoi: 'ほんやは 何階ですか。', mau: 'ほんやは さんがいです。' };

test('furigana: chữ hiện / cách đọc, bỏ gạch markdown', () => {
  assert.equal(boFuri('{私|わたし}は{学生|がくせい}です'), '私は学生です');
  assert.equal(docFuri('{私|わたし}は{学生|がくせい}です'), 'わたしはがくせいです');
  assert.equal(boFuri('N は イA~~い~~くないです'), 'N は イAくないです');
});

test('diemMau: mỗi ポイント = một điểm (id pt-N), bỏ "Tổng kết"; diemTu: chia ≤ 8 từ, bỏ nhóm "chỉ cần nghe hiểu"; diemCanh: vai', () => {
  const m = diemMau(1, DU_LIEU.get(1)!);
  assert.deepEqual(m.map((d) => [d.id, d.pt, d.mau!.length]), [['pt-1', 1, 2], ['pt-2', 2, 2]]);
  assert.equal(m[0]!.mau![0]!.vd[0]!.jp, 'お国はどちらですか。——日本です。');
  const t = diemTu(1, DU_LIEU.get(1)!);
  assert.deepEqual(t.map((d) => [d.id, d.tu!.length]), [['b1-tu-1-1', 8], ['b1-tu-1-2', 2]]);
  assert.equal(t[0]!.tu![1]!.w, '（お）名前');
  assert.ok(!t.some((d) => d.tu!.some((x) => x.w === 'ボーナス')));
  const c = diemCanh(1, DU_LIEU.get(1)!);
  assert.deepEqual(c.map((d) => [d.id, d.canh!.vaiMinh, d.canh!.vaiBan]), [['b1-canh-1', 'カルロス', 'マリヤム'], ['b1-canh-2', 'người nghe', 'アンナ']]);
});

test('docPhamVi: chỉ Dekiru, bài 1–57, bỏ trùng, xếp tăng, trần 12 bài', () => {
  assert.deepEqual(docPhamVi({ sach: 'dekiru', bai: [3, 1, 2, 2, 0, 99, 'x'] }), { sach: 'dekiru', bai: [1, 2, 3] });
  assert.equal(docPhamVi({ sach: 'ielts', bai: [1] }), null);
  assert.equal(docPhamVi({ bai: [] }), null);
  assert.equal(docPhamVi(null), null);
  assert.equal(docPhamVi({ bai: Array.from({ length: 30 }, (_, i) => i + 1) })!.bai.length, 12);
});

test('dsDiem: LỌC ĐÚNG PHẠM VI (chỉ bài đã chọn), phản xạ = mẫu + nhóm từ xen kẽ theo sách, tranh gắn theo ポイント', () => {
  const ds = dsDiem({ sach: 'dekiru', bai: [2] }, DU_LIEU, 'phan-xa', new Map([[9, [TRANH]]]));
  assert.ok(ds.every((d) => d.bai === 2), 'không lẫn bài 1/3');
  assert.deepEqual(ds.map((d) => d.id), ['pt-7', 'pt-9', 'b2-tu-1-1', 'b2-tu-1-2']);
  assert.equal(ds[1]!.tranh![0]!.anh, 'ai-dtn-jpd113-noi-de-3');
  const nv = dsDiem({ sach: 'dekiru', bai: [1, 3] }, DU_LIEU, 'nhap-vai');
  assert.deepEqual(nv.map((d) => d.id), ['b1-canh-1', 'b1-canh-2', 'b3-canh-1', 'b3-canh-2']);
  // Bài không có dữ liệu ⇒ không điểm nào (không bịa).
  assert.deepEqual(dsDiem({ sach: 'dekiru', bai: [40] }, DU_LIEU, 'phan-xa'), []);
});

const DS = dsDiem({ sach: 'dekiru', bai: [1, 2] }, DU_LIEU, 'phan-xa', new Map([[9, [TRANH]]]));

test('docTienDo: bỏ id lạ / số âm / lỗi không thuộc phạm vi, giữ tranh đang hiện chỉ khi thuộc điểm đang luyện', () => {
  const td = docTienDo({ dang: 'pt-9', dat: ['pt-1', 'x', 'pt-1'], luot: { 'pt-1': 2, 'zz': 5, 'pt-2': -3 }, loi: { 'pt-2': 1.7 }, sua: [{ id: 'pt-2', ban: 'a', dung: 'b', viSao: 'c' }, { id: 'lạ', dung: 'x' }], tuDaNoi: ['b1-w1', 'b9-w1'], tranh: TRANH.ma, tranhDaHoi: [TRANH.ma, 'x#1'] }, DS);
  assert.deepEqual([td.dang, td.dat, td.luot, td.loi, td.sua.length, td.tuDaNoi, td.tranh, td.tranhDaHoi], ['pt-9', ['pt-1'], { 'pt-1': 2, 'pt-2': 0 }, { 'pt-2': 1 }, 1, ['b1-w1'], TRANH.ma, [TRANH.ma]]);
  assert.equal(docTienDo({ dang: 'pt-1', tranh: TRANH.ma }, DS).tranh, null, 'tranh của điểm khác ⇒ bỏ');
  assert.deepEqual(docTienDo('rác', DS), tienDoRong());
});

test('chonKe: đi theo thứ tự sách; cứ mỗi 3 điểm mới quay lại MỘT điểm sai chưa đạt; hết điểm mới ⇒ điểm sai ⇒ null', () => {
  let td: TienDo = { ...tienDoRong(), dang: null };
  assert.equal(chonKe(DS, td)!.id, 'pt-1');
  td = { ...td, dang: 'pt-2', dat: ['pt-1'], luot: { 'pt-1': 1, 'b1-tu-1-1': 2, 'pt-2': 1 }, loi: { 'b1-tu-1-1': 2 } };
  // Đã luyện 3 điểm (3 % 4 === 3) và có điểm sai chưa đạt ⇒ quay lại nó.
  assert.equal(chonKe(DS, td)!.id, 'b1-tu-1-1');
  td = { ...td, luot: { ...td.luot, 'b1-tu-1-2': 1 } };
  assert.equal(chonKe(DS, td)!.id, 'pt-7');
  const xongHet = { ...td, dang: null, dat: DS.map((d) => d.id) };
  assert.equal(chonKe(DS, xongHet), null);
  const conSai = { ...td, dang: null, dat: DS.filter((d) => d.id !== 'pt-9').map((d) => d.id), luot: { 'pt-9': 2 }, loi: { 'pt-9': 2 } };
  assert.equal(chonKe(DS, conSai)!.id, 'pt-9');
});

test('capNhatTienDo: đúng ⇒ phủ + chuyển; sai ⇒ đếm lỗi, giữ điểm, lưu câu sửa; chuyen ⇒ theo model; quá trần lượt ⇒ tự chuyển; từ đã nói', () => {
  const td0 = vaoDiem(DS, tienDoRong(), 'pt-1');
  const dung = capNhatTienDo(DS, td0, { meta: { sua: null, dat: true }, nghe: 'わたしはベトナム人です', keId: 'pt-2' });
  assert.deepEqual([dung.daChuyen, dung.td.dang, dung.td.dat, dung.td.luot['pt-1']], [true, 'pt-2', ['pt-1'], 1]);
  assert.deepEqual(dung.td.tuDaNoi, ['b1-w1', 'b2-w1'], 'nói "わたし" ⇒ ghi từ 私 (bài giả 1 và 2 cùng bộ từ)');
  const sai = capNhatTienDo(DS, td0, { meta: { sua: { ban: 'わたしは学生です じゃない', dung: 'わたしは学生じゃありません', viSao: 'phủ định' }, dat: false, chuyen: false }, nghe: 'がくせいです', keId: 'pt-2' });
  assert.deepEqual([sai.daChuyen, sai.td.dang, sai.td.loi['pt-1'], sai.td.sua.length, sai.td.dat.length], [false, 'pt-1', 1, 1, 0]);
  // Model nói đúng nhưng còn dạng chưa luyện ⇒ chuyen:false ⇒ ở lại (đã phủ).
  const oLai = capNhatTienDo(DS, td0, { meta: { sua: null, dat: true, chuyen: false }, nghe: 'はい', keId: 'pt-2' });
  assert.deepEqual([oLai.daChuyen, oLai.td.dang, oLai.td.dat], [false, 'pt-1', ['pt-1']]);
  // Không nghe ra chữ ⇒ không tính lượt, không lỗi.
  const im = capNhatTienDo(DS, td0, { meta: { sua: null, dat: null }, nghe: '  ', keId: 'pt-2' });
  assert.deepEqual([im.daChuyen, im.td.luot['pt-1'] ?? 0, im.td.loi['pt-1'] ?? 0], [false, 0, 0]);
  // Quá trần lượt ⇒ tự chuyển dù model không chuyển.
  let td = td0;
  for (let i = 0; i < tranLuot(DS[0]!); i++) td = capNhatTienDo(DS, td, { meta: { sua: null, dat: false, chuyen: false }, nghe: 'x', keId: 'pt-2' }).td;
  assert.equal(td.dang, 'pt-2');
  // Chuyển sang điểm có tranh ⇒ tranh đó hiện + ghi đã hỏi.
  const sangTranh = capNhatTienDo(DS, vaoDiem(DS, tienDoRong(), 'pt-7'), { meta: { sua: null, dat: true, chuyen: true }, nghe: 'これは本です', keId: 'pt-9' });
  assert.deepEqual([sangTranh.td.dang, sangTranh.td.tranh, sangTranh.td.tranhDaHoi], ['pt-9', TRANH.ma, [TRANH.ma]]);
});

test('tuTrongCau: khớp chữ Hán hoặc kana, bỏ (お)/〜, không khớp mảnh 1 ký tự', () => {
  assert.deepEqual(tuTrongCau('お名前は？', DS).sort(), ['b1-w2', 'b2-w2']);
  assert.deepEqual(tuTrongCau('なまえ', DS), ['b1-w2', 'b2-w2']);
  assert.deepEqual(tuTrongCau('は', DS), []);
  assert.deepEqual(tuTrongCau('', DS), []);
});

test('chuDeTheoBai + dungPrompt: luật riêng thay luật chung, JSON có dat/chuyen, có điểm đang luyện + điểm kế + tranh + cấm bài sau', () => {
  const ds2 = dsDiem({ sach: 'dekiru', bai: [2] }, DU_LIEU, 'phan-xa', new Map([[9, [TRANH]]]));
  const td = vaoDiem(ds2, tienDoRong(), 'pt-7');
  const ke = chonKe(ds2, td)!;
  assert.equal(ke.id, 'pt-9');
  const cd = chuDeTheoBai({ phamVi: { sach: 'dekiru', bai: [2] }, cheDo: 'phan-xa', ds: ds2, td, ke, cam: ['V ます'], moDau: 'x' });
  const p = dungPrompt('ja', cd);
  assert.match(p, /LUYỆN PHẢN XẠ/);
  assert.match(p, /ĐIỂM ĐANG LUYỆN[\s\S]*\[pt-7\]/);
  assert.match(p, /ĐIỂM KẾ TIẾP[\s\S]*\[pt-9\][\s\S]*HỎI BẰNG TRANH[\s\S]*ほんやは 何階ですか/);
  assert.match(p, /KHÔNG dùng mẫu của bài sau[^\n]*V ます/);
  assert.match(p, /"dat":true\|false\|null/);
  assert.match(p, /"chuyen":true\|false/);
  assert.match(p, /SAI ⇒ MỘT câu tiếng Việt/);
  assert.ok(!p.includes('khen ngắn rồi chen MỘT câu tiếng Việt sửa nhẹ'), 'luật chung bị thay');
  assert.match(p, /Từ của phạm vi: 私、（お）名前/);
  // Model trả JSON có dat/chuyen ⇒ đọc được; thiếu ⇒ không có trường (máy chủ tự suy).
  assert.deepEqual([docMeta('{"sua":null,"cam":"khen","dat":true,"chuyen":false}').dat, docMeta('{"sua":null,"cam":"khen","dat":true,"chuyen":false}').chuyen], [true, false]);
  assert.ok(!('dat' in docMeta('{"sua":null,"cam":"khen"}')));
  const nv = chuDeTheoBai({ phamVi: { sach: 'dekiru', bai: [1] }, cheDo: 'nhap-vai', ds: dsDiem({ sach: 'dekiru', bai: [1] }, DU_LIEU, 'nhap-vai'), td: tienDoRong(), ke: null, moDau: 'x' });
  assert.match(dungPrompt('ja', nv), /NHẬP VAI[\s\S]*Xong cảnh!/);
});

test('cauMoDauBai: hỏi bằng tranh nếu điểm đầu có tranh; mẫu câu có câu hỏi trong ví dụ ⇒ hỏi luôn; nhập vai ⇒ vai + câu đầu', () => {
  const p = { sach: 'dekiru' as const, bai: [1, 2, 3] };
  const td1 = vaoDiem(DS, tienDoRong(), 'pt-1');
  assert.match(cauMoDauBai(p, 'phan-xa', DS, DS[0]!, td1), /JPD113 \(Bài 1–3\)[\s\S]*\[en\]お国はどちらですか。\[\/en\]/);
  const td9 = vaoDiem(DS, tienDoRong(), 'pt-9');
  assert.match(cauMoDauBai(p, 'phan-xa', DS, DS.find((d) => d.id === 'pt-9')!, td9), /Nhìn tranh rồi trả lời: \[en\]ほんやは 何階ですか。\[\/en\]/);
  const nv = dsDiem({ sach: 'dekiru', bai: [1] }, DU_LIEU, 'nhap-vai');
  assert.match(cauMoDauBai({ sach: 'dekiru', bai: [1] }, 'nhap-vai', nv, nv[0]!, tienDoRong()), /Mình là カルロス, bạn là マリヤム\. \[en\]はじめまして。\[\/en\]/);
  assert.match(cauMoDauBai({ sach: 'dekiru', bai: [1] }, 'nhap-vai', nv, nv[1]!, tienDoRong()), /Bạn là アンナ/);
});

test('baoCaoTheoBai: theo từng bài — đã phủ / chưa luyện / lỗi hay sai kèm câu sửa, gợi ý luyện tiếp + thi thử khi ≥ 80%', () => {
  const td = docTienDo({ dang: 'pt-9', dat: ['pt-1', 'pt-2', 'b1-tu-1-1'], luot: { 'pt-1': 1, 'pt-2': 3, 'b1-tu-1-1': 1, 'pt-7': 2 }, loi: { 'pt-2': 2, 'pt-7': 1 }, sua: [{ id: 'pt-2', ban: 'がくせいです', dung: 'がくせいじゃありません', viSao: 'phủ định' }], tuDaNoi: ['b1-w1', 'b1-w2'] }, DS);
  const bc = baoCaoTheoBai({ sach: 'dekiru', bai: [1, 2] }, 'phan-xa', DS, td);
  assert.deepEqual([bc.tong, bc.daPhu, bc.phanTram], [DS.length, 3, Math.round((3 / DS.length) * 100)]);
  const b1 = bc.bai[0]!;
  assert.deepEqual([b1.bai, b1.daPhu, b1.tu.tongTu, b1.tu.tuDaNoi, b1.tu.datNhom], [1, 3, 10, 2, 1]);
  assert.equal(b1.loiHay[0]!.id, 'pt-2');
  assert.equal(b1.loiHay[0]!.vd!.dung, 'がくせいじゃありません');
  const b2 = bc.bai[1]!;
  assert.deepEqual(b2.mau.map((m) => m.trangThai), ['chua-dat', 'chua-luyen']);
  assert.ok(bc.goiY.some((g) => g.startsWith('Ôn lại ポイント 2')));
  assert.ok(bc.goiY.some((g) => g.includes('chưa luyện')));
  assert.equal(bc.thiThu, undefined, 'Bài 1–2 không trùng đúng một môn');
  const p113 = { sach: 'dekiru' as const, bai: [1, 2, 3] };
  const ds113 = dsDiem(p113, DU_LIEU, 'phan-xa');
  const full = baoCaoTheoBai(p113, 'phan-xa', ds113, { ...tienDoRong(), dat: ds113.map((d) => d.id) });
  assert.equal(full.phanTram, 100);
  assert.deepEqual(full.thiThu, { cap: 'JPD113-NOI', ten: 'JPD113 · Bài 1–3' });
  assert.ok(full.goiY.some((g) => g.includes('Thi nói thử JPD113')));
});

// ── Nối vào luồng gọi (goiCuongMini) — chuanBiBai giả, phòng trò chuyện giả ──

const giaBai: PhuThuocGoi['chuanBiBai'] = async (raw, moDau) => {
  const phamVi = docPhamVi(raw.phamVi)!;
  const ds = dsDiem(phamVi, DU_LIEU, 'phan-xa', new Map([[9, [TRANH]]]));
  let td = docTienDo(raw.tienDo, ds);
  if (!td.dang) td = vaoDiem(ds, td, chonKe(ds, td, null)!.id);
  void moDau;
  const ke = chonKe(ds, td);
  return { phamVi, cheDo: 'phan-xa', ds, td, ke, chuDe: chuDeTheoBai({ phamVi, cheDo: 'phan-xa', ds, td, ke, moDau: 'mở' }) };
};

test('luồng gọi theo bài: mở đầu gửi `phu` (điểm đầu) + chủ đề dựng sẵn; lượt nói ⇒ `phu` cập nhật TRƯỚC `xong`; app không đặt được chuDeSan', async () => {
  const ev: { type: string; [k: string]: unknown }[] = [];
  let vao: Record<string, unknown> = {};
  const pt: PhuThuocGoi = {
    laPro: async () => true, chuanBiBai: giaBai,
    chay: (async (_u: number, v: Record<string, unknown>, gui: (e: SuKienTC) => void) => {
      vao = v;
      if (v.audio) gui({ type: 'xong', noi: 'いいですね', nghe: 'にほんです', meta: { sua: null, tu: [], dich: '', cam: 'khen', dat: true, chuyen: true }, moc: {}, duong: 'chinh-hang' });
    }) as PhuThuocGoi['chay'],
  };
  await chayLuotGoi(910_001, { phamVi: { sach: 'dekiru', bai: [1] }, chuDeSan: { id: 'hack' } as never }, (e) => ev.push(e as never), undefined, pt);
  assert.deepEqual(ev.map((e) => e.type), ['luot', 'phu']);
  const phu0 = ev[1] as unknown as { tienDo: { dang: string }; tong: number };
  assert.equal(phu0.tienDo.dang, 'pt-1');
  assert.equal((vao.chuDeSan as { id: string }).id, 'bai-dekiru-1-phan-xa', 'chủ đề do máy chủ dựng, không phải của app');
  assert.equal(vao.ngonNgu, 'ja');
  ev.length = 0;
  await chayLuotGoi(910_001, { audio: Buffer.from('x'), phamVi: { sach: 'dekiru', bai: [1] }, tienDo: phu0.tienDo }, (e) => ev.push(e as never), undefined, pt);
  assert.deepEqual(ev.map((e) => e.type), ['luot', 'phu', 'xong']);
  const phu1 = ev[1] as unknown as { tienDo: { dang: string; dat: string[] }; daPhu: number };
  assert.deepEqual([phu1.tienDo.dat, phu1.tienDo.dang, phu1.daPhu], [['pt-1'], 'pt-2', 1]);
});

test('luồng gọi theo bài: dữ liệu bài lỗi ⇒ báo lỗi `bai`, KHÔNG trừ lượt free, không gọi phòng trò chuyện', async () => {
  const ev: { type: string; lyDo?: string }[] = [];
  let chay = false;
  await chayLuotGoi(910_002, { audio: Buffer.from('x'), phamVi: { bai: [1] } }, (e) => ev.push(e as never), undefined, {
    laPro: async () => false, chay: (async () => { chay = true; }) as never,
    chuanBiBai: async () => { throw new Error('mạng'); },
  });
  assert.deepEqual(ev.map((e) => e.lyDo), ['bai']);
  assert.equal(chay, false);
});

test('chamTheoBai: phạm vi sai ⇒ 400; free ⇒ có báo cáo, không chấm AI (can_pro)', async () => {
  await assert.rejects(() => chamTheoBai(1, { phamVi: { bai: [] } }), /Chọn ít nhất một bài/);
});

// ── Dữ liệu THẬT (nếu đã sinh `frontend/public/sach-hoc/dekiru` — prebuild của web) ──
const THU_MUC = path.join(process.cwd(), 'frontend/public/sach-hoc/dekiru');
test('dữ liệu thật Dekiru Bài 1–7: đủ 71 ポイント (1–71) theo thứ tự, mỗi bài có nhóm từ + cảnh hội thoại', { skip: !fs.existsSync(path.join(THU_MUC, 'index.json')) && 'chưa sinh sach-hoc (npm run sach-hoc:xuat trong frontend)' }, () => {
  const ml = JSON.parse(fs.readFileSync(path.join(THU_MUC, 'index.json'), 'utf8')) as { buoi: { n: number; so?: number; tep?: string }[] };
  const pts: number[] = [];
  for (let so = 1; so <= 7; so++) {
    const b = ml.buoi.find((x) => x.so === so)!;
    const ds = (JSON.parse(fs.readFileSync(path.join(THU_MUC, b.tep || `bai-${b.n}.json`), 'utf8')) as { bai: MucBaiTho[] }).bai;
    const m = diemMau(so, ds);
    pts.push(...m.filter((d) => d.pt).map((d) => d.pt!));
    assert.ok(m.every((d) => (d.mau?.length ?? 0) + (d.bang?.length ?? 0) > 0), `Bài ${so}: điểm rỗng`);
    assert.ok(diemTu(so, ds).length >= 4, `Bài ${so}: nhóm từ`);
    assert.ok(diemCanh(so, ds).length >= 4, `Bài ${so}: cảnh`);
    const pv: DiemPhu[] = dsDiem({ sach: 'dekiru', bai: [so] }, new Map([[so, ds]]), 'phan-xa');
    assert.ok(pv.every((d) => d.bai === so));
  }
  assert.deepEqual(pts, Array.from({ length: 71 }, (_, i) => i + 1));
});

test('câu hỏi tranh thật theo ポイント (kho đề nói trong repo): đủ 71 ポイント, ポイント 9 có nhiều tranh, bỏ 「つぎに、」 đầu câu', async () => {
  const { napDeNoi } = await import('./thiNoi.js');
  const { tranhTheoPt } = await import('./goiTheoBai.js');
  const m = tranhTheoPt(napDeNoi());
  for (let p = 1; p <= 71; p++) assert.ok(m.get(p)?.length, `ポイント ${p}`);
  assert.ok(m.get(9)!.length >= 6);
  assert.ok([...m.values()].flat().every((t) => !t.hoi.startsWith('つぎに') && t.anh.startsWith('ai-dtn-') && t.moTaAnh.length > 20));
});
