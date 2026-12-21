import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HUONG_DAN_TAY_NAM, HUONG_DAN_TAY_NAM_GON } from './matNaHuongDan';

// MATNATAY2112: lời hướng dẫn phải nói đúng các tay nắm mà LopMatNa thật sự vẽ (đổi tay nắm thì đổi lời).
describe('MATNATAY2112 — hướng dẫn tay nắm mặt nạ khớp tay nắm đang vẽ', () => {
  const ma = fs.readFileSync(path.join(__dirname, 'BangMatNa.tsx'), 'utf8');
  const bang: Array<[RegExp, RegExp]> = [
    [/aria-label="Tay nắm xoay"/, /xoay/],
    [/aria-label="Tay nắm co góc"/, /góc/],
    [/'Tay nắm co ngang' : 'Tay nắm co dọc'/, /cạnh/],
  ];
  it('mỗi loại tay nắm có trong mã đều được nhắc ở cả bản đủ lẫn bản gọn; có cách thoát (Esc)', () => {
    for (const [tay, loi] of bang) {
      expect(ma).toMatch(tay);
      expect(HUONG_DAN_TAY_NAM).toMatch(loi);
      expect(HUONG_DAN_TAY_NAM_GON).toMatch(loi);
    }
    expect(HUONG_DAN_TAY_NAM).toMatch(/Esc/);
    expect(HUONG_DAN_TAY_NAM_GON).toMatch(/Esc/);
  });
  it('bảng thuộc tính và khung xem đều gắn hướng dẫn khi đang sửa hình', () => {
    expect(ma).toMatch(/tt\.sua\?\.doiTuong === doiTuong && <span[^>]*>\{HUONG_DAN_TAY_NAM\}/);
    expect(ma).toMatch(/\{HUONG_DAN_TAY_NAM_GON\}/);
  });
});
