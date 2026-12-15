import { describe, expect, it } from 'vitest';
import { kichThuocXuat } from './duAn';
import { PRESET_XUAT, presetTuTenTep, thamSoXuatLai } from './presetXuat';

describe('xuất lại sau "Sửa hết" giữ đúng preset của bản đã soát', () => {
  it('đọc preset từ tên tệp main đặt (kể cả bản trùng tên " N")', () => {
    expect(presetTuTenTep('noi [TikTok 9x16].mp4')).toBe('tiktok');
    expect(presetTuTenTep('/a/b/g1-docker [YouTube 16x9 2].mp4')).toBe('youtube');
    expect(presetTuTenTep('noi [Vuong 1x1].mp4')).toBe('vuong');
    expect(presetTuTenTep('noi [chỉnh sửa 2].mp4')).toBeNull();
    expect(presetTuTenTep(null)).toBeNull();
  });
  it('xuất bằng preset → soát → sửa hết ⇒ xuất lại cùng preset và cùng kích thước (không rơi về khung gốc 720×1280)', () => {
    const duAn = { khung: 'goc' as const, chatLuong: '1080p' as const };
    const tep = 'noi [TikTok 9x16].mp4';
    const p = presetTuTenTep(tep)!;
    const ts = thamSoXuatLai({ preset: p, ...duAn, rong: 1080, cao: 1920 }, duAn);
    expect(ts).toEqual({ preset: ['tiktok'] });
    const pr = PRESET_XUAT[(ts.preset as string[])[0] as keyof typeof PRESET_XUAT];
    // Nguồn dọc 720×1280: preset TikTok vẫn ra 1080×1920 như bản đã soát.
    expect(kichThuocXuat(pr.chatLuong, pr.khung, 720, 1280)).toEqual({ rong: 1080, cao: 1920 });
    expect(kichThuocXuat(duAn.chatLuong, duAn.khung, 720, 1280)).not.toEqual({ rong: 1080, cao: 1920 });
  });
  it('bản không preset: giữ khung/chất lượng lúc soát; chưa soát tệp ⇒ theo dự án', () => {
    expect(thamSoXuatLai({ preset: null, khung: '16:9', chatLuong: '720p', rong: 1280, cao: 720 }, { khung: 'goc', chatLuong: '1080p' })).toEqual({ khung: '16:9', chatLuong: '720p' });
    expect(thamSoXuatLai({ preset: null, khung: 'goc', chatLuong: '1080p', rong: 720, cao: 1280 }, { khung: 'goc', chatLuong: '1080p' })).toEqual({});
    expect(thamSoXuatLai(null, { khung: 'goc', chatLuong: '1080p' })).toEqual({});
  });
});
