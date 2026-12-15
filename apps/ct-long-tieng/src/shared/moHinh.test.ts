import { describe, expect, it } from 'vitest';
import { GOI_AI } from './congCu';
import { coDe, DANH_SACH_MO_HINH, hostTaiDuoc, loiThieu, moHinhTheoId, tongByte } from './moHinh';

describe('danh sách model AI', () => {
  it('mỗi mục đủ thông tin: id, sha256, byte, URL chính thức, giấy phép', () => {
    const ids = new Set<string>();
    for (const m of DANH_SACH_MO_HINH) {
      expect(m.id).toMatch(/^[a-z0-9][a-z0-9.-]{1,48}$/);
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.ten.length).toBeGreaterThan(2);
      expect(m.mucDich.length).toBeGreaterThan(10);
      expect(m.trangNguon).toMatch(/^https:\/\//);
      expect(m.giayPhep.ten).toBeTruthy();
      expect(m.giayPhep.url).toMatch(/^https:\/\//);
      expect(m.giayPhep.vanBan.length).toBeGreaterThan(80);
      expect(m.tep.length).toBeGreaterThan(0);
      if (m.goi) expect(GOI_AI[m.goi]).toBeTruthy();
      const ten = new Set<string>();
      for (const t of m.tep) {
        expect(t.ten).toMatch(/^[A-Za-z0-9._-]+$/);
        expect(ten.has(t.ten)).toBe(false);
        ten.add(t.ten);
        expect(t.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(t.byte).toBeGreaterThan(0);
        expect(hostTaiDuoc(t.url)).toBe(true);
        // HuggingFace: ghim commit, không theo nhánh main (tệp đổi ⇒ sha256 lệch).
        if (t.url.includes('huggingface.co')) expect(t.url).toMatch(/\/resolve\/[0-9a-f]{40}\//);
      }
    }
  });

  it('có đủ model lõi', () => {
    for (const id of ['sam2.1-tiny', 'sam2.1-small', 'depth-anything-v2-small', 'whisper-large-v3-turbo-mlx', 'htdemucs', 'python-3.13']) expect(moHinhTheoId(id)).toBeTruthy();
    expect(tongByte(moHinhTheoId('sam2.1-tiny')!)).toBe(156_008_466);
  });

  it('chỉ host chính thức qua https', () => {
    expect(hostTaiDuoc('https://dl.fbaipublicfiles.com/x')).toBe(true);
    expect(hostTaiDuoc('https://cas-bridge.xethub.hf.co/x')).toBe(true);
    expect(hostTaiDuoc('https://release-assets.githubusercontent.com/x')).toBe(true);
    expect(hostTaiDuoc('http://huggingface.co/x')).toBe(false);
    expect(hostTaiDuoc('https://huggingface.co.evil.com/x')).toBe(false);
    expect(hostTaiDuoc('https://evilhf.co/x')).toBe(false);
    expect(hostTaiDuoc('khong-phai-url')).toBe(false);
  });

  it('dung lượng dễ đọc + lời báo thiếu', () => {
    expect(coDe(156_008_466)).toBe('156 MB');
    expect(coDe(1_613_978_000)).toBe('1,6 GB');
    expect(loiThieu(['sam2.1-tiny'])).toContain('SAM 2.1 tiny (156 MB)');
  });
});
