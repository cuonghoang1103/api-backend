/** Phép thuần của Bộ công cụ: npx tsx --test frontend/src/lib/boCongCu.test.ts */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { boBaiCongCu, canCai, chuDungLuong, doanHdh, dungDuoc, laBaiCongCu, linkTai, uocLuong, type CongCu, type CongCuCuaKhoa } from './boCongCuThuan';
import { CHU_BCC, ngayDep } from '../components/bo-cong-cu/chu';

const cc = (x: Partial<CongCu>): CongCu => ({ id: 'x', ten: 'X', nhom: 'n', loai: 'giao-dien', lam: { vi: 'a', en: 'a' }, tai: {}, ngayKiem: '2026-12-23', giayPhep: { loai: 'mien-phi', vi: 'a', en: 'a' }, ...x });
const VIET = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

describe('Bộ công cụ', () => {
  it('đoán hệ điều hành', () => {
    assert.equal(doanHdh('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows'); assert.equal(doanHdh('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'macos');
    assert.equal(doanHdh('Mozilla/5.0 (X11; Linux x86_64)'), 'linux'); assert.equal(doanHdh('Mozilla/5.0 (Linux; Android 15; Pixel 9)'), 'windows');
  });
  it('công cụ chỉ có ở một hệ điều hành thì không tính cho máy khác', () => {
    const wsl = cc({ tai: { windows: 'https://a' } }); assert.equal(dungDuoc(wsl, 'windows'), true); assert.equal(dungDuoc(wsl, 'macos'), false);
    assert.equal(linkTai(cc({ tai: { chung: 'https://c', macos: 'https://m' } }), 'macos'), 'https://m'); assert.equal(linkTai(cc({ tai: { chung: 'https://c' } }), 'linux'), 'https://c');
  });
  it('thứ phải cài: bỏ phần tuỳ chọn, phần có sẵn và phần để sau', () => {
    const k = (x: Partial<CongCuCuaKhoa>) => ({ ...cc({ tai: { chung: 'https://a' } }), muc: 'ngay', phienBanKhoa: null, ghiChu: null, dungO: null, hocKy: null, ...x }) as CongCuCuaKhoa;
    assert.deepEqual(canCai([k({ id: 'a' }), k({ id: 'b', tuyChon: true }), k({ id: 'c', sanCo: true }), k({ id: 'd', muc: 'toi' })], 'linux').map((x) => x.id), ['a']);
    const ds = [k({ id: 'docker', tuyChon: true, canO: ['macos'] }), k({ id: 'vs-code-mac', chiO: ['macos'] })];
    assert.deepEqual([canCai(ds, 'macos').length, canCai(ds, 'windows').length], [2, 0]);
  });
  it('ước lượng: chỉ cộng cỡ đã biết và nói rõ còn thiếu', () => {
    assert.deepEqual(uocLuong([cc({ taiMB: 1500 }), cc({ loai: 'terminal' })]), { mb: 1500, thieu: true, phut: 25 });
    assert.equal(uocLuong([cc({ taiMB: 100 })]).thieu, false); assert.equal(chuDungLuong(1650, false), '1,7 GB'); assert.equal(chuDungLuong(1650, true), '1.7 GB'); assert.equal(chuDungLuong(344, false), '340 MB');
  });
  it('bỏ bài Bộ công cụ khỏi phép đếm, giữ nguyên mảng khi không có', () => {
    const a = [{ lessons: [{ lessonType: 'VIDEO' }, { lessonType: 'TOOLKIT' }] }]; assert.equal(boBaiCongCu(a)[0]!.lessons.length, 1); assert.equal(a[0]!.lessons.length, 2);
    const b = [{ lessons: [{ lessonType: 'VIDEO' }] }]; assert.equal(boBaiCongCu(b), b); assert.equal(laBaiCongCu(null), false);
  });
  it('bộ chữ hai ngôn ngữ đủ cặp, tiếng Anh không sót chữ Việt', () => {
    const phang = (o: unknown, d = ''): Array<[string, string]> => (typeof o === 'string' ? [[d, o]] : typeof o === 'function' ? [[d, String((o as (...a: unknown[]) => string)(1, 2))]] : Object.entries(o as object).flatMap(([k, v]) => phang(v, `${d}.${k}`)));
    const v = phang(CHU_BCC.vi), e = phang(CHU_BCC.en); assert.deepEqual(e.map((x) => x[0]), v.map((x) => x[0])); for (const [k, s] of e) assert.ok(!VIET.test(s), `${k}: ${s}`);
    assert.equal(ngayDep('2026-12-23', 'vi'), '23/12/2026'); assert.equal(ngayDep('2026-12-23', 'en'), '23 Dec 2026');
  });
});
