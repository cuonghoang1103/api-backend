/** Công cụ AI chạy trên máy (môi trường Python riêng của app) — kiểu dùng chung main ↔ renderer. */

export type GoiAi = 'tach-nhac' | 'phu-de' | 'do-sau';

export const GOI_AI: Record<GoiAi, { ten: string; moTa: string; pip: string[]; dungLuong: string }> = {
  'tach-nhac': { ten: 'Tách giọng / nhạc (demucs)', moTa: 'Tách giọng nói khỏi nhạc nền ngay trên máy.', pip: ['demucs', 'soundfile'], dungLuong: '~1 GB' },
  'do-sau': { ten: 'Chiều sâu ảnh (Depth Anything V2)', moTa: 'Ước lượng xa – gần của ảnh tĩnh để làm parallax 2.5D.', pip: ['onnxruntime', 'numpy', 'pillow'], dungLuong: '~60 MB + mô hình 99 MB' },
  'phu-de': { ten: 'Phụ đề tự động (Whisper)', moTa: 'Nghe tiếng Việt/Anh/Trung ⇒ phụ đề, chạy trên chip Apple.', pip: ['mlx-whisper'], dungLuong: '~0,5 GB + mô hình' },
};

export interface ViecAi {
  id: string;
  loai: 'cai' | 'tach' | 'phu-de' | 'do-sau';
  ten: string;
  phanTram: number;
  giai: 'cho' | 'chay' | 'xong' | 'loi';
  chiTiet?: string;
  loi?: string;
  /** Khoá tệp nguồn (việc tách / phụ đề) để renderer biết việc thuộc tệp nào. */
  khoa?: string;
  /** Mục thư viện (việc phụ đề). */
  mucId?: string;
}

export interface TrangThaiCongCu {
  python: string | null;
  pythonLoi: string | null;
  goi: Record<GoiAi, 'chua' | 'dang-cai' | 'xong' | 'loi'>;
  loiGoi: Partial<Record<GoiAi, string>>;
  viec: ViecAi[];
}
