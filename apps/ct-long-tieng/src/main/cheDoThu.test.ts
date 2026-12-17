import { describe, expect, it } from 'vitest';
import { anCuaSoThu, dungKeychain, laAppThu, laThuMucTam, thuMucStudioThu, tieuDeThu, MA_DAI_THU, CHU_DAI_THU } from './cheDoThu';

const tmp = '/var/folders/ab/xyz/T';

describe('chế độ app thử của agent', () => {
  it('bản phát hành chạy thường (userData thật, không --mock) KHÔNG là app thử', () => {
    expect(laAppThu({ argv: ['/Applications/CT Long Tieng.app/Contents/MacOS/CT Long Tieng'], env: {}, userData: '/Users/u/Library/Application Support/ct-long-tieng', tmp })).toBe(false);
  });
  it('--mock / CTLT_MOCK=1 / userData trong thư mục tạm ⇒ app thử', () => {
    expect(laAppThu({ argv: ['x', '--mock'], env: {}, userData: '/Users/u/Library/Application Support/ct-long-tieng-mock', tmp })).toBe(true);
    expect(laAppThu({ argv: ['x'], env: { CTLT_MOCK: '1' }, userData: '/Users/u/a', tmp })).toBe(true);
    expect(laAppThu({ argv: ['x'], env: {}, userData: '/tmp/k6-ud', tmp })).toBe(true);
    expect(laAppThu({ argv: ['x'], env: {}, userData: '/private/tmp/k6-ud', tmp })).toBe(true);
    expect(laAppThu({ argv: ['x'], env: {}, userData: `/private${tmp}/ud`, tmp })).toBe(true);
  });
  it('không nhầm tiền tố tên thư mục', () => {
    expect(laThuMucTam('/tmpx/ud', tmp)).toBe(false);
    expect(laThuMucTam('/Users/u/tmp/ud', tmp)).toBe(false);
  });
  it('CTLT_AN_CUA_SO chỉ có hiệu lực ở app thử — app thật không thể tàng hình vì biến lạc', () => {
    expect(anCuaSoThu(false, { CTLT_AN_CUA_SO: '1' })).toBe(false);
    expect(anCuaSoThu(true, { CTLT_AN_CUA_SO: '1' })).toBe(true);
    expect(anCuaSoThu(true, {})).toBe(false);
  });
  it('tiêu đề có tiền tố [THỬ] đúng một lần', () => {
    expect(tieuDeThu('CT Lồng Tiếng')).toBe('[THỬ] CT Lồng Tiếng');
    expect(tieuDeThu(tieuDeThu('CT Lồng Tiếng'))).toBe('[THỬ] CT Lồng Tiếng');
  });
  it('mã dải cam chứa đúng câu cảnh báo, không chặn chuột, dùng token màu có sẵn', () => {
    expect(MA_DAI_THU).toContain(JSON.stringify(CHU_DAI_THU));
    expect(MA_DAI_THU).toContain('pointer-events:none');
    expect(MA_DAI_THU).toContain('var(--vang');
    expect(MA_DAI_THU).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});

describe('app thử không dùng ~/Movies/CT-Studio thật', () => {
  it('chế độ thử ⇒ CT-Studio nằm trong userData tạm', () => {
    expect(thuMucStudioThu(true, {}, '/tmp/x-ud')).toBe('/tmp/x-ud/ct-studio');
  });
  it('app thật hoặc đã đặt CTLT_STUDIO_DIR ⇒ giữ nguyên', () => {
    expect(thuMucStudioThu(false, {}, '/Users/u/Library/Application Support/ct-long-tieng')).toBeNull();
    expect(thuMucStudioThu(true, { CTLT_STUDIO_DIR: '/tmp/khac' }, '/tmp/x-ud')).toBeNull();
  });
});

describe('dungKeychain (17/12)', () => {
  it('app thử không bao giờ đụng Keychain thật; app thật thì có', () => {
    const tmp = '/var/folders/ab/T';
    expect(dungKeychain(laAppThu({ argv: ['x'], env: {}, userData: '/tmp/ctlt-smoke/ud', tmp }))).toBe(false);
    expect(dungKeychain(laAppThu({ argv: ['x', '--mock'], env: {}, userData: '/Users/u/Library/Application Support/ct-long-tieng-mock', tmp }))).toBe(false);
    expect(dungKeychain(laAppThu({ argv: ['/Applications/CT Long Tieng.app/Contents/MacOS/CT Long Tieng'], env: {}, userData: '/Users/u/Library/Application Support/ct-long-tieng', tmp }))).toBe(true);
  });
});
