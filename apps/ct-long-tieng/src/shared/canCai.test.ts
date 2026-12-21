import { describe, expect, it } from 'vitest';
import { dongCanCai, lyDoKhongTaiDuoc, nguonTuUrl, NGUON_PIP } from './canCai';

describe('CANCAI2112 — thẻ cần tải nói rõ từng phần: đã có chưa, dung lượng, nguồn', () => {
  it('nguồn đọc được từ URL', () => {
    expect(nguonTuUrl('https://huggingface.co/mlx-community/whisper-large-v3-turbo/resolve/abc/weights.safetensors')).toBe('huggingface.co · mlx-community/whisper-large-v3-turbo');
    expect(nguonTuUrl('https://dl.fbaipublicfiles.com/demucs/hybrid_transformer/x.th')).toBe('dl.fbaipublicfiles.com');
    expect(nguonTuUrl('https://github.com/astral-sh/python-build-standalone/releases/download/a/b.tar.gz')).toBe('github.com · astral-sh/python-build-standalone');
    expect(nguonTuUrl('không phải url')).toBe('không rõ');
  });
  it('Whisper chưa cài gì, máy thiếu Python ⇒ 3 dòng: Python thiếu (kèm cách xử lý), thư viện từ PyPI, model từ Hugging Face', () => {
    const ds = dongCanCai({
      goi: 'phu-de', trangThaiGoi: 'chua', python: null, pythonLoi: 'Máy chưa có Python 3.10–3.13 … brew install python@3.13.',
      moHinh: { ten: 'Whisper large-v3-turbo (MLX)', url: 'https://huggingface.co/mlx-community/whisper-large-v3-turbo/resolve/x/w', dungLuong: '1,6 GB', tinhTrang: 'thieu' },
    });
    expect(ds.map((d) => d.tinhTrang)).toEqual(['thieu', 'thieu', 'thieu']);
    expect(ds[0].ghiChu).toMatch(/brew install/);
    expect(ds[1]).toMatchObject({ dungLuong: '~0,5 GB', nguon: NGUON_PIP });
    expect(ds[1].ten).toMatch(/mlx-whisper/);
    expect(ds[2]).toMatchObject({ dungLuong: '1,6 GB', nguon: 'huggingface.co · mlx-community/whisper-large-v3-turbo' });
    expect(lyDoKhongTaiDuoc(ds)).toBeNull();
  });
  it('thư viện đã cài ⇒ không hỏi Python nữa; lỗi cài hiện nguyên câu dễ hiểu; máy không hỗ trợ ⇒ có lý do chặn', () => {
    const ds = dongCanCai({ goi: 'tach-nhac', trangThaiGoi: 'xong', python: null, pythonLoi: null, moHinh: { ten: 'HT Demucs', url: 'https://dl.fbaipublicfiles.com/demucs/x.th', dungLuong: '84 MB', tinhTrang: 'co' } });
    expect(ds.map((d) => d.ten.split(':')[0])).toEqual(['Thư viện Python', 'Model HT Demucs']);
    expect(ds.every((d) => d.tinhTrang === 'co')).toBe(true);
    const loi = dongCanCai({ goi: 'tach-nhac', trangThaiGoi: 'loi', loiGoi: 'Ổ đĩa đầy, giải phóng dung lượng rồi cài lại.', python: '/usr/bin/python3', pythonLoi: null });
    expect(loi[1]).toMatchObject({ tinhTrang: 'loi', ghiChu: 'Ổ đĩa đầy, giải phóng dung lượng rồi cài lại.' });
    const kht = dongCanCai({ goi: 'phu-de', trangThaiGoi: 'chua', python: '/x', pythonLoi: null, moHinh: { ten: 'Whisper', url: 'https://huggingface.co/a/b', dungLuong: '1,6 GB', tinhTrang: 'khong-ho-tro', chiTiet: 'Cần Mac chip Apple.' } });
    expect(lyDoKhongTaiDuoc(kht)).toMatch(/Cần Mac chip Apple/);
  });
});
