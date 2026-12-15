import { describe, expect, it } from 'vitest';
import { hostHopLe, quyetDinhCongGoLoi } from './congGoLoi';

const co = ['remote-debugging-port'];

describe('cổng gỡ lỗi CDP', () => {
  it('bản đóng gói có cờ, không --mock, không env ⇒ gỡ', () => {
    const q = quyetDinhCongGoLoi({ dongGoi: true, argv: ['/Applications/X.app/Contents/MacOS/X', '--remote-debugging-port=9447'], env: {}, coDangCo: co });
    expect(q.loai).toBe('go');
  });
  it('bản đóng gói chạy --mock (thử nghiệm) ⇒ giữ', () => {
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x', '--mock'], env: {}, coDangCo: co }).loai).toBe('giu');
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: { CTLT_MOCK: '1' }, coDangCo: co }).loai).toBe('giu');
  });
  it('CTLT_THU_CHAN_GO_LOI=1 (kiểm trên bản đóng gói --mock) ⇒ gỡ như bản thật', () => {
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x', '--mock'], env: { CTLT_THU_CHAN_GO_LOI: '1' }, coDangCo: co }).loai).toBe('go');
  });
  it('env CTLT_DEBUG_PORT hợp lệ ⇒ giữ cờ; không có cờ ⇒ mở đúng cổng env', () => {
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: { CTLT_DEBUG_PORT: '9460' }, coDangCo: co }).loai).toBe('giu');
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: { CTLT_DEBUG_PORT: '9460' }, coDangCo: [] })).toEqual({ loai: 'mo', cong: '9460' });
  });
  it('env sai (chữ, cổng đặc quyền) ⇒ coi như không có', () => {
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: { CTLT_DEBUG_PORT: '1;rm' }, coDangCo: co }).loai).toBe('go');
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: { CTLT_DEBUG_PORT: '80' }, coDangCo: [] }).loai).toBe('giu');
  });
  it('bản dev giữ nguyên; không cờ không env ⇒ không làm gì', () => {
    expect(quyetDinhCongGoLoi({ dongGoi: false, argv: ['x'], env: {}, coDangCo: co }).loai).toBe('giu');
    expect(quyetDinhCongGoLoi({ dongGoi: true, argv: ['x'], env: {}, coDangCo: [] }).loai).toBe('giu');
  });
  it('Host của cầu HTTP: chỉ 127.0.0.1/localhost đúng cổng (chặn DNS rebinding)', () => {
    expect(hostHopLe('127.0.0.1:5123', 5123)).toBe(true);
    expect(hostHopLe('localhost:5123', 5123)).toBe(true);
    expect(hostHopLe('evil.example:5123', 5123)).toBe(false);
    expect(hostHopLe('127.0.0.1:5124', 5123)).toBe(false);
    expect(hostHopLe(undefined, 5123)).toBe(false);
  });
});
