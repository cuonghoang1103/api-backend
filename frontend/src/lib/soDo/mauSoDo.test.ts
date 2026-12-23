import assert from 'node:assert/strict';
import test from 'node:test';
import { AA, chuDeSoDo, chuTrenNen, docMau, LAT, MAU, tuongPhan } from './mauSoDo';

const tp = (a: string, b: string) => tuongPhan(docMau(a)!, docMau(b)!);
test('chữ đọc được trên mọi nền của bảng màu, cả sáng lẫn tối (WCAG AA)', () => {
  for (const che of ['sang', 'toi'] as const) {
    const m = MAU[che];
    for (const nen of [m.giay, m.o, m.khung, m.nhanNen, m.ghi, ...LAT[che]]) assert.ok(tp(m.muc, nen) >= AA, `${che} chữ chính trên ${nen}: ${tp(m.muc, nen).toFixed(1)}`);
    assert.ok(tp(m.phu, m.giay) >= AA); assert.ok(tp(m.nhan, m.giay) >= AA);
    for (const vien of [m.oVien, m.phu]) assert.ok(tp(vien, m.giay) >= 3, `${che} nét vẽ ${vien}`);
  }
});

test('chủ đề không để mermaid tự lấy màu mặc định cho các loại đang dùng', () => {
  for (const toi of [false, true]) {
    const v = chuDeSoDo(toi).themeVariables; assert.equal(v.darkMode, toi);
    for (const k of ['primaryColor', 'textColor', 'edgeLabelBackground', 'actorBkg', 'noteBkgColor', 'stateBkg', 'attributeBackgroundColorOdd', 'pie1', 'cScale0', 'taskBkgColor']) assert.ok(docMau(String(v[k])), k);
  }
});

test('docMau, chuTrenNen: đọc các kiểu ghi màu; trong suốt thì bỏ qua', () => {
  assert.deepEqual(docMau('#fff'), [255, 255, 255]); assert.deepEqual(docMau('rgb(1, 2, 3)'), [1, 2, 3]); assert.deepEqual(docMau('rgba(1,2,3,.9)'), [1, 2, 3]);
  for (const x of ['none', 'transparent', 'rgba(0, 0, 0, 0)', 'url(#a)', '', null]) assert.equal(docMau(x), null);
  assert.equal(chuTrenNen([255, 248, 232]), '#12131a'); assert.equal(chuTrenNen([58, 13, 13]), '#ffffff');
  assert.equal(Math.round(tp('#000', '#fff')), 21);
});
