import assert from 'node:assert/strict';
import test from 'node:test';
import { cauHoiSlide } from '../docSlide';
import { HOI_NHANH_DOAN } from '../../../lib/mucLucVideo';
import { cauHienThi, nhanDoanTiengAnh } from './cauHienThi';

const VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
test('câu do nút gửi: bản EN thấy tiếng Anh, bản VI và câu tự gõ giữ nguyên', () => {
  const slide = cauHoiSlide({ bo: 'CC103 · Docker', so: 12, tong: 40, ten: 'Volumes “named”' });
  assert.equal(cauHienThi(slide, 'vi'), slide);
  assert.equal(cauHienThi(slide, 'en'), 'Explain slide 12/40 of CC103 · Docker (“Volumes “named””) in this lesson: the main idea, why it matters, and an easy example.');
  for (const k of HOI_NHANH_DOAN) { const c = cauHienThi(k.cau({ tu: 65, den: 130, ten: 'Volumes' }), 'en'); assert.doesNotMatch(c, VIET, c); assert.match(c, /\[1:05 - 2:10\] “Volumes”/); assert.doesNotMatch(nhanDoanTiengAnh(k.kieu), VIET); }
  assert.equal(cauHienThi('Giảng kỹ cho mình slide 3', 'en'), 'Giảng kỹ cho mình slide 3');
});
