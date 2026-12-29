/**
 * Cầu Hán Việt — `npx tsx --test src/services/ctlanguage/hanViet.test.ts`: luật thuần (chính tả âm, đoán kiểu tra, chỉ mục
 * biến thể 経/经/經) trên kho mẫu nhỏ + kiểm DỮ LIỆU THẬT trong repo (khuôn sạch, độ phủ JLPT/HSK 1–6, mẫu âm đã soát).
 */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { chuanAm, dungChiMuc, khoaHVCoDau, kiemKho, kieuTra, theChu, tongQuan, tra, type KhoHanViet } from './hanVietThuan.js';
import { napHanViet } from './hanViet.js';

const MAU: KhoHanViet = {
  phienBan: 'thu',
  chu: [
    { k: '經', ja: ['経'], zh: ['经'], hv: ['kinh'], hvNguon: 'dekiru', py: ['jīng'], on: ['ケイ', 'キョウ'], jlpt: 'N3', hsk: '2' },
    { k: '濟', ja: ['済'], zh: ['济'], hv: ['tế'], hvNguon: 'dekiru', py: ['jì'], on: ['サイ'], jlpt: 'N3', hsk: '4' },
    { k: '學', ja: ['学'], zh: ['学'], hv: ['học'], hvNguon: 'dekiru', py: ['xué'], on: ['ガク'], jlpt: 'N5', hsk: '1' },
    { k: '生', ja: ['生'], zh: ['生'], hv: ['sinh'], hvNguon: 'dekiru', py: ['shēng'], on: ['セイ'], jlpt: 'N5', hsk: '1' },
    { k: '机', ja: ['机'], zh: ['机'], hv: ['kỷ', 'cơ'], hvNguon: 'sua', jlpt: 'N2', hsk: '1', bg: { loai: 'ban-gia', ja: 'cái bàn', zh: 'máy' } },
    { k: '機', ja: ['機'], zh: ['机'], hv: ['cơ'], hvNguon: 'dekiru', jlpt: 'N3', hsk: '1' },
  ],
  tu: [
    { ja: '経済', jaDoc: 'けいざい', jlpt: 'N3', zh: '经济', py: 'jīng jì', hsk: '4', hv: 'KINH TẾ', dc: 'giong', nghiaJa: 'kinh tế', nghiaZh: 'kinh tế' },
    { ja: '学生', jaDoc: 'がくせい', jlpt: 'N5', zh: '学生', py: 'xué sheng', hsk: '1', hv: 'HỌC SINH', dc: 'mot-phan', nghiaJa: 'sinh viên', nghiaZh: 'học sinh' },
  ],
};

test('chính tả âm HV: kiểu cũ hoà/thuỷ, y sau k/l/m; cụm có dấu chuẩn hoá', () => {
  assert.equal(chuanAm('hòa'), 'hoà');
  assert.equal(chuanAm('Thủy'), 'thuỷ');
  assert.equal(chuanAm('quý'), 'quý');
  assert.equal(chuanAm('hoạch'), 'hoạch');
  assert.equal(chuanAm('kì'), 'kỳ');
  assert.equal(chuanAm('lí'), 'lý');
  assert.equal(chuanAm('thi'), 'thi');
  assert.equal(khoaHVCoDau('  Bình  Hòa '), 'bình hoà');
});

test('đoán kiểu tra: chữ / kana / âm HV có dấu / latin (pinyin hoặc HV không dấu)', () => {
  assert.equal(kieuTra('経'), 'chu');
  assert.equal(kieuTra('けいざい'), 'kana');
  assert.equal(kieuTra('kinh tế'), 'hv');
  assert.equal(kieuTra('jīngjì'), 'latin');
  assert.equal(kieuTra('jingji'), 'latin');
  assert.equal(kieuTra('xià'), 'latin');
  assert.equal(kieuTra('hoá'), 'latin');
  assert.equal(kieuTra('   '), 'trong');
});

test('tra trên kho mẫu: 3 dạng chữ cùng ra một nhóm; HV/kana/pinyin; bạn giả cấp chữ', () => {
  const cm = dungChiMuc(MAU);
  for (const q of ['経', '经', '經']) {
    const r = tra(cm, q);
    assert.equal(r.chu[0].k, '經', q);
    assert.equal(r.tuGhep[0].ja, '経済', q);
  }
  assert.equal(tra(cm, '經濟').tuGhep[0].zh, '经济');
  assert.equal(tra(cm, 'kinh tế').tuGhep[0].ja, '経済');
  assert.equal(tra(cm, 'kinh te').tuGhep[0].ja, '経済');
  assert.equal(tra(cm, 'jingji').tuGhep[0].ja, '経済');
  assert.equal(tra(cm, 'jīngjì').tuGhep[0].ja, '経済');
  assert.equal(tra(cm, 'けいざい').tuGhep[0].ja, '経済');
  assert.equal(tra(cm, 'ケイ').chu[0].k, '經');
  assert.deepEqual(tra(cm, 'học').chu.map((n) => n.k), ['學']);
  // 机: thuộc HAI nhóm (机 "cái bàn" của Nhật / 機 "máy") — nhóm có dạng Nhật đúng chữ đứng trước, mang cảnh báo.
  const may = tra(cm, '机').chu;
  assert.deepEqual(may.map((n) => n.k), ['机', '機']);
  assert.equal(may[0].bg?.loai, 'ban-gia');
  const the = theChu(cm, '学');
  assert.ok(the && the.chu[0].k === '學' && the.tuGhep[0].ja === '学生');
  assert.equal(theChu(cm, '龘'), null);
  const tq = tongQuan(cm);
  assert.equal(tq.mau[0].ja, '経済');
  assert.equal(tq.motPhan[0].ja, '学生');
  assert.equal(tq.chuBanGia[0].k, '机');
  assert.deepEqual(kiemKho(MAU), []);
});

test('DỮ LIỆU THẬT: khuôn sạch, phủ đủ chữ thường gặp, mẫu âm + từ ghép đã soát tay', () => {
  const kho = napHanViet();
  assert.deepEqual(kiemKho(kho), []);
  assert.ok(kho.chu.length >= 3000, `nhóm chữ ${kho.chu.length}`);
  assert.ok(kho.tu.length >= 1800, `từ ghép ${kho.tu.length}`);
  // JLPT N5–N3 + HSK 1–4: 100% có âm HV (chữ Nhật tự tạo 国字 không có âm gốc).
  for (const n of kho.chu) {
    if ((n.jlpt && ['N5', 'N4', 'N3'].includes(n.jlpt)) || (n.hsk && ['1', '2', '3', '4'].includes(n.hsk))) {
      assert.ok(n.hv.length || n.quocTu, `thiếu âm HV: ${n.k}`);
    }
  }
  const cm = dungChiMuc(kho);
  const am = (c: string) => tra(cm, c).chu[0]?.hv[0];
  const MAU_AM: [string, string][] = [
    ['経', 'kinh'], ['经', 'kinh'], ['學', 'học'], ['気', 'khí'], ['国', 'quốc'], ['发', 'phát'], ['医', 'y'], ['图', 'đồ'],
    ['强', 'cường'], ['说', 'thuyết'], ['们', 'môn'], ['这', 'giá'], ['做', 'tố'], ['很', 'ngận'], ['怎', 'chẩm'], ['吗', 'ma'],
    ['働', 'động'], ['込', ''], ['水', 'thuỷ'], ['化', 'hoá'], ['期', 'kỳ'],
  ];
  for (const [c, a] of MAU_AM) assert.equal(am(c) ?? '', a, c);
  // Unihan trộn âm Nôm: chữ chỉ có âm Unihan thì để trống, trừ hai âm đã soát là dùng được. Thêm chữ mới ⇒ soát rồi ghi sua-am.json.
  assert.deepEqual(kho.chu.filter((n) => n.hvNguon === 'unihan' && n.hv.length).map((n) => `${n.k} ${n.hv.join('/')}`).sort(), ['姥 mụ', '惦 điếm'].sort());
  const nhomCua = (c: string) => kho.chu.find((n) => n.k === c);
  for (const [c, a] of [['磋', 'tha'], ['痕', 'ngân'], ['棍', 'côn'], ['垮', ''], ['扛', ''], ['繳', ''], ['枠', '']]) assert.equal(nhomCua(c!)?.hv.join('/'), a, c);
  const tu = (w: string) => cm.tu.find((x) => x.t.ja === w || x.t.zh === w)?.t;
  const MAU_TU: [string, string, string?][] = [
    ['経済', 'KINH TẾ', 'giong'], ['銀行', 'NGÂN HÀNG', 'giong'], ['音楽', 'ÂM NHẠC', 'giong'], ['勉強', 'MIỄN CƯỠNG', 'ban-gia'],
    ['手紙', 'THỦ CHỈ', 'ban-gia'], ['大丈夫', 'ĐẠI TRƯỢNG PHU', 'ban-gia'], ['学生', 'HỌC SINH', 'mot-phan'], ['行動', 'HÀNH ĐỘNG'],
    ['重要', 'TRỌNG YẾU'], ['社会', 'XÃ HỘI'], ['貿易', 'MẬU DỊCH'], ['図書館', 'ĐỒ THƯ QUÁN', 'giong'],
  ];
  for (const [w, hv, dc] of MAU_TU) {
    const t = tu(w);
    assert.ok(t, `thiếu từ ${w}`);
    assert.equal(t!.hv, hv, w);
    if (dc) assert.equal(t!.dc, dc, w);
  }
  // Bạn giả luôn có nghĩa HAI bên (giao diện không được để trống một bên).
  assert.ok(cm.tu.filter((x) => x.t.dc === 'ban-gia').length >= 40);
});
